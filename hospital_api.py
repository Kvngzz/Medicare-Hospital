"""MediCare API: patient and doctor sign-in, appointment booking,
medical records (prescriptions and test results) and password reset."""

import json
import os
import re
import secrets
import smtplib
import uuid
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from functools import wraps

from bson import ObjectId
from bson.errors import InvalidId
from flask import Blueprint, current_app, g, jsonify, request, send_from_directory
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError
from werkzeug.security import check_password_hash, generate_password_hash
from werkzeug.utils import secure_filename

api = Blueprint("api", __name__)

# Collections are attached in init_api()
patients = doctors = appointments = records = resets = None

# ---------------------------------------------------------------- settings

HOSPITAL_TZ = timezone(timedelta(hours=1))  # West Africa Time, no daylight saving
TOKEN_MAX_AGE = 8 * 60 * 60  # sessions last 8 hours
RESET_CODE_MINUTES = 15
MAX_RESET_ATTEMPTS = 5
BOOKING_WINDOW_DAYS = 60
MIN_PASSWORD_LENGTH = 8

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
ALLOWED_UPLOADS = {
    ".pdf": "application/pdf",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
}
FILE_SIGNATURES = {
    ".pdf": b"%PDF",
    ".png": b"\x89PNG",
    ".jpg": b"\xff\xd8\xff",
    ".jpeg": b"\xff\xd8\xff",
}

DEPARTMENTS = [
    "General Medicine",
    "Cardiology",
    "Paediatrics",
    "Obstetrics & Gynaecology",
    "Orthopaedics",
    "Dermatology",
    "Ear, Nose & Throat",
    "Ophthalmology",
    "Dentistry",
    "Neurology",
    "Psychiatry",
    "Surgery",
    "Urology",
    "Physiotherapy",
]

# Fields a doctor may edit and a patient may supply at registration.
# Credentials (email, username, password) and patientId are deliberately absent.
PATIENT_EDITABLE_FIELDS = [
    "firstName", "middleName", "lastName", "dob", "gender", "maritalStatus",
    "nationality", "stateOfOrigin", "occupation",
    "phone", "alternativePhone", "address", "city", "state",
    "bloodGroup", "genotype", "allergies", "medicalConditions", "medications",
    "emergencyFirstName", "emergencyLastName", "relationship", "emergencyPhone",
]

DEFAULT_WORKING_DAYS = [0, 1, 2, 3, 4]  # Monday to Friday


def init_api(app, db, patients_collection):
    """Attach collections, create indexes and register the routes."""
    global patients, doctors, appointments, records, resets
    patients = patients_collection
    doctors = db["doctors"]
    appointments = db["appointments"]
    records = db["records"]
    resets = db["password_resets"]

    doctors.create_index("username", unique=True)
    doctors.create_index("email", unique=True)
    records.create_index("patientId")
    appointments.create_index("patientId")
    # One scheduled appointment per doctor per time: stops double booking
    appointments.create_index(
        [("doctorId", 1), ("date", 1), ("time", 1)],
        unique=True,
        partialFilterExpression={"status": "scheduled"},
    )
    # Reset codes delete themselves once they expire
    resets.create_index("expiresAt", expireAfterSeconds=0)

    app.register_blueprint(api)


# ----------------------------------------------------------------- helpers

def err(message, status=400):
    return jsonify({"message": message}), status


def to_object_id(value):
    try:
        return ObjectId(value)
    except (InvalidId, TypeError):
        return None


def utc_now():
    return datetime.now(timezone.utc)


def public(doc, hide=("password",)):
    """Make a MongoDB document safe to send as JSON."""
    if doc is None:
        return None
    out = {}
    for key, value in doc.items():
        if key in hide or key == "storedName":
            continue
        if key == "_id":
            out["id"] = str(value)
        elif isinstance(value, ObjectId):
            out[key] = str(value)
        elif isinstance(value, datetime):
            if value.tzinfo is None:
                value = value.replace(tzinfo=timezone.utc)
            out[key] = value.isoformat()
        elif isinstance(value, dict):
            out[key] = public(value)
        else:
            out[key] = value
    return out


def _collection(role):
    return patients if role == "patient" else doctors


def _serializer():
    return URLSafeTimedSerializer(current_app.config["SECRET_KEY"], salt="medicare-auth")


def make_token(user_id, role):
    return _serializer().dumps({"id": str(user_id), "role": role})


def auth_required(*roles):
    """Require a valid bearer token belonging to one of the given roles."""
    def decorator(view):
        @wraps(view)
        def wrapper(*args, **kwargs):
            header = request.headers.get("Authorization", "")
            if not header.startswith("Bearer "):
                return err("Please sign in to continue", 401)
            try:
                payload = _serializer().loads(header[7:], max_age=TOKEN_MAX_AGE)
            except SignatureExpired:
                return err("Your session has expired. Please sign in again.", 401)
            except BadSignature:
                return err("Invalid session. Please sign in again.", 401)

            role = payload.get("role")
            if role not in roles:
                return err("You do not have access to this page", 403)
            user = _collection(role).find_one({"_id": to_object_id(payload.get("id"))})
            if not user:
                return err("Account not found. Please sign in again.", 401)

            g.role, g.user = role, user
            return view(*args, **kwargs)
        return wrapper
    return decorator


def normalize_patient_id(raw):
    """Accepts 'Medi/0001', 'medi0001' or just '1' and returns 'Medi/0001'."""
    raw = str(raw or "").strip()
    if raw.isdigit():
        return f"Medi/{int(raw):04d}"
    match = re.fullmatch(r"(?i)medi/?(\d+)", raw)
    if match:
        return f"Medi/{int(match.group(1)):04d}"
    return raw


def find_patient(raw_id):
    return patients.find_one({"patientId": normalize_patient_id(raw_id)})


def parse_date(value):
    try:
        return datetime.strptime(str(value), "%Y-%m-%d").date()
    except ValueError:
        return None


def available_slots(doctor, day):
    """Free appointment times (HH:MM) for a doctor on a given date."""
    now = datetime.now(HOSPITAL_TZ)
    if day < now.date() or day > now.date() + timedelta(days=BOOKING_WINDOW_DAYS):
        return []
    if day.weekday() not in doctor.get("workingDays", DEFAULT_WORKING_DAYS):
        return []

    step = timedelta(minutes=doctor.get("slotMinutes", 30))
    cursor = datetime.strptime(doctor.get("startTime", "09:00"), "%H:%M")
    end = datetime.strptime(doctor.get("endTime", "16:30"), "%H:%M")

    taken = {
        a["time"]
        for a in appointments.find(
            {"doctorId": str(doctor["_id"]), "date": day.isoformat(), "status": "scheduled"},
            {"time": 1},
        )
    }

    slots = []
    while cursor < end:
        label = cursor.strftime("%H:%M")
        starts_at = datetime.combine(day, cursor.time(), tzinfo=HOSPITAL_TZ)
        if label not in taken and starts_at > now:
            slots.append(label)
        cursor += step
    return slots


def create_appointment(patient, doctor, date_text, time_text, reason, booked_by):
    """Returns (appointment, None) or (None, error_response)."""
    day = parse_date(date_text)
    if not day:
        return None, err("Choose a valid date")
    if time_text not in available_slots(doctor, day):
        return None, err("That time is not available. Please choose another.", 409)

    clash = appointments.find_one({
        "patientId": patient["patientId"],
        "date": day.isoformat(),
        "time": time_text,
        "status": "scheduled",
    })
    if clash:
        return None, err("The patient already has an appointment at that time", 409)

    appointment = {
        "patientId": patient["patientId"],
        "patientName": f"{patient.get('firstName', '')} {patient.get('lastName', '')}".strip(),
        "doctorId": str(doctor["_id"]),
        "doctorName": doctor["name"],
        "department": doctor["department"],
        "date": day.isoformat(),
        "time": time_text,
        "reason": str(reason or "").strip()[:500],
        "status": "scheduled",
        "bookedBy": booked_by,
        "createdAt": utc_now(),
    }
    try:
        appointment["_id"] = appointments.insert_one(appointment).inserted_id
    except DuplicateKeyError:
        return None, err("That time was just taken. Please choose another.", 409)
    return appointment, None


def save_upload(upload):
    """Validate and store an uploaded file. Returns (file_info, error_text)."""
    extension = os.path.splitext(upload.filename)[1].lower()
    if extension not in ALLOWED_UPLOADS:
        return None, "Upload a PDF, PNG or JPG file"

    header = upload.stream.read(8)
    upload.stream.seek(0)
    if not header.startswith(FILE_SIGNATURES[extension]):
        return None, "The file content does not match its type"

    os.makedirs(UPLOAD_DIR, exist_ok=True)
    stored_name = f"{uuid.uuid4().hex}{extension}"
    upload.save(os.path.join(UPLOAD_DIR, stored_name))
    return {
        "storedName": stored_name,
        "originalName": secure_filename(upload.filename) or f"result{extension}",
        "contentType": ALLOWED_UPLOADS[extension],
    }, None


def deliver_reset_code(email, code):
    """Email the code if SMTP_* settings exist; otherwise print it (development)."""
    host = os.environ.get("SMTP_HOST")
    if not host:
        current_app.logger.warning("[DEV] Password reset code for %s is %s", email, code)
        return

    message = EmailMessage()
    message["Subject"] = "Your MediCare password reset code"
    message["From"] = os.environ.get("SMTP_FROM", os.environ["SMTP_USER"])
    message["To"] = email
    message.set_content(
        f"Your MediCare password reset code is {code}.\n"
        f"It expires in {RESET_CODE_MINUTES} minutes. "
        "If you did not ask for this, you can ignore this email."
    )
    with smtplib.SMTP(host, int(os.environ.get("SMTP_PORT", 587))) as server:
        server.starttls()
        server.login(os.environ["SMTP_USER"], os.environ["SMTP_PASSWORD"])
        server.send_message(message)


# ------------------------------------------------------------ sign in

def _sign_in(role):
    data = request.get_json(silent=True) or {}
    identifier = str(data.get("identifier", "")).strip()
    password = str(data.get("password", ""))
    if not identifier or not password:
        return err("Enter your email or username and your password")

    user = _collection(role).find_one(
        {"$or": [{"email": identifier.lower()}, {"username": identifier}]}
    )
    if not user or not check_password_hash(user["password"], password):
        return err("Incorrect email, username or password", 401)

    return jsonify({"token": make_token(user["_id"], role), role: public(user)})


@api.post("/login-patient")
def login_patient():
    return _sign_in("patient")


@api.post("/doctor/login")
def login_doctor():
    return _sign_in("doctor")


# ------------------------------------------------------ password reset

@api.post("/forgot-password")
def forgot_password():
    data = request.get_json(silent=True) or {}
    role = data.get("role") if data.get("role") in ("patient", "doctor") else "patient"
    email = str(data.get("identifier", "")).strip().lower()
    if not email:
        return err("Enter your email address")

    user = _collection(role).find_one({"email": email})
    if user:
        code = f"{secrets.randbelow(1_000_000):06d}"
        resets.replace_one(
            {"userId": user["_id"], "role": role},
            {
                "userId": user["_id"],
                "role": role,
                "codeHash": generate_password_hash(code),
                "expiresAt": utc_now() + timedelta(minutes=RESET_CODE_MINUTES),
                "attempts": 0,
            },
            upsert=True,
        )
        try:
            deliver_reset_code(user["email"], code)
        except Exception:
            current_app.logger.exception("Could not send the reset email")

    # Same answer whether or not the email exists, so accounts can't be probed
    return jsonify({
        "message": f"If that email is registered, a 6-digit code has been sent. "
                   f"It expires in {RESET_CODE_MINUTES} minutes."
    })


@api.post("/reset-password")
def reset_password():
    data = request.get_json(silent=True) or {}
    role = data.get("role") if data.get("role") in ("patient", "doctor") else "patient"
    email = str(data.get("identifier", "")).strip().lower()
    code = str(data.get("code", "")).strip()
    new_password = str(data.get("newPassword", ""))

    if new_password != str(data.get("confirmPassword", "")):
        return err("Passwords do not match")
    if len(new_password) < MIN_PASSWORD_LENGTH:
        return err(f"Password must be at least {MIN_PASSWORD_LENGTH} characters")

    invalid = err("That code is invalid or has expired. Request a new one.")
    user = _collection(role).find_one({"email": email})
    reset = resets.find_one({"userId": user["_id"], "role": role}) if user else None
    if not reset:
        return invalid

    expires = reset["expiresAt"]
    if expires.tzinfo is None:
        expires = expires.replace(tzinfo=timezone.utc)
    if expires < utc_now() or reset["attempts"] >= MAX_RESET_ATTEMPTS:
        resets.delete_one({"_id": reset["_id"]})
        return invalid
    if not check_password_hash(reset["codeHash"], code):
        resets.update_one({"_id": reset["_id"]}, {"$inc": {"attempts": 1}})
        return invalid

    _collection(role).update_one(
        {"_id": user["_id"]},
        {"$set": {"password": generate_password_hash(new_password),
                  "passwordChangedAt": utc_now()}},
    )
    resets.delete_one({"_id": reset["_id"]})
    return jsonify({"message": "Password updated. You can now sign in."})


# ------------------------------------------------- shared (both roles)

@api.get("/departments")
@auth_required("patient", "doctor")
def list_departments():
    counts = {
        row["_id"]: row["n"]
        for row in doctors.aggregate([{"$group": {"_id": "$department", "n": {"$sum": 1}}}])
    }
    return jsonify({
        "departments": [{"name": d, "doctorCount": counts.get(d, 0)} for d in DEPARTMENTS]
    })


@api.get("/doctors")
@auth_required("patient", "doctor")
def list_doctors():
    department = request.args.get("department", "")
    found = doctors.find({"department": department}).sort("name", 1)
    return jsonify({
        "doctors": [
            {
                "id": str(d["_id"]),
                "name": d["name"],
                "department": d["department"],
                "workingDays": d.get("workingDays", DEFAULT_WORKING_DAYS),
                "startTime": d.get("startTime", "09:00"),
                "endTime": d.get("endTime", "16:30"),
            }
            for d in found
        ]
    })


@api.get("/doctors/<doctor_id>/slots")
@auth_required("patient", "doctor")
def doctor_slots(doctor_id):
    doctor = doctors.find_one({"_id": to_object_id(doctor_id)})
    if not doctor:
        return err("Doctor not found", 404)
    day = parse_date(request.args.get("date"))
    if not day:
        return err("Choose a valid date")
    return jsonify({"date": day.isoformat(), "slots": available_slots(doctor, day)})


@api.post("/appointments/<appointment_id>/cancel")
@auth_required("patient", "doctor")
def cancel_appointment(appointment_id):
    query = {"_id": to_object_id(appointment_id), "status": "scheduled"}
    if g.role == "patient":
        query["patientId"] = g.user["patientId"]
    else:
        query["doctorId"] = str(g.user["_id"])

    updated = appointments.find_one_and_update(
        query,
        {"$set": {"status": "cancelled", "cancelledBy": g.role, "cancelledAt": utc_now()}},
        return_document=ReturnDocument.AFTER,
    )
    if not updated:
        return err("Appointment not found or already closed", 404)
    return jsonify({"appointment": public(updated)})


@api.get("/records/<record_id>/file")
@auth_required("patient", "doctor")
def record_file(record_id):
    record = records.find_one({"_id": to_object_id(record_id)})
    if not record or not record.get("file"):
        return err("File not found", 404)
    if g.role == "patient" and record["patientId"] != g.user["patientId"]:
        return err("File not found", 404)

    info = record["file"]
    response = send_from_directory(
        UPLOAD_DIR,
        info["storedName"],
        mimetype=info["contentType"],
        download_name=info["originalName"],
    )
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


# ------------------------------------------------------------- patient

@api.get("/patient/me")
@auth_required("patient")
def patient_me():
    return jsonify({"patient": public(g.user)})


@api.get("/patient/appointments")
@auth_required("patient")
def patient_appointments():
    found = appointments.find({"patientId": g.user["patientId"]}).sort(
        [("date", 1), ("time", 1)]
    )
    return jsonify({"appointments": [public(a) for a in found]})


@api.get("/patient/records")
@auth_required("patient")
def patient_records():
    found = records.find({"patientId": g.user["patientId"]}).sort("createdAt", -1)
    return jsonify({"records": [public(r) for r in found]})


@api.post("/appointments")
@auth_required("patient")
def book_appointment():
    data = request.get_json(silent=True) or {}
    doctor = doctors.find_one({"_id": to_object_id(data.get("doctorId"))})
    if not doctor:
        return err("Choose a doctor", 404)

    appointment, error = create_appointment(
        g.user, doctor, data.get("date"), data.get("time"), data.get("reason"), "patient"
    )
    if error:
        return error
    return jsonify({"appointment": public(appointment)}), 201


# -------------------------------------------------------------- doctor

@api.get("/doctor/me")
@auth_required("doctor")
def doctor_me():
    return jsonify({"doctor": public(g.user)})


@api.get("/doctor/patients/search")
@auth_required("doctor")
def search_patient():
    patient = find_patient(request.args.get("patientId"))
    if not patient:
        return err("No patient found with that ID", 404)

    patient_id = patient["patientId"]
    return jsonify({
        "patient": public(patient),
        "records": [
            public(r) for r in records.find({"patientId": patient_id}).sort("createdAt", -1)
        ],
        "appointments": [
            public(a)
            for a in appointments.find({"patientId": patient_id}).sort(
                [("date", -1), ("time", -1)]
            )
        ],
    })


@api.put("/doctor/patient")
@auth_required("doctor")
def update_patient():
    data = request.get_json(silent=True) or {}
    patient = find_patient(data.get("patientId"))
    if not patient:
        return err("No patient found with that ID", 404)

    updates = data.get("updates")
    if not isinstance(updates, dict):
        return err("Invalid request data")

    changes = {}
    for key in PATIENT_EDITABLE_FIELDS:
        if key not in updates:
            continue
        if not isinstance(updates[key], str):
            return err(f"{key} must be text")
        changes[key] = updates[key].strip()[:1000]

    for required in ("firstName", "lastName"):
        if required in changes and not changes[required]:
            return err("First and last name cannot be empty")
    if not changes:
        return err("There is nothing to update")

    changes["updatedAt"] = utc_now()
    changes["updatedBy"] = g.user["name"]
    updated = patients.find_one_and_update(
        {"_id": patient["_id"]}, {"$set": changes}, return_document=ReturnDocument.AFTER
    )
    return jsonify({"patient": public(updated)})


@api.post("/doctor/records")
@auth_required("doctor")
def add_record():
    form = request.form
    kind = form.get("type")
    if kind not in ("prescription", "test_result"):
        return err("Choose a record type")

    patient = find_patient(form.get("patientId"))
    if not patient:
        return err("No patient found with that ID", 404)

    record = {
        "patientId": patient["patientId"],
        "type": kind,
        "title": form.get("title", "").strip()[:150],
        "notes": form.get("notes", "").strip()[:2000],
        "doctorId": str(g.user["_id"]),
        "doctorName": g.user["name"],
        "department": g.user["department"],
        "createdAt": utc_now(),
    }

    if kind == "prescription":
        try:
            raw_items = json.loads(form.get("items", "[]"))
        except ValueError:
            return err("Invalid medication list")
        items = []
        for raw in raw_items if isinstance(raw_items, list) else []:
            if not isinstance(raw, dict):
                continue
            row = {k: str(raw.get(k, "")).strip()[:100]
                   for k in ("drug", "dose", "frequency", "duration")}
            if row["drug"]:
                items.append(row)
        if not items:
            return err("Add at least one medication")
        record["items"] = items
        record["title"] = record["title"] or "Prescription"
    else:
        if not record["title"]:
            return err("Enter the name of the test")
        upload = request.files.get("file")
        if not upload or not upload.filename:
            return err("Attach the test result file")
        file_info, problem = save_upload(upload)
        if problem:
            return err(problem)
        record["file"] = file_info

    record["_id"] = records.insert_one(record).inserted_id
    return jsonify({"record": public(record)}), 201


@api.post("/doctor/appointments")
@auth_required("doctor")
def doctor_set_appointment():
    data = request.get_json(silent=True) or {}
    patient = find_patient(data.get("patientId"))
    if not patient:
        return err("No patient found with that ID", 404)

    appointment, error = create_appointment(
        patient, g.user, data.get("date"), data.get("time"), data.get("reason"), "doctor"
    )
    if error:
        return error
    return jsonify({"appointment": public(appointment)}), 201


@api.get("/doctor/appointments")
@auth_required("doctor")
def doctor_appointments():
    query = {"doctorId": str(g.user["_id"])}
    today = datetime.now(HOSPITAL_TZ).date()
    if request.args.get("upcoming"):
        query.update({"status": "scheduled", "date": {"$gte": today.isoformat()}})
    else:
        day = parse_date(request.args.get("date")) or today
        query["date"] = day.isoformat()

    found = appointments.find(query).sort([("date", 1), ("time", 1)])
    return jsonify({"appointments": [public(a) for a in found]})


@api.post("/doctor/appointments/<appointment_id>/complete")
@auth_required("doctor")
def complete_appointment(appointment_id):
    updated = appointments.find_one_and_update(
        {"_id": to_object_id(appointment_id), "doctorId": str(g.user["_id"]),
         "status": "scheduled"},
        {"$set": {"status": "completed", "completedAt": utc_now()}},
        return_document=ReturnDocument.AFTER,
    )
    if not updated:
        return err("Appointment not found or already closed", 404)
    return jsonify({"appointment": public(updated)})

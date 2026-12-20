import os
from flask import Flask, request, send_from_directory, jsonify
from mongodb import get_connection
from werkzeug.security import generate_password_hash
from datetime import datetime, timezone
from flask_cors import CORS
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError

from hospital_api import init_api, PATIENT_EDITABLE_FIELDS, MIN_PASSWORD_LENGTH


app = Flask(__name__)
CORS(app)

# Signs the login tokens. Set a long random SECRET_KEY in your environment
# for anything other than local development.
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-only-change-me")
if app.config["SECRET_KEY"] == "dev-only-change-me":
    app.logger.warning("SECRET_KEY is not set. Using an insecure development key.")

# Reject uploads larger than 10 MB
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024


@app.errorhandler(413)
def file_too_large(_error):
    return jsonify({"message": "File is too large. The limit is 10 MB."}), 413


# Connect to MongoDB
db = get_connection()

# Patients collection
Hospital_collection = db["hospital"]


# Create unique indexes to prevent duplicate accounts
Hospital_collection.create_index("email", unique=True)
Hospital_collection.create_index("username", unique=True)
Hospital_collection.create_index("patientId", unique=True)

# Separate collection for generating sequential patient IDs
Counters_collection = db["counters"]

# Patient/doctor sign-in, booking, records and password reset
init_api(app, db, Hospital_collection)


FRONTEND_FOLDER = os.path.join(
    os.path.dirname(__file__),
    "frontend",
    "dist"
)

@app.route("/")
def home():
    return send_from_directory(FRONTEND_FOLDER, "index.html")


@app.route("/assets/<path:filename>")
def assets(filename):
    return send_from_directory(
        os.path.join(FRONTEND_FOLDER, "assets"),
        filename
    )

@app.route("/images/<path:filename>")
def images(filename):
    return send_from_directory(
        os.path.join(FRONTEND_FOLDER, "images"),
        filename
    )


@app.route('/register-patient', methods=['POST'])
def register_patient():

    # 1. Receive data from React
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"message": "Invalid request data"}), 400

    # 2. Check required fields
    required_fields = [
        "firstName",
        "lastName",
        "email",
        "username",
        "password",
        "confirmPassword"
    ]

    for field in required_fields:
        if not str(data.get(field, "")).strip():
            return jsonify({
                "message": f"{field} is required"
            }), 400

    # 3. Check whether passwords match
    if data["password"] != data["confirmPassword"]:
        return jsonify({
            "message": "Passwords do not match"
        }), 400

    if len(str(data["password"])) < MIN_PASSWORD_LENGTH:
        return jsonify({
            "message": f"Password must be at least {MIN_PASSWORD_LENGTH} characters"
        }), 400

    # 4. Normalize email and username
    email = str(data["email"]).strip().lower()
    username = str(data["username"]).strip()

    # 5. Check for existing email or username
    existing_patient = Hospital_collection.find_one({
        "$or": [
            {"email": email},
            {"username": username}
        ]
    })

    if existing_patient:
        if existing_patient.get("email") == email:
            return jsonify({
                "message": "Email already registered"
            }), 409

        if existing_patient.get("username") == username:
            return jsonify({
                "message": "Username already taken"
            }), 409

    # 6. Generate sequential patient ID
    counter = Counters_collection.find_one_and_update(
        {"_id": "patient_id"},
        {"$inc": {"sequence": 1}},
        upsert=True,
        return_document=ReturnDocument.AFTER
    )

    patient_id = f"Medi/{counter['sequence']:04d}"

    # 7. Prepare patient information.
    # Only known profile fields are kept, so a client can't inject extra
    # fields (for example an admin flag) into the database.
    patient_data = {
        key: data[key].strip()[:1000]
        for key in PATIENT_EDITABLE_FIELDS
        if isinstance(data.get(key), str)
    }

    # 8. Add normalized and protected information
    patient_data["email"] = email
    patient_data["username"] = username
    patient_data["password"] = generate_password_hash(data["password"])

    patient_data["patientId"] = patient_id
    patient_data["createdAt"] = datetime.now(timezone.utc)

    # 9. Save to MongoDB
    try:
        result = Hospital_collection.insert_one(patient_data)

        return jsonify({
            "message": "Patient registered successfully",
            "patientId": patient_id,
            "databaseId": str(result.inserted_id)
        }), 201

    except DuplicateKeyError:
        return jsonify({
            "message": "Email, username or patient ID already exists"
        }), 409

    except Exception:
        app.logger.exception("Patient registration failed")
        return jsonify({
            "message": "Unable to register patient"
        }), 500


# Lets React Router pages (/patient/dashboard, /Staff/signin ...) load when
# the built frontend is served by Flask. Keep this last.
@app.route("/<path:path>")
def frontend_routes(path):
    requested = os.path.join(FRONTEND_FOLDER, path)
    if os.path.isfile(requested):
        return send_from_directory(FRONTEND_FOLDER, path)
    return send_from_directory(FRONTEND_FOLDER, "index.html")


if __name__ == "__main__":
    app.run(debug=True)

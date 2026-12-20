"""Create doctor accounts, one per department.

Run once from the backend folder:   python seed_doctors.py

The names below are samples. Replace them with your real doctors before
you run it. Each new account gets a random password that is printed once
(only the hash is stored). Doctors that already exist are skipped, so it
is safe to add rows and run the script again.
"""

import secrets
from datetime import datetime, timezone

from werkzeug.security import generate_password_hash

from hospital_api import DEPARTMENTS
from mongodb import get_connection

# (department, display name, username, working days: 0 = Monday ... 6 = Sunday)
DOCTORS = [
    ("General Medicine", "Dr. Adaeze Okafor", "dr.okafor", [0, 1, 2, 3, 4, 5]),
    ("Cardiology", "Dr. Tunde Bakare", "dr.bakare", [0, 2, 4]),
    ("Paediatrics", "Dr. Funmi Adeyemi", "dr.adeyemi", [0, 1, 2, 3, 4, 5]),
    ("Obstetrics & Gynaecology", "Dr. Ngozi Eze", "dr.eze", [0, 1, 3, 4]),
    ("Orthopaedics", "Dr. Ibrahim Musa", "dr.musa", [1, 3]),
    ("Dermatology", "Dr. Kemi Balogun", "dr.balogun", [0, 2, 4]),
    ("Ear, Nose & Throat", "Dr. Chidi Nwosu", "dr.nwosu", [1, 2, 3]),
    ("Ophthalmology", "Dr. Halima Sani", "dr.sani", [0, 1, 3]),
    ("Dentistry", "Dr. Segun Ajayi", "dr.ajayi", [0, 1, 2, 3, 4]),
    ("Neurology", "Dr. Amaka Obi", "dr.obi", [2, 4]),
    ("Psychiatry", "Dr. Femi Ogunleye", "dr.ogunleye", [0, 1, 3]),
    ("Surgery", "Dr. Yusuf Danjuma", "dr.danjuma", [0, 2, 3]),
    ("Urology", "Dr. Bisi Olatunji", "dr.olatunji", [1, 4]),
    ("Physiotherapy", "Dr. Efe Omoregie", "dr.omoregie", [0, 1, 2, 3, 4]),
]

db = get_connection()
doctors = db["doctors"]
doctors.create_index("username", unique=True)
doctors.create_index("email", unique=True)

created = []
for department, name, username, working_days in DOCTORS:
    if department not in DEPARTMENTS:
        raise SystemExit(f"Unknown department: {department}")
    if doctors.find_one({"username": username}):
        continue

    password = secrets.token_urlsafe(9)
    doctors.insert_one({
        "name": name,
        "username": username,
        # Placeholder address. Use the doctor's real email so password reset works.
        "email": f"{username}@medicare.example",
        "password": generate_password_hash(password),
        "department": department,
        "workingDays": working_days,
        "startTime": "09:00",
        "endTime": "16:30",
        "slotMinutes": 30,
        "createdAt": datetime.now(timezone.utc),
    })
    created.append((name, username, password))

if created:
    print("\nNew doctor accounts (save these passwords now, they are not stored):\n")
    for name, username, password in created:
        print(f"  {name:<24} username: {username:<14} password: {password}")
    print()
else:
    print("No new doctors to add.")

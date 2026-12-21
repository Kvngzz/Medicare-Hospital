import os
from pymongo import MongoClient

def get_connection():
    client = MongoClient(os.environ.get("MONGODB_URI", "mongodb://localhost:27017/"))
    return client["Hospital_db"]

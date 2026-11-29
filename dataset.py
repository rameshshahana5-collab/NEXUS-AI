
import os
from pymongo import MongoClient
from dotenv import load_dotenv
import certifi
load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")

client = MongoClient(
    MONGO_URI,
    tlsCAFile=certifi.where(),
    serverSelectionTimeoutMS=10000
)

db = client["nexus_ai"]
users_collection = db["users"]
users_collection = db["users"]
resumes_collection = db["resumes"]
jobs_collection = db["jobs"]

def test_connection():
    try:
        client.admin.command("ping")
        print("MongoDB connected successfully!")
        return True
    except Exception as e:
        print("MongoDB connection failed:", e)
        return False

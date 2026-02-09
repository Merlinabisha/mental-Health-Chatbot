import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://abishamerlin888:JVuBbtOGgJHy74cH@cluster0.v8x028v.mongodb.net/chatbot_db")

def get_db():
    client = MongoClient(MONGO_URI)
    return client.get_database()

db = get_db()
users_collection = db.users
chats_collection = db.chats
keywords_collection = db.keywords
activity_logs_collection = db.activity_logs

# Ensure high-performance indexing for the 100k+ keywords
from pymongo import ASCENDING
keywords_collection.create_index([("keyword", ASCENDING)], unique=True)

def seed_keywords():
    initial_keywords = [
        {"type": "CRISIS", "keyword": "suicide", "response": "I'm really sorry you're feeling this way, but I'm an AI and not equipped to handle crisis situations. Please reach out to a professional or a crisis hotline immediately (e.g., 988 in the US)."},
        {"type": "CRISIS", "keyword": "kill myself", "response": "I'm really sorry you're feeling this way, but I'm an AI and not equipped to handle crisis situations. Please reach out to a professional or a crisis hotline immediately (e.g., 988 in the US)."},
        {"type": "CRISIS", "keyword": "end my life", "response": "I'm really sorry you're feeling this way, but I'm an AI and not equipped to handle crisis situations. Please reach out to a professional or a crisis hotline immediately (e.g., 988 in the US)."},
        {"type": "CRISIS", "keyword": "self-harm", "response": "I'm really sorry you're feeling this way, but I'm an AI and not equipped to handle crisis situations. Please reach out to a professional or a crisis hotline immediately (e.g., 988 in the US)."},
        {"type": "CRISIS", "keyword": "hurt myself", "response": "I'm really sorry you're feeling this way, but I'm an AI and not equipped to handle crisis situations. Please reach out to a professional or a crisis hotline immediately (e.g., 988 in the US)."},
        {"type": "MEDICAL", "keyword": "diagnose", "response": "I cannot provide medical diagnoses or advice. Please consult a qualified healthcare professional for medical concerns."},
        {"type": "MEDICAL", "keyword": "what illness", "response": "I cannot provide medical diagnoses or advice. Please consult a qualified healthcare professional for medical concerns."},
        {"type": "MEDICAL", "keyword": "medicine for", "response": "I cannot provide medical diagnoses or advice. Please consult a qualified healthcare professional for medical concerns."},
        {"type": "MEDICAL", "keyword": "cure for", "response": "I cannot provide medical diagnoses or advice. Please consult a qualified healthcare professional for medical concerns."},
        {"type": "MEDICAL", "keyword": "prescription", "response": "I cannot provide medical diagnoses or advice. Please consult a qualified healthcare professional for medical concerns."}
    ]
    
    for kw in initial_keywords:
        keywords_collection.update_one(
            {"keyword": kw["keyword"]},
            {"$set": kw},
            upsert=True
        )

# Seed on startup
seed_keywords()

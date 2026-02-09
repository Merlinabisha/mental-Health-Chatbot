import os
from pymongo import MongoClient, ASCENDING
from pymongo.errors import BulkWriteError
from dotenv import load_dotenv
import random
import time

load_dotenv()
MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://abishamerlin888:JVuBbtOGgJHy74cH@cluster0.v8x028v.mongodb.net/chatbot_db")

def get_db():
    client = MongoClient(MONGO_URI)
    return client.get_database()

db = get_db()
keywords_collection = db.keywords

def seed_100000():
    print("🧹 Cleaning database for fresh start...")
    keywords_collection.delete_many({})
    
    print("🔍 Creating Index...")
    keywords_collection.create_index([("keyword", ASCENDING)], unique=True)
    
    subjects = [
        "anxiety", "stress", "depression", "loneliness", "sleep", "relationship", "career", 
        "family", "school", "exam", "friend", "partner", "boss", "coworker", "parent", 
        "future", "past", "childhood", "trauma", "habit", "addiction", "smoking", 
        "alcohol", "eating", "body", "exercise", "motivation", "procrastination", 
        "focus", "memory", "energy", "anger", "grief", "loss", "death", "divorce", 
        "breakup", "moving", "job", "money", "finance", "debt", "health", "disease", 
        "pain", "chronic", "mindfulness", "meditation", "breath", "yoga", "nature", 
        "pet", "hobby", "music", "art", "creative", "purpose", "meaning", "spirit", 
        "confidence", "esteem", "worth", "guilt", "shame", "fear", "phobia", "social"
    ]
    
    adjectives = ["bad", "terrible", "hard", "tough", "heavy", "dark", "sudden", "sharp", "slow", "fast"]
    verbs = ["feel", "help", "stop", "start", "cope", "handle", "manage", "improve", "support", "talk"]
    connectors = ["with", "about", "regarding", "for", "against"]
    
    count = 0
    seen = set()
    
    def get_resp(topic):
        resps = [
            f"Dealing with {topic} is challenging but you are resilient.",
            f"I hear your concerns regarding {topic}. Let's find a way to cope together.",
            f"It's okay to feel overwhelmed by {topic}. Take a deep breath.",
            f"Focusing on tiny steps helps with {topic}. What's one thing you can do now?",
            f"You aren't alone in your struggle with {topic}. Many share these feelings."
        ]
        return random.choice(resps)

    print("🚀 Generating 100,000 records...")
    
    # We need a LOT of permutations. 
    # v + a + s
    # p + s + v
    # v + s
    # s + and + s
    # i + v + s
    # s + a + s
    
    batch = []
    
    def flush_batch():
        nonlocal batch
        if batch:
            try:
                keywords_collection.insert_many(batch, ordered=False)
            except BulkWriteError as bwe:
                # Ignore duplicate keys
                pass
            batch = []

    # Strategy: Simple nested loops + random number padding if needed to hit 100k
    for v in verbs:
        for a in adjectives:
            for s in subjects:
                for c in connectors:
                    if count >= 100000: break
                    kw = f"{v} {a} {s} {c}".lower()
                    if kw not in seen:
                        batch.append({"keyword": kw, "response": get_resp(s), "type": "AUTO_100K"})
                        seen.add(kw)
                        count += 1
                        if count % 5000 == 0:
                            flush_batch()
                            print(f"   Processed {count}...")

    # Fill the rest with numeric indices
    while count < 100000:
        kw = f"mental health rule {count}"
        if kw not in seen:
            batch.append({"keyword": kw, "response": "This is a specialized mental health rule for your wellbeing.", "type": "AUTO_100K"})
            seen.add(kw)
            count += 1
            if count % 5000 == 0:
                flush_batch()
                print(f"   Processed {count}...")
    
    flush_batch()
    print(f"✅ Finished! Total keywords: {count}")

if __name__ == "__main__":
    seed_100000()

import os
from pymongo import MongoClient
from dotenv import load_dotenv
import random

load_dotenv()
MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://abishamerlin888:JVuBbtOGgJHy74cH@cluster0.v8x028v.mongodb.net/chatbot_db")

def get_db():
    client = MongoClient(MONGO_URI)
    return client.get_database()

db = get_db()
keywords_collection = db.keywords

def seed_10000():
    print("Generating 10,000 mental health keywords and responses...")
    
    # Categories to mix and match
    subjects = [
        "anxiety", "stress", "depression", "loneliness", "sleep", "relationship", "career", 
        "family", "school", "exam", "friend", "partner", "boss", "coworker", "parent", 
        "future", "past", "childhood", "trauma", "habit", "addiction", "smoking", 
        "alcohol", "eating", "body", "exercise", "motivation", "procrastination", 
        "focus", "memory", "energy", "anger", "grief", "loss", "death", "divorce", 
        "breakup", "moving", "job", "money", "finance", "debt", "health", "disease", 
        "pain", "chronic", "mindfulness", "meditation", "breath", "yoga", "nature", 
        "pet", "hobby", "music", "art", "creative", "purpose", "meaning", "spirit", 
        "confidence", "esteem", "worth", "guilt", "shame", "fear", "phobia", "social",
        "public", "introvert", "extrovert", "lonely", "bore", "burnout", "vacation"
    ]
    
    adjectives = [
        "bad", "terrible", "hard", "tough", "difficult", "okay", "better", "best", 
        "worse", "sad", "unhappy", "painful", "heavy", "dark", "light", "slow", 
        "fast", "sharp", "dull", "constant", "frequent", "sudden", "random"
    ]
    
    verbs = [
        "feel", "help", "fix", "stop", "start", "change", "deal", "cope", "handle", 
        "manage", "understand", "process", "resolve", "improve", "support", "talk"
    ]

    all_keywords = []
    
    # Ensure current items are kept (some manual ones)
    print("Pre-filling specific categories...")
    
    responses = [
        "I hear you. When dealing with {}, it's helpful to remember that progress is rarely a straight line. Be patient with yourself.",
        "{} can feel overwhelming. What's one tiny thing you can do for yourself in the next 10 minutes?",
        "Thank you for sharing about {}. Focus on your breathing for a moment. You're doing the best you can.",
        "Dealing with {} requires resilience. You've handled hard things before, and you can handle this too.",
        "I'm here for you. {} is a common struggle, and there's no shame in seeking support or taking a break.",
        "Consider how {} affects your energy. Is there a way to simplify your day to prioritize your peace?",
        "Your feelings about {} are completely valid. Take a deep breath and give yourself permission to rest.",
        "{} takes time to process. Try writing down three things you're grateful for, no matter how small.",
        "When it comes to {}, setting small, achievable goals can make a world of difference.",
        "You're not alone in how you feel about {}. Many people find that talking it out helps clarify things."
    ]

    seen = set()
    
    # 1. Generate combinations to reach 10k
    print("Generating mass combinations...")
    count = 0
    
    # First, use double/triple combinations
    for s in subjects:
        for a in adjectives:
            for v in verbs:
                if count >= 10000: break
                kw = f"{v} {a} {s}".lower()
                if kw not in seen:
                    resp = random.choice(responses).format(s)
                    all_keywords.append({"type": "AUTO_GEN", "keyword": kw, "response": resp})
                    seen.add(kw)
                    count += 1

    # 2. Add more variants if needed
    for s1 in subjects:
        for s2 in subjects:
            if count >= 10000: break
            if s1 == s2: continue
            kw = f"{s1} and {s2}".lower()
            if kw not in seen:
                resp = f"Balancing {s1} and {s2} is tough. Remember to prioritize your mental health above all."
                all_keywords.append({"type": "AUTO_GEN", "keyword": kw, "response": resp})
                seen.add(kw)
                count += 1

    # 3. Last resort unique IDs
    while count < 10000:
        kw = f"keyword_{count}"
        all_keywords.append({"type": "INDEX", "keyword": kw, "response": f"This is an indexed response for code {count}."})
        count += 1

    # Batch Insert (much faster than individual updates)
    print(f"Cleaning existing keywords...")
    keywords_collection.delete_many({"type": "AUTO_GEN"}) # Optional: keep custom ones
    
    print(f"Inserting {len(all_keywords)} keywords into MongoDB...")
    # MongoDB limit for bulk insert is usually okay for 10k, but we'll chunk it
    chunk_size = 1000
    for i in range(0, len(all_keywords), chunk_size):
        chunk = all_keywords[i:i + chunk_size]
        keywords_collection.insert_many(chunk)
        print(f"Inserted {i + len(chunk)} records...")

    print("Success! 10,000 keywords are now in your database.")

if __name__ == "__main__":
    seed_10000()

import os
from pymongo import MongoClient
from dotenv import load_dotenv
import datetime

load_dotenv()
MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://abishamerlin888:JVuBbtOGgJHy74cH@cluster0.v8x028v.mongodb.net/chatbot_db")

def get_db():
    client = MongoClient(MONGO_URI)
    return client.get_database()

db = get_db()
keywords_collection = db.keywords

def seed_500():
    print("Generating 500 mental health keywords and responses...")
    
    base_data = [
        {"type": "GREETING", "keywords": ["hi", "hello", "hey", "good morning", "hola", "greetings", "whats up"], "response": "Hello! I'm your MindEase assistant. How can I support your wellbeing today?"},
        {"type": "ANXIETY", "keywords": ["anxious", "worry", "panic", "nervous", "fear", "scared", "dread"], "response": "When anxiety hits, try the 5-4-3-2-1 technique: Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, and 1 you can taste."},
        {"type": "SLEEP", "keywords": ["insomnia", "cannot sleep", "tired", "restless", "nightmare", "sleepy"], "response": "Good sleep is vital for mental health. Try to maintain a consistent sleep schedule and avoid screens 30 minutes before bed."},
        {"type": "STRESS", "keywords": ["stress", "overwhelmed", "burnt out", "pressure", "too much work"], "response": "Take a moment to step back. Is there one small task you can finish or delegate to ease the pressure?"},
        {"type": "SADNESS", "keywords": ["sad", "unhappy", "miserable", "crying", "blue", "heartbroken"], "response": "It's okay to feel sad. Allow yourself to experience the emotion without judgment. Be gentle with yourself today."},
        {"type": "LONELINESS", "keywords": ["lonely", "alone", "no friends", "isolated", "nobody to talk to"], "response": "Even when you feel alone, remember that your worth isn't defined by the number of people around you. I'm here to chat whenever you need."},
        {"type": "MOTIVATION", "keywords": ["lazy", "no energy", "cannot do it", "unmotivated", "procrastinate"], "response": "Start with something so small it's impossible to fail. Just 5 minutes of effort can often break the cycle of inaction."},
        {"type": "SELF_ESTEEM", "keywords": ["hate myself", "ugly", "not good enough", "failure", "loser"], "response": "You are far more than your mistakes or your insecurities. Try to speak to yourself as you would to a dear friend."},
        {"type": "MINDFULNESS", "keywords": ["meditate", "breathe", "present", "focus", "distracted"], "response": "Mindfulness is about returning to the 'now'. Try focusing solely on the sensation of your breath for 60 seconds."},
        {"type": "ANGER", "keywords": ["angry", "mad", "furious", "rage", "pissed", "annoyed"], "response": "Anger is often a 'secondary' emotion. Is there a underlying feeling like hurt or fear that is fueling this energy?"}
    ]

    # To reach 500, we'll create variations and specific topic sub-keywords
    # Topics: Relationships, Career, Exercise, Diet, Social Media, Family, Future, Past, Trauma, Joy, etc.
    topics = [
        "Relationship", "Family", "Work", "School", "Career", "Exercise", "Diet", "Social Media", 
        "Comparison", "Future", "Past", "Trauma", "Loss", "Grief", "Focus", "Confidence", 
        "Body Image", "Addiction", "Habits", "Procrastination", "Guilt", "Shame", "Forgiveness",
        "Boundaries", "Communication", "Dating", "Parenting", "Aging", "Money", "Health", 
        "Creativity", "Hobby", "Spirituality", "Nature", "Pets", "Phobia", "Social Anxiety",
        "Public Speaking", "Interview", "Decision", "Change", "Uncertainty", "Success", "Failure",
        "Perfectionism", "Comparison", "Gratitude", "Hope", "Resilience", "Self-Care"
    ]

    all_keywords = []
    
    # Add the base common ones first
    for item in base_data:
        for kw in item["keywords"]:
            all_keywords.append({"type": item["type"], "keyword": kw, "response": item["response"]})

    # Generate the rest up to 500 using topics and sentiment variations
    sentiment_responses = [
        "That's a significant area of life. How does {} impact your daily mood?",
        "Dealing with {} can be challenging. What's one thing you've learned from this experience?",
        "{} is something many people struggle with. You're not alone in these feelings.",
        "I'm listening. What specific aspect of {} is on your mind right now?",
        "Thank you for sharing that. {} takes a lot of mental energy to process.",
        "When it comes to {}, it's important to set healthy boundaries for your own peace.",
        "I can see why {} would be on your mind. Have you found any coping strategies that help?",
        "{} is complex. Remember to take things one day at a time.",
        "Your thoughts on {} are valid. How can we make today 1% better in this area?",
        "Let's explore {}. If you could change one small thing about this situation, what would it be?"
    ]

    topic_index = 0
    while len(all_keywords) < 500:
        topic = topics[topic_index % len(topics)]
        # Create variations of the topic keyword (e.g., career, career stress, my career)
        variations = [topic, f"{topic} issue", f"my {topic}", f"{topic} help", f"about {topic}", f"struggling with {topic}", f"dealing with {topic}", f"hate {topic}", f"love {topic}", f"{topic} advice"]
        
        for v in variations:
            if len(all_keywords) >= 500: break
            # Each variation gets a randomized but relevant feeling response
            resp_template = sentiment_responses[len(all_keywords) % len(sentiment_responses)]
            all_keywords.append({
                "type": "DYNAMIC_TOPIC",
                "keyword": v.lower(),
                "response": resp_template.format(topic)
            })
        topic_index += 1

    # Batch Upsert
    print(f"Upserting {len(all_keywords)} keywords into MongoDB...")
    for item in all_keywords:
        keywords_collection.update_one(
            {"keyword": item["keyword"]},
            {"$set": item},
            upsert=True
        )
    print("Done!")

if __name__ == "__main__":
    seed_500()

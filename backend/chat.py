from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import chats_collection, keywords_collection
from openai import OpenAI
import os
import datetime
from datetime import timedelta
import re

chat_bp = Blueprint('chat', __name__)

def safety_filter(text):
    # Clean text: lowercase and remove special characters for better matching
    clean_text = re.sub(r'[^\w\s]', '', text.lower())
    words = clean_text.split()
    
    # High-performance lookup: Find any matching keyword in the set of words
    # We query the database for any document where the 'keyword' field exists in our word list
    match = keywords_collection.find_one({"keyword": {"$in": words}})
    
    if match:
        return match['type'], match['response']
    
    # Also check for multi-word phrases by exact match (if needed)
    phrase_match = keywords_collection.find_one({"keyword": clean_text})
    if phrase_match:
        return phrase_match['type'], phrase_match['response']
    
    return "SAFE", None


def generate_offline_report(user_content):
    """
    Generates a fallback report when AI is unavailable.
    """
    return """## Weekly Mental Health Report (Offline Mode)

**Weekly Emotional Overview**
I am currently operating in offline mode (Quota Exceeded), so I cannot analyze your specific messages in depth. However, taking the time to request this report shows you are prioritizing your mental well-being, which is a commendable step.

**Mood Pattern Analysis**
*   **Engagement**: You are actively engaging with your support tools.
*   **Trend**: Consistent check-ins suggest a desire for self-improvement.

**Stress & Trigger Insights**
*   *Note: Detailed trigger analysis requires online AI access.*
*   Common meaningful triggers often include sleep patterns, work/study workload, and social interactions. Reflect on how these affected you this week.

**Positive Moments & Strengths**
*   **Resilience**: Seeking insights into your mental health is a sign of resilience.
*   **Self-Care**: You are using tools designed to help you, illustrating self-care in action.

**Areas That Need Attention**
*   **Consistency**: Keep using the chat to track your thoughts.
*   **Rest**: Ensure you are not overworking yourself.

**Personalized Self-Care Suggestions**
1.  **Digital Detox**: Take 30 minutes off-screen before bed.
2.  **Hydration**: Drink a glass of water right now.
3.  **Breathing**: Try the 4-7-8 breathing technique (Inhale 4s, Hold 7s, Exhale 8s).

**Support Reminder**
Remember, this is an automated tool. If you feel overwhelmed, please reach out to a friend, family member, or professional service.

*Generated with ❤️ by MindEase Offline Assistant*"""

def get_ai_completion(system_prompt, user_content):
    """
    Helper to get completion from Groq or OpenAI
    """
    provider = os.getenv("AI_PROVIDER", "openai").lower()
    api_key_openai = os.getenv("OPENAI_API_KEY")
    api_key_groq = os.getenv("GROQ_API_KEY")
    
    bot_response = None

    if provider == "groq" and api_key_groq:
        try:
            from groq import Groq
            client = Groq(api_key=api_key_groq)
            model_name = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
            completion = client.chat.completions.create(
                model=model_name,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_content}
                ],
            )
            bot_response = completion.choices[0].message.content
            return bot_response
        except Exception as e:
            print(f"GROQ ERROR: {str(e)}")
            provider = "openai" # Fallback

    if provider == "openai" or not provider:
        if not api_key_openai or api_key_openai == "your-openai-api-key-here":
            return generate_offline_report(user_content)
        else:
            try:
                ai_client = OpenAI(api_key=api_key_openai)
                response = ai_client.chat.completions.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_content}
                    ]
                )
                return response.choices[0].message.content
            except Exception as e:
                # Handle RateLimitError explicitly if possible, or generic
                from openai import RateLimitError
                if isinstance(e, RateLimitError):
                    print("OpenAI Quota Exceeded. Switching to offline report.")
                    return generate_offline_report(user_content)
                raise e
    
    return None

@chat_bp.route('/send', methods=['POST'])
@jwt_required()
def send_message():
    data = request.get_json()
    user_message = data.get('message')
    session_id = data.get('session_id')
    email = get_jwt_identity()

    if not user_message:
        return jsonify({"message": "Empty message"}), 400

    # If no session_id, generate a new one (timestamp based for now)
    if not session_id:
        session_id = datetime.datetime.utcnow().strftime('%Y%m%d%H%M%S%f')

    # Apply safety filter/Keyword check
    status, warning_msg = safety_filter(user_message)
    if status != "SAFE":
        chat_log = {
            "user_email": email,
            "session_id": session_id,
            "user_message": user_message,
            "bot_response": warning_msg,
            "timestamp": datetime.datetime.utcnow(),
            "safety_triggered": True,
            "category": status
        }
        chats_collection.insert_one(chat_log)
        
        return jsonify({
            "response": warning_msg,
            "safety_triggered": True,
            "category": status,
            "session_id": session_id
        }), 200

    try:
        # AI Provider Selection
        # Refactored to use helper
        system_msg = "You are a helpful, empathetic mental health assistant."
        bot_response = get_ai_completion(system_msg, user_message)

        if not bot_response:
            bot_response = "I'm having trouble connecting to my brain right now. Please try again in a moment."

        # Log interaction
        chat_log = {
            "user_email": email,
            "session_id": session_id,
            "user_message": user_message,
            "bot_response": bot_response,
            "timestamp": datetime.datetime.utcnow(),
            "safety_triggered": False
        }
        chats_collection.insert_one(chat_log)

        return jsonify({"response": bot_response, "safety_triggered": False, "session_id": session_id}), 200

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"message": "Something went wrong. Please try again later."}), 500

@chat_bp.route('/history', methods=['GET'])
@jwt_required()
def get_history():
    email = get_jwt_identity()
    session_id = request.args.get('session_id')
    
    query = {"user_email": email}
    if session_id:
        query["session_id"] = session_id
        
    history = list(chats_collection.find(query).sort("timestamp", 1)) # Ascending for chat flow
    for entry in history:
        entry['_id'] = str(entry['_id'])
    return jsonify(history), 200

@chat_bp.route('/sessions', methods=['GET'])
@jwt_required()
def get_sessions():
    email = get_jwt_identity()
    # Find unique session IDs and the first message for each to use as title
    pipeline = [
        {"$match": {"user_email": email}},
        {"$sort": {"timestamp": -1}},
        {"$group": {
            "_id": "$session_id",
            "last_message": {"$first": "$user_message"},
            "timestamp": {"$first": "$timestamp"}
        }},
        {"$sort": {"timestamp": -1}}
    ]
    sessions = list(chats_collection.aggregate(pipeline))
    return jsonify(sessions), 200

@chat_bp.route('/report', methods=['GET'])
@jwt_required()
def generate_report():
    email = get_jwt_identity()
    
    # 1. Get last 7 days of data
    end_date = datetime.datetime.utcnow()
    start_date = end_date - timedelta(days=7)
    
    query = {
        "user_email": email,
        "timestamp": {"$gte": start_date, "$lte": end_date}
    }
    
    recent_chats = list(chats_collection.find(query).sort("timestamp", 1))
    
    if not recent_chats:
        return jsonify({"report": "Not enough data from the past 7 days to generate a report. Please continue chatting!"}), 200

    # 2. Format transcript
    transcript = ""
    for chat in recent_chats:
        transcript += f"User: {chat.get('user_message', '')}\nBot: {chat.get('bot_response', '')}\n--\n"
        
    # 3. Construct Prompt
    system_prompt = """You are a mental health support chatbot. Generate a weekly mental health report for the user based on their interactions, mood check-ins, and journal entries from the past 7 days.

The report must be empathetic, non-judgmental, and supportive.

Include the following sections:

Weekly Emotional Overview – summarize the user’s overall emotional state and common feelings.

Mood Pattern Analysis – identify noticeable mood trends (highs, lows, recurring emotions).

Stress & Trigger Insights – mention any recurring stressors or situations if detected.

Positive Moments & Strengths – highlight any positive emotions, progress, or healthy coping behaviors.

Areas That Need Attention – gently point out concerns without alarming language.

Personalized Self-Care Suggestions – give 3–5 actionable suggestions tailored to the user’s week.

Support Reminder – encourage reaching out for professional or social support if distress signals are present.

Avoid clinical diagnosis.
Use simple language.
End the report with a motivational and reassuring message."""

    user_content = f"Here is the user's chat history from the last 7 days:\n\n{transcript}\n\nPlease generate the Weekly Mental Health Report."

    # 4. Generate Report
    try:
        report_content = get_ai_completion(system_prompt, user_content)
        return jsonify({"report": report_content}), 200
    except Exception as e:
        print(f"Report Generation Error: {e}")
        return jsonify({"message": "Failed to generate report"}), 500


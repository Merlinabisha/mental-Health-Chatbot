from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import users_collection, chats_collection, activity_logs_collection
from bson import ObjectId
import datetime

admin_bp = Blueprint('admin', __name__)

def admin_required(fn):
    @jwt_required()
    def wrapper(*args, **kwargs):
        email = get_jwt_identity()
        user = users_collection.find_one({"email": email})
        if not user or user.get('role') != 'admin':
            return jsonify({"message": "Admin access required"}), 403
        return fn(*args, **kwargs)
    wrapper.__name__ = fn.__name__
    return wrapper

@admin_bp.route('/users', methods=['GET'])
@admin_required
def get_users():
    search = request.args.get('search', '')
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')

    query = {}
    if search:
        query["$or"] = [
            {"username": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}},
            {"_id": {"$regex": search, "$options": "i"} if len(search) == 24 else None}
        ]
        # Clean None from $or if len(search) != 24
        query["$or"] = [x for x in query["$or"] if x is not None]

    if start_date or end_date:
        query["created_at"] = {}
        if start_date:
            query["created_at"]["$gte"] = datetime.datetime.fromisoformat(start_date)
        if end_date:
            query["created_at"]["$lte"] = datetime.datetime.fromisoformat(end_date)

    users = list(users_collection.find(query, {"password": 0}))
    for user in users:
        user['_id'] = str(user['_id'])
    return jsonify(users), 200

@admin_bp.route('/stats', methods=['GET'])
@admin_required
def get_stats():
    now = datetime.datetime.utcnow()
    last_30_days = now - datetime.timedelta(days=30)
    
    total_users = users_collection.count_documents({})
    prev_users = users_collection.count_documents({"created_at": {"$lt": last_30_days}})
    
    user_trend = ((total_users - prev_users) / prev_users * 100) if prev_users > 0 else 100

    total_chats = chats_collection.count_documents({})
    safety_trips = chats_collection.count_documents({"safety_triggered": True})
    
    return jsonify({
        "total_users": total_users,
        "user_trend": round(user_trend, 1),
        "total_chats": total_chats,
        "safety_incidents": safety_trips
    }), 200

@admin_bp.route('/activities', methods=['GET'])
@admin_required
def get_activities():
    search = request.args.get('search', '')
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')

    query = {}
    if search:
        query["$or"] = [
            {"username": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}},
            {"action": {"$regex": search, "$options": "i"}}
        ]

    if start_date or end_date:
        query["timestamp"] = {}
        if start_date:
            query["timestamp"]["$gte"] = datetime.datetime.fromisoformat(start_date)
        if end_date:
            query["timestamp"]["$lte"] = datetime.datetime.fromisoformat(end_date)

    activities = list(activity_logs_collection.find(query).sort("timestamp", -1).limit(100))
    for act in activities:
        act['_id'] = str(act['_id'])
    return jsonify(activities), 200

@admin_bp.route('/users/<user_id>', methods=['DELETE'])
@admin_required
def delete_user(user_id):
    try:
        users_collection.delete_one({"_id": ObjectId(user_id)})
        return jsonify({"message": "User deleted"}), 200
    except:
        return jsonify({"message": "Invalid user ID"}), 400

@admin_bp.route('/incidents', methods=['GET'])
@admin_required
def get_incidents():
    incidents = list(chats_collection.find({"safety_triggered": True}).sort("timestamp", -1).limit(50))
    for inc in incidents:
        inc['_id'] = str(inc['_id'])
    return jsonify(incidents), 200

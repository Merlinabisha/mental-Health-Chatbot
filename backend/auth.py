from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from database import users_collection, activity_logs_collection
import datetime

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'user')

    if not username or not email or not password:
        return jsonify({"message": "Missing required fields"}), 400

    if users_collection.find_one({"email": email}):
        return jsonify({"message": "User already exists"}), 400

    hashed_password = generate_password_hash(password)
    now = datetime.datetime.utcnow()
    new_user = {
        "username": username,
        "email": email,
        "password": hashed_password,
        "role": role,
        "created_at": now
    }
    result = users_collection.insert_one(new_user)
    
    # Log Activity
    activity_logs_collection.insert_one({
        "user_id": str(result.inserted_id),
        "username": username,
        "email": email,
        "action": "registration",
        "timestamp": now
    })

    return jsonify({"message": "User registered successfully"}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    user = users_collection.find_one({"email": email})
    if not user or not check_password_hash(user['password'], password):
        return jsonify({"message": "Invalid email or password"}), 401
    
    now = datetime.datetime.utcnow()
    # Log Activity
    activity_logs_collection.insert_one({
        "user_id": str(user['_id']),
        "username": user['username'],
        "email": user['email'],
        "action": "login",
        "timestamp": now
    })

    access_token = create_access_token(identity=user['email'])
    return jsonify({
        "access_token": access_token,
        "user": {
            "username": user['username'],
            "email": user['email'],
            "role": user['role']
        }
    }), 200

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def me():
    email = get_jwt_identity()
    user = users_collection.find_one({"email": email}, {"password": 0})
    if user:
        user['_id'] = str(user['_id'])
        return jsonify(logged_in_as=user), 200
    return jsonify({"message": "User not found"}), 404

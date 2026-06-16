"""
app.py — EcoTrack + backend2 Merged Flask Server
Runs on port 5000. Serves:
  - Carbon calculator: POST /calculate (auto + manual)
  - Auth:             POST /login, POST /register
  - EcoTrack API:     /api/auth/*, /api/activity, /api/track/*, /api/device-usage
"""
import math
import random
import uuid
from datetime import datetime

import psutil
from flask import Flask, jsonify, request
from flask_cors import CORS

from ai_logic import calculate_carbon, generate_ai_insight, get_category, get_suggestions
from auth import login_user, register_user

app = Flask(__name__)
CORS(app)

VALID_USAGE_TYPES = {"gaming", "streaming", "normal"}

# ── In-memory EcoTrack stores ─────────────────────────────────────────────────
_activities = []
_tracks = []
_device_usage = []

# ── Helpers ───────────────────────────────────────────────────────────────────

def json_error(msg, code=400):
    return jsonify({"success": False, "message": msg}), code

def auto_detect_usage():
    cpu = round(psutil.cpu_percent(interval=1), 2)
    if cpu > 70:   usage_type = "gaming"
    elif cpu > 40: usage_type = "streaming"
    else:          usage_type = "normal"
    return {"cpu_usage": cpu, "usage_type": usage_type,
            "screen_time": random.randint(4, 6), "charging_freq": random.randint(1, 3)}

def get_auth_user():
    """Pull username/email from Authorization: Bearer <token> header."""
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Bearer "):
        token = auth[7:].strip()
        if token and token not in ("mock-token", ""):
            return token
    return None

def haversine(a, b):
    R = 6371
    dlat = math.radians(b["lat"] - a["lat"])
    dlon = math.radians(b["lng"] - a["lng"])
    h = math.sin(dlat/2)**2 + math.cos(math.radians(a["lat"])) * math.cos(math.radians(b["lat"])) * math.sin(dlon/2)**2
    return R * 2 * math.atan2(math.sqrt(h), math.sqrt(1-h))

# ── backend2: Carbon Calculator Routes ───────────────────────────────────────

@app.route("/", methods=["GET"])
def home():
    return jsonify({"message": "EcoTrack + Carbon Footprint backend is running."})

@app.route("/register", methods=["POST"])
def b2_register():
    data = request.get_json(silent=True) or {}
    username = str(data.get("username", "")).strip()
    password = str(data.get("password", "")).strip()
    if not username or not password:
        return json_error("Username and password are required.")
    success, message = register_user(username, password)
    return jsonify({"success": success, "message": message}), (201 if success else 409)

@app.route("/login", methods=["POST"])
def b2_login():
    data = request.get_json(silent=True) or {}
    username = str(data.get("username", "")).strip()
    password = str(data.get("password", "")).strip()
    if not username or not password:
        return json_error("Username and password are required.")
    success, message = login_user(username, password)
    return jsonify({"success": success, "message": message}), (200 if success else 401)

@app.route("/calculate", methods=["POST"])
def calculate():
    data = request.get_json(silent=True) or {}
    mode = str(data.get("mode", "")).strip().lower()
    if mode not in {"auto", "manual"}:
        return json_error("mode must be auto or manual.")

    if mode == "auto":
        d = auto_detect_usage()
        cpu_usage, usage_type, screen_time, charging_freq = d["cpu_usage"], d["usage_type"], d["screen_time"], d["charging_freq"]
    else:
        try:
            screen_time  = float(data.get("screen_time", 0))
            charging_freq = float(data.get("charging_freq", 0))
        except (TypeError, ValueError):
            return json_error("screen_time and charging_freq must be numbers.")
        usage_type = str(data.get("usage_type", "")).strip().lower()
        if usage_type not in VALID_USAGE_TYPES:
            return json_error("usage_type must be gaming, streaming, or normal.")
        if screen_time < 0 or charging_freq < 0:
            return json_error("Values cannot be negative.")
        cpu_usage = None

    carbon_score = calculate_carbon(screen_time, charging_freq, usage_type)
    return jsonify({
        "mode": mode, "cpu_usage": cpu_usage, "usage_type": usage_type,
        "carbon_score": round(carbon_score, 2), "category": get_category(carbon_score),
        "suggestions": get_suggestions(usage_type, carbon_score),
        "insight": generate_ai_insight(usage_type, carbon_score),
        "screen_time": round(screen_time, 2), "charging_freq": round(charging_freq, 2),
    }), 200

# ── EcoTrack Auth Routes ──────────────────────────────────────────────────────

@app.route("/api/auth/register", methods=["POST"])
def eco_register():
    data = request.get_json(silent=True) or {}
    email    = str(data.get("email", "")).strip()
    password = str(data.get("password", "")).strip()
    if not email or not password:
        return jsonify({"message": "Email and password are required."}), 400
    if len(password) < 6:
        return jsonify({"message": "Password must be at least 6 characters."}), 400
    success, message = register_user(email, password)
    if not success:
        return jsonify({"message": message}), 409
    return jsonify({"token": email, "user": {"id": email, "email": email}}), 201

@app.route("/api/auth/login", methods=["POST"])
def eco_login():
    data = request.get_json(silent=True) or {}
    email    = str(data.get("email", "")).strip()
    password = str(data.get("password", "")).strip()
    success, message = login_user(email, password)
    if not success:
        return jsonify({"message": message}), 401
    return jsonify({"token": email, "user": {"id": email, "email": email}}), 200

@app.route("/api/user/profile", methods=["GET"])
def eco_profile():
    user = get_auth_user()
    if not user:
        return jsonify({"message": "Unauthorized"}), 401
    return jsonify({"user": {"id": user, "email": user}})

# ── EcoTrack Activity Routes ──────────────────────────────────────────────────

@app.route("/api/activity", methods=["GET"])
def get_activities():
    user = get_auth_user()
    if not user: return jsonify({"message": "Unauthorized"}), 401
    return jsonify({"activities": [a for a in _activities if a.get("userId") == user]})

@app.route("/api/activity", methods=["POST"])
def create_activity():
    user = get_auth_user()
    if not user: return jsonify({"message": "Unauthorized"}), 401
    data = request.get_json(silent=True) or {}
    act = {"_id": str(uuid.uuid4()), "userId": user,
           "type": data.get("type", "other"), "value": data.get("value", 0),
           "carbonEmission": data.get("carbonEmission", 0),
           "transportType": data.get("transportType"),
           "date": data.get("date", datetime.utcnow().isoformat())}
    _activities.append(act)
    return jsonify({"activity": act}), 201

# ── EcoTrack Track Routes ─────────────────────────────────────────────────────

@app.route("/api/track/start", methods=["POST"])
def start_track():
    user = get_auth_user()
    if not user: return jsonify({"message": "Unauthorized"}), 401
    data = request.get_json(silent=True) or {}
    track = {"_id": str(uuid.uuid4()), "userId": user,
             "startPoint": data.get("startPoint"),
             "startTime": datetime.utcnow().isoformat(), "status": "active", "points": []}
    _tracks.append(track)
    return jsonify({"trackId": track["_id"]}), 201

@app.route("/api/track/stop", methods=["POST"])
def stop_track():
    user = get_auth_user()
    if not user: return jsonify({"message": "Unauthorized"}), 401
    data   = request.get_json(silent=True) or {}
    points = data.get("points", [])
    track  = next((t for t in _tracks if t["_id"] == data.get("trackId")), None)
    if not track: return jsonify({"message": "Track not found"}), 404
    distance = sum(haversine(points[i-1], points[i]) for i in range(1, len(points))) if len(points) > 1 else 0
    track.update({"points": points, "endTime": datetime.utcnow().isoformat(),
                  "status": "completed", "distance": round(distance, 2),
                  "transportType": "car", "carbonEmission": round(distance * 0.19, 2)})
    return jsonify({"track": track})

@app.route("/api/track/history", methods=["GET"])
def track_history():
    user = get_auth_user()
    if not user: return jsonify({"message": "Unauthorized"}), 401
    return jsonify({"tracks": [t for t in _tracks if t.get("userId") == user and t.get("status") == "completed"]})

# ── EcoTrack Device Usage Routes ──────────────────────────────────────────────

@app.route("/api/device-usage", methods=["POST"])
def post_device_usage():
    user = get_auth_user()
    if not user: return jsonify({"message": "Unauthorized"}), 401
    data    = request.get_json(silent=True) or {}
    date    = data.get("date")
    seconds = float(data.get("screenTimeSeconds", 0))
    existing = next((u for u in _device_usage if u["userId"] == user and u["date"] == date), None)
    if existing:
        existing["screenTimeSeconds"] = seconds
    else:
        _device_usage.append({"_id": str(uuid.uuid4()), "userId": user, "date": date,
                               "screenTimeSeconds": seconds,
                               "energyConsumed": round((seconds/3600)*0.05, 4),
                               "carbonEmission": round((seconds/3600)*0.05*0.82, 4)})
    return jsonify({"success": True})

@app.route("/api/device-usage", methods=["GET"])
def get_device_usage():
    user = get_auth_user()
    if not user: return jsonify({"message": "Unauthorized"}), 401
    return jsonify({"usages": [u for u in _device_usage if u["userId"] == user]})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)

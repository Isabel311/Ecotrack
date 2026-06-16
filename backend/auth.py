import json
import os


USERS_FILE = os.path.join(os.path.dirname(__file__), "users.json")


def load_users():
    """Load users from the JSON file."""
    if not os.path.exists(USERS_FILE):
        return []

    try:
        with open(USERS_FILE, "r", encoding="utf-8") as file:
            data = json.load(file)
            return data if isinstance(data, list) else []
    except (json.JSONDecodeError, OSError):
        return []


def save_users(users):
    """Save users to the JSON file."""
    with open(USERS_FILE, "w", encoding="utf-8") as file:
        json.dump(users, file, indent=2)


def find_user(username):
    """Find a user by username."""
    users = load_users()
    return next((user for user in users if user["username"] == username), None)


def register_user(username, password):
    """Register a new user if the username is available."""
    users = load_users()

    if any(user["username"] == username for user in users):
        return False, "User already exists."

    users.append(
        {
            "username": username,
            "password": password,
        }
    )
    save_users(users)
    return True, "User registered successfully."


def login_user(username, password):
    """Validate login credentials."""
    user = find_user(username)

    if not user:
        return False, "User not found."

    if user["password"] != password:
        return False, "Invalid password."

    return True, "Login successful."

from flask import Flask, request, jsonify
from flask_cors import CORS
import PyPDF2
import sqlite3
import os

from werkzeug.security import generate_password_hash, check_password_hash


app = Flask(__name__)
CORS(app)


# =========================================================
# DATABASE
# =========================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE = os.path.join(BASE_DIR, "users.db")


def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    conn.commit()
    conn.close()


# =========================================================
# EXTRACT TEXT FROM PDF
# =========================================================

def extract_pdf_text(file):
    text = ""

    try:
        reader = PyPDF2.PdfReader(file)

        for page in reader.pages:
            page_text = page.extract_text()

            if page_text:
                text += page_text + " "

    except Exception as e:
        print("PDF ERROR:", e)

    return text.lower()


# =========================================================
# REGISTER
# =========================================================

@app.route("/register", methods=["POST"])
def register():

    try:
        data = request.get_json()

        name = data.get("name", "").strip()
        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not name:
            return jsonify({
                "error": "Name is required"
            }), 400

        if not email:
            return jsonify({
                "error": "Email is required"
            }), 400

        if not password:
            return jsonify({
                "error": "Password is required"
            }), 400

        if len(password) < 6:
            return jsonify({
                "error": "Password must contain at least 6 characters"
            }), 400

        conn = get_db()

        existing_user = conn.execute(
            "SELECT id FROM users WHERE email = ?",
            (email,)
        ).fetchone()

        if existing_user:
            conn.close()

            return jsonify({
                "error": "Account already exists. Please login."
            }), 409

        hashed_password = generate_password_hash(password)

        conn.execute(
            """
            INSERT INTO users (name, email, password)
            VALUES (?, ?, ?)
            """,
            (name, email, hashed_password)
        )

        conn.commit()
        conn.close()

        return jsonify({
            "message": "Account created successfully"
        }), 201

    except Exception as e:

        print("REGISTER ERROR:", e)

        return jsonify({
            "error": str(e)
        }), 500


# =========================================================
# LOGIN
# =========================================================

@app.route("/login", methods=["POST"])
def login():

    try:
        data = request.get_json()

        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not email or not password:
            return jsonify({
                "error": "Email and password are required"
            }), 400

        conn = get_db()

        user = conn.execute(
            """
            SELECT id, name, email, password
            FROM users
            WHERE email = ?
            """,
            (email,)
        ).fetchone()

        conn.close()

        if not user:
            return jsonify({
                "error": "Account not found. Please create an account."
            }), 404

        if not check_password_hash(user["password"], password):
            return jsonify({
                "error": "Incorrect password."
            }), 401

        return jsonify({
            "message": "Login successful",

            "user": {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"]
            }
        }), 200

    except Exception as e:

        print("LOGIN ERROR:", e)

        return jsonify({
            "error": str(e)
        }), 500


# =========================================================
# ATS CHECK
# =========================================================

@app.route("/ats-check", methods=["POST"])
def ats_check():

    try:

        if "resume" not in request.files:

            return jsonify({
                "error": "Resume file is required"
            }), 400

        resume = request.files["resume"]

        job_description = request.form.get(
            "jobDescription",
            ""
        )

        if job_description.strip() == "":

            return jsonify({
                "error": "Job description is required"
            }), 400

        resume_text = extract_pdf_text(resume)

        job_text = job_description.lower()

        skills = [
            "python",
            "java",
            "javascript",
            "react",
            "html",
            "css",
            "sql",
            "mysql",
            "mongodb",
            "flask",
            "django",
            "node.js",
            "git",
            "github",
            "aws",
            "docker",
            "machine learning",
            "communication",
            "problem solving",
            "teamwork",
            "leadership"
        ]

        matched_skills = []
        missing_skills = []

        for skill in skills:

            if skill in job_text:

                if skill in resume_text:
                    matched_skills.append(skill)

                else:
                    missing_skills.append(skill)

        total_required = (
            len(matched_skills)
            + len(missing_skills)
        )

        if total_required > 0:

            score = round(
                (
                    len(matched_skills)
                    / total_required
                ) * 100
            )

        else:

            score = 50

        return jsonify({

            "score": score,

            "matchedSkills": matched_skills,

            "missingSkills": missing_skills

        })

    except Exception as e:

        print("ATS ERROR:", e)

        return jsonify({
            "error": str(e)
        }), 500


# =========================================================
# HOME
# =========================================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "message": "AI Interview Coach Flask Server Running"
    })


# =========================================================
# RUN SERVER
# =========================================================

if __name__ == "__main__":

    init_db()

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
import json
import os
import sqlite3
from datetime import datetime, timezone

DB_PATH = os.getenv("DATABASE_PATH", "./council.db")

def connect():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    os.makedirs(os.path.dirname(DB_PATH) or ".", exist_ok=True)
    with connect() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS councils (
                id TEXT PRIMARY KEY,
                question TEXT NOT NULL,
                context TEXT,
                verdict TEXT NOT NULL,
                advisors_json TEXT NOT NULL,
                reviews_json TEXT NOT NULL,
                model TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)
        conn.commit()

def save_council(session: dict):
    with connect() as conn:
        conn.execute("""
            INSERT INTO councils
            (id, question, context, verdict, advisors_json, reviews_json, model, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            session["id"], session["question"], session["context"], session["verdict"],
            json.dumps(session["advisors"]), json.dumps(session["reviews"]),
            session["model"], session["created_at"]
        ))
        conn.commit()

def get_council(session_id: str):
    with connect() as conn:
        row = conn.execute("SELECT * FROM councils WHERE id = ?", (session_id,)).fetchone()
    return row_to_dict(row) if row else None

def list_councils(limit: int = 20):
    with connect() as conn:
        rows = conn.execute(
            "SELECT * FROM councils ORDER BY created_at DESC LIMIT ?", (limit,)
        ).fetchall()
    return [row_to_dict(row, summary=True) for row in rows]

def row_to_dict(row, summary=False):
    if not row:
        return None
    data = dict(row)
    if summary:
        data.pop("advisors_json", None)
        data.pop("reviews_json", None)
        data.pop("verdict", None)
        return data
    data["advisors"] = json.loads(data.pop("advisors_json"))
    data["reviews"] = json.loads(data.pop("reviews_json"))
    return data

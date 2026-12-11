import sqlite3
import uuid
from datetime import datetime
from app.config import DB_PATH


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_conn()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS complaints (
            ticket_id TEXT PRIMARY KEY,
            text TEXT NOT NULL,
            location TEXT NOT NULL,
            department TEXT NOT NULL,
            embedding TEXT NOT NULL,        -- stored as comma-separated floats
            status TEXT NOT NULL DEFAULT 'pending',
            citizen_name TEXT,
            citizen_contact TEXT,
            duplicate_count INTEGER DEFAULT 1,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()


def new_ticket_id() -> str:
    return "TCK-" + uuid.uuid4().hex[:8].upper()


def now_iso() -> str:
    return datetime.utcnow().isoformat()


def insert_complaint(ticket_id, text, location, department, embedding_str,
                      citizen_name=None, citizen_contact=None):
    conn = get_conn()
    ts = now_iso()
    conn.execute("""
        INSERT INTO complaints
        (ticket_id, text, location, department, embedding, status,
         citizen_name, citizen_contact, duplicate_count, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, 1, ?, ?)
    """, (ticket_id, text, location, department, embedding_str,
          citizen_name, citizen_contact, ts, ts))
    conn.commit()
    conn.close()


def bump_duplicate(ticket_id):
    conn = get_conn()
    conn.execute("""
        UPDATE complaints
        SET duplicate_count = duplicate_count + 1, updated_at = ?
        WHERE ticket_id = ?
    """, (now_iso(), ticket_id))
    conn.commit()
    conn.close()


def get_complaints_by_dept_location(department, location):
    conn = get_conn()
    rows = conn.execute("""
        SELECT * FROM complaints WHERE department = ? AND location = ?
    """, (department, location)).fetchall()
    conn.close()
    return rows


def get_all_complaints():
    conn = get_conn()
    rows = conn.execute("SELECT * FROM complaints ORDER BY created_at DESC").fetchall()
    conn.close()
    return rows


def get_complaint(ticket_id):
    conn = get_conn()
    row = conn.execute("SELECT * FROM complaints WHERE ticket_id = ?", (ticket_id,)).fetchone()
    conn.close()
    return row


def update_status(ticket_id, new_status):
    conn = get_conn()
    conn.execute("""
        UPDATE complaints SET status = ?, updated_at = ? WHERE ticket_id = ?
    """, (new_status, now_iso(), ticket_id))
    conn.commit()
    conn.close()

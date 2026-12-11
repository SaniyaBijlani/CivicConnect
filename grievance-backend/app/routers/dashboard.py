from fastapi import APIRouter
from collections import defaultdict

from app.db.database import get_all_complaints

router = APIRouter()


@router.get("/admin")
def admin_dashboard():
    """Grouped tickets view: complaints bucketed by department."""
    rows = get_all_complaints()
    grouped = defaultdict(list)
    for row in rows:
        grouped[row["department"]].append({
            "ticket_id": row["ticket_id"],
            "text": row["text"],
            "location": row["location"],
            "status": row["status"],
            "duplicate_count": row["duplicate_count"],
            "created_at": row["created_at"],
        })
    return grouped


@router.get("/summary")
def dashboard_summary():
    rows = get_all_complaints()
    total = len(rows)
    by_status = defaultdict(int)
    by_dept = defaultdict(int)
    for row in rows:
        by_status[row["status"]] += 1
        by_dept[row["department"]] += 1
    return {"total": total, "by_status": by_status, "by_department": by_dept}

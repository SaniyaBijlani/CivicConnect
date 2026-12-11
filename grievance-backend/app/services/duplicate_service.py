from app.services.embedding_service import str_to_embedding, cosine_sim
from app.db.database import get_complaints_by_dept_location
from app.config import DUPLICATE_SIMILARITY_THRESHOLD


def find_duplicate(new_vec, department: str, location: str):
    """
    Compare the new complaint's embedding against existing complaints in the
    SAME department + location only (keeps this fast and avoids false
    positives across unrelated complaint types).

    Returns the matching ticket_id if a duplicate is found, else None.
    """
    candidates = get_complaints_by_dept_location(department, location)

    for row in candidates:
        existing_vec = str_to_embedding(row["embedding"])
        sim = cosine_sim(new_vec, existing_vec)
        if sim >= DUPLICATE_SIMILARITY_THRESHOLD:
            return row["ticket_id"]

    return None

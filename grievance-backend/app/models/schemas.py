from pydantic import BaseModel
from typing import Optional


class ComplaintCreate(BaseModel):
    text: str
    location: str
    citizen_name: Optional[str] = None
    citizen_contact: Optional[str] = None


class ComplaintResponse(BaseModel):
    ticket_id: str
    status: str            # "new" or "duplicate"
    department: str
    confidence: float
    linked_ticket_id: Optional[str] = None  # set if this was flagged a duplicate


class StatusUpdate(BaseModel):
    ticket_id: str
    new_status: str  # e.g. "pending", "in_progress", "resolved"

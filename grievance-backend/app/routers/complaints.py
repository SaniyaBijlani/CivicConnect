from fastapi import APIRouter, HTTPException

from app.models.schemas import ComplaintCreate, ComplaintResponse, StatusUpdate
from app.services.classifier_service import classify_complaint
from app.services.duplicate_service import find_duplicate
from app.services.embedding_service import embedding_to_str
from app.db.database import (
    new_ticket_id, insert_complaint, bump_duplicate,
    get_complaint, update_status,
)

router = APIRouter()


@router.post("", response_model=ComplaintResponse)
def submit_complaint(payload: ComplaintCreate):
    # Step 1-3 from the diagram: embed -> classify (ML + fuzzy)
    department, confidence, vec = classify_complaint(payload.text)

    # Step 4a: duplicate check, scoped to same dept + location, reusing the embedding
    duplicate_ticket_id = find_duplicate(vec, department, payload.location)

    if duplicate_ticket_id:
        bump_duplicate(duplicate_ticket_id)
        return ComplaintResponse(
            ticket_id=duplicate_ticket_id,
            status="duplicate",
            department=department,
            confidence=confidence,
            linked_ticket_id=duplicate_ticket_id,
        )

    # Step 4b: save as a new ticket
    ticket_id = new_ticket_id()
    insert_complaint(
        ticket_id=ticket_id,
        text=payload.text,
        location=payload.location,
        department=department,
        embedding_str=embedding_to_str(vec),
        citizen_name=payload.citizen_name,
        citizen_contact=payload.citizen_contact,
    )

    return ComplaintResponse(
        ticket_id=ticket_id,
        status="new",
        department=department,
        confidence=confidence,
    )


@router.get("/{ticket_id}")
def track_complaint(ticket_id: str):
    row = get_complaint(ticket_id)
    if not row:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return dict(row)


@router.patch("/status")
def change_status(payload: StatusUpdate):
    row = get_complaint(payload.ticket_id)
    if not row:
        raise HTTPException(status_code=404, detail="Ticket not found")
    update_status(payload.ticket_id, payload.new_status)
    return {"ticket_id": payload.ticket_id, "status": payload.new_status}

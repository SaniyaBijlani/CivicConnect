from app.services.embedding_service import embed_text, best_department_match
from app.services.fuzzy_rules import apply_fuzzy_rules
from app.config import MIN_CLASSIFICATION_CONFIDENCE


def classify_complaint(text: str):
    """
    Full layer-1 pipeline:
      1. Embed the complaint (MiniLM)
      2. Find best department match by cosine similarity
      3. Apply fuzzy/symbolic keyword rules to adjust or override
      4. Fall back to manual review if confidence is still too low

    Returns: (department, confidence, embedding_vector)
    """
    vec = embed_text(text)
    ml_dept, ml_conf = best_department_match(vec)

    final_dept, final_conf = apply_fuzzy_rules(text, ml_dept, ml_conf)

    if final_conf < MIN_CLASSIFICATION_CONFIDENCE:
        final_dept = "Unclassified / Manual Review"

    return final_dept, final_conf, vec

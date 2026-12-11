# Symbolic/fuzzy layer: keyword-based boosts on top of embedding similarity.
# Keep this simple and editable during the hackathon -- this is where you tune
# things quickly if the embedding layer misclassifies something in the demo.

KEYWORD_RULES = {
    "Water Department": ["water", "pipe", "leak", "tap", "sewage", "drainage"],
    "Sanitation Department": ["garbage", "trash", "waste", "dustbin", "smell", "toilet", "dirty"],
    "Electricity Department": ["electric", "power", "streetlight", "light", "wire", "transformer", "current"],
    "Roads and Infrastructure": ["road", "pothole", "footpath", "manhole", "construction", "pavement"],
    "Traffic Police": ["traffic", "signal", "parking", "jam", "speeding", "junction", "vehicle"],
}

KEYWORD_BOOST = 0.15  # how much a keyword match nudges the confidence score


def apply_fuzzy_rules(text: str, ml_department: str, ml_confidence: float):
    """
    Look for department-specific keywords in the raw text. If keywords for
    a DIFFERENT department appear more strongly than the ML prediction,
    override. Otherwise, boost confidence if keywords agree with the ML
    prediction (helps push borderline cases above the confidence threshold).
    """
    text_lower = text.lower()

    keyword_scores = {}
    for dept, keywords in KEYWORD_RULES.items():
        hits = sum(1 for kw in keywords if kw in text_lower)
        if hits > 0:
            keyword_scores[dept] = hits

    if not keyword_scores:
        # No keyword signal at all -- trust the ML layer as-is
        return ml_department, ml_confidence

    top_keyword_dept = max(keyword_scores, key=keyword_scores.get)

    if top_keyword_dept == ml_department:
        # Agreement -- boost confidence
        boosted = min(1.0, ml_confidence + KEYWORD_BOOST)
        return ml_department, boosted

    # Disagreement -- only override if keyword signal is strong (2+ keyword hits)
    # and ML confidence was already low/borderline
    if keyword_scores[top_keyword_dept] >= 2 and ml_confidence < 0.5:
        return top_keyword_dept, 0.6  # moderate confidence, symbolic override

    # Otherwise stick with the ML layer's call
    return ml_department, ml_confidence

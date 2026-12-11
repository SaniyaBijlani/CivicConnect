"""
Standalone test harness for the classification + duplicate pipeline.
Run this BEFORE frontend integration to sanity-check:
  - embedding-based department prediction + confidence
  - whether the fuzzy/symbolic layer agreed, boosted, or overrode it
  - final decision
  - duplicate check against whatever's already in the DB

Usage:
    python test_pipeline.py                      # interactive mode
    python test_pipeline.py "some complaint text" "Location Name"   # one-shot
"""
import sys
from app.services.embedding_service import embed_text, best_department_match
from app.services.fuzzy_rules import apply_fuzzy_rules, KEYWORD_RULES
from app.services.duplicate_service import find_duplicate
from app.config import MIN_CLASSIFICATION_CONFIDENCE
from app.db.database import init_db, get_complaint


def run_pipeline_verbose(text: str, location: str):
    print("=" * 60)
    print(f"QUERY:    {text}")
    print(f"LOCATION: {location}")
    print("-" * 60)

    # --- Stage 1: embedding + ML similarity match ---
    vec = embed_text(text)
    ml_dept, ml_conf = best_department_match(vec)
    print(f"[1] MiniLM embedding -> nearest department match")
    print(f"    ML predicted department : {ml_dept}")
    print(f"    ML confidence (cosine)  : {ml_conf:.3f}")

    # --- Stage 2: fuzzy/symbolic layer ---
    text_lower = text.lower()
    matched_keywords = {
        dept: [kw for kw in kws if kw in text_lower]
        for dept, kws in KEYWORD_RULES.items()
    }
    matched_keywords = {d: k for d, k in matched_keywords.items() if k}

    final_dept, final_conf = apply_fuzzy_rules(text, ml_dept, ml_conf)

    print(f"[2] Symbolic/fuzzy keyword layer")
    if matched_keywords:
        for dept, kws in matched_keywords.items():
            print(f"    keywords matched for {dept}: {kws}")
    else:
        print("    no keyword rules triggered")

    if final_dept != ml_dept:
        print(f"    -> OVERRIDE: symbolic layer changed department "
              f"{ml_dept} -> {final_dept}")
    elif abs(final_conf - ml_conf) > 1e-6:
        print(f"    -> BOOST: confidence adjusted {ml_conf:.3f} -> {final_conf:.3f}")
    else:
        print(f"    -> no change, symbolic layer agreed with ML layer")

    # --- Stage 3: final decision ---
    if final_conf < MIN_CLASSIFICATION_CONFIDENCE:
        final_dept = "Unclassified / Manual Review"

    print(f"[3] FINAL DECISION")
    print(f"    department : {final_dept}")
    print(f"    confidence : {final_conf:.3f}")

    # --- Stage 4: duplicate check ---
    dup_ticket = find_duplicate(vec, final_dept, location)
    print(f"[4] Duplicate check (scoped to '{final_dept}' + '{location}')")
    if dup_ticket:
        existing = get_complaint(dup_ticket)
        print(f"    -> DUPLICATE of {dup_ticket}")
        print(f"       original text: \"{existing['text']}\"")
    else:
        print(f"    -> NEW complaint, no match found")

    print("=" * 60)
    return final_dept, final_conf, dup_ticket


if __name__ == "__main__":
    init_db()  # ensure table exists, safe to call repeatedly

    if len(sys.argv) >= 3:
        # one-shot mode: python test_pipeline.py "text" "location"
        run_pipeline_verbose(sys.argv[1], sys.argv[2])
    else:
        print("Interactive test mode. Press Ctrl+C to quit.\n")
        while True:
            try:
                text = input("Complaint text: ").strip()
                if not text:
                    continue
                location = input("Location: ").strip() or "Unknown"
                run_pipeline_verbose(text, location)
                print()
            except KeyboardInterrupt:
                print("\nExiting.")
                break

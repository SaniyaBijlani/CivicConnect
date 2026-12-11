# Grievance Management Portal — Backend

## Folder structure
```
grievance-backend/
├── app/
│   ├── main.py                     # FastAPI app entrypoint
│   ├── config.py                   # thresholds, model name, paths
│   ├── models/
│   │   └── schemas.py              # request/response schemas
│   ├── db/
│   │   └── database.py             # SQLite setup + CRUD helpers
│   ├── services/
│   │   ├── embedding_service.py    # MiniLM embedding + dept similarity match
│   │   ├── fuzzy_rules.py          # symbolic keyword rules (edit freely!)
│   │   ├── classifier_service.py   # combines embedding + fuzzy layer
│   │   └── duplicate_service.py    # cosine-sim duplicate check, scoped to dept+location
│   ├── routers/
│   │   ├── complaints.py           # POST /api/complaints, GET/PATCH status
│   │   └── dashboard.py            # GET /api/dashboard/admin, /summary
│   └── data/
│       └── department_exemplars.json  # few-shot example complaints per dept
├── requirements.txt
└── README.md
```

## Pipeline (matches the diagram)
1. `POST /api/complaints` receives `{text, location}`
2. `classifier_service.classify_complaint()`:
   - embeds the text with MiniLM (`embedding_service.embed_text`)
   - finds the closest-matching department via cosine similarity against seed examples
   - `fuzzy_rules.apply_fuzzy_rules()` boosts or overrides based on keyword hits
3. `duplicate_service.find_duplicate()` reuses that same embedding, scoped to
   the same department + location, to check if this is a repeat complaint
4. Saved as new ticket, or bumps `duplicate_count` on the existing one
5. `GET /api/complaints/{ticket_id}` → user tracking dashboard
6. `GET /api/dashboard/admin` → grouped tickets view for admin dashboard

## Run it
```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
First run will download the MiniLM model (~80MB) — do this once, ahead of the
actual demo, so you're not waiting on it live.

## Quick test
```bash
curl -X POST http://localhost:8000/api/complaints \
  -H "Content-Type: application/json" \
  -d '{"text": "Streetlight near my house has been broken for a week", "location": "Sector 12"}'
```

## Tuning during the hackathon
- Add more department seed examples in `data/department_exemplars.json` if a
  category is being misclassified — no retraining needed, just add sentences.
- Adjust `fuzzy_rules.py` keyword lists if the symbolic layer needs to catch
  more phrasing.
- `config.py` has the two thresholds you'll most likely want to tweak:
  `DUPLICATE_SIMILARITY_THRESHOLD` and `MIN_CLASSIFICATION_CONFIDENCE`.

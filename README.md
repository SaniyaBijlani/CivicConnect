# CivicConnect

CivicConnect is a grievance management portal where citizens submit complaints through a user frontend, an AI/ML + rule-based backend automatically classifies them by department and detects duplicates, and an admin dashboard routes and manages them.

---

## System Architecture

```text
+-------------------+          HTTP/JSON          +----------------------------------+
|   User Portal     | --------------------------> |       grievance-backend          |
|  (React + Vite)   |                             |           (FastAPI)              |
+-------------------+                             |                                  |
                                                  |  1. MiniLM Embedding             |
                                                  |     (all-MiniLM-L6-v2)           |
                                                  |  2. Symbolic / Fuzzy Rules       |
                                                  |     (keyword boost / override)   |
+-------------------+          HTTP/JSON          |  3. Duplicate Detection          |
|   Admin Portal    | <-------------------------> |     (dept + location scoped)     |
|  (React + Vite)   |                             |  4. SQLite (grievance.db)        |
+-------------------+                             +----------------------------------+
```

### Request Flow
1. **Submission (`user` -> `grievance-backend`)**: A citizen submits a complaint (`text`, `location`, optional `citizen_name` and `citizen_contact`) to `POST /api/complaints`.
2. **Classification & Duplicate Check (`grievance-backend`)**:
   - **Embedding**: Generates a sentence embedding using `all-MiniLM-L6-v2` and finds the nearest department match.
   - **Fuzzy / Symbolic Layer**: Applies keyword rules (`app/services/fuzzy_rules.py`) to boost confidence or override the department when strong keywords match.
   - **Duplicate Check**: Compares the embedding against existing tickets in `grievance.db` scoped to the same department and location. If a duplicate is found, it increments the duplicate count on the existing ticket; otherwise, it creates a new ticket.
3. **Routing & Management (`admin` <-> `grievance-backend`)**:
   - The admin dashboard fetches classified complaints and summary metrics from `GET /api/dashboard/admin` and `GET /api/dashboard/summary`.
   - Admins can update ticket statuses via `PATCH /api/complaints/status`.

---

## Project Structure

```text
civicConnect/
├── grievance-backend/       # FastAPI backend, ML classifier, duplicate detection, SQLite DB
│   ├── app/
│   │   ├── data/            # Department exemplars
│   │   ├── db/              # SQLite database helpers
│   │   ├── models/          # Pydantic schemas
│   │   ├── routers/         # API routes (complaints, dashboard)
│   │   ├── services/        # Embedding, classifier, fuzzy rules, duplicate detection
│   │   ├── config.py
│   │   └── main.py
│   ├── test_pipeline.py     # Standalone CLI test harness for classification + duplicates
│   └── requirements.txt
├── user/                    # Citizen-facing React + Vite app
└── admin/                   # Admin-facing React + Vite app
```

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Health check |
| `POST` | `/api/complaints` | Submit a complaint (runs classification + duplicate check) |
| `GET` | `/api/complaints/{ticket_id}` | Track a complaint by ticket ID |
| `PATCH` | `/api/complaints/status` | Update a complaint's status |
| `GET` | `/api/dashboard/admin` | Fetch complaints for the admin dashboard |
| `GET` | `/api/dashboard/summary` | Fetch summary metrics |

---

## Running & Testing Locally

### 1. Backend (`grievance-backend`)
```bash
cd grievance-backend
uvicorn app.main:app --reload --port 8000
```

Test the classification & duplicate pipeline standalone:
```bash
# One-shot mode
python test_pipeline.py "Streetlight not working near main gate" "Sector 4"

# Interactive mode
python test_pipeline.py
```

### 2. User & Admin Frontends
```bash
# User portal
cd user
npm install
npm run dev

# Admin portal
cd admin
npm install
npm run dev
```

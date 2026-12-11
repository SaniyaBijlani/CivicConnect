import os

# --- Paths ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
DB_PATH = os.path.join(BASE_DIR, "..", "grievance.db")
EXEMPLARS_PATH = os.path.join(DATA_DIR, "department_exemplars.json")

# --- Model ---
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"  # small + fast, CPU-friendly

# --- Thresholds ---
DUPLICATE_SIMILARITY_THRESHOLD = 0.85  # cosine similarity cutoff for "same complaint"
MIN_CLASSIFICATION_CONFIDENCE = 0.35   # below this, fall back to "Unclassified / Manual Review"

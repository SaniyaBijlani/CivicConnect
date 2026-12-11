import json
import numpy as np
from sentence_transformers import SentenceTransformer

from app.config import EMBEDDING_MODEL_NAME, EXEMPLARS_PATH

# Loaded once when this module is first imported (not per-request)
_model = SentenceTransformer(EMBEDDING_MODEL_NAME)

# Precompute exemplar embeddings once at startup, keyed by department
with open(EXEMPLARS_PATH, "r") as f:
    _exemplars = json.load(f)

_dept_names = list(_exemplars.keys())
_dept_embeddings = {
    dept: _model.encode(examples, normalize_embeddings=True)
    for dept, examples in _exemplars.items()
}


def embed_text(text: str) -> np.ndarray:
    """Turn a complaint's text into a normalized embedding vector."""
    return _model.encode(text, normalize_embeddings=True)


def embedding_to_str(vec: np.ndarray) -> str:
    return ",".join(f"{x:.6f}" for x in vec)


def str_to_embedding(s: str) -> np.ndarray:
    return np.array([float(x) for x in s.split(",")], dtype=np.float32)


def cosine_sim(a: np.ndarray, b: np.ndarray) -> float:
    # vectors are already normalized, so dot product == cosine similarity
    return float(np.dot(a, b))


def best_department_match(complaint_vec: np.ndarray):
    """
    Compare complaint embedding against every exemplar sentence in every
    department, return (department, confidence_score).
    Brute-force since exemplar set is tiny (no FAISS needed at this scale).
    """
    best_dept = None
    best_score = -1.0
    for dept in _dept_names:
        sims = _dept_embeddings[dept] @ complaint_vec  # cosine sim vs each exemplar
        score = float(np.max(sims))
        if score > best_score:
            best_score = score
            best_dept = dept
    return best_dept, best_score

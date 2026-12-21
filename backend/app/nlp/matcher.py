from typing import List, Dict
import numpy as np

_sbert_model = None

def _get_embeddings(texts: List[str]):
    global _sbert_model
    try:
        if _sbert_model is None:
            from sentence_transformers import SentenceTransformer
            _sbert_model = SentenceTransformer("all-MiniLM-L6-v2")
        return _sbert_model.encode(texts, normalize_embeddings=True)
    except Exception:
        return None

def compute_semantic_similarities(skills: List[str], sentences: List[str]) -> Dict[str, float]:
    """
    Computes maximum cosine similarity for each skill against syllabus sentences using SBERT,
    falling back to TF-IDF n-gram cosine similarity.
    """
    if not skills:
        return {}
    if not sentences:
        return {s: 0.0 for s in skills}
        
    embeddings = _get_embeddings(skills + sentences)
    if embeddings is not None:
        skill_embs = embeddings[:len(skills)]
        sent_embs = embeddings[len(skills):]
        # Cosine similarity matrix (since vectors are normalized)
        sim_matrix = skill_embs @ sent_embs.T
        return {s: float(np.max(sim_matrix[i])) for i, s in enumerate(skills)}
        
    # TF-IDF Fallback
    try:
        from sklearn.feature_extraction.text import TfidfVectorizer
        from sklearn.metrics.pairwise import cosine_similarity
        
        vectorizer = TfidfVectorizer(ngram_range=(1, 2), stop_words="english").fit(skills + sentences)
        skill_vecs = vectorizer.transform(skills)
        sent_vecs = vectorizer.transform(sentences)
        
        sim_matrix = cosine_similarity(skill_vecs, sent_vecs)
        return {s: float(np.max(sim_matrix[i])) for i, s in enumerate(skills)}
    except Exception:
        # Fallback if scikit-learn has issues
        return {s: 0.0 for s in skills}

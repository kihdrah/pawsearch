import os
import google.generativeai as genai
import chromadb
from dotenv import load_dotenv

load_dotenv()

DB_DIR = "../data/chroma_db"

genai.configure(api_key=os.environ.get("GEMINI_API_KEY", ""))
chroma_client = chromadb.PersistentClient(path=DB_DIR)

def search(query: str, n_results: int = 5) -> list[dict]:
    """Embed text query and find matching video chunks."""
    result = genai.embed_content(
        model="models/gemini-embedding-2-preview",
        content={
            "parts": [{"text": f"task:search_query {query}"}]
        }
    )
    query_embedding = result["embedding"]
    
    try:
        collection = chroma_client.get_collection("pawsearch")
        if collection.count() == 0:
            return []
    except Exception:
        return []

    # Get dynamic result count just in case collection is small
    k = min(n_results, collection.count())
    
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=k,
        include=["metadatas", "distances"]
    )
    
    hits = []
    if not results or not results["metadatas"] or not results["distances"] or not results["metadatas"][0]:
        return hits

    for meta, distance in zip(results["metadatas"][0], results["distances"][0]):
        hits.append({
            **meta,
            "similarity_score": round(1 - (distance / 2), 3),  # normalize squared L2 to cosine similarity
            "thumbnail_url": f"/api/thumbnail?path={meta['chunk_path']}"
        })
    
    return hits

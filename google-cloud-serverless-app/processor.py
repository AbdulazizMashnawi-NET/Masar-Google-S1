import hashlib
import time
import re
from typing import Dict, Any, List

def compute_document_id(bucket: str, name: str) -> str:
    """Deterministically generates a unique document ID based on bucket and object path."""
    raw = f"{bucket}/{name}"
    return hashlib.sha256(raw.encode('utf-8')).hexdigest()

def extract_tags(text: str) -> List[str]:
    """Extracts thematic domain tags from document content."""
    tags = []
    keywords = {
        'invoice': ['invoice', 'bill', 'receipt', 'payment', 'due date', 'total'],
        'contract': ['agreement', 'contract', 'parties', 'terms and conditions', 'signature'],
        'report': ['summary', 'analysis', 'quarterly', 'metrics', 'findings'],
        'technical': ['architecture', 'api', 'database', 'cloud', 'system', 'serverless'],
        'legal': ['liability', 'governing law', 'confidential', 'jurisdiction']
    }
    lower_text = text.lower()
    for tag, terms in keywords.items():
        if any(term in lower_text for term in terms):
            tags.append(tag)

    return tags if tags else ['general-document']

def simulate_ocr(file_bytes: bytes, filename: str) -> Dict[str, Any]:
    """
    Simulates OCR document scanning and content metadata extraction.
    In production, replace with Google Cloud Document AI or Cloud Vision OCR.
    """
    start_time = time.perf_counter()

    # Try decoding text, fallback to binary representation
    try:
        content = file_bytes.decode('utf-8', errors='ignore')
    except Exception:
        content = f"Binary content of {filename}"

    # Extract metrics
    words = re.findall(r'\b\w+\b', content)
    word_count = len(words) if words else max(1, len(file_bytes) // 6)
    tags = extract_tags(content)

    # Generated summary snippet
    cleaned_lines = [line.strip() for line in content.splitlines() if line.strip()]
    summary = cleaned_lines[0][:200] if cleaned_lines else f"Processed file: {filename}"

    latency_ms = (time.perf_counter() - start_time) * 1000.0

    return {
        "word_count": word_count,
        "tags": tags,
        "summary": summary,
        "latency_ms": round(latency_ms, 2)
    }

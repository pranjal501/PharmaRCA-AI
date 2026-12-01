from io import BytesIO
from pypdf import PdfReader


def extract_pdf_text(file_bytes: bytes) -> tuple[str, int]:
    reader = PdfReader(BytesIO(file_bytes))
    page_count = len(reader.pages)
    chunks: list[str] = []
    for index, page in enumerate(reader.pages, start=1):
        text = (page.extract_text() or "").strip()
        if text:
            chunks.append(f"--- Page {index} of {page_count} ---\n{text}")
    combined = "\n\n".join(chunks).strip()
    if not combined:
        raise ValueError("Uploaded PDF contains no extractable text.")
    return combined, page_count

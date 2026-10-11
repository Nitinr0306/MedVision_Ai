import cv2
import numpy as np
import pytesseract
import re
from PIL import Image
from typing import Dict, List, Any


def _preprocess(img: np.ndarray) -> np.ndarray:
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    if gray.shape[1] < 1500:
        gray = cv2.resize(gray, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    gray = cv2.fastNlMeansDenoising(gray, h=7)
    _, binary = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    return binary


def _extract_sections(text: str) -> List[Dict]:
    sections        = []
    current_heading = "General"
    current_content: List[str] = []

    for line in text.splitlines():
        line = line.strip()
        if not line:
            continue
        is_header = (line.isupper() and len(line) > 3) or bool(re.match(r'^[A-Z][a-zA-Z\s]+:$', line))
        if is_header:
            if current_content:
                sections.append({"heading": current_heading, "content": "\n".join(current_content).strip()})
            current_heading = line.rstrip(':')
            current_content = []
        else:
            current_content.append(line)

    if current_content:
        sections.append({"heading": current_heading, "content": "\n".join(current_content).strip()})
    return sections


def parse_report(file_path: str) -> Dict[str, Any]:
    img = cv2.imread(file_path)
    if img is None:
        raise FileNotFoundError(file_path)

    binary   = _preprocess(img)
    raw_text = pytesseract.image_to_string(Image.fromarray(binary), config='--psm 4 --oem 3')
    sections = _extract_sections(raw_text)

    name_m = re.search(r'(?:Patient|Name)[:\s]+([A-Z][a-z]+(?:\s[A-Z][a-z]+)+)', raw_text)
    date_m = re.search(r'(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})', raw_text)

    return {
        "document_type": "blood_report",
        "raw_text":      raw_text.strip(),
        "sections":      sections,
        "patient_name":  name_m.group(1) if name_m else None,
        "report_date":   date_m.group(1) if date_m else None,
        "section_count": len(sections),
    }
import cv2
import numpy as np
import pytesseract
import base64
import re
from PIL import Image
from typing import List, Dict, Any
from skimage.transform import hough_line, hough_line_peaks
from skimage.feature import canny as sk_canny


def _correct_skew(image: np.ndarray) -> np.ndarray:
    """
    Hough line transform skew correction.
    A 5-degree skew causes Tesseract line-finding to fail completely —
    this is the single highest-impact preprocessing step for prescription OCR.
    """
    gray  = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    edges = sk_canny(gray, sigma=2.0)

    tested_angles = np.linspace(-np.pi / 2, np.pi / 2, 360)
    h, theta, d   = hough_line(edges, theta=tested_angles)

    try:
        _, angles, _ = hough_line_peaks(h, theta, d, num_peaks=20)
        angle = np.rad2deg(np.median(angles))
        if abs(angle) > 0.5:
            M = cv2.getRotationMatrix2D(
                (float(image.shape[1] // 2), float(image.shape[0] // 2)),
                angle, 1.0
            )
            return cv2.warpAffine(
                image, M, (image.shape[1], image.shape[0]),
                flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE
            )
    except Exception:
        pass
    return image


def _extract_medicines(text: str) -> List[Dict]:
    """Extract medicine name, dosage, frequency from OCR text via regex."""
    medicines = []
    pattern = (
        r'(?:Tab\.?|Cap\.?|Inj\.?|Syr\.?)?\s*'
        r'([A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)?)\s+'
        r'(\d+(?:\.\d+)?(?:mg|ml|mcg|g|IU))\s*'
        r'(OD|BD|TDS|QID|SOS|PRN|HS)?'
    )
    for m in re.finditer(pattern, text):
        medicines.append({
            "name":      m.group(1).strip(),
            "dosage":    m.group(2).strip(),
            "frequency": m.group(3) or "Not specified",
        })
    return medicines


def extract_prescription(file_path: str) -> Dict[str, Any]:
    img = cv2.imread(file_path)
    if img is None:
        raise FileNotFoundError(file_path)

    h, w = img.shape[:2]
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # 1. Denoise
    denoised = cv2.fastNlMeansDenoising(gray, h=10, templateWindowSize=7, searchWindowSize=21)

    # 2. Upscale if small
    if w < 1200:
        denoised = cv2.resize(denoised, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
        img      = cv2.resize(img,      None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)

    # 3. Skew correction
    img_corr  = _correct_skew(img)
    gray_corr = cv2.cvtColor(img_corr, cv2.COLOR_BGR2GRAY)

    # 4. Adaptive binarization
    binary = cv2.adaptiveThreshold(
        gray_corr, 255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY,
        blockSize=11, C=2
    )

    # 5. Tesseract
    config   = '--psm 6 --oem 3'
    raw_text = pytesseract.image_to_string(Image.fromarray(binary), config=config)

    # 6. Structure extraction
    medicines = _extract_medicines(raw_text)

    _, buf        = cv2.imencode('.png', binary)
    processed_b64 = base64.b64encode(buf).decode()

    return {
        "document_type": "prescription",
        "raw_text":      raw_text.strip(),
        "medicines":     medicines,
        "processed_b64": processed_b64,
    }
import cv2
import numpy as np
import base64
from typing import Dict, Any


def _remove_shadows(gray: np.ndarray) -> np.ndarray:
    """
    Illumination normalisation — removes shadow gradients.
    Large dilation captures background lighting; dividing normalises it.
    """
    dilated    = cv2.dilate(gray, np.ones((7, 7), np.uint8))
    bg_estimate = cv2.medianBlur(dilated, 21)
    return cv2.divide(gray, bg_estimate, scale=255)


def clean_document(file_path: str) -> Dict[str, Any]:
    img = cv2.imread(file_path)
    if img is None:
        raise FileNotFoundError(file_path)

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    h, w = gray.shape

    # 1. Shadow removal
    no_shadow = _remove_shadows(gray)

    # 2. Denoise
    denoised = cv2.fastNlMeansDenoising(no_shadow, h=10)

    # 3. Remove salt-and-pepper speckles
    kernel  = np.ones((2, 2), np.uint8)
    morphed = cv2.morphologyEx(denoised, cv2.MORPH_OPEN, kernel, iterations=1)

    # 4. Adaptive binarization
    binary = cv2.adaptiveThreshold(
        morphed, 255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY,
        blockSize=15, C=8
    )

    # 5. Crop 5px border artifacts
    cropped = binary[5:h - 5, 5:w - 5]

    _, buf      = cv2.imencode('.png', cropped)
    cleaned_b64 = base64.b64encode(buf).decode()

    return {
        "cleaned_b64":   cleaned_b64,
        "text_density":  round(float(np.mean(binary == 0) * 100), 2),
        "original_size": f"{w}x{h}",
        "output_size":   f"{w - 10}x{h - 10}",
    }
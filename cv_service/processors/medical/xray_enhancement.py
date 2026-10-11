import cv2
import numpy as np
import base64
from typing import Dict, Any


def enhance_xray(file_path: str) -> Dict[str, Any]:
    """
    CLAHE pipeline for X-ray enhancement.
    CLAHE divides the image into tiles and equalizes each independently
    with a noise clip limit — preventing the blow-out that global
    histogram equalization causes on bright bone regions.
    """
    img = cv2.imread(file_path)
    if img is None:
        raise FileNotFoundError(file_path)

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # Bilateral filter — denoises while preserving anatomical edges
    denoised = cv2.bilateralFilter(gray, d=9, sigmaColor=75, sigmaSpace=75)

    # CLAHE — clipLimit=2.0 caps noise amplification per tile
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    cl1   = clahe.apply(denoised)

    # Gamma correction (0.8 brightens underexposed dark regions)
    gamma     = 0.8
    table     = np.array([(i / 255.0) ** (1.0 / gamma) * 255
                          for i in np.arange(256)]).astype(np.uint8)
    gc = cv2.LUT(cl1, table)

    # Unsharp masking — sharpen anatomical boundaries
    blurred   = cv2.GaussianBlur(gc, (0, 0), sigmaX=3)
    sharpened = cv2.addWeighted(gc, 1.5, blurred, -0.5, 0)

    original_std   = float(np.std(gray))
    enhanced_std   = float(np.std(sharpened))
    contrast_ratio = round(enhanced_std / (original_std + 1e-5), 2)

    _, buf       = cv2.imencode('.png', sharpened)
    enhanced_b64 = base64.b64encode(buf).decode()

    return {
        "document_type":  "xray",
        "enhanced_b64":   enhanced_b64,
        "contrast_ratio": contrast_ratio,
        "original_std":   round(original_std, 2),
        "enhanced_std":   round(enhanced_std, 2),
        "clahe_clip":     2.0,
        "tile_grid":      "8x8",
    }
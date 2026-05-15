import cv2
import numpy as np
from typing import Dict, Any


def analyze_quality(file_path: str) -> Dict[str, Any]:
    """
    Laplacian variance blur detection + brightness + noise estimation.

    Blur thresholds (empirical for medical documents):
      > 500  : sharp
      100–500: acceptable
      < 100  : blurry — OCR will likely fail
      < 20   : severely blurred — do not process
    """
    img = cv2.imread(file_path)
    if img is None:
        raise FileNotFoundError(file_path)

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    h, w = gray.shape

    # Blur
    lap_var = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    blur_label = (
        "sharp"            if lap_var > 500 else
        "acceptable"       if lap_var > 100 else
        "blurry"           if lap_var > 20  else
        "severely_blurry"
    )

    # Brightness
    mean_b = float(np.mean(gray))
    brightness_label = (
        "underexposed" if mean_b < 60  else
        "overexposed"  if mean_b > 220 else
        "normal"
    )

    # Noise — residual after Gaussian blur
    blurred   = cv2.GaussianBlur(gray, (5, 5), 0)
    noise_std = float(np.std(gray.astype(np.float32) - blurred.astype(np.float32)))
    noise_label = "low" if noise_std < 5 else "medium" if noise_std < 15 else "high"

    is_usable = (lap_var > 100 and brightness_label == "normal" and noise_std < 15)

    return {
        "blur_score":       round(lap_var, 2),
        "blur_label":       blur_label,
        "brightness_mean":  round(mean_b, 2),
        "brightness_label": brightness_label,
        "noise_std":        round(noise_std, 2),
        "noise_label":      noise_label,
        "is_usable":        is_usable,
        "resolution":       f"{w}x{h}",
        "recommendation":   "Proceed with processing" if is_usable
                            else "Re-scan recommended: quality below threshold",
    }
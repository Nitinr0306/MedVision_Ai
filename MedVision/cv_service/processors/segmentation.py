import cv2
import numpy as np
import base64


def segment(file_path: str) -> str:
    img = cv2.imread(file_path)
    if img is None:
        raise FileNotFoundError(file_path)

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # Otsu auto-threshold
    _, otsu = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

    # Morphological opening — remove salt-and-pepper speckles
    kernel  = np.ones((3, 3), np.uint8)
    cleaned = cv2.morphologyEx(otsu, cv2.MORPH_OPEN, kernel, iterations=1)

    _, buf = cv2.imencode('.png', cleaned)
    return base64.b64encode(buf).decode()
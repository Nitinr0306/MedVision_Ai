import cv2
import numpy as np
import base64


def enhance(file_path: str) -> str:
    img = cv2.imread(file_path)
    if img is None:
        raise FileNotFoundError(f"File not found: {file_path}")

    # Equalize only the Y (luminance) channel to avoid colour distortion
    ycrcb = cv2.cvtColor(img, cv2.COLOR_BGR2YCrCb)
    ycrcb[:, :, 0] = cv2.equalizeHist(ycrcb[:, :, 0])
    enhanced = cv2.cvtColor(ycrcb, cv2.COLOR_YCrCb2BGR)

    _, buf = cv2.imencode('.png', enhanced)
    return base64.b64encode(buf).decode()
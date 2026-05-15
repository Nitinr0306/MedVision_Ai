import cv2
import numpy as np
import base64


def detect_features(file_path: str) -> str:
    img = cv2.imread(file_path)
    if img is None:
        raise FileNotFoundError(file_path)

    gray   = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    gray_f = np.float32(gray)

    # Harris corners
    corners = cv2.cornerHarris(gray_f, blockSize=2, ksize=3, k=0.04)
    corners = cv2.dilate(corners, None)
    out     = img.copy()
    out[corners > 0.01 * corners.max()] = [0, 0, 255]

    # ORB keypoints (patent-free, rotation-invariant)
    orb       = cv2.ORB_create(nfeatures=500)
    keypoints, _ = orb.detectAndCompute(gray, None)
    orb_out   = cv2.drawKeypoints(
        img, keypoints, None,
        color=(0, 255, 0),
        flags=cv2.DrawMatchesFlags_DRAW_RICH_KEYPOINTS
    )

    _, buf = cv2.imencode('.png', orb_out)
    return base64.b64encode(buf).decode()
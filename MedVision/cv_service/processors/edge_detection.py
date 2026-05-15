import cv2
import base64


def canny_edges(file_path: str) -> str:
    img = cv2.imread(file_path)
    if img is None:
        raise FileNotFoundError(file_path)

    gray    = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    # threshold1=50 (not an edge), threshold2=150 (is an edge), rule: T2 = 2x-3x T1
    edges   = cv2.Canny(blurred, threshold1=50, threshold2=150)

    _, buf = cv2.imencode('.png', edges)
    return base64.b64encode(buf).decode()
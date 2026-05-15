import cv2
import pytesseract
from PIL import Image

# pytesseract.pytesseract.tesseract_cmd = r'/usr/bin/tesseract'


def extract_text(file_path: str) -> str:
    img = cv2.imread(file_path)
    if img is None:
        raise FileNotFoundError(file_path)

    h, w = img.shape[:2]
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # Upscale if too small (Tesseract needs ~300 DPI equivalent)
    if w < 1000 or h < 700:
        gray = cv2.resize(gray, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)

    # Denoise
    denoised = cv2.fastNlMeansDenoising(gray, h=10)

    # Adaptive binarization
    binary = cv2.adaptiveThreshold(
        denoised, 255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY,
        blockSize=11, C=2
    )

    # PSM 6 = uniform block, OEM 3 = LSTM engine only
    config  = '--psm 6 --oem 3'
    pil_img = Image.fromarray(binary)
    text    = pytesseract.image_to_string(pil_img, config=config)

    return text.strip()
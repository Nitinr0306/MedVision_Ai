from fastapi import FastAPI
from pydantic import BaseModel,Field
from typing import List
import traceback, time

from processors.enhancement       import enhance
from processors.edge_detection     import canny_edges
from processors.feature_detection  import detect_features
from processors.segmentation       import segment
from processors.ocr                import extract_text
from processors.video              import extract_frames, get_video_metadata
from processors.medical.medical_classifier import classify_medical_document
from processors.medical.prescription_ocr  import extract_prescription
from processors.medical.xray_enhancement  import enhance_xray
from processors.medical.scan_quality      import analyze_quality
from processors.medical.report_parser     import parse_report
from processors.medical.document_cleanup  import clean_document

app = FastAPI(title="MedVision AI — Medical CV Service", version="1.0.0")


class ProcessRequest(BaseModel):
    file_path: str = Field(alias="filePath")
    original_name: str = Field(alias="originalName")
    operations: List[str]
    file_type: str = Field(default="image", alias="fileType")


@app.post("/process")
async def process(req: ProcessRequest):
    start  = time.time()
    result = {
        "fileName":     req.original_name,
        "outputImages": [],
        "ocrText":      None,
        "medicalData":  {},
        "metadata":     {},
        "error":        None,
    }

    try:
        import cv2
        img = cv2.imread(req.file_path)
        if img is None:
            raise FileNotFoundError(f"Cannot read: {req.file_path}")

        h, w = img.shape[:2]

        for op in req.operations:

            if op == "enhance":
                b64 = enhance(req.file_path)
                result["outputImages"].append({"operation": op, "base64": b64, "label": "Enhanced"})

            elif op == "edges":
                b64 = canny_edges(req.file_path)
                result["outputImages"].append({"operation": op, "base64": b64, "label": "Edge Detection"})

            elif op == "features":
                b64 = detect_features(req.file_path)
                result["outputImages"].append({"operation": op, "base64": b64, "label": "Feature Detection (ORB)"})

            elif op == "segment":
                b64 = segment(req.file_path)
                result["outputImages"].append({"operation": op, "base64": b64, "label": "Segmentation (Otsu)"})

            elif op == "ocr":
                result["ocrText"] = extract_text(req.file_path)

            elif op == "classify":
                cls = classify_medical_document(req.file_path)
                result["medicalData"].update(cls)

            elif op == "prescription_ocr":
                data = extract_prescription(req.file_path)
                result["ocrText"] = data.get("raw_text")
                result["medicalData"].update(data)
                b64 = data.get("processed_b64")
                if b64:
                    result["outputImages"].append({
                        "operation": op, "base64": b64,
                        "label": "Processed Prescription (Binarized)"
                    })

            elif op == "xray_enhance":
                data = enhance_xray(req.file_path)
                result["medicalData"].update({k: v for k, v in data.items() if k != "enhanced_b64"})
                result["outputImages"].append({
                    "operation": op, "base64": data["enhanced_b64"],
                    "label": "X-Ray Enhanced (CLAHE)"
                })

            elif op == "quality_check":
                result["medicalData"]["quality_score"] = analyze_quality(req.file_path)

            elif op == "report_parse":
                data = parse_report(req.file_path)
                result["ocrText"] = data.get("raw_text")
                result["medicalData"].update(data)

            elif op == "document_cleanup":
                data = clean_document(req.file_path)
                result["outputImages"].append({
                    "operation": op, "base64": data["cleaned_b64"],
                    "label": "Cleaned Document"
                })

        elapsed = int((time.time() - start) * 1000)
        result["metadata"] = {"width": w, "height": h, "processing_time_ms": elapsed}

    except Exception as e:
        result["error"] = str(e)
        traceback.print_exc()

    return result


@app.get("/health")
def health():
    return {"status": "UP", "service": "MedVision AI CV Service"}
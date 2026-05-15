import cv2
from pathlib import Path
from typing import List


def extract_frames(
    video_path:     str,
    every_n_frames: int = 30,
    max_frames:     int = 10
) -> List[str]:
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise ValueError(f"Cannot open video: {video_path}")

    output_dir = Path(video_path).parent / "outputs"
    output_dir.mkdir(exist_ok=True)

    saved: List[str] = []
    frame_idx = 0

    try:
        while True:
            ret, frame = cap.read()
            if not ret:
                break
            if frame_idx % every_n_frames == 0:
                thumb    = cv2.resize(frame, (640, 480))
                out_path = output_dir / f"frame_{frame_idx:06d}.jpg"
                cv2.imwrite(str(out_path), thumb, [cv2.IMWRITE_JPEG_QUALITY, 85])
                saved.append(str(out_path))
                if len(saved) >= max_frames:
                    break
            frame_idx += 1
    finally:
        cap.release()   # always release — file stays locked otherwise

    return saved


def get_video_metadata(video_path: str) -> dict:
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise ValueError(f"Cannot open: {video_path}")
    try:
        return {
            "fps":    round(cap.get(cv2.CAP_PROP_FPS), 2),
            "frames": int(cap.get(cv2.CAP_PROP_FRAME_COUNT)),
            "width":  int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)),
            "height": int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)),
        }
    finally:
        cap.release()
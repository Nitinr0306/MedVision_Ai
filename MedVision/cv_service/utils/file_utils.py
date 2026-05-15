import os
import time
from pathlib import Path


def ensure_dir(path: str) -> Path:
    p = Path(path)
    p.mkdir(parents=True, exist_ok=True)
    return p


def safe_delete(path: str) -> bool:
    try:
        os.remove(path)
        return True
    except Exception:
        return False


def get_extension(filename: str) -> str:
    return Path(filename).suffix.lstrip('.').lower()


def is_allowed(filename: str, allowed: set = None) -> bool:
    if allowed is None:
        allowed = {'jpg', 'jpeg', 'png', 'webp', 'mp4'}
    return get_extension(filename) in allowed


def cleanup_temp(directory: str, max_age_seconds: int = 3600):
    """Delete files older than max_age_seconds to prevent disk fill-up."""
    now = time.time()
    for f in Path(directory).iterdir():
        if f.is_file() and (now - f.stat().st_mtime) > max_age_seconds:
            safe_delete(str(f))
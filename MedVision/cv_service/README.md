\# MedVision AI



AI-Powered Medical Imaging \& Document Intelligence Platform



\## Architecture



Browser → Next.js :3000 → Spring Boot :8081 → Python FastAPI :8000



\## Services



| Service | Tech | Port |

|---------|------|------|

| Frontend | Next.js 14 + TypeScript | 3000 |

| Backend | Spring Boot 3 + Java 17 | 8081 |

| CV Service | Python + FastAPI + OpenCV | 8000 |



\## Quick Start



```bash

\# Frontend

cd frontend \&\& npm install \&\& npm run dev



\# Backend

cd backend \&\& mvn spring-boot:run



\# CV Service

cd cv\_service

python -m venv venv \&\& source venv/bin/activate

pip install -r requirements.txt

uvicorn main:app --reload --port 8000

```



\## Medical Operations



| Operation | Description |

|-----------|-------------|

| `classify` | Detect document type (X-ray / prescription / report / MRI) |

| `prescription\_ocr` | Extract medicines, dosages, frequencies |

| `xray\_enhance` | CLAHE contrast enhancement for X-rays |

| `quality\_check` | Blur / brightness / noise scan quality score |

| `report\_parse` | Structured JSON extraction from lab reports |

| `document\_cleanup` | Shadow removal + skew correction + binarization |



\## Scope



Preprocessing · Enhancement · OCR · Extraction · Classification only.

This system does \*\*not\*\* diagnose diseases or provide medical certainty.


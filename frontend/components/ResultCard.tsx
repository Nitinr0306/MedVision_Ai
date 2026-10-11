'use client'
import { useState } from 'react'
import { FileResult, FileEntry } from '@/types'
import MedicalDataCard from './MedicalDataCard'

interface Props {
    result: FileResult
    originalFile: FileEntry | undefined
}

export default function ResultCard({ result, originalFile }: Props) {
    const [showOcr, setShowOcr] = useState(false)

    if (result.error) {
        return (
            <div style={{
                background: '#2a0f0f', border: '1px solid #ef4444',
                borderRadius: '6px', padding: '16px', marginBottom: '16px',
            }}>
                <div style={{ fontSize: '12px', color: '#f87171', fontWeight: '700', marginBottom: '4px' }}>
                    ✕ {result.fileName}
                </div>
                <div style={{ fontSize: '13px', color: '#fca5a5' }}>{result.error}</div>
            </div>
        )
    }

    return (
        <div style={{
            background: '#0a0a0a', border: '1px solid #1e1e1e',
            borderRadius: '8px', padding: '20px', marginBottom: '16px',
            animation: 'fadeIn 0.3s ease forwards',
        }}>
            {/* File name + meta */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#fff' }}>
                    {result.fileName}
                </div>
                {result.metadata && (
                    <div style={{ fontSize: '11px', color: '#555', fontFamily: 'monospace' }}>
                        {result.metadata.width}×{result.metadata.height}px
                        &nbsp;·&nbsp;{result.metadata.processing_time_ms}ms
                    </div>
                )}
            </div>

            {/* Output images grid */}
            {result.outputImages && result.outputImages.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
                    {result.outputImages.map((img, i) => (
                        <div key={i}>
                            <div style={{ fontSize: '10px', color: 'yellow', letterSpacing: '.06em',
                                textTransform: 'uppercase', marginBottom: '5px' }}>
                                {img.label}
                            </div>
                            <img
                                src={`data:image/png;base64,${img.base64}`}
                                alt={img.label}
                                className="result-img"
                                style={{
                                    width: '100%', border: '1px solid #1e1e1e', borderRadius: '4px'
                            }}

                                onDoubleClick={() => {
                                    const imageSrc = `data:image/png;base64,${img.base64}`;
                                    const newTab = window.open();

                                    if (newTab) {
                                        newTab.document.write(`
            <html>
            <head>
                <title>${img.label}</title>

                <style>
                    body {
                        margin: 0;
                        padding: 20px;
                        background: #111;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        min-height: 100vh;
                        overflow: auto;
                    }

                    .image-container {
                        width: 100%;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                    }

                    img {
                        max-width: 100%;
                        max-height: 95vh;
                        width: auto;
                        height: auto;
                        object-fit: contain;
                        border-radius: 8px;
                        box-shadow: 0 0 20px rgba(255,255,255,0.1);
                    }
                </style>
            </head>

            <body>
                <div class="image-container">
                    <img src="${imageSrc}" alt="${img.label}" />
                </div>
            </body>
            </html>
        `);

                                        newTab.document.close();
                                    }
                                }}
                            />
                        </div>
                    ))}
                </div>
            )}

            {/* Medical data */}
            {result.medicalData && Object.keys(result.medicalData).length > 0 && (
                <MedicalDataCard data={result.medicalData} />
            )}

            {/* OCR text */}
            {result.ocrText && (
                <div style={{ marginTop: '14px' }}>
                    <button
                        onClick={() => setShowOcr(v => !v)}
                        style={{
                            background: 'none', border: '1px solid #2a2a2a',
                            borderRadius: '4px', color: '#666', cursor: 'pointer',
                            fontSize: '11px', padding: '4px 10px', marginBottom: '8px',
                        }}
                    >
                        {showOcr ? '▲ Hide OCR Text' : '▼ Show OCR Text'}
                    </button>
                    {showOcr && (
                        <pre style={{
                            background: '#0d0d0d', border: '1px solid #1e1e1e', borderRadius: '4px',
                            padding: '12px 14px', fontSize: '12px', color: '#ccc',
                            whiteSpace: 'pre-wrap', maxHeight: '300px', overflowY: 'auto',
                        }}>
              {result.ocrText}
            </pre>
                    )}
                </div>
            )}
        </div>
    )
}
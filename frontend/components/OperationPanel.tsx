'use client'
import { Operation } from '@/types'

interface Props {
    selected: Operation[]
    onChange: (ops: Operation[]) => void
}

const OPERATIONS: { id: Operation; label: string; desc: string; color: string }[] = [
    { id: 'enhance',         label: 'Enhance',          desc: 'Histogram equalization',         color: '#7c6af7' },
    { id: 'edges',           label: 'Edge Detection',   desc: 'Canny edge map',                 color: '#7c6af7' },
    { id: 'features',        label: 'Features',         desc: 'Harris + ORB keypoints',         color: '#7c6af7' },
    { id: 'segment',         label: 'Segment',          desc: 'Otsu binarization',              color: '#7c6af7' },
    { id: 'ocr',             label: 'OCR',              desc: 'Generic text extraction',        color: '#7c6af7' },
    { id: 'classify',        label: '★ Classify',       desc: 'Detect document type',           color: '#06b6d4' },
    { id: 'prescription_ocr',label: '★ Rx OCR',         desc: 'Prescription + medicine parse',  color: '#06b6d4' },
    { id: 'xray_enhance',    label: '★ X-Ray CLAHE',    desc: 'Adaptive contrast enhance',      color: '#06b6d4' },
    { id: 'quality_check',   label: '★ Quality Check',  desc: 'Blur / brightness / noise',      color: '#06b6d4' },
    { id: 'report_parse',    label: '★ Report Parse',   desc: 'Structured JSON from reports',   color: '#06b6d4' },
]

export default function OperationPanel({ selected, onChange }: Props) {
    const toggle = (op: Operation) => {
        onChange(
            selected.includes(op) ? selected.filter(o => o !== op) : [...selected, op]
        )
    }

    return (
        <div style={{ marginTop: '20px' }}>
            <div style={{ fontSize: '11px', color: '#555', letterSpacing: '.08em', marginBottom: '10px' }}>
                SELECT OPERATIONS
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {OPERATIONS.map(op => {
                    const active = selected.includes(op.id)
                    return (
                        <button
                            key={op.id}
                            onClick={() => toggle(op.id)}
                            title={op.desc}
                            style={{
                                padding: '7px 14px',
                                borderRadius: '6px',
                                border: `1px solid ${active ? op.color : '#2a2a2a'}`,
                                background: active ? (op.color === '#06b6d4' ? '#0c2a30' : '#2a2540') : '#111',
                                color: active ? op.color : '#666',
                                fontSize: '12px',
                                fontWeight: active ? '700' : '400',
                                cursor: 'pointer',
                                transition: 'all .15s',
                            }}
                        >
                            {op.label}
                        </button>
                    )
                })}
            </div>
            {selected.length === 0 && (
                <div style={{ fontSize: '12px', color: '#f87171', marginTop: '8px' }}>
                    Select at least one operation
                </div>
            )}
        </div>
    )
}
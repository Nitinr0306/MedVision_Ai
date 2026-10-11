import { MedicalExtraction } from '@/types'

interface Props { data: MedicalExtraction }

const DOC_LABELS: Record<string, string> = {
    prescription: '📋 Prescription',
    xray:         '🩻 X-Ray',
    blood_report: '🧪 Blood Report',
    mri:          '🧠 MRI Scan',
    generic:      '📄 Generic',
}

function Row({ label, value }: { label: string; value: string }) {
    return (
        <div style={{ display: 'flex', gap: '10px', marginBottom: '6px', fontSize: '13px' }}>
            <span style={{ color: '#4b8c97', minWidth: '110px', flexShrink: 0 }}>{label}</span>
            <span style={{ color: '#ccc' }}>{value}</span>
        </div>
    )
}

export default function MedicalDataCard({ data }: Props) {
    return (
        <div style={{
            background: '#0c2a30', border: '1px solid #06b6d4',
            borderRadius: '6px', padding: '14px 16px', marginTop: '12px',
        }}>
            <div style={{ fontSize: '10px', fontWeight: '700', letterSpacing: '.1em',
                color: '#22d3ee', textTransform: 'uppercase', marginBottom: '10px' }}>
                Medical Extraction
            </div>

            {data.document_type && (
                <Row label="Document Type" value={DOC_LABELS[data.document_type] ?? data.document_type} />
            )}
            {data.confidence && (
                <Row label="Confidence" value={data.confidence} />
            )}
            {data.patient_name && (
                <Row label="Patient" value={data.patient_name} />
            )}
            {data.date && (
                <Row label="Date" value={data.date} />
            )}
            {data.contrast_ratio !== undefined && (
                <Row label="Contrast Ratio" value={`${data.contrast_ratio}×`} />
            )}
            {data.reasoning && (
                <Row label="Reasoning" value={data.reasoning} />
            )}

            {/* Medicines */}
            {data.medicines && data.medicines.length > 0 && (
                <div style={{ marginTop: '10px' }}>
                    <div style={{ fontSize: '11px', color: '#4b8c97', marginBottom: '6px' }}>
                        MEDICINES ({data.medicines.length})
                    </div>
                    {data.medicines.map((m, i) => (
                        <div key={i} style={{
                            background: '#0a1f24', border: '1px solid #0e3a45',
                            borderRadius: '4px', padding: '8px 10px', marginBottom: '6px',
                            fontSize: '12px',
                        }}>
                            <span style={{ color: '#22d3ee', fontWeight: '600' }}>{m.name}</span>
                            <span style={{ color: '#aaa', marginLeft: '8px' }}>{m.dosage}</span>
                            <span style={{ color: '#555', marginLeft: '8px' }}>{m.frequency}</span>
                        </div>
                    ))}
                </div>
            )}

            {/* Sections */}
            {data.sections && data.sections.length > 0 && (
                <div style={{ marginTop: '10px' }}>
                    <div style={{ fontSize: '11px', color: '#4b8c97', marginBottom: '6px' }}>
                        REPORT SECTIONS ({data.sections.length})
                    </div>
                    {data.sections.map((s, i) => (
                        <div key={i} style={{ marginBottom: '8px' }}>
                            <div style={{ fontSize: '12px', fontWeight: '600', color: '#06b6d4' }}>{s.heading}</div>
                            <div style={{ fontSize: '12px', color: '#aaa', whiteSpace: 'pre-wrap', marginTop: '2px' }}>
                                {s.content.slice(0, 200)}{s.content.length > 200 ? '...' : ''}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Quality score */}
            {data.quality_score && (
                <div style={{ marginTop: '10px' }}>
                    <div style={{ fontSize: '11px', color: '#4b8c97', marginBottom: '6px' }}>SCAN QUALITY</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                        {[
                            ['Blur Score',  `${data.quality_score.blur_score} (${data.quality_score.blur_label})`],
                            ['Brightness',  `${data.quality_score.brightness_mean} (${data.quality_score.brightness_label})`],
                            ['Noise',       `${data.quality_score.noise_std} (${data.quality_score.noise_label})`],
                            ['Resolution',  data.quality_score.resolution],
                        ].map(([k, v]) => (
                            <div key={k} style={{ fontSize: '12px' }}>
                                <span style={{ color: '#4b8c97' }}>{k}: </span>
                                <span style={{ color: '#ccc' }}>{v}</span>
                            </div>
                        ))}
                    </div>
                    <div style={{
                        marginTop: '8px', padding: '6px 10px', borderRadius: '4px', fontSize: '12px',
                        background: data.quality_score.is_usable ? '#0f2a1a' : '#2a0f0f',
                        border: `1px solid ${data.quality_score.is_usable ? '#22c55e' : '#ef4444'}`,
                        color: data.quality_score.is_usable ? '#4ade80' : '#f87171',
                    }}>
                        {data.quality_score.recommendation}
                    </div>
                </div>
            )}
        </div>
    )
}
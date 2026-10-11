export default function Header() {
    return (
        <header style={{
            borderBottom: '1px solid #1a1a1a',
            padding: '16px 24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            background: '#0a0a0a',
        }}>
            <div style={{
                width: '32px', height: '32px', borderRadius: '6px',
                background: '#06b6d4', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '16px', fontWeight: '700', color: '#000',
            }}>M</div>
            <div>
                <div style={{ fontWeight: '700', fontSize: '15px', color: '#fff' }}>
                    MedVision AI
                </div>
                <div style={{ fontSize: '11px', color: '#555', letterSpacing: '.06em' }}>
                    MEDICAL IMAGING & DOCUMENT INTELLIGENCE
                </div>
            </div>
        </header>
    )
}
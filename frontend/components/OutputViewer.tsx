import { ProcessResponse, FileEntry } from '@/types'
import ResultCard from './ResultCard'

interface Props {
    data: ProcessResponse
    originalFiles: FileEntry[]
}

export default function OutputViewer({ data, originalFiles }: Props) {
    return (
        <div style={{ marginTop: '32px' }}>
            {/* Summary bar */}
            <div style={{
                display: 'flex', gap: '16px', marginBottom: '20px',
                padding: '12px 16px', background: '#0a0a0a',
                border: '1px solid #1e1e1e', borderRadius: '6px',
                fontSize: '13px',
            }}>
                <span style={{ color: '#22c55e' }}>✓ {data.total_files - data.failed_files} succeeded</span>
                {data.failed_files > 0 && (
                    <span style={{ color: '#ef4444' }}>✕ {data.failed_files} failed</span>
                )}
            </div>

            {/* One card per file */}
            {data.results.map((result, i) => (
                <ResultCard
                    key={i}
                    result={result}
                    originalFile={originalFiles.find(f => f.file.name === result.fileName)}
                />
            ))}
        </div>
    )
}
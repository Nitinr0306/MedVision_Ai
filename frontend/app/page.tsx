'use client'
import { useState, useCallback } from 'react'
import { FileEntry, Operation, ProcessResponse } from '@/types'
import { processFiles } from '@/lib/api'
import Header from '@/components/Header'
import MultiUpload from '@/components/MultiUpload'
import OperationPanel from '@/components/OperationPanel'
import OutputViewer from '@/components/OutputViewer'

const MAX_FILES   = 5
const MAX_SIZE_MB = 10

export default function Page() {
    const [files,    setFiles]    = useState<FileEntry[]>([])
    const [ops,      setOps]      = useState<Operation[]>(['enhance', 'ocr'])
    const [response, setResponse] = useState<ProcessResponse | null>(null)
    const [loading,  setLoading]  = useState(false)
    const [error,    setError]    = useState<string | null>(null)

    const handleAdd = useCallback((incoming: File[]) => {
        const entries: FileEntry[] = incoming
            .filter(f => {
                if (f.size > MAX_SIZE_MB * 1024 * 1024) {
                    alert(`${f.name} exceeds ${MAX_SIZE_MB}MB`)
                    return false
                }
                return true
            })
            .map(f => ({
                id:      Math.random().toString(36).slice(2),
                file:    f,
                preview: f.type.startsWith('image/') ? URL.createObjectURL(f) : null,
                status:  'idle' as const,
            }))

        setFiles(prev => {
            const combined = [...prev, ...entries]
            if (combined.length > MAX_FILES) {
                alert(`Maximum ${MAX_FILES} files allowed`)
                return prev
            }
            return combined
        })
    }, [])

    const handleRemove = useCallback((id: string) => {
        setFiles(prev => prev.filter(f => f.id !== id))
    }, [])

    const handleSubmit = async () => {
        if (!files.length || !ops.length) return
        setLoading(true)
        setError(null)
        try {
            const res = await processFiles(files.map(fe => fe.file), ops)
            setResponse(res)
        } catch (e: any) {
            setError(e.message ?? 'Processing failed. Is the backend running?')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ minHeight: '100vh', background: '#000', color: '#fff' }}>
            <Header />
            <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px' }}>
                <MultiUpload files={files} onAdd={handleAdd} onRemove={handleRemove} />
                <OperationPanel selected={ops} onChange={setOps} />

                <button
                    onClick={handleSubmit}
                    disabled={loading || !files.length || !ops.length}
                    style={{
                        marginTop:    '20px',
                        background:   loading ? '#0e3a45' : '#06b6d4',
                        color:        '#000',
                        border:       'none',
                        borderRadius: '6px',
                        padding:      '12px 32px',
                        fontSize:     '14px',
                        fontWeight:   '700',
                        cursor:       loading ? 'not-allowed' : 'pointer',
                        opacity:      (!files.length || !ops.length) ? 0.5 : 1,
                    }}
                >
                    {loading ? '⟳  Analyzing...' : '▶  Run Medical Analysis'}
                </button>

                {error && (
                    <div style={{
                        marginTop: '12px', padding: '12px 16px',
                        background: '#2a0f0f', border: '1px solid #ef4444',
                        borderRadius: '6px', color: '#fca5a5', fontSize: '13px',
                    }}>
                        {error}
                    </div>
                )}

                {response && <OutputViewer data={response} originalFiles={files} />}
            </div>
        </div>
    )
}
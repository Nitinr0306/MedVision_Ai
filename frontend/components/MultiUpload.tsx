'use client'
import { useCallback, useRef } from 'react'
import { FileEntry } from '@/types'

interface Props {
    files: FileEntry[]
    onAdd: (files: File[]) => void
    onRemove: (id: string) => void
}

const ACCEPTED = 'image/jpeg,image/png,image/webp,video/mp4'

export default function MultiUpload({ files, onAdd, onRemove }: Props) {
    const inputRef = useRef<HTMLInputElement>(null)

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault()
            onAdd(Array.from(e.dataTransfer.files))
        },
        [onAdd]
    )

    return (
        <div>
            {/* Drop zone */}
            <div
                onDrop={handleDrop}
                onDragOver={e => e.preventDefault()}
                onClick={() => inputRef.current?.click()}
                style={{
                    border: '1px dashed #333',
                    borderRadius: '8px',
                    padding: '32px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    background: '#0a0a0a',
                    transition: 'border-color .15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = '#06b6d4')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = '#333')}
            >
                <div style={{ fontSize: '28px', marginBottom: '8px' }}>⬆</div>
                <div style={{ fontSize: '14px', color: '#aaa' }}>
                    Drop medical scans / prescriptions / reports here
                </div>
                <div style={{ fontSize: '12px', color: '#555', marginTop: '6px' }}>
                    JPEG · PNG · WebP · MP4 &nbsp;·&nbsp; Max 10MB each &nbsp;·&nbsp; Up to 5 files
                </div>
            </div>

            <input
                ref={inputRef}
                type="file"
                multiple
                accept={ACCEPTED}
                style={{ display: 'none' }}
                onChange={e => {
                    if (e.target.files) onAdd(Array.from(e.target.files))
                    e.target.value = ''
                }}
            />

            {/* File list */}
            {files.length > 0 && (
                <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {files.map(fe => (
                        <div
                            key={fe.id}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '10px',
                                background: '#111', border: '1px solid #1e1e1e',
                                borderRadius: '6px', padding: '10px 14px',
                            }}
                        >
                            {fe.preview ? (
                                <img
                                    src={fe.preview}
                                    alt=""
                                    style={{ width: '36px', height: '36px', objectFit: 'cover', borderRadius: '4px' }}
                                />
                            ) : (
                                <div style={{
                                    width: '36px', height: '36px', background: '#1a1a1a',
                                    borderRadius: '4px', display: 'flex', alignItems: 'center',
                                    justifyContent: 'center', fontSize: '18px',
                                }}>🎬</div>
                            )}
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: '13px', color: '#ccc', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {fe.file.name}
                                </div>
                                <div style={{ fontSize: '11px', color: '#555' }}>
                                    {(fe.file.size / 1024).toFixed(0)} KB
                                </div>
                            </div>
                            <button
                                onClick={() => onRemove(fe.id)}
                                style={{
                                    background: 'none', border: '1px solid #333', borderRadius: '4px',
                                    color: '#666', cursor: 'pointer', padding: '4px 8px', fontSize: '12px',
                                }}
                            >
                                ✕
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
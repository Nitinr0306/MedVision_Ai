'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

interface Props {
    original: string
    processed: string
    label: string
}

export default function CompareSlider({ original, processed, label }: Props) {
    const [pos, setPos] = useState(50)
    const containerRef = useRef<HTMLDivElement>(null)
    const dragging = useRef(false)

    const updatePos = useCallback((clientX: number) => {
        if (!containerRef.current) return
        const rect = containerRef.current.getBoundingClientRect()
        const pct = ((clientX - rect.left) / rect.width) * 100
        setPos(Math.max(0, Math.min(100, pct)))
    }, [])

    useEffect(() => {
        const onUp = () => {
            dragging.current = false
        }
        const onMove = (e: MouseEvent) => {
            if (dragging.current) updatePos(e.clientX)
        }
        const onTouch = (e: TouchEvent) => {
            if (dragging.current && e.touches[0]) updatePos(e.touches[0].clientX)
        }
        window.addEventListener('mousemove', onMove)
        window.addEventListener('mouseup', onUp)
        window.addEventListener('touchmove', onTouch)
        window.addEventListener('touchend', onUp)
        return () => {
            window.removeEventListener('mousemove', onMove)
            window.removeEventListener('mouseup', onUp)
            window.removeEventListener('touchmove', onTouch)
            window.removeEventListener('touchend', onUp)
        }
    }, [updatePos])

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <div className="text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                    {label} — drag to compare
                </div>
                <div className="text-[10px] tabular-nums text-zinc-500">{Math.round(pos)}%</div>
            </div>

            <div
                ref={containerRef}
                className="relative isolate select-none rounded-xl overflow-hidden border border-white/[0.08] bg-black cursor-col-resize touch-none"
                onMouseDown={e => {
                    dragging.current = true
                    updatePos(e.clientX)
                }}
                onTouchStart={e => {
                    dragging.current = true
                    if (e.touches[0]) updatePos(e.touches[0].clientX)
                }}
                role="slider"
                aria-label={`${label} comparison`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(pos)}
                tabIndex={0}
                onKeyDown={e => {
                    if (e.key === 'ArrowLeft') setPos(p => Math.max(0, p - 4))
                    if (e.key === 'ArrowRight') setPos(p => Math.min(100, p + 4))
                }}
            >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={original} alt="Original" className="block w-full select-none" draggable={false} />

                <div
                    className="absolute inset-0"
                    style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={processed} alt="Processed" className="block w-full select-none" draggable={false} />
                </div>

                <span className="absolute top-3 left-3 rounded-md bg-black/60 backdrop-blur px-2 py-0.5 text-[10px] uppercase tracking-wider text-zinc-300 border border-white/10">
                    Original
                </span>
                <span className="absolute top-3 right-3 rounded-md bg-cyan-500/20 backdrop-blur px-2 py-0.5 text-[10px] uppercase tracking-wider text-cyan-200 border border-cyan-400/40">
                    Processed
                </span>

                <div
                    className="absolute top-0 bottom-0 bg-gradient-to-b from-cyan-400/0 via-cyan-400 to-cyan-400/0 pointer-events-none"
                    style={{ left: `${pos}%`, width: '2px', transform: 'translateX(-50%)' }}
                />

                <div
                    className="absolute top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-brand text-black shadow-[0_8px_24px_-4px_rgba(6,182,212,0.7)] ring-2 ring-white/30 pointer-events-none"
                    style={{ left: `${pos}%` }}
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="m15 18-6-6 6-6M9 18l-6-6 6-6" transform="translate(3 0)" />
                    </svg>
                </div>
            </div>
        </div>
    )
}

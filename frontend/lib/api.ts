import { Operation, ProcessResponse } from '@/types'

const API_BASE = 'http://localhost:8081/api'

export async function processFiles(
    files: File[],
    operations: Operation[]
): Promise<ProcessResponse> {
    const form = new FormData()
    files.forEach(f => form.append('files', f))
    form.append('operations', JSON.stringify(operations))

    const res = await fetch(`${API_BASE}/process`, {
        method: 'POST',
        body: form,
    })

    if (!res.ok) {
        const text = await res.text()
        throw new Error(`HTTP ${res.status}: ${text}`)
    }

    return res.json() as Promise<ProcessResponse>
}

export async function checkHealth(): Promise<boolean> {
    try {
        const res = await fetch(`${API_BASE}/health`)
        return res.ok
    } catch {
        return false
    }
}
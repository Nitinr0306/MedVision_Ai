export type Operation =
    | 'enhance'
    | 'edges'
    | 'features'
    | 'segment'
    | 'ocr'
    | 'prescription_ocr'
    | 'xray_enhance'
    | 'quality_check'
    | 'report_parse'
    | 'classify'

export interface MedicalExtraction {
    document_type: 'prescription' | 'xray' | 'blood_report' | 'mri' | 'generic'
    medicines?: { name: string; dosage: string; frequency: string }[]
    patient_name?: string
    doctor_name?: string
    date?: string
    sections?: { heading: string; content: string }[]
    quality_score?: {
        blur_score: number
        blur_label: string
        brightness_mean: number
        brightness_label: string
        noise_std: number
        noise_label: string
        is_usable: boolean
        resolution: string
        recommendation: string
    }
    contrast_ratio?: number
    reasoning?: string
    confidence?: string
    features?: Record<string, unknown>
}

export interface OutputImage {
    operation: Operation
    base64: string
    label: string
}

export interface FileResult {
    fileName: string
    outputImages: OutputImage[]
    ocrText: string | null
    medicalData: MedicalExtraction | null
    metadata: {
        width: number
        height: number
        processing_time_ms: number
    }
    error: string | null
}

export interface ProcessResponse {
    success: boolean
    results: FileResult[]
    total_files: number
    failed_files: number
}

export interface FileEntry {
    id: string
    file: File
    preview: string | null
    status: 'idle' | 'processing' | 'done' | 'error'
}
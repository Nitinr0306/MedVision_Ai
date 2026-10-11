import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
    title: 'MedVision AI',
    description: 'AI-Powered Medical Imaging & Document Intelligence Platform',
}

export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
        <body>{children}</body>
        </html>
    )
}
import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'SIer疲れ度診断',
  description: 'あなたのSIer疲れ度を診断します',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-gray-900 text-white">
        {children}
      </body>
    </html>
  )
}

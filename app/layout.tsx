import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'URL Shortener',
  description: 'Shorten URLs with analytics by Hakinz_Tech',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

'use client'
import { useState, useEffect } from 'react'
import { Link2, Copy, Check, QrCode, Trash2, Moon, Sun, BarChart3, ExternalLink } from 'lucide-react'
import QRCode from 'qrcode'

interface UrlEntry {
  id: string
  originalUrl: string
  shortCode: string
  clicks: number
  createdAt: string
  qrCode?: string
}

const generateShortCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

export default function Home() {
  const [url, setUrl] = useState('')
  const [urls, setUrls] = useState<UrlEntry[]>([])
  const [copied, setCopied] = useState<string | null>(null)
  const [darkMode, setDarkMode] = useState(true)
  const [showQR, setShowQR] = useState<string | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem('shortened-urls')
    if (saved) setUrls(JSON.parse(saved))
  }, [])

  useEffect(() => {
    localStorage.setItem('shortened-urls', JSON.stringify(urls))
  }, [urls])

  const shortenUrl = async () => {
    if (!url.trim()) return
    
    try {
      new URL(url)
    } catch {
      alert('Please enter a valid URL')
      return
    }

    const shortCode = generateShortCode()
    const shortUrl = `https://short.ly/${shortCode}`
    const qrCode = await QRCode.toDataURL(shortUrl)

    const newEntry: UrlEntry = {
      id: Date.now().toString(),
      originalUrl: url,
      shortCode,
      clicks: 0,
      createdAt: new Date().toISOString(),
      qrCode,
    }

    setUrls(prev => [newEntry, ...prev])
    setUrl('')
  }

  const copyToClipboard = (shortCode: string) => {
    navigator.clipboard.writeText(`https://short.ly/${shortCode}`)
    setCopied(shortCode)
    setTimeout(() => setCopied(null), 2000)
  }

  const deleteUrl = (id: string) => {
    setUrls(prev => prev.filter(u => u.id !== id))
  }

  const simulateClick = (id: string) => {
    setUrls(prev => prev.map(u => u.id === id ? { ...u, clicks: u.clicks + 1 } : u))
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Link2 className="text-white" size={32} />
              <h1 className="text-3xl font-bold text-white">URL Shortener</h1>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg bg-white/20 text-white hover:bg-white/30"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>

          {/* Input Card */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl mb-8">
            <div className="flex gap-4">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste your long URL here..."
                className="flex-1 px-4 py-3 rounded-xl border dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                onKeyDown={(e) => e.key === 'Enter' && shortenUrl()}
              />
              <button
                onClick={shortenUrl}
                className="px-6 py-3 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 font-medium"
              >
                Shorten
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-white">{urls.length}</p>
              <p className="text-white/70">Links Created</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-white">{urls.reduce((sum, u) => sum + u.clicks, 0)}</p>
              <p className="text-white/70">Total Clicks</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-white">{urls.length > 0 ? Math.round(urls.reduce((sum, u) => sum + u.clicks, 0) / urls.length) : 0}</p>
              <p className="text-white/70">Avg. Clicks</p>
            </div>
          </div>

          {/* URL List */}
          <div className="space-y-4">
            {urls.map(entry => (
              <div key={entry.id} className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-indigo-500 font-medium truncate">https://short.ly/{entry.shortCode}</p>
                    <p className="text-gray-500 dark:text-gray-400 text-sm truncate">{entry.originalUrl}</p>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <div className="flex items-center gap-1 px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg">
                      <BarChart3 size={14} className="text-gray-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-300">{entry.clicks}</span>
                    </div>
                    <button
                      onClick={() => copyToClipboard(entry.shortCode)}
                      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                    >
                      {copied === entry.shortCode ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
                    </button>
                    <button
                      onClick={() => setShowQR(showQR === entry.id ? null : entry.id)}
                      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                    >
                      <QrCode size={18} />
                    </button>
                    <button
                      onClick={() => simulateClick(entry.id)}
                      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                      title="Simulate click"
                    >
                      <ExternalLink size={18} />
                    </button>
                    <button
                      onClick={() => deleteUrl(entry.id)}
                      className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                {showQR === entry.id && entry.qrCode && (
                  <div className="mt-4 flex justify-center">
                    <img src={entry.qrCode} alt="QR Code" className="w-32 h-32 rounded-lg" />
                  </div>
                )}
              </div>
            ))}
          </div>

          {urls.length === 0 && (
            <div className="text-center py-12">
              <Link2 size={48} className="mx-auto text-white/50 mb-4" />
              <p className="text-white/70">No shortened URLs yet. Paste a URL above to get started!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

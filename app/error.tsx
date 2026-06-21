'use client'

import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Global error boundary caught:', error)
  }, [error])

  return (
    <html lang="zh-CN">
      <body className="bg-white text-zinc-900 flex items-center justify-center min-h-screen">
        <div className="text-center p-8 max-w-md">
          <div className="text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold mb-2 text-zinc-900">页面加载异常</h2>
          <p className="text-zinc-500 mb-6 text-sm">
            {error.message || '发生了未知错误，请尝试刷新页面'}
          </p>
          <button
            onClick={reset}
            className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-white rounded-lg transition-colors shadow-lg shadow-amber-500/20"
          >
            重试
          </button>
        </div>
      </body>
    </html>
  )
}

'use client'

import { useEffect } from 'react'

export default function StoryboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Storyboard error boundary caught:', error)
  }, [error])

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center p-8 max-w-md">
        <div className="text-4xl mb-4">🎬</div>
        <h2 className="text-xl font-semibold mb-2 text-zinc-900">分镜页面出错了</h2>
        <p className="text-zinc-500 mb-6 text-sm">
          {error.message || '生成过程中出现异常，请返回重试'}
        </p>
        <button
          onClick={reset}
          className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-white rounded-lg transition-colors shadow-lg shadow-amber-500/20"
        >
          重试
        </button>
      </div>
    </div>
  )
}

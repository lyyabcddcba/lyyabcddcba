'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

const STATS = [
  { label: '爆款脚本结构', value: '8', icon: '🧬', color: 'text-amber-500', suffix: '种' },
  { label: '设备适配', value: '6', icon: '📷', color: 'text-emerald-500', suffix: '种' },
  { label: 'AI 参考图', value: '--', icon: '🖼️', color: 'text-purple-500', key: 'images' },
  { label: '一键导出', value: 'Excel', icon: '📥', color: 'text-orange-500', suffix: '' },
]

const QUICK_ACTIONS = [
  { href: '/storyboard', label: '📱 短视频脚本', icon: '📱', desc: '抖音/小红书拍摄脚本，8种爆款结构可选' },
  { href: '/storyboard', label: '🎬 专业分镜', icon: '🎬', desc: '电影级分镜脚本，20维极细颗粒度' },
  { href: '/gallery', label: '🖼️ 参考图库', icon: '🖼️', desc: 'AI 生成画面参考，自动同步到画廊' },
]

const TIPS = [
  { icon: '🧬', title: '8 种爆款脚本结构开箱即用', desc: '科普/避坑/工具/人格/反制/反向钩子/资源/转化——选结构→填主题→出脚本' },
  { icon: '📱', title: '手机竖屏优先，默认 9:16', desc: '三脚架+主摄，前3秒钩子设计，预埋评论引爆点' },
  { icon: '🎵', title: '抖音 BGM 智能识别', desc: '粘贴抖音分享链接自动提取热门 BGM，匹配剪辑节奏' },
]

interface GalleryItem {
  id: string
  url: string
  prompt: string
  createdAt: string
}

export default function DashboardPage() {
  const [recentImages, setRecentImages] = useState<GalleryItem[]>([])

  useEffect(() => {
    try {
      const gallery = JSON.parse(localStorage.getItem('storyboard-gallery') || '[]')
      setRecentImages(gallery.slice(0, 4))
      const week = Date.now() - 7 * 86400000
      const weekItems = gallery.filter((i: GalleryItem) => new Date(i.createdAt).getTime() > week)
      STATS[0].value = String(weekItems.length || '0')
      STATS[2].value = String(Math.floor(weekItems.length * 0.3) || '0')
    } catch {}
    try {
      const scripts = JSON.parse(localStorage.getItem('storyboard-history') || '[]')
    } catch {}
  }, [])

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* 顶部 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-zinc-900">📱 校园内容创作台</h1>
          <p className="text-sm text-zinc-500 mt-0.5">AI 短视频脚本生成 · 抖音/小红书拍摄方案 · 校园卡/泛新生内容</p>
        </div>
        <Link href="/storyboard"
          className="btn-generate">
          + 新建脚本
        </Link>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map((s, i) => (
          <div key={s.label} className={`glass-panel p-4 animate-fade-in-up delay-${(i+1)}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">{s.icon}</span>
              <span className={`text-2xl font-extrabold tabular-nums ${s.color}`}>
                {s.value}{s.suffix || ''}
              </span>
            </div>
            <div className="text-xs text-zinc-500">{s.label}</div>
          </div>
        ))}
      </div>

      {/* 快捷操作 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {QUICK_ACTIONS.map((a, i) => (
          <Link key={a.href + a.label} href={a.href}
            className={`surface-card p-4 group hover:-translate-y-0.5 animate-fade-in-up delay-${i+5}`}>
            <div className="text-2xl mb-2">{a.icon}</div>
            <div className="text-sm font-medium text-zinc-800">{a.label}</div>
            <div className="text-xs text-zinc-500 mt-0.5">{a.desc}</div>
          </Link>
        ))}
      </div>

      {/* 最近作品 + 技巧 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 最近参考图 */}
        <div className="glass-panel p-5 animate-fade-in-up delay-9">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-zinc-700">🖼️ 最近参考图</h2>
            <Link href="/gallery" className="text-xs text-amber-600 hover:underline">查看全部 →</Link>
          </div>
          {recentImages.length > 0 ? (
            <div className="grid grid-cols-2 gap-2">
              {recentImages.map(img => (
                <div key={img.id} className="rounded-lg overflow-hidden border border-zinc-200">
                  <img src={img.url} alt={img.prompt} className="w-full aspect-video object-cover"
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-zinc-400 text-sm">
              <p>暂无参考图</p>
              <p className="text-xs mt-1">去 <Link href="/storyboard" className="text-amber-600 underline">创作中心</Link> 生成分镜，图片会自动同步</p>
            </div>
          )}
        </div>

        {/* 工作技巧 */}
        <div className="surface-card p-5 animate-fade-in-up delay-10">
          <h2 className="text-sm font-semibold text-zinc-700 mb-4">💡 创作技巧</h2>
          <div className="space-y-3">
            {TIPS.map((tip, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="text-lg flex-shrink-0 mt-0.5">{tip.icon}</span>
                <div>
                  <div className="text-sm text-zinc-800 font-medium">{tip.title}</div>
                  <div className="text-xs text-zinc-500 mt-0.5">{tip.desc}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-zinc-200">
            <div className="text-xs text-zinc-500">
              双模式创作：<span className="text-amber-500">📱 短视频</span>（手机·抖音/小红书·8种爆款结构）| <span className="text-amber-600">🎬 专业影视</span>（Pocket 3·微单·航拍·电影机·20维分镜）
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

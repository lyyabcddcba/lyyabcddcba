'use client'

import { useState, useEffect, useCallback } from 'react'

interface TrendItem {
  id: string
  title: string
  hotness: number
  category: string
  source: string
  url: string
  description: string
  platform: string
  bgm?: string
  caption?: string
  mood?: string
  challengeTag?: string
}

interface CustomTrend extends TrendItem {
  customUrl?: string
  userNote?: string
}

type InterestStatus = 'new' | 'interested' | 'shot' | 'done'

const CATEGORIES = [
  { key: 'all', label: '🔥 全部' },
  { key: 'bgm', label: '🎵 热门BGM' },
  { key: 'dance', label: '💃 舞蹈' },
  { key: 'comedy', label: '😂 搞笑' },
  { key: 'emotion', label: '💔 情感' },
  { key: 'lifestyle', label: '🏠 生活' },
  { key: 'food', label: '🍜 美食' },
  { key: 'fashion', label: '👗 穿搭' },
  { key: 'challenge', label: '🎯 挑战' },
  { key: 'topic', label: '💬 话题' },
  { key: 'other', label: '📦 其他' },
]

const CAT_ICONS: Record<string, string> = {
  bgm: '🎵', dance: '💃', comedy: '😂', emotion: '💔',
  lifestyle: '🏠', food: '🍜', fashion: '👗', challenge: '🎯', topic: '💬', other: '📦',
}

const STATUS_LABELS: Record<InterestStatus, string> = {
  new: '📌 新', interested: '❤️ 感兴趣', shot: '🎬 已拍', done: '✅ 已发',
}

function loadInterests(): Record<string, InterestStatus> {
  try { return JSON.parse(localStorage.getItem('trend-interests') || '{}') } catch { return {} }
}
function saveInterests(d: Record<string, InterestStatus>) {
  localStorage.setItem('trend-interests', JSON.stringify(d))
}

function loadCustomTrends(): CustomTrend[] {
  try { return JSON.parse(localStorage.getItem('trend-custom') || '[]') } catch { return [] }
}
function saveCustomTrends(d: CustomTrend[]) {
  localStorage.setItem('trend-custom', JSON.stringify(d.slice(0, 50)))
}

function extractDouyinId(url: string): string {
  const m = url.match(/video\/(\d+)/)
  if (m) return m[1]
  const m2 = url.match(/v\.douyin\.com\/([\w]+)/)
  if (m2) return m2[1]
  return ''
}

export default function TrendsPage() {
  const [trends, setTrends] = useState<TrendItem[]>([])
  const [loading, setLoading] = useState(true)
  const [updatedAt, setUpdatedAt] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [interests, setInterests] = useState<Record<string, InterestStatus>>({})
  const [selectedTrend, setSelectedTrend] = useState<TrendItem | null>(null)
  const [customTrends, setCustomTrends] = useState<CustomTrend[]>([])
  const [showAddLink, setShowAddLink] = useState(false)
  const [addLinkInput, setAddLinkInput] = useState('')
  const [addLinkNote, setAddLinkNote] = useState('')

  const fetchTrends = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/trends')
      const data = await res.json()
      if (data.trends) {
        setTrends(data.trends)
        setUpdatedAt(data.updatedAt)
      }
    } catch {} finally { setLoading(false) }
  }, [])

  useEffect(() => {
    fetchTrends()
    setInterests(loadInterests())
    setCustomTrends(loadCustomTrends())
  }, [fetchTrends])

  const toggleInterest = (id: string) => {
    setInterests(prev => {
      const next = { ...prev }
      const cur = next[id] || 'new'
      if (cur === 'new') next[id] = 'interested'
      else if (cur === 'interested') next[id] = 'shot'
      else if (cur === 'shot') next[id] = 'done'
      else delete next[id]
      saveInterests(next)
      return next
    })
  }

  // 手动添加抖音链接
  const handleAddCustomLink = () => {
    const url = addLinkInput.trim()
    if (!url) return
    const id = extractDouyinId(url)
    const newTrend: CustomTrend = {
      id: `custom-${Date.now()}`,
      title: addLinkNote || `抖音视频 ${id ? `#${id}` : ''}`,
      hotness: 70,
      category: 'other',
      source: '手动添加',
      url: url.startsWith('http') ? url : `https://www.douyin.com/video/${url}`,
      description: addLinkNote || '手动添加的抖音视频',
      platform: '抖音',
      customUrl: url,
      userNote: addLinkNote,
    }
    const updated = [newTrend, ...customTrends]
    setCustomTrends(updated)
    saveCustomTrends(updated)
    setAddLinkInput('')
    setAddLinkNote('')
    setShowAddLink(false)
  }

  const allTrends = [...customTrends, ...trends]
  const filtered = allTrends.filter(t => {
    if (catFilter !== 'all' && t.category !== catFilter) return false
    return true
  })

  const interestCount = Object.entries(interests).filter(([, v]) => v === 'interested').length
  const shotCount = Object.entries(interests).filter(([, v]) => v === 'shot').length

  return (
    <div className="flex flex-col h-full">
      {/* 顶栏 */}
      <header className="flex-shrink-0 border-b border-zinc-200 bg-white/90 backdrop-blur-md">
        <div className="flex items-center justify-between px-4 h-12">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 via-orange-500 to-amber-400 flex items-center justify-center text-sm font-bold shadow-lg shadow-amber-500/20 select-none text-white">
              抖
            </div>
            <div>
              <h1 className="text-sm font-bold text-zinc-900">抖音热点</h1>
              {updatedAt && (
                <span className="text-[10px] text-zinc-400">
                  {new Date(updatedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {interestCount > 0 && (
              <span className="text-xs text-amber-600 font-medium bg-amber-50 px-2.5 py-1 rounded-full">❤️ {interestCount}</span>
            )}
            {shotCount > 0 && (
              <span className="text-xs text-blue-600 font-medium bg-blue-50 px-2.5 py-1 rounded-full">🎬 {shotCount}</span>
            )}
            <button onClick={() => setShowAddLink(true)}
              className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-600 text-xs rounded-lg border border-amber-200 transition-all">
              + 添加链接
            </button>
            <button onClick={fetchTrends} disabled={loading}
              className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 text-xs rounded-lg border border-zinc-200 transition-all active:scale-[0.97] disabled:opacity-40">
              {loading ? '...' : '🔄'}
            </button>
          </div>
        </div>
        {/* 分类滚动条 */}
        <div className="flex items-center gap-1 px-4 pb-2.5 overflow-x-auto scrollbar-none">
          {CATEGORIES.map(c => (
            <button key={c.key} onClick={() => setCatFilter(c.key)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                catFilter === c.key
                  ? 'bg-amber-50 text-amber-600 border border-amber-200 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-600 border border-transparent hover:border-zinc-200 hover:bg-zinc-50'
              }`}>
              {c.label}
            </button>
          ))}
          <div className="flex-shrink-0 flex items-center gap-0.5 ml-2 pl-2 border-l border-zinc-200">
            <span className="text-[10px] text-zinc-400 mr-1">来源</span>
            <button onClick={() => window.location.reload()}
              className={`px-2 py-1 rounded text-[10px] font-medium transition-all ${
                catFilter === 'all' ? 'bg-zinc-100 text-zinc-700' : 'text-zinc-400 hover:text-zinc-600'
              }`}>全部</button>
          </div>
        </div>
      </header>

      {/* 手动添加链接弹窗 */}
      {showAddLink && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowAddLink(false)}>
          <div className="max-w-md w-full bg-white border border-zinc-200 rounded-2xl p-6 shadow-xl animate-fade-in-scale" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-zinc-900">📎 添加抖音视频链接</h2>
              <button onClick={() => setShowAddLink(false)} className="text-zinc-400 hover:text-zinc-600 text-lg">✕</button>
            </div>
            <div className="space-y-3">
              <div>
                <div className="text-[10px] text-zinc-500 mb-1">抖音视频链接</div>
                <input value={addLinkInput} onChange={e => setAddLinkInput(e.target.value)}
                  placeholder="https://www.douyin.com/video/xxx"
                  className="w-full px-3.5 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/60"/>
              </div>
              <div>
                <div className="text-[10px] text-zinc-500 mb-1">备注（选填）</div>
                <input value={addLinkNote} onChange={e => setAddLinkNote(e.target.value)}
                  placeholder="给这个视频起个名字..."
                  className="w-full px-3.5 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/60"/>
              </div>
              <button onClick={handleAddCustomLink} disabled={!addLinkInput.trim()}
                className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-bold rounded-xl transition-all active:scale-[0.97] disabled:opacity-30 shadow-lg shadow-amber-500/20">
                添加
              </button>
              {extractDouyinId(addLinkInput) && (
                <p className="text-[10px] text-emerald-600 text-center">✅ 识别到抖音视频 ID</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 内容区 */}
      <div className="flex-1 flex overflow-hidden">
        <main className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[1,2,3,4,5,6].map(n => (
                <div key={n} className="rounded-xl border border-zinc-200 bg-white p-4 space-y-3 animate-fade-in-up shadow-sm">
                  <div className="flex justify-between">
                    <div className="skeleton h-5 w-32" />
                    <div className="skeleton h-5 w-10" />
                  </div>
                  <div className="skeleton h-3 w-full" />
                  <div className="skeleton h-3 w-3/4" />
                  <div className="skeleton h-5 w-full" />
                </div>
              ))}
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-zinc-400 animate-fade-in">
              <div className="text-5xl mb-4 opacity-20">📡</div>
              <p className="text-sm">暂无匹配热点</p>
              <p className="text-xs text-zinc-400 mt-1">试试切换分类或点「+ 添加链接」手动加入抖音视频</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.map((item) => {
              const status = interests[item.id] || 'new'
              const isInterested = status === 'interested'
              const isCustom = item.id.startsWith('custom')
              return (
                <div key={item.id}
                  className={`rounded-xl border transition-all duration-300 animate-fade-in-up group relative overflow-hidden shadow-sm ${
                    isInterested
                      ? 'border-amber-300 bg-amber-50/50 shadow-md'
                      : isCustom
                      ? 'border-amber-200 bg-amber-50/30 hover:border-amber-300'
                      : 'border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-md'
                  }`}>
                  <div className="p-4 space-y-2.5">
                    {/* 标题 + 热度 */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-zinc-800 leading-snug line-clamp-2">{item.title}</h3>
                        {isCustom && <span className="text-[9px] text-amber-600">📎 手动添加</span>}
                      </div>
                      <div className="flex-shrink-0 text-right min-w-[36px]">
                        <div className={`text-sm font-bold tabular-nums ${
                          item.hotness > 90 ? 'text-red-500' : item.hotness > 80 ? 'text-amber-600' : 'text-zinc-400'
                        }`}>{item.hotness}</div>
                        <div className="text-[9px] text-zinc-400 -mt-0.5">🔥</div>
                      </div>
                    </div>

                    {/* 热度条 */}
                    <div className="h-1 bg-zinc-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${item.hotness}%`,
                          background: item.hotness > 90
                            ? 'linear-gradient(90deg, #f472b6, #ef4444)'
                            : item.hotness > 80
                            ? 'linear-gradient(90deg, #f59e0b, #fbbf24)'
                            : 'linear-gradient(90deg, #a1a1aa, #d4d4d8)',
                        }} />
                    </div>

                    {/* BGM */}
                    {item.bgm && (
                      <div className="flex items-center gap-1.5 text-xs text-zinc-600 bg-zinc-50 rounded-lg px-2.5 py-1.5 border border-zinc-100">
                        <span className="text-amber-500">🎵</span>
                        <span className="truncate">{item.bgm}</span>
                      </div>
                    )}

                    {/* 文案预览 */}
                    {item.caption && (
                      <div className="text-xs text-zinc-500 italic leading-relaxed bg-zinc-50 rounded-lg px-2.5 py-1.5 border-l-2 border-amber-300">
                        "{item.caption}"
                      </div>
                    )}

                    {/* 描述 */}
                    <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">{item.description}</p>

                    {/* 标签行 */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-500 border border-zinc-200">
                        {CAT_ICONS[item.category] || '📦'} {item.category === 'bgm' ? 'BGM' : item.category === 'challenge' ? '挑战' : item.category === 'emotion' ? '情感' : item.category}
                      </span>
                      {item.challengeTag && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
                          {item.challengeTag}
                        </span>
                      )}
                      {item.mood && item.mood.split('/').slice(0, 2).map((m, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-50 text-zinc-500 border border-zinc-200">
                          {m}
                        </span>
                      ))}
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border ml-auto ${
                        status === 'new' ? 'border-zinc-200 text-zinc-400' :
                        status === 'interested' ? 'border-amber-300 text-amber-600 bg-amber-50' :
                        status === 'shot' ? 'border-blue-300 text-blue-600 bg-blue-50' :
                        'border-emerald-300 text-emerald-600 bg-emerald-50'
                      }`}>{STATUS_LABELS[status]}</span>
                    </div>

                    {/* 操作按钮组 */}
                    <div className="flex items-center gap-2 pt-0.5">
                      <button onClick={(e) => { e.stopPropagation(); toggleInterest(item.id) }}
                        className={`flex-1 text-xs py-1.5 rounded-lg font-medium transition-all active:scale-[0.97] ${
                          isInterested
                            ? 'bg-amber-50 text-amber-600 border border-amber-200'
                            : 'bg-zinc-50 text-zinc-500 hover:text-zinc-700 hover:bg-zinc-100 border border-zinc-200'
                        }`}>
                        {isInterested ? '❤️ 感兴趣' : '👀 感兴趣'}
                      </button>

                      {/* 直达视频链接 */}
                      {item.url && item.url !== '#' && (
                        <a href={item.url} target="_blank" rel="noopener noreferrer"
                          onClick={e => e.stopPropagation()}
                          className="flex items-center gap-1 px-3 py-1.5 text-xs bg-amber-50 text-amber-600 hover:text-amber-700 hover:bg-amber-100 rounded-lg border border-amber-200 transition-all font-medium">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                          </svg>
                          看视频
                        </a>
                      )}

                      {/* 详情按钮 */}
                      <button onClick={(e) => { e.stopPropagation(); setSelectedTrend(item) }}
                        className="px-2.5 py-1.5 text-xs bg-zinc-50 text-zinc-400 hover:text-zinc-600 rounded-lg border border-zinc-200 transition-all">
                        📋
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </main>
      </div>

      {/* 详情弹窗 */}
      {selectedTrend && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedTrend(null)}>
          <div className="max-w-lg w-full bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-xl animate-fade-in-scale" onClick={e => e.stopPropagation()}>
            <div className="h-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400" />
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-zinc-900">{selectedTrend.title}</h2>
                <button onClick={() => setSelectedTrend(null)} className="text-zinc-400 hover:text-zinc-600 text-lg">✕</button>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-sm font-bold tabular-nums ${
                  selectedTrend.hotness > 90 ? 'text-red-500' : selectedTrend.hotness > 80 ? 'text-amber-600' : 'text-zinc-500'
                }`}>🔥 {selectedTrend.hotness}/100</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-500 border border-zinc-200">{selectedTrend.platform}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-500 border border-zinc-200">
                  {CAT_ICONS[selectedTrend.category] || '📦'} {selectedTrend.category}
                </span>
                {selectedTrend.challengeTag && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
                    {selectedTrend.challengeTag}
                  </span>
                )}
                <span className="text-xs text-zinc-400">{selectedTrend.source}</span>
              </div>

              {selectedTrend.bgm && (
                <div className="flex items-center gap-2 px-3 py-2.5 bg-zinc-50 rounded-xl border border-zinc-100">
                  <span className="text-amber-500 text-lg">🎵</span>
                  <div>
                    <div className="text-[10px] text-zinc-500">热门BGM</div>
                    <div className="text-sm text-zinc-800 font-medium">{selectedTrend.bgm}</div>
                  </div>
                </div>
              )}

              {selectedTrend.caption && (
                <div className="px-3 py-2.5 bg-zinc-50 rounded-xl border-l-2 border-amber-400">
                  <div className="text-[10px] text-zinc-500 mb-1 uppercase tracking-wider">热门文案</div>
                  <div className="text-sm text-zinc-700 italic leading-relaxed">"{selectedTrend.caption}"</div>
                </div>
              )}

              {selectedTrend.mood && (
                <div>
                  <div className="text-[10px] text-zinc-500 mb-1.5 uppercase tracking-wider">视频情绪标签</div>
                  <div className="flex gap-1.5 flex-wrap">
                    {selectedTrend.mood.split('/').map((m, i) => (
                      <span key={i} className="px-2.5 py-1 text-xs rounded-full bg-zinc-100 text-zinc-600 border border-zinc-200">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-sm text-zinc-600 leading-relaxed bg-zinc-50 rounded-xl px-3 py-2.5">{selectedTrend.description}</p>

              <div className="flex items-center gap-2 pt-1">
                <button onClick={() => { toggleInterest(selectedTrend.id); setSelectedTrend(null) }}
                  className={`flex-1 px-4 py-2.5 text-sm font-bold rounded-xl transition-all active:scale-[0.97] ${
                    (interests[selectedTrend.id] || 'new') === 'interested'
                      ? 'bg-amber-50 text-amber-600 border border-amber-200'
                      : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/20 hover:shadow-xl hover:shadow-amber-500/30'
                  }`}>
                  {(interests[selectedTrend.id] || 'new') === 'interested' ? '❤️ 已标记' : '👀 标记感兴趣'}
                </button>

                {/* 详情弹窗里的视频直达链接 */}
                {selectedTrend.url && selectedTrend.url !== '#' && (
                  <a href={selectedTrend.url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium bg-amber-50 text-amber-600 hover:text-amber-700 hover:bg-amber-100 rounded-xl border border-amber-200 transition-all">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    去抖音看视频
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

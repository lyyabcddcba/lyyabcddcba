'use client'

import { parseShotsJSON } from '@/app/lib/json-parser'
import type { DouyinMusicInfo, TrendBgm } from '@/app/lib/types'
import { useState, useEffect, useRef, useCallback } from 'react'

// ═══════════════════════════════════════════
// Constants
// ═══════════════════════════════════════════

const VIDEO_TYPES = ['商业广告', '剧情短片', '知识科普', '音乐MV', 'Vlog日常', '宣传片', '微电影', '纪录片', '产品测评', '探店打卡', '口播干货', '教程教学', '活动记录']

const SCRIPT_STRUCTURES = [
  { value: 'A-科普教学型', label: 'A-科普教学型', desc: '干货输出、高完播率' },
  { value: 'B-黄金钩子型', label: 'B-黄金3秒钩子型', desc: '极速吸睛、带货推荐' },
  { value: 'C-情景反转型', label: 'C-情景反转剧场型', desc: '反常识开局、高转赞评' },
  { value: 'D-三幕式', label: 'D-经典三幕式纪录片', desc: '情感层层递进' },
]

const ASPECT_RATIOS = [
  { value: '9:16', label: '手机竖屏 (9:16) - 抖音/小红书', equipment: '手机竖屏 9:16画幅, 主摄等效24mm', promptHint: '前3秒黄金钩子。运镜快节奏。字幕要大，构图中心化。特写和中近景为主。' },
  { value: '16:9', label: '宽屏横屏 (16:9) - B站/宣传片', equipment: '横屏 16:9画幅, 电影模式等效26mm', promptHint: '电影模式浅景深。运镜平稳：横移、推轨、摇镜。手持微抖动可转化为风格化摄影。' },
  { value: '1:1', label: '方形电影 (1:1) - 社交媒体', equipment: '方形 1:1画幅', promptHint: '方形构图居中稳定。适合社交媒体信息流。中景和特写为主。' },
]

const LIGHTING_OPTIONS = [
  { value: '', label: '默认智能布光' },
  { value: '自然光拍摄·柔光', label: '自然日光感' },
  { value: '三点布光·主光+辅光+轮廓光', label: '高端影棚三点布光' },
  { value: 'RGB彩色氛围光·霓虹质感', label: '高反差暗黑霓虹' },
]

const SHOT_SCALES = [
  { value: 7, label: '精简模式 (6-8 镜)', desc: '适合30秒快节奏' },
  { value: 13, label: '标准模式 (12-15 镜)', desc: '适合1-2分钟口播' },
  { value: 24, label: '深度创作 (24+ 镜)', desc: '适合微电影/大片' },
]

interface Shot { id: number; scene: string; lighting: string; color_tone: string; lens: string; camera_setup: string; shot_size: string; camera_movement: string; visual_art: string; content_description: string; dialogue: string; voiceover: string; sound_effects: string; transition: string; duration: number; props_costumes: string; remarks: string; music_section: string; music_bars: string; cut_point: string }

const FIELD_LABELS: [keyof Shot, string, string][] = [
  ['scene', '🏠 场景', 'text-emerald-600'], ['lighting', '💡 光线/布光', 'text-orange-600'],
  ['color_tone', '🎨 色彩倾向', 'text-purple-600'], ['lens', '🔭 焦段', 'text-teal-600'],
  ['camera_setup', '🎥 机位镜头', 'text-indigo-600'], ['shot_size', '📐 景别', 'text-sky-600'], ['camera_movement', '🎬 运镜', 'text-emerald-600'],
  ['visual_art', '🎨 美术视觉', 'text-amber-600'], ['content_description', '🎭 内容描述', 'text-rose-600'], ['dialogue', '💬 台词', 'text-yellow-600'],
  ['voiceover', '🎙️ 旁白/独白', 'text-violet-600'], ['sound_effects', '🔊 音效/音乐', 'text-cyan-600'], ['props_costumes', '👔 道具/服装', 'text-pink-600'],
  ['music_section', '🎵 音乐段落', 'text-rose-600'],
  ['music_bars', '🎼 音乐小节', 'text-pink-600'],
  ['cut_point', '⏱️ 切换点', 'text-cyan-600'],
  ['remarks', '📝 备注', 'text-zinc-500'],
]


export default function StoryboardPage() {
  // ═══════════════════════════════════════════
  // State
  // ═══════════════════════════════════════════
  const [mode, setMode] = useState<'short-video' | 'cinematic'>('short-video')
  const [theme, setTheme] = useState('')
  const [style, setStyle] = useState('')
  const [scriptType, setScriptType] = useState('A-科普教学型')
  const [videoType, setVideoType] = useState('商业广告')
  const [aspectRatio, setAspectRatio] = useState('9:16')
  const [lightingScheme, setLightingScheme] = useState('')
  const [bgm, setBgm] = useState('')
  const [bgmMood, setBgmMood] = useState('')
  const [trendingBgms, setTrendingBgms] = useState<{title: string, bgm: string}[]>([])
  const [showBgmPicker, setShowBgmPicker] = useState(false)
  const [douyinUrl, setDouyinUrl] = useState('')
  const [musicInfo, setMusicInfo] = useState<DouyinMusicInfo | null>(null)
  const [extracting, setExtracting] = useState(false)
  const [extractError, setExtractError] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [showManualBgm, setShowManualBgm] = useState(false)
  const [shotCount, setShotCount] = useState(7)
  const [generating, setGenerating] = useState(false)
  const [streamingText, setStreamingText] = useState('')
  const [shots, setShots] = useState<Shot[]>([])
  const [selectedShot, setSelectedShot] = useState<Shot | null>(null)
  const [exporting, setExporting] = useState(false)
  const [drawingShotId, setDrawingShotId] = useState<number | null>(null)
  const [shotImages, setShotImages] = useState<Record<number, { url?: string; author?: string; keywords?: string; loading?: boolean }>>({})
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const streamRef = useRef<HTMLDivElement>(null)
  const fullTextRef = useRef('')

  const ar = ASPECT_RATIOS.find(a => a.value === aspectRatio) || ASPECT_RATIOS[0]
  const docName = shots.length > 0
    ? `${(theme || '未命名').slice(0, 20)}_v1.md`
    : '未命名剧本脚本.md'

  // ═══════════════════════════════════════════
  // Effects
  // ═══════════════════════════════════════════
  useEffect(() => {
    fetch('/api/trends').then(r => r.json()).then(d => {
      if (d.trends) {
        const b: TrendBgm[] = d.trends.filter((t: TrendBgm) => t.bgm).map((t: TrendBgm) => ({ title: t.title, bgm: t.bgm }))
        setTrendingBgms(b)
      }
    }).catch(() => {})
  }, [])

  // ═══════════════════════════════════════════
  // Handlers (business logic unchanged)
  // ═══════════════════════════════════════════
  const handleSearchImage = async (shot: Shot, e: React.MouseEvent) => {
    e.stopPropagation()
    if (drawingShotId) return
    setDrawingShotId(shot.id)
    setShotImages(prev => ({ ...prev, [shot.id]: { loading: true } }))
    try {
      const res = await fetch('/api/search-image', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visual_art: shot.visual_art, content_description: shot.content_description, shot_size: shot.shot_size, camera_setup: shot.camera_setup, camera_movement: shot.camera_movement, props_costumes: shot.props_costumes }),
      })
      const data = await res.json()
      if (data.success && data.url) {
        setShotImages(prev => ({ ...prev, [shot.id]: { url: data.url, author: data.author, keywords: data.prompt?.slice(0, 50), loading: false } }))
        try {
          const gallery = JSON.parse(localStorage.getItem('storyboard-gallery') || '[]')
          gallery.unshift({ id: Date.now().toString(), url: data.url, prompt: data.prompt || '', createdAt: new Date().toLocaleDateString('zh-CN') })
          localStorage.setItem('storyboard-gallery', JSON.stringify(gallery.slice(0, 50)))
        } catch {}
      } else {
        setShotImages(prev => ({ ...prev, [shot.id]: { loading: false } }))
      }
    } catch { setShotImages(prev => ({ ...prev, [shot.id]: { loading: false } })) }
    finally { setDrawingShotId(null) }
  }

  const handleExtractMusic = async () => {
    if (!douyinUrl.trim() || extracting) return
    setExtracting(true); setExtractError(''); setMusicInfo(null); setVideoUrl('')
    try {
      const res = await fetch('/api/douyin/music', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: douyinUrl.trim() })
      })
      const data = await res.json()
      if (data.success && data.music) {
        setMusicInfo(data.music)
        setBgm(`${data.music.title} - ${data.music.artist}`)
        setBgmMood('')
        setShowManualBgm(false)
      } else {
        setExtractError(data.error || '识别失败，请手动输入')
        if (data.videoUrl) setVideoUrl(data.videoUrl)
        setShowManualBgm(true)
      }
    } catch {
      setExtractError('网络错误，请手动输入')
      setShowManualBgm(true)
    } finally {
      setExtracting(false)
    }
  }

  const handleGenerate = useCallback(async () => {
    if (!theme.trim() || generating) return
    try { const r = await fetch('/api/trends'); const d = await r.json(); if (d.trends) { const b: TrendBgm[] = d.trends.filter((t: TrendBgm) => t.bgm).map((t: TrendBgm) => ({ title: t.title, bgm: t.bgm })); setTrendingBgms(b); } } catch {}
    setGenerating(true); setStreamingText(''); setShots([]); setSelectedShot(null); fullTextRef.current = ''
    let finalShots: Shot[] = []
    try {
      const res = await fetch('/api/storyboard/stream', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: theme.trim(), style: style.trim(), videoType,
          equipment: ar.equipment,
          promptHint: ar.promptHint + (lightingScheme ? ' 布光方案：' + lightingScheme : ''),
          shotCount, bgm, bgmMood, musicInfo, mode,
          scriptType: mode === 'short-video' ? scriptType : undefined,
        }),
      })
      const reader = res.body?.getReader(); if (!reader) throw new Error('No reader')
      const decoder = new TextDecoder(); let partial = ''
      while (true) {
        const { done, value } = await reader.read()
        if (value) partial += decoder.decode(value, { stream: true })
        if (done) {
          if (partial.trim()) {
            const lines = partial.split('\n').filter((l: string) => l.startsWith('data: '))
            for (const line of lines) {
              try { const d = JSON.parse(line.slice(6)); if (d.error) { setStreamingText(prev => prev + `\n⚠️ ${d.error}`); setGenerating(false); return } if (d.token) { fullTextRef.current += d.token; setStreamingText(prev => prev + d.token) } if (d.done && Array.isArray(d.shots) && d.shots.length > 0) finalShots = d.shots } catch {}
            }
          }
          break
        }
        const events = partial.split('\n\n'); partial = events.pop() || ''
        for (const event of events) {
          const lines = event.split('\n').filter((l: string) => l.startsWith('data: '))
          for (const line of lines) {
            try {
              const d = JSON.parse(line.slice(6))
              if (d.error) { setStreamingText(prev => prev + `\n⚠️ ${d.error}`); setGenerating(false); return }
              if (d.token) { fullTextRef.current += d.token; setStreamingText(prev => prev + d.token) }
              if (d.done && Array.isArray(d.shots) && d.shots.length > 0) finalShots = d.shots
            } catch {}
          }
        }
        if (streamRef.current) streamRef.current.scrollTop = streamRef.current.scrollHeight
      }
      if (finalShots.length > 0) { setShots(finalShots); setSelectedShot(finalShots[0]) }
      else if (fullTextRef.current.length > 0) { const fb = parseShotsJSON(fullTextRef.current); if (fb && fb.length > 0) { setShots(fb); setSelectedShot(fb[0]) } }
    } catch (e) { console.error('Stream error:', e) } finally { setGenerating(false) }
  }, [theme, style, videoType, aspectRatio, lightingScheme, shotCount, bgm, bgmMood, musicInfo, mode, scriptType, generating])

  const handleExport = async () => {
    if (shots.length === 0 || exporting) return; setExporting(true)
    try {
      const res = await fetch('/api/excel', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ shots }) })
      if (res.ok) { const blob = await res.blob(); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `storyboard.xlsx`; a.click(); URL.revokeObjectURL(url) }
    } catch {} finally { setExporting(false) }
  }

  const totalDuration = shots.reduce((s, shot) => s + (shot.duration || 0), 0)

  return (
    <div className="flex flex-col h-full">
      {/* ═══════════════ Global Header ═══════════════ */}
      <header className="flex-shrink-0 h-12 border-b border-zinc-200 bg-white flex items-center justify-between px-4 relative">
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-500/30 to-transparent" />
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l-4 4-2-2m0 0l2-2m-2 2l-2-2m12 6H5a2 2 0 01-2-2V7a2 2 0 012-2h14a2 2 0 012 2v7a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-semibold text-zinc-900 leading-none">
                {mode === 'short-video' ? '📱 短视频脚本' : '🎬 AI 分镜脚本'}
              </h1>
              <p className="text-[10px] text-zinc-400 leading-none mt-0.5">
                {mode === 'short-video' ? '抖音/小红书 · 手机拍摄 · 爆款结构' : 'Cinematic Storyboard Studio'}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {shots.length > 0 && (
            <span className="text-xs text-zinc-500 font-medium tabular-nums">
              {shots.length} 镜 · {totalDuration}s
            </span>
          )}
          <button onClick={handleExport} disabled={shots.length === 0 || exporting}
            className="px-3.5 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 text-xs font-medium rounded-lg border border-zinc-200 hover:border-zinc-300 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed">
            📥 导出 Excel
          </button>
        </div>
      </header>

      {/* ═══════════════ Main Layout ═══════════════ */}
      <div className="flex-1 flex overflow-hidden">
        {/* ── LEFT PANEL: Creative Setup Engine ── */}
        <aside className="w-72 flex-shrink-0 border-r border-zinc-200 bg-zinc-50/80 overflow-y-auto">
          <div className="p-3.5 space-y-3">

            {/* ═══ 1. Video Type Tabs ═══ */}
            <div className="bg-zinc-100 p-1 rounded-xl flex">
              <button
                onClick={() => { setMode('short-video'); setAspectRatio('9:16') }}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 flex items-center justify-center gap-1.5 ${
                  mode === 'short-video'
                    ? 'bg-white shadow-sm text-zinc-900'
                    : 'text-zinc-500 hover:text-zinc-700'
                }`}
              >
                <span className="text-sm">🎬</span> 短视频模式
              </button>
              <button
                onClick={() => { setMode('cinematic'); setAspectRatio('16:9') }}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 flex items-center justify-center gap-1.5 ${
                  mode === 'cinematic'
                    ? 'bg-indigo-50 shadow-sm text-indigo-600 border border-indigo-200'
                    : 'text-zinc-500 hover:text-zinc-700'
                }`}
              >
                <span className="text-sm">🎥</span> 专业影视/广告
              </button>
            </div>

            {/* ═══ 2. Core Creative Input ═══ */}
            <div className="sidebar-section">
              <label className="sidebar-label">
                <svg className="w-3.5 h-3.5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                💡 核心创意主题
              </label>
              <textarea
                value={theme}
                onChange={e => setTheme(e.target.value)}
                placeholder="描述您的拍摄创意、剧本大纲或核心诉求。例如：针对职场新人的咖啡品牌短视频，强调早八续命的痛点，要求前3秒有转折爆点。"
                rows={4}
                className="input-dark resize-none min-h-[100px]"
              />
            </div>

            {/* ═══ 3. Script Structure Template ═══ */}
            <div className="sidebar-section">
              <label className="sidebar-label">
                <svg className="w-3.5 h-3.5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                🎯 爆款结构模型
              </label>
              {mode === 'short-video' ? (
                <>
                  <select value={scriptType} onChange={e => setScriptType(e.target.value)}
                    className="select-dark">
                    {SCRIPT_STRUCTURES.map(t => (
                      <option key={t.value} value={t.value}>{t.label} — {t.desc}</option>
                    ))}
                  </select>
                  <p className="text-[10px] text-zinc-400 leading-relaxed">
                    当前：<span className="text-amber-600 font-medium">{SCRIPT_STRUCTURES.find(s => s.value === scriptType)?.label}</span>
                    <span className="mx-1">·</span>
                    {SCRIPT_STRUCTURES.find(s => s.value === scriptType)?.desc}
                  </p>
                </>
              ) : (
                <select value={videoType} onChange={e => setVideoType(e.target.value)} className="select-dark">
                  {VIDEO_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              )}
            </div>

            {/* ═══ 4. Visual Style & Director (Optional) ═══ */}
            <div className="sidebar-section">
              <label className="sidebar-label">
                <svg className="w-3.5 h-3.5 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>
                🎭 视觉风格与导演质感
                <span className="text-zinc-400 font-normal tracking-normal normal-case">(可选)</span>
              </label>
              <input
                value={style}
                onChange={e => setStyle(e.target.value)}
                placeholder="例如：王家卫式光影、诺兰时空剪辑、赛博朋克霓虹、极简工业冷调..."
                className="input-dark"
              />
            </div>

            {/* ═══ 5. Camera & Aspect Ratio ═══ */}
            <div className="sidebar-section">
              <label className="sidebar-label">
                <svg className="w-3.5 h-3.5 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                📱 画面参数与设备
              </label>
              <div className="grid grid-cols-2 gap-2">
                {/* Aspect Ratio */}
                <select value={aspectRatio} onChange={e => setAspectRatio(e.target.value)}
                  className="select-dark text-xs">
                  {ASPECT_RATIOS.map(a => (
                    <option key={a.value} value={a.value}>{a.label.split(' - ')[0]}</option>
                  ))}
                </select>
                {/* Lighting */}
                <select value={lightingScheme} onChange={e => setLightingScheme(e.target.value)}
                  className="select-dark text-xs">
                  {LIGHTING_OPTIONS.map(s => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>
              <p className="text-[10px] text-zinc-400 leading-relaxed">
                当前画幅：<span className="text-amber-600 font-medium">{ASPECT_RATIOS.find(a => a.value === aspectRatio)?.label}</span>
              </p>
            </div>

            {/* ═══ 6. BGM & Music ═══ */}
            <div className="sidebar-section">
              <label className="sidebar-label">
                <svg className="w-3.5 h-3.5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg>
                🎵 音乐与情感底色
                <span className="flex-1" />
                {musicInfo && (
                  <button onClick={() => { setMusicInfo(null); setBgm(''); setBgmMood(''); setDouyinUrl(''); setExtractError(''); setVideoUrl(''); setShowManualBgm(false) }}
                    className="text-[10px] text-zinc-400 hover:text-amber-600 transition-colors font-normal normal-case tracking-normal">清除</button>
                )}
                <button onClick={() => setShowBgmPicker(!showBgmPicker)}
                  className="text-[10px] text-amber-600/70 hover:text-amber-600 transition-colors font-normal normal-case tracking-normal">热门</button>
              </label>

              <input
                value={bgm}
                onChange={e => setBgm(e.target.value)}
                placeholder="粘贴抖音/小红书热门音乐链接，或输入风格（如：轻快电子、史诗管弦）"
                className="input-dark text-xs"
              />

              {/* Douyin Link Extractor */}
              <button onClick={() => setShowManualBgm(!showManualBgm)}
                className="w-full text-[10px] text-zinc-400 hover:text-zinc-600 transition-colors py-0.5">
                {showManualBgm ? '收起 ▲' : '—— 或从抖音链接识别 ——'}
              </button>

              {showManualBgm && (
                <div className="space-y-1.5 animate-fade-in-down">
                  <div className="flex gap-1.5">
                    <input
                      value={douyinUrl}
                      onChange={e => { setDouyinUrl(e.target.value); setExtractError('') }}
                      onKeyDown={e => { if (e.key === 'Enter') handleExtractMusic() }}
                      placeholder="粘贴抖音分享链接..."
                      className="flex-1 input-dark text-xs"
                    />
                    <button
                      onClick={handleExtractMusic}
                      disabled={!douyinUrl.trim() || extracting}
                      className="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-600 text-xs font-medium rounded-lg border border-amber-200 hover:border-amber-300 transition-all disabled:opacity-30 whitespace-nowrap"
                    >
                      {extracting ? (
                        <span className="flex items-center gap-1">
                          <span className="w-3 h-3 border border-amber-300 border-t-amber-500 rounded-full animate-spin" />
                        </span>
                      ) : '识别'}
                    </button>
                  </div>

                  {extracting && (
                    <p className="text-[10px] text-amber-600/80 flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-amber-500 animate-pulse" />
                      正在识别抖音音乐...
                    </p>
                  )}
                  {extractError && (
                    <div className="space-y-1.5">
                      <p className="text-[10px] text-amber-600/80 leading-relaxed">{extractError}</p>
                      {videoUrl && (
                        <a href={videoUrl} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] text-blue-600 hover:text-blue-500 transition-colors">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                          在抖音查看 →
                        </a>
                      )}
                    </div>
                  )}

                  <input value={bgmMood} onChange={e => setBgmMood(e.target.value)}
                    placeholder="情绪/风格（治愈/热血/伤感...）" className="input-dark text-xs" />
                </div>
              )}

              {/* Music Card */}
              {musicInfo && (
                <div className="music-card">
                  <div className="flex items-center gap-3">
                    {musicInfo.coverUrl ? (
                      <img src={musicInfo.coverUrl} alt={musicInfo.title}
                        className="w-11 h-11 rounded-lg object-cover border border-zinc-200 flex-shrink-0 shadow-sm"
                        onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                    ) : (
                      <div className="w-11 h-11 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center flex-shrink-0">
                        <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" /></svg>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-zinc-800 truncate">{musicInfo.title}</div>
                      <div className="text-xs text-zinc-500 truncate">{musicInfo.artist}</div>
                    </div>
                    {musicInfo.duration > 0 && (
                      <span className="text-[10px] text-zinc-500 font-mono flex-shrink-0 tabular-nums">
                        {Math.floor(musicInfo.duration / 60)}:{String(Math.floor(musicInfo.duration % 60)).padStart(2, '0')}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Hot BGM Picker */}
              {showBgmPicker && (
                <div className="border border-zinc-200 rounded-lg bg-white max-h-28 overflow-y-auto animate-fade-in-down shadow-sm">
                  {trendingBgms.length === 0 ? (
                    <div className="p-2 text-[10px] text-zinc-400">加载中...</div>
                  ) : trendingBgms.slice(0, 6).map((t, i) => (
                    <button key={i} onClick={() => { setBgm(t.bgm); setShowBgmPicker(false); setShowManualBgm(true) }}
                      className="w-full text-left px-3 py-1.5 text-xs text-zinc-500 hover:bg-zinc-50 hover:text-amber-600 transition-colors flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-amber-400 flex-shrink-0" />
                      {t.bgm}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ═══ 7. Shot Count ═══ */}
            <div className="sidebar-section">
              <label className="sidebar-label">
                <svg className="w-3.5 h-3.5 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" /></svg>
                📊 预期分镜规模
              </label>
              <select value={shotCount} onChange={e => setShotCount(Number(e.target.value))}
                className="select-dark">
                {SHOT_SCALES.map(s => (
                  <option key={s.value} value={s.value}>{s.label} — {s.desc}</option>
                ))}
              </select>
            </div>

            {/* ═══ Generate Button ═══ */}
            <button onClick={handleGenerate} disabled={!theme.trim() || generating}
              className="btn-generate w-full text-sm">
              {generating ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  AI 生成中...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  生成分镜脚本
                </span>
              )}
            </button>

            {/* ═══ Shot List (after generation) ═══ */}
            {shots.length > 0 && (
              <div className="sidebar-section animate-fade-in-up">
                <div className="sidebar-label">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
                  镜头列表
                  <span className="text-zinc-400 font-normal normal-case tracking-normal ml-auto">{shots.length} 镜</span>
                </div>
                <div className="space-y-0.5">
                  {shots.map(s => (
                    <button key={s.id} onClick={() => setSelectedShot(s)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center gap-2.5 transition-all duration-200 ${
                        selectedShot?.id === s.id
                          ? 'bg-amber-50 border border-amber-200'
                          : 'hover:bg-zinc-100 border border-transparent'
                      }`}>
                      <span className={`font-mono font-bold text-sm w-6 text-center flex-shrink-0 ${selectedShot?.id === s.id ? 'text-amber-600' : 'text-zinc-400'}`}>
                        {s.id}
                      </span>
                      <span className="flex-1 text-zinc-500 truncate">{s.shot_size?.split(' ')[0]}</span>
                      <span className="text-zinc-400 font-mono tabular-nums">{s.duration}s</span>
                      {s.music_section && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-600 border border-amber-200 flex-shrink-0">{s.music_section}</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* ── RIGHT CANVAS ── */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Top Action Hub Bar */}
          <div className="flex-shrink-0 flex justify-between items-center px-6 py-4 border-b border-zinc-100">
            <div className="flex items-center gap-2.5">
              <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              <span className="text-sm font-semibold text-zinc-700">当前文档: {docName}</span>
            </div>
            <button onClick={handleExport} disabled={shots.length === 0 || exporting}
              className="bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-medium px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 disabled:opacity-30 disabled:cursor-not-allowed border border-zinc-200 hover:border-zinc-300">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              📄 导出至 Excel / Final Cut
            </button>
          </div>

          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto" ref={streamRef}>
            {/* ═══ Empty State — React Bits layered entrance ═══ */}
            {!generating && !shots.length && (
              <div className="storyboard-empty animate-border-glow">
                <div className="mb-6 mx-auto w-16 h-16 relative animate-float-up">
                  <div className="absolute inset-0 rounded-2xl bg-zinc-100 animate-pulse-soft" />
                  <div className="absolute inset-0 rounded-2xl flex items-center justify-center">
                    <svg className="w-8 h-8 text-zinc-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M15 10l-4 4-2-2m0 0l2-2m-2 2l-2-2m12 6H5a2 2 0 01-2-2V7a2 2 0 012-2h14a2 2 0 012 2v7a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  {/* Spark badge — float + pulse */}
                  <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center animate-pulse-soft">
                    <svg className="w-2.5 h-2.5 text-amber-500" fill="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  </div>
                </div>

                <p className="text-base font-medium text-zinc-800 mb-3 animate-float-up delay-2" style={{ textWrap: 'balance' }}>
                  选择脚本类型，输入主题，AI 即可生成电影级拍摄脚本
                </p>
                <p className="text-xs text-zinc-400 max-w-sm mx-auto animate-float-up delay-3" style={{ textWrap: 'pretty' }}>
                  ✨ 覆盖 8 种短视频爆款结构 · 手机拍摄参数深度优化 · 黄金前 3 秒钩子自动嵌入
                </p>
              </div>
            )}

            {/* ═══ Loading Skeleton ═══ */}
            {generating && !shots.length && (
              <div className="p-4 space-y-3">
                {[1,2,3].map(n => (
                  <div key={n} className="surface-card p-0 overflow-hidden animate-fade-in-up" style={{ animationDelay: `${n * 0.1}s` }}>
                    <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100">
                      <div className="skeleton h-4 w-14" />
                      <div className="skeleton h-3 w-20" />
                    </div>
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2 space-y-2">
                        <div className="skeleton h-3 w-24" />
                        <div className="skeleton h-10 w-full" />
                      </div>
                      <div className="space-y-2">
                        <div className="skeleton h-3 w-20" />
                        <div className="skeleton h-6 w-full" />
                      </div>
                      <div className="space-y-2">
                        <div className="skeleton h-3 w-16" />
                        <div className="skeleton h-6 w-full" />
                      </div>
                    </div>
                  </div>
                ))}
                <div className="text-center py-4">
                  <div className="skeleton h-3 w-40 mx-auto" />
                </div>
              </div>
            )}

            {/* ═══ Shot Cards ═══ */}
            <div className="p-4 space-y-3">
              {shots.map((shot, i) => (
                <div key={shot.id} onClick={() => setSelectedShot(shot)}
                  className={selectedShot?.id === shot.id ? 'shot-card-active' : 'shot-card'}
                  style={{ animationDelay: `${Math.min(i * 50, 500)}ms` }}>

                  {/* Card Header */}
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-100">
                    <div className="flex items-center gap-2.5">
                      <span className={`font-mono text-sm font-bold ${selectedShot?.id === shot.id ? 'text-amber-600' : 'text-zinc-700'}`}>
                        镜 {shot.id}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-zinc-100 text-zinc-500 border border-zinc-200">
                        {shot.shot_size}
                      </span>
                      {shot.music_section && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-600 border border-amber-200 font-medium">
                          {shot.music_section}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-zinc-400">
                      {shot.scene && <span>{shot.scene}</span>}
                      <span>{shot.transition}</span>
                      <span className="font-mono text-zinc-500 tabular-nums">{shot.duration}s</span>
                    </div>
                  </div>

                  {/* Quick Overview */}
                  {(shot.lighting || shot.color_tone || shot.lens) && (
                    <div className="px-4 py-1.5 border-b border-zinc-100 flex flex-wrap gap-x-4 gap-y-0.5 text-[10px] text-zinc-500">
                      {shot.lighting && <span className="flex items-center gap-1"><span className="text-amber-500/70">💡</span> {shot.lighting}</span>}
                      {shot.color_tone && <span className="flex items-center gap-1"><span className="text-purple-500/70">🎨</span> {shot.color_tone}</span>}
                      {shot.lens && <span className="flex items-center gap-1"><span className="text-teal-500/70">🔭</span> {shot.lens}</span>}
                    </div>
                  )}

                  {/* Card Body */}
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {FIELD_LABELS.map(([key, label, color]) => {
                      const val = shot[key]; if (!val || val === '无') return null
                      const isFullWidth = ['visual_art','content_description','sound_effects','remarks'].includes(key)
                      return (
                        <div key={key} className={isFullWidth ? 'sm:col-span-2' : ''}>
                          <div className={`text-[10px] font-semibold uppercase mb-0.5 tracking-wide ${color}`}>
                            {label}
                          </div>
                          <div className="text-xs text-zinc-600 leading-relaxed whitespace-pre-wrap">
                            {val}
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Card Footer: Image Reference */}
                  <div className="px-4 pb-3 pt-2 border-t border-zinc-100">
                    {shotImages[shot.id]?.url ? (
                      <div>
                        <div className="text-[10px] text-zinc-400 mb-1.5 flex items-center gap-1.5">
                          <svg className="w-3 h-3 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                          画面参考
                          {shotImages[shot.id].keywords && <span className="text-zinc-400">· {shotImages[shot.id].keywords}</span>}
                        </div>
                        <img src={shotImages[shot.id].url} alt="参考图"
                          className="w-full rounded-lg cursor-zoom-in aspect-[16/9] object-cover border border-zinc-200 hover:border-zinc-300 transition-all duration-200"
                          onClick={(e) => { e.stopPropagation(); setPreviewImage(shotImages[shot.id].url!) }} />
                      </div>
                    ) : (
                      <button onClick={(e) => handleSearchImage(shot, e)} disabled={drawingShotId === shot.id}
                        className="text-xs px-3 py-1.5 bg-zinc-50 hover:bg-zinc-100 text-zinc-500 hover:text-zinc-700 rounded-lg border border-zinc-200 hover:border-zinc-300 transition-all duration-200 disabled:opacity-50 flex items-center gap-1.5">
                        {drawingShotId === shot.id ? (
                          <><span className="w-3 h-3 border border-zinc-300 border-t-zinc-500 rounded-full animate-spin" /> 搜索中...</>
                        ) : (
                          <><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> 查看参考图</>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* ═══════════ Image Preview Modal (kept dark for media focus) ═══════════ */}
      {previewImage && previewImage.startsWith('http') && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in" onClick={() => setPreviewImage(null)}>
          <button onClick={() => setPreviewImage(null)} className="absolute top-4 right-4 text-white/60 hover:text-white text-2xl transition-colors">✕</button>
          <img src={previewImage} alt="全屏预览" className="max-w-full max-h-[90vh] rounded-xl shadow-2xl" onClick={e => e.stopPropagation()} />
        </div>
      )}
    </div>
  )
}

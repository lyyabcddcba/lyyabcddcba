'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

/* ═══════════════════════════════════════════════════════════════
   StoryboardAI — Landing Page v8
   Phase 2: Editing Timeline Animation · Typography Refactor
   Scroll-down Feature Matrix · All Chinese Premium SaaS
   ═══════════════════════════════════════════════════════════════ */

/* ── Waveform bar heights (deterministic, generated once) ── */
const WAVEFORM_BARS = Array.from({ length: 48 }, (_, i) => {
  const h1 = Math.sin(i * 0.35) * 10
  const h2 = Math.cos(i * 0.52) * 8
  const h3 = Math.sin(i * 1.17) * 5
  return Math.max(3, Math.abs(h1 + h2 + h3) + 2)
})

/* ── Central Geometric SVG Wireframe (Film Reel / Aperture) ── */
function CentralWireframe() {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox="0 0 1200 900"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="600" cy="420" r="340" stroke="#e4e4e7" strokeWidth="1"
        strokeDasharray="4 12" opacity="0.5" />
      <circle cx="600" cy="420" r="260" stroke="#e4e4e7" strokeWidth="1" opacity="0.35" />
      <circle cx="600" cy="420" r="180" stroke="#e4e4e7" strokeWidth="0.5"
        strokeDasharray="2 8" opacity="0.3" />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, i) => {
        const rad = (deg * Math.PI) / 180
        const r = 340
        return (
          <line key={i}
            x1={600 + r * Math.cos(rad)} y1={420 + r * Math.sin(rad)}
            x2={600 + (r - 16) * Math.cos(rad)} y2={420 + (r - 16) * Math.sin(rad)}
            stroke="#d4d4d8" strokeWidth="1.5" strokeLinecap="round" opacity="0.35" />
        )
      })}
      <path d="M 280 420 A 320 320 0 0 1 920 420" stroke="#d4d4d8"
        strokeWidth="0.5" fill="none" opacity="0.25" />
      <path d="M 280 420 A 320 320 0 0 0 920 420" stroke="#d4d4d8"
        strokeWidth="0.5" fill="none" opacity="0.15" />
      <circle cx="600" cy="420" r="48" stroke="#d4d4d8" strokeWidth="1" opacity="0.3" />
      <circle cx="600" cy="420" r="18" stroke="#d4d4d8" strokeWidth="1.5" opacity="0.2" />
      <line x1="200" y1="100" x2="400" y2="300" stroke="#e4e4e7" strokeWidth="0.5" opacity="0.2" />
      <line x1="1000" y1="150" x2="800" y2="350" stroke="#e4e4e7" strokeWidth="0.5" opacity="0.2" />
      <line x1="250" y1="750" x2="450" y2="550" stroke="#e4e4e7" strokeWidth="0.5" opacity="0.15" />
      <line x1="950" y1="700" x2="750" y2="500" stroke="#e4e4e7" strokeWidth="0.5" opacity="0.15" />
      <circle cx="260" cy="420" r="2" fill="#d4d4d8" opacity="0.2" />
      <circle cx="940" cy="420" r="2" fill="#d4d4d8" opacity="0.2" />
      <circle cx="600" cy="80" r="2" fill="#d4d4d8" opacity="0.2" />
      <circle cx="600" cy="760" r="2" fill="#d4d4d8" opacity="0.2" />
    </svg>
  )
}

/* ── Quick Start Card ── */
function QuickStartCard({
  emoji, text, onClick, delay,
}: {
  emoji: string; text: string; onClick: () => void; delay: number
}) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      onClick={onClick}
      className="text-left bg-zinc-50/50 border border-zinc-200/60 rounded-xl p-4
        hover:bg-white hover:shadow-md hover:border-zinc-300
        transition-all duration-300 cursor-pointer group"
    >
      <span className="text-lg mr-2 group-hover:scale-110 inline-block transition-transform duration-300">
        {emoji}
      </span>
      <span className="text-sm text-zinc-600 group-hover:text-zinc-900 transition-colors duration-300">
        {text}
      </span>
    </motion.button>
  )
}

/* ═══════════════════════════════════════════════════════════════
   EDITING TIMELINE ANIMATION (Phase 2)
   Video track + golden scan line + audio waveform
   ═══════════════════════════════════════════════════════════════ */
function EditingTimeline({ delay }: { delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 0.85, y: 0 }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-2xl mx-auto mt-10"
    >
      {/* ── Layer 1: Video Track ── */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2.5">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.5)]" />
          <span className="text-[10px] text-zinc-300 tracking-[0.14em] uppercase font-medium">
            视频轨道
          </span>
        </div>

        {/* Frame blocks */}
        <div className="relative flex gap-[3px]">
          {Array.from({ length: 14 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 h-9 rounded-[3px] border border-zinc-200 bg-zinc-50/40"
            />
          ))}

          {/* Golden scan line — slides continuously left→right */}
          <motion.div
            className="absolute top-0 h-full w-[2px] rounded-full
              bg-amber-500
              shadow-[0_0_10px_3px_rgba(245,158,11,0.55),0_0_2px_1px_rgba(245,158,11,0.8)]"
            style={{ left: 0 }}
            animate={{ left: ['-1px', 'calc(100% + 1px)'] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' }}
          />

          {/* Scan line trailing glow */}
          <motion.div
            className="absolute top-0 h-full w-[60px]
              bg-gradient-to-r from-amber-400/10 via-amber-400/5 to-transparent"
            style={{ left: 0 }}
            animate={{ left: ['-62px', 'calc(100% - 58px)'] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' }}
          />
        </div>
      </div>

      {/* ── Layer 2: Audio / Text Waveform ── */}
      <div>
        <div className="flex items-center gap-2 mb-2.5">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_6px_rgba(96,165,250,0.5)]" />
          <span className="text-[10px] text-zinc-300 tracking-[0.14em] uppercase font-medium">
            音频轨道 · AI 实时渲染剧本音轨与旁白
          </span>
        </div>

        <div className="relative border border-zinc-100 rounded-lg bg-zinc-50/20 px-1 py-2 overflow-hidden">
          {/* Waveform bars */}
          <div className="flex items-end justify-center gap-[2px] h-8">
            {WAVEFORM_BARS.map((h, i) => (
              <motion.div
                key={i}
                className="w-[5px] rounded-[1px] bg-zinc-300/70"
                style={{ height: h * 1.2 }}
                animate={{ height: [h * 1.2, h * 1.8, h * 1.2] }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  delay: i * 0.04,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </div>

          {/* Subtle scanning overlay */}
          <motion.div
            className="absolute top-0 bottom-0 w-[3px]
              bg-gradient-to-b from-transparent via-blue-400/30 to-transparent"
            style={{ left: 0 }}
            animate={{ left: ['-4px', 'calc(100% + 4px)'] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
          />
        </div>
      </div>

      {/* ── Timeline ruler ticks ── */}
      <div className="flex justify-between mt-1.5 px-0.5">
        {['00:00', '00:15', '00:30', '00:45', '01:00'].map((t) => (
          <span key={t} className="text-[9px] text-zinc-300 font-mono tracking-tight">{t}</span>
        ))}
      </div>
    </motion.div>
  )
}

/* ═══════════════════════════════════════════════════════════════
   FEATURE MATRIX CARD (Phase 3)
   ═══════════════════════════════════════════════════════════════ */
const FEATURES = [
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
      </svg>
    ),
    title: '智能剧本大纲',
    desc: '引入大模型思维链，从一个灵感自动扩散出完整的三幕式故事结构与情感起伏线。',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M6 20.25h12m-7.5-3v3m3-3v3m-10.125-3h17.25c.621 0 1.125-.504 1.125-1.125V4.875c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125z" />
      </svg>
    ),
    title: '导演级镜头脚本',
    desc: '精确计算景别（远景/特写）、运镜方式（推拉摇移）以及画面核心视觉元素的文字描述。',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
      </svg>
    ),
    title: '爆款口播旁白',
    desc: '内置多平台语料库，一键生成契合小红书、抖音、视频号语调的黄金 3 秒吸睛文案。',
  },
]

function FeatureCard({
  icon, title, desc, delay,
}: {
  icon: React.ReactNode; title: string; desc: string; delay: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className="border border-zinc-100 bg-zinc-50/30 p-6 rounded-2xl
        shadow-sm hover:shadow-md transition-all duration-300
        group"
    >
      <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center
        text-zinc-500 group-hover:text-zinc-700 group-hover:bg-zinc-200
        transition-colors duration-300 mb-4">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-zinc-800 mb-2.5">{title}</h3>
      <p className="text-sm text-zinc-500 leading-relaxed">{desc}</p>
    </motion.div>
  )
}

/* ═══════════════════════════════════════════════════════════════
   MAIN PAGE COMPONENT
   ═══════════════════════════════════════════════════════════════ */
export default function LandingPage() {
  const router = useRouter()
  const [isLoginOpen, setIsLoginOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [promptText, setPromptText] = useState('')

  const openAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode)
    setError('')
    setIsLoginOpen(true)
  }

  const closeAuth = () => {
    setIsLoginOpen(false)
    setEmail('')
    setPassword('')
    setName('')
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (authMode === 'register') {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || '注册失败，请稍后重试')
        setLoading(false)
        return
      }
    }

    const result = await signIn('credentials', { email, password, redirect: false })

    if (result?.error) {
      setError(result.error === 'CredentialsSignin' ? '邮箱或密码错误，请检查后重试' : '登录失败，请稍后重试')
      setLoading(false)
    } else {
      router.push('/dashboard')
      router.refresh()
    }
  }

  const handleGenerate = () => {
    if (promptText.trim()) {
      router.push(`/storyboard?prompt=${encodeURIComponent(promptText.trim())}`)
    } else {
      router.push('/storyboard')
    }
  }

  /* ── Stagger helper for hero elements ── */
  const staggerItem = (delay: number) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const },
  })

  return (
    <>
      {/* ═══ Keyframes ═══ */}
      <style jsx>{`
        @keyframes grid-breathe {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        @keyframes wireframe-rotate {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .animate-grid-breathe {
          animation: grid-breathe 10s ease-in-out infinite;
        }
        .animate-wireframe-rotate {
          animation: wireframe-rotate 120s linear infinite;
        }
      `}</style>

      {/* ═══════════════════════════════════════════════════════════════
         PAGE SHELL
         ═══════════════════════════════════════════════════════════════ */}
      <div className="relative bg-white">

        {/* ─── Grid Texture (z-0, fixed to hero viewport) ─── */}
        <div
          className="animate-grid-breathe fixed inset-0 pointer-events-none z-0"
          style={{
            backgroundImage: [
              'linear-gradient(to_right, rgba(128,128,128,0.03) 1px, transparent 1px)',
              'linear-gradient(to_bottom, rgba(128,128,128,0.03) 1px, transparent 1px)',
            ].join(', '),
            backgroundSize: '24px 24px',
          }}
        />

        {/* ─── Central Geometric SVG Wireframe (z-0, fixed to hero viewport) ─── */}
        <div className="fixed inset-0 pointer-events-none z-0 flex items-center justify-center overflow-hidden">
          <div className="animate-wireframe-rotate w-[1200px] h-[900px] flex-shrink-0 opacity-40">
            <CentralWireframe />
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════
           HEADER NAVIGATION (z-50)
           ═══════════════════════════════════════════════════════════════ */}
        <motion.header
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="sticky top-0 z-50 backdrop-blur-md bg-white/80 border-b border-zinc-100"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between px-6 lg:px-10 py-3.5">
            {/* Logo */}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center
                shadow-sm shadow-zinc-900/10">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24"
                  stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                </svg>
              </div>
              <span className="text-zinc-900 text-sm font-bold tracking-tight">StoryboardAI</span>
              <span className="hidden sm:inline text-zinc-300 text-sm font-medium">|</span>
              <span className="hidden sm:inline text-zinc-400 text-xs font-medium tracking-wide">
                分镜生成大师
              </span>
            </div>

            {/* Nav Links */}
            <nav className="hidden md:flex items-center gap-8">
              {['功能特性', '产品定价', '核心技术', '常见问题'].map((label) => (
                <a key={label} href={label === '功能特性' ? '#features' : '#'}
                  className="text-sm text-zinc-400 hover:text-zinc-800 transition-colors duration-200">
                  {label}
                </a>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-3">
              {isLoginOpen ? (
                <button onClick={closeAuth}
                  className="text-sm text-zinc-400 hover:text-zinc-700 transition-colors duration-200">
                  ← 返回首页
                </button>
              ) : (
                <>
                  <button onClick={() => openAuth('login')}
                    className="text-sm text-zinc-500 hover:text-zinc-800 transition-colors duration-200 font-medium">
                    登录
                  </button>
                  <button onClick={() => openAuth('register')}
                    className="px-4 py-2 text-sm font-medium bg-zinc-900 text-white hover:bg-zinc-800
                      rounded-lg shadow-sm shadow-zinc-900/10 transition-all duration-200 active:scale-[0.97]">
                    开始免费体验
                  </button>
                </>
              )}
            </div>
          </div>
        </motion.header>

        {/* ═══════════════════════════════════════════════════════════════
           HERO SECTION — Full Viewport Height
           ═══════════════════════════════════════════════════════════════ */}
        <section className="relative z-20 min-h-[calc(100vh-73px)] flex items-center justify-center px-4">
          <AnimatePresence mode="wait">
            {!isLoginOpen ? (
              /* ═══ HERO ═══ */
              <motion.div
                key="hero"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.97, filter: 'blur(4px)',
                  transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
                transition={{ duration: 0.5 }}
                className="text-center max-w-4xl mx-auto w-full py-20"
              >
                {/* ── Badge ── */}
                <motion.div {...staggerItem(0.1)} className="mb-8">
                  <span className="inline-flex items-center gap-1.5
                    bg-zinc-50 border border-zinc-200 text-zinc-500
                    px-3.5 py-1.5 rounded-full text-xs font-medium shadow-sm">
                    <span>✨</span>
                    <span>100% 开源 / 基于先进大模型</span>
                  </span>
                </motion.div>

                {/* ── Main Heading (Phase 1) ── */}
                <motion.h1
                  {...staggerItem(0.22)}
                  className="text-4xl sm:text-5xl lg:text-6xl
                    font-extrabold tracking-tight
                    leading-[1.12] max-w-4xl mx-auto"
                >
                  <span className="text-zinc-900">
                    一句话生成专业
                  </span>
                  <br className="sm:hidden" />
                  <span className="bg-clip-text text-transparent
                    bg-gradient-to-r from-amber-500 to-orange-600">
                    视频分镜脚本
                  </span>
                </motion.h1>

                {/* ── Subheading (Phase 1) ── */}
                <motion.p
                  {...staggerItem(0.38)}
                  className="mt-4 text-sm sm:text-base text-zinc-500
                    max-w-xl mx-auto leading-relaxed"
                >
                  输入主题，自动生成分镜、镜头、旁白和脚本结构。分镜生成大师是全网最便捷的 AI 视频创作引擎。
                </motion.p>

                {/* ── Command Box (Phase 1) ── */}
                <motion.div {...staggerItem(0.54)} className="mt-10 max-w-3xl mx-auto">
                  <div className="bg-white border border-zinc-200 rounded-xl p-2 shadow-xl
                    flex items-center
                    focus-within:border-zinc-400 focus-within:ring-2 focus-within:ring-zinc-100
                    transition-all duration-300">
                    <textarea
                      value={promptText}
                      onChange={(e) => setPromptText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          handleGenerate()
                        }
                      }}
                      placeholder="例如：川北医新校区宣传片、小红书探店视频、毕业季短片..."
                      rows={1}
                      className="flex-grow px-4 py-2.5 text-sm text-zinc-800
                        placeholder:text-zinc-400 outline-none resize-none bg-transparent"
                    />
                    <button onClick={handleGenerate}
                      className="flex-shrink-0 bg-zinc-900 text-white px-5 py-2.5 rounded-lg
                        text-sm font-medium hover:bg-zinc-800 transition-all duration-200
                        active:scale-[0.97] flex items-center gap-1.5">
                      <span>生成分镜脚本</span>
                      <span className="text-zinc-400">↵</span>
                    </button>
                  </div>
                  <p className="mt-2.5 text-xs text-zinc-300 text-center">
                    按 Enter 快速生成 · Shift + Enter 换行
                  </p>
                </motion.div>

                {/* ── Editing Timeline Animation (Phase 2) ── */}
                <EditingTimeline delay={0.62} />

                {/* ── Quick Start Cards ── */}
                <motion.div
                  {...staggerItem(0.70)}
                  className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto"
                >
                  <QuickStartCard emoji="🎬" text="短视频爆款带货文案" delay={0.75}
                    onClick={() => setPromptText('短视频爆款带货文案，突出产品卖点和限时优惠')} />
                  <QuickStartCard emoji="📘" text="科幻微电影分镜脚本" delay={0.82}
                    onClick={() => setPromptText('科幻微电影分镜脚本，赛博朋克风格，探讨人工智能与人性')} />
                  <QuickStartCard emoji="📊" text="企业宣传片创意大纲" delay={0.89}
                    onClick={() => setPromptText('企业宣传片创意大纲，突出技术创新和团队文化')} />
                </motion.div>
              </motion.div>
            ) : (
              /* ═══ AUTH FORM ═══ */
              <motion.div
                key="auth"
                initial={{ opacity: 0, scale: 0.93, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 8,
                  transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-[420px] mx-auto"
              >
                <div className="bg-white border border-zinc-200 rounded-2xl shadow-xl shadow-zinc-900/5 overflow-hidden">
                  <div className="h-0.5 bg-gradient-to-r from-transparent via-zinc-100 to-transparent" />
                  <div className="p-8">
                    <div className="text-center mb-8">
                      <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl
                        bg-zinc-900 shadow-sm shadow-zinc-900/10 mb-5">
                        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24"
                          stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round"
                            d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                        </svg>
                      </div>
                      <h2 className="text-2xl font-bold text-zinc-900 tracking-tight">
                        {authMode === 'login' ? '欢迎回来' : '创建账号'}
                      </h2>
                      <p className="text-sm text-zinc-400 mt-2">
                        {authMode === 'login'
                          ? '登录 StoryboardAI，继续你的分镜创作之旅'
                          : '注册 StoryboardAI，开启AI驱动的视频创作'}
                      </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      {authMode === 'register' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          transition={{ duration: 0.3 }}>
                          <label className="block text-xs text-zinc-500 mb-1.5 ml-1 font-medium">姓名</label>
                          <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                            placeholder="你的名字（选填）"
                            className="w-full px-4 py-3 rounded-xl bg-zinc-50 border border-zinc-200
                              text-sm text-zinc-800 placeholder:text-zinc-400 outline-none
                              transition-all duration-200 hover:border-zinc-300
                              focus:border-zinc-400 focus:bg-white focus:ring-2 focus:ring-zinc-100" />
                        </motion.div>
                      )}

                      <div>
                        <label className="block text-xs text-zinc-500 mb-1.5 ml-1 font-medium">邮箱</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                          placeholder="your@email.com" required
                          className="w-full px-4 py-3 rounded-xl bg-zinc-50 border border-zinc-200
                            text-sm text-zinc-800 placeholder:text-zinc-400 outline-none
                            transition-all duration-200 hover:border-zinc-300
                            focus:border-zinc-400 focus:bg-white focus:ring-2 focus:ring-zinc-100" />
                      </div>

                      <div>
                        <label className="block text-xs text-zinc-500 mb-1.5 ml-1 font-medium">密码</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                          placeholder="至少 6 位字符" required minLength={6}
                          className="w-full px-4 py-3 rounded-xl bg-zinc-50 border border-zinc-200
                            text-sm text-zinc-800 placeholder:text-zinc-400 outline-none
                            transition-all duration-200 hover:border-zinc-300
                            focus:border-zinc-400 focus:bg-white focus:ring-2 focus:ring-zinc-100" />
                      </div>

                      {error && (
                        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                          className="text-sm text-red-500 text-center bg-red-50 border border-red-100
                            rounded-lg py-2.5 px-4">
                          {error}
                        </motion.div>
                      )}

                      <button type="submit" disabled={loading}
                        className="relative w-full py-3.5 mt-2 bg-zinc-900 text-white hover:bg-zinc-800
                          text-sm font-semibold tracking-wide rounded-xl transition-all duration-200
                          shadow-sm shadow-zinc-900/10 hover:shadow-md hover:shadow-zinc-900/15
                          active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed
                          disabled:active:scale-100">
                        {loading ? '处理中...' : authMode === 'login' ? '登 录' : '注册并登录'}
                      </button>
                    </form>

                    <div className="mt-6 text-center text-sm text-zinc-400">
                      {authMode === 'login' ? '还没有账号？' : '已有账号？'}
                      <button
                        onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setError('') }}
                        className="ml-1.5 text-zinc-900 font-medium hover:text-zinc-600 transition-colors duration-200">
                        {authMode === 'login' ? '立即注册' : '去登录'}
                      </button>
                    </div>
                  </div>
                  <div className="h-0.5 bg-gradient-to-r from-transparent via-zinc-100 to-transparent" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* ═══════════════════════════════════════════════════════════════
           FEATURE MATRIX — Below Fold (Phase 3)
           ═══════════════════════════════════════════════════════════════ */}
        {!isLoginOpen && (
          <section id="features" className="relative z-20 pb-24 px-4">
            <div className="max-w-5xl mx-auto">
              {/* Section Title */}
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="text-3xl font-bold text-zinc-900 text-center mt-24 mb-12"
              >
                解锁全自动视频创作流
              </motion.h2>

              {/* Three-Column Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {FEATURES.map((f, i) => (
                  <FeatureCard
                    key={f.title}
                    icon={f.icon}
                    title={f.title}
                    desc={f.desc}
                    delay={i * 0.12}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ═══════════════════════════════════════════════════════════════
           FOOTER
           ═══════════════════════════════════════════════════════════════ */}
        <div className="relative z-10 pb-8 text-center">
          <p className="text-xs text-zinc-200 tracking-widest">
            AI-Powered Storyboard Engine · 分镜生成大师 · v2.0
          </p>
        </div>
      </div>
    </>
  )
}

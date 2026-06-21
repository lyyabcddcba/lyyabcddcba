'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (isRegister) {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || '注册失败'); setLoading(false); return }
      setError('')
    }

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })

    if (result?.error) {
      setError(result.error === 'CredentialsSignin' ? '邮箱或密码错误' : '登录失败')
    } else {
      router.push('/')
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <>
      {/* ═══ Custom Keyframes for Fluid Blob Morphology ═══ */}
      <style jsx>{`
        @keyframes fluid-morph {
          0% {
            border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%;
            transform: translate(-50%, -50%) rotate(0deg) scale(1);
          }
          15% {
            border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%;
            transform: translate(-50%, -50%) rotate(54deg) scale(1.08);
          }
          30% {
            border-radius: 45% 55% 60% 40% / 40% 50% 60% 50%;
            transform: translate(-50%, -50%) rotate(108deg) scale(0.94);
          }
          45% {
            border-radius: 70% 30% 40% 60% / 60% 45% 55% 35%;
            transform: translate(-50%, -50%) rotate(162deg) scale(1.05);
          }
          60% {
            border-radius: 40% 60% 30% 70% / 60% 40% 60% 30%;
            transform: translate(-50%, -50%) rotate(216deg) scale(0.96);
          }
          75% {
            border-radius: 55% 45% 65% 35% / 35% 55% 50% 65%;
            transform: translate(-50%, -50%) rotate(270deg) scale(1.03);
          }
          90% {
            border-radius: 35% 65% 55% 45% / 55% 35% 60% 40%;
            transform: translate(-50%, -50%) rotate(324deg) scale(0.98);
          }
          100% {
            border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%;
            transform: translate(-50%, -50%) rotate(360deg) scale(1);
          }
        }

        @keyframes fluid-morph-secondary {
          0% {
            border-radius: 50% 50% 40% 60% / 40% 60% 50% 50%;
            transform: translate(-50%, -50%) rotate(0deg) scale(1);
          }
          25% {
            border-radius: 65% 35% 55% 45% / 45% 55% 35% 65%;
            transform: translate(-50%, -50%) rotate(-90deg) scale(1.12);
          }
          50% {
            border-radius: 35% 65% 45% 55% / 60% 40% 55% 45%;
            transform: translate(-50%, -50%) rotate(-180deg) scale(0.92);
          }
          75% {
            border-radius: 55% 45% 65% 35% / 35% 55% 45% 60%;
            transform: translate(-50%, -50%) rotate(-270deg) scale(1.06);
          }
          100% {
            border-radius: 50% 50% 40% 60% / 40% 60% 50% 50%;
            transform: translate(-50%, -50%) rotate(-360deg) scale(1);
          }
        }

        @keyframes glow-pulse {
          0%, 100% { opacity: 0.5; transform: translate(-50%, -50%) scale(1); }
          50% { opacity: 0.75; transform: translate(-50%, -50%) scale(1.15); }
        }

        @keyframes float-in {
          0% { opacity: 0; transform: translateY(24px); }
          100% { opacity: 1; transform: translateY(0); }
        }

        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        .blob-primary {
          animation: fluid-morph 12s ease-in-out infinite;
          will-change: border-radius, transform;
        }

        .blob-secondary {
          animation: fluid-morph-secondary 16s ease-in-out infinite;
          will-change: border-radius, transform;
        }

        .blob-glow {
          animation: glow-pulse 8s ease-in-out infinite;
        }

        .card-enter {
          animation: float-in 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .card-enter-delayed {
          animation: float-in 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.15s both;
        }

        .input-glow:focus {
          box-shadow:
            0 0 0 1px rgba(251, 191, 36, 0.3),
            0 0 20px 4px rgba(59, 130, 246, 0.08),
            inset 0 1px 0 0 rgba(255, 255, 255, 0.04);
        }

        .btn-shimmer {
          background: linear-gradient(
            110deg,
            transparent 0%,
            rgba(255, 255, 255, 0.12) 25%,
            transparent 50%,
            rgba(255, 255, 255, 0.12) 75%,
            transparent 100%
          );
          background-size: 200% 100%;
          animation: shimmer 3s linear infinite;
        }
      `}</style>

      {/* ═══ Page Container — OLED Pure Dark ═══ */}
      <div className="relative min-h-screen bg-[#050505] overflow-hidden flex flex-col">

        {/* ── Atmospheric Radial Backlights ── */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Core halo — deep blue behind blob */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
            w-[700px] h-[700px] rounded-full
            bg-[radial-gradient(circle,rgba(37,99,235,0.12)_0%,transparent_65%)]" />
          {/* Top-right accent — warm amber */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px]
            bg-[radial-gradient(circle,rgba(251,191,36,0.06)_0%,transparent_70%)]" />
          {/* Bottom-left accent — subtle indigo */}
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px]
            bg-[radial-gradient(circle,rgba(79,70,229,0.07)_0%,transparent_70%)]" />
        </div>

        {/* ═══ Top Navigation — Minimal Glass ═══ */}
        <nav className="relative z-30 flex items-center justify-between px-6 py-4
          border-b border-white/[0.06]
          bg-white/[0.02] backdrop-blur-2xl">
          <div className="flex items-center gap-3">
            {/* Logo mark */}
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-blue-600
              flex items-center justify-center text-white font-bold text-sm shadow-lg
              shadow-blue-600/20">
              S
            </div>
            <span className="text-white/90 text-sm font-semibold tracking-wide">
              StoryboardAI
            </span>
          </div>

          <div className="flex items-center gap-6 text-xs text-white/40">
            <a href="/" className="hover:text-white/70 transition-colors duration-300">
              首页
            </a>
            <a href="/storyboard" className="hover:text-white/70 transition-colors duration-300">
              分镜生成
            </a>
            <span className="text-white/15">|</span>
            <span className="text-white/25">v2.0</span>
          </div>
        </nav>

        {/* ═══ Main Stage — Fluid Blob + Login Card ═══ */}
        <div className="flex-1 relative flex items-center justify-center px-4">

          {/* ── Fluid Blob Layer (Background) ── */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">

            {/* Primary morphing blob */}
            <div className="absolute top-1/2 left-1/2 w-[540px] h-[540px]
              blob-primary
              bg-gradient-to-br from-amber-400/40 via-blue-500/30 to-indigo-600/25
              blur-3xl opacity-70" />

            {/* Secondary offset blob — smaller, counter-rotating, adds depth */}
            <div className="absolute top-1/2 left-1/2 w-[360px] h-[360px]
              blob-secondary
              bg-gradient-to-tr from-blue-600/35 via-indigo-500/20 to-amber-300/25
              blur-3xl opacity-50" />

            {/* Core pulse glow */}
            <div className="absolute top-1/2 left-1/2 w-[200px] h-[200px]
              blob-glow -translate-x-1/2 -translate-y-1/2
              bg-gradient-to-br from-amber-400/15 to-blue-500/10
              blur-2xl rounded-full" />

            {/* Subtle edge highlight ring */}
            <div className="absolute top-1/2 left-1/2 w-[480px] h-[480px]
              -translate-x-1/2 -translate-y-1/2 rounded-full
              bg-[radial-gradient(circle,rgba(251,191,36,0.04)_0%,transparent_70%)]" />
          </div>

          {/* ── Login Card (Foreground, Z-axis front) ── */}
          <div className="relative z-20 w-full max-w-[420px]">
            <div className="
              card-enter
              relative overflow-hidden
              bg-zinc-900/40 backdrop-blur-2xl
              border border-white/[0.08]
              rounded-2xl
              shadow-[0_0_60px_-16px_rgba(59,130,246,0.15),0_16px_48px_-16px_rgba(0,0,0,0.6)]
              ">

              {/* Card inner ambient glow */}
              <div className="absolute inset-0 pointer-events-none
                bg-gradient-to-b from-white/[0.03] via-transparent to-transparent
                rounded-2xl" />

              {/* ── Card Content ── */}
              <div className="relative p-8">

                {/* Header */}
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl
                    bg-gradient-to-br from-amber-400 to-blue-600
                    shadow-lg shadow-blue-600/20 mb-5 text-white text-xl">
                    🎬
                  </div>
                  <h1 className="text-2xl font-bold text-white tracking-tight font-sans">
                    {isRegister ? '创建账号' : '欢迎回来'}
                  </h1>
                  <p className="text-sm text-white/30 mt-2 leading-relaxed">
                    {isRegister
                      ? '注册 StoryboardAI，开启AI驱动分镜创作'
                      : '登录 StoryboardAI，继续你的分镜创作'}
                  </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4 card-enter-delayed">
                  {isRegister && (
                    <div>
                      <label className="block text-xs text-white/30 mb-1.5 ml-1 tracking-wide">
                        姓名
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="你的名字（选填）"
                        className="input-glow w-full px-4 py-3
                          bg-white/[0.03] border border-white/[0.06]
                          rounded-xl
                          text-sm text-white/90 placeholder:text-white/15
                          outline-none
                          transition-all duration-300
                          hover:border-white/[0.12]
                          focus:border-amber-400/30"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs text-white/30 mb-1.5 ml-1 tracking-wide">
                      邮箱
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      required
                      className="input-glow w-full px-4 py-3
                        bg-white/[0.03] border border-white/[0.06]
                        rounded-xl
                        text-sm text-white/90 placeholder:text-white/15
                        outline-none
                        transition-all duration-300
                        hover:border-white/[0.12]
                        focus:border-amber-400/30"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-white/30 mb-1.5 ml-1 tracking-wide">
                      密码
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="至少 6 位字符"
                      required
                      minLength={6}
                      className="input-glow w-full px-4 py-3
                        bg-white/[0.03] border border-white/[0.06]
                        rounded-xl
                        text-sm text-white/90 placeholder:text-white/15
                        outline-none
                        transition-all duration-300
                        hover:border-white/[0.12]
                        focus:border-amber-400/30"
                    />
                  </div>

                  {/* Error message */}
                  {error && (
                    <div className="text-sm text-red-400/90 text-center bg-red-500/5
                      border border-red-500/10 rounded-lg py-2.5 px-4
                      animate-fade-in">
                      {error}
                    </div>
                  )}

                  {/* Submit button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="
                      relative w-full py-3.5 mt-2
                      bg-gradient-to-r from-amber-500 via-amber-400 to-blue-500
                      hover:from-amber-400 hover:via-amber-300 hover:to-blue-400
                      text-zinc-900 font-bold text-sm
                      rounded-xl
                      transition-all duration-300
                      shadow-[0_4px_24px_-4px_rgba(251,191,36,0.3)]
                      hover:shadow-[0_8px_32px_-4px_rgba(251,191,36,0.45)]
                      active:scale-[0.98]
                      disabled:opacity-40 disabled:cursor-not-allowed
                      disabled:hover:shadow-[0_4px_24px_-4px_rgba(251,191,36,0.3)]
                      disabled:active:scale-100
                      overflow-hidden
                    ">
                    {/* Shimmer overlay */}
                    {!loading && (
                      <span className="btn-shimmer absolute inset-0 pointer-events-none rounded-xl" />
                    )}
                    <span className="relative z-10 tracking-wider">
                      {loading ? '处理中...' : isRegister ? '注册并登录' : '登 录'}
                    </span>
                  </button>
                </form>

                {/* Toggle register/login */}
                <div className="mt-6 text-center text-xs text-white/25 card-enter-delayed">
                  {isRegister ? '已有账号？' : '还没有账号？'}
                  <button
                    onClick={() => { setIsRegister(!isRegister); setError('') }}
                    className="ml-1.5 text-amber-400/80 hover:text-amber-300
                      transition-colors duration-200 font-medium">
                    {isRegister ? '去登录' : '注册'}
                  </button>
                </div>
              </div>

              {/* Card bottom edge accent line */}
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2
                w-[60%] h-[1px]
                bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />
            </div>
          </div>
        </div>

        {/* ═══ Footer ═══ */}
        <div className="relative z-20 pb-6 text-center">
          <p className="text-[10px] text-white/10 tracking-widest uppercase">
            AI-Powered Storyboard Engine · v2.0
          </p>
        </div>
      </div>
    </>
  )
}

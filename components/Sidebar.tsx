'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV_ITEMS = [
  {
    section: '🏠 工作台',
    items: [{ href: '/', label: '首页', icon: '📊' }],
  },
  {
    section: '📡 热点追踪',
    items: [
      { href: '/trends', label: '热点监控', icon: '🔥' },
    ],
  },
  {
    section: '🎬 创作中心',
    items: [
      { href: '/storyboard', label: 'AI 脚本生成', icon: '🎥' },
      { href: '/gallery', label: '参考图库', icon: '🖼️' },
    ],
  },
  {
    section: '🎨 封面工坊',
    items: [
      { href: '/cover-studio', label: 'AI 封面制作', icon: '📱' },
    ],
  },
]

export default function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const pathname = usePathname()

  return (
    <>
      {/* Mobile backdrop */}
      {!collapsed && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/20 backdrop-blur-sm animate-fade-in" onClick={onToggle} />
      )}

      <aside className={`${collapsed ? '-translate-x-full md:translate-x-0 md:w-16' : 'translate-x-0 w-56'} fixed md:relative z-50 md:z-auto h-full flex-shrink-0 bg-white/90 md:bg-white/95 backdrop-blur-md border-r border-zinc-200 flex flex-col transition-all duration-300 ease-in-out overflow-hidden shadow-sm`}>
        {/* Ambient glow for active section */}
        <div className="absolute -top-20 left-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Logo */}
        <div className="h-14 flex items-center gap-3 px-4 border-b border-zinc-200 flex-shrink-0">
          <button onClick={onToggle} className="text-zinc-400 hover:text-zinc-600 transition-colors duration-200">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/></svg>
          </button>
          {!collapsed && (
            <div className="flex items-center gap-2 truncate animate-fade-in">
              <span className="text-base">📱</span>
              <span className="text-sm font-bold text-zinc-900 truncate">校园内容创作台</span>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4 relative">
          {NAV_ITEMS.map((group) => (
            <div key={group.section}>
              {!collapsed && (
                <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-[0.12em] px-3 mb-1.5">
                  {group.section}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))
                  return (
                    <Link
                      key={item.href + item.label}
                      href={item.href}
                      onClick={() => { if (window.innerWidth < 768) onToggle() }}
                      className={`relative flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-200 group ${
                        active
                          ? 'text-amber-600 font-medium'
                          : 'text-zinc-500 hover:text-zinc-700'
                      }`}
                    >
                      {/* Active indicator */}
                      {active && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-amber-500 rounded-full animate-fade-in-scale shadow-sm shadow-amber-500/30" />
                      )}
                      {/* Hover bg */}
                      <span className={`absolute inset-0 rounded-lg transition-all duration-200 ${
                        active ? 'bg-amber-50' : 'group-hover:bg-zinc-100'
                      }`} />
                      <span className="text-base flex-shrink-0 relative z-10">{item.icon}</span>
                      {!collapsed && (
                        <span className={`truncate relative z-10 transition-all duration-200 ${
                          active ? '' : ''
                        }`}>{item.label}</span>
                      )}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* 底部 */}
        {!collapsed && (
          <div className="p-3 border-t border-zinc-200 animate-fade-in">
            <div className="text-[11px] text-zinc-400 text-center leading-relaxed">
              校园内容创作台<br/>
              <span className="text-zinc-400">短视频·专业影视·双模式</span>
            </div>
          </div>
        )}
      </aside>
    </>
  )
}

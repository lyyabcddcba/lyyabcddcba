'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import type { AdminUserRow, UserStatus } from '@/app/lib/types'

export default function AdminPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [users, setUsers] = useState<AdminUserRow[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (status === 'loading') return
    if (status === 'unauthenticated') { router.push('/login'); return }
    const userStatus = session?.user?.status
    if (status === 'authenticated' && userStatus && userStatus !== 'ADMIN') {
      router.push('/')
    }
  }, [session, status, router])

  const loadUsers = async () => {
    try {
      const res = await fetch('/api/admin/users')
      const data = await res.json()
      if (data.users) setUsers(data.users)
      else setMessage(data.error || '加载失败')
    } catch {
      setMessage('网络错误')
    }
  }

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.status === 'ADMIN') loadUsers()
  }, [session, status])

  const updateStatus = async (userId: string, newStatus: string) => {
    setLoading(true)
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, status: newStatus }),
    })
    const data = await res.json()
    setMessage(data.message || data.error || '')
    if (res.ok) loadUsers()
    setLoading(false)
  }

  const statusBadgeClass = (s: UserStatus) => {
    if (s === 'APPROVED') return 'bg-green-50 text-green-600 border border-green-200'
    if (s === 'ADMIN') return 'bg-purple-50 text-purple-600 border border-purple-200'
    if (s === 'REJECTED') return 'bg-red-50 text-red-500 border border-red-200'
    return 'bg-amber-50 text-amber-600 border border-amber-200'
  }

  if (status === 'loading') return <div className="min-h-screen bg-zinc-50 flex items-center justify-center text-zinc-500">加载中...</div>

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-zinc-900">👑 用户管理</h1>
            <p className="text-sm text-zinc-500 mt-1">审批新注册用户</p>
          </div>
          <button onClick={() => router.push('/')} className="text-sm text-zinc-500 hover:text-zinc-700 transition-colors">← 回首页</button>
        </div>

        {message && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-700">{message}</div>
        )}

        <div className="space-y-2">
          {users.map((u) => (
            <div key={u.id} className="flex items-center justify-between p-4 bg-white border border-zinc-200 rounded-xl shadow-sm">
              <div>
                <div className="text-sm text-zinc-800 font-medium">{u.name || u.email}</div>
                <div className="text-xs text-zinc-500">{u.email}</div>
                <div className="text-[10px] text-zinc-400 mt-0.5">
                  注册于 {new Date(u.createdAt).toLocaleDateString('zh-CN')}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-1 rounded-full ${statusBadgeClass(u.status)}`}>{u.status}</span>
                {u.status !== 'ADMIN' && (
                  <select
                    value={u.status}
                    onChange={e => updateStatus(u.id, e.target.value)}
                    disabled={loading}
                    className="text-xs bg-white border border-zinc-200 rounded-lg px-2 py-1.5 text-zinc-700 outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/60"
                  >
                    <option value="PENDING">待审核</option>
                    <option value="APPROVED">通过</option>
                    <option value="REJECTED">拒绝</option>
                  </select>
                )}
              </div>
            </div>
          ))}
          {users.length === 0 && (
            <p className="text-center text-zinc-400 py-8">暂无用户</p>
          )}
        </div>
      </div>
    </div>
  )
}

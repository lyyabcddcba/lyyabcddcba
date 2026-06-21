import type { Metadata } from 'next'
import './globals.css'
import Providers from './Providers'
import MainLayout from './MainLayout'
import { Inter } from 'next/font/google'

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: '校园内容创作台 · AI 短视频脚本生成',
  description: '专为校园内容创作者打造：8种抖音/小红书爆款脚本结构，手机拍摄优化，AI 生成分镜脚本。支持科普/避坑/工具/人格/反制/转化全类型，一键导出 Excel 拍摄方案。',
  keywords: ['AI短视频脚本', '抖音脚本生成', '小红书脚本', '校园卡内容', '新生内容创作', '分镜脚本', '短视频创作工具', '手机拍摄脚本'],
  openGraph: {
    title: '校园内容创作台 · AI 短视频脚本生成',
    description: '8种爆款脚本结构 + AI 智能生成 + 一键导出拍摄方案，专为校园内容创作者打造',
    type: 'website',
    locale: 'zh_CN',
    siteName: '校园内容创作台',
  },
  twitter: {
    card: 'summary_large_image',
    title: '校园内容创作台 · AI 短视频脚本生成',
    description: '8种爆款脚本结构 + AI 智能生成 + 一键导出拍摄方案',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className={`${inter.variable} font-sans bg-white text-zinc-900 min-h-screen antialiased`}>
        <Providers><MainLayout>{children}</MainLayout></Providers>
      </body>
    </html>
  )
}

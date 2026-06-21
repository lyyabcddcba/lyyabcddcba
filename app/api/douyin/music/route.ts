// ═══════════════════════════════════════════
// 抖音音乐识别 API
// 从抖音分享链接中提取视频 ID 和音乐元数据
//
// 注意：抖音的服务端 API (aweme/detail) 需要 a_bogus
// 签名参数，该算法复杂度极高且频繁更新。当前采用
// 多策略降级方案：
//   1. 解析链接提取 video ID
//   2. 尝试服务端 API（可能失败）
//   3. 失败时返回 video URL 供用户手动查看
// ═══════════════════════════════════════════

import { NextResponse } from 'next/server'
import type { DouyinMusicInfo, DouyinMusicResponse } from '@/app/lib/types'

const MOBILE_UA =
  'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36'

const DESKTOP_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'

/**
 * 从抖音 URL 中提取 aweme_id
 * 支持格式：
 *   - 完整链接: https://www.douyin.com/video/123456789
 *   - 分享链接: https://www.douyin.com/share/video/123456789
 *   - 短链接: https://v.douyin.com/xxxxx/
 */
function extractAwemeId(url: string): string | null {
  // 完整链接: /video/数字 或 /share/video/数字
  const fullMatch = url.match(/\/video\/(\d+)/)
  if (fullMatch) return fullMatch[1]

  // /share/video/数字 (分享页)
  const shareMatch = url.match(/\/share\/video\/(\d+)/)
  if (shareMatch) return shareMatch[1]

  // 短链接: v.douyin.com/xxxxx/ — 提取短码（支持字母、数字、连字符）
  const shortMatch = url.match(/v\.douyin\.com\/([\w-]+)/)
  if (shortMatch) return shortMatch[1] // 短码，需要进一步解析

  return null
}

/**
 * 解析短视频链接，获取真实 aweme_id
 *
 * 抖音的 v.douyin.com 短链接现在使用 JS 重定向（HTTP 200）
 * 而非 HTTP 302。但使用移动端 UA 可以触发 HTTP 302 重定向。
 */
async function resolveShortLink(shortCode: string): Promise<string | null> {
  // 策略 1: 移动端 UA 触发 HTTP 302 重定向
  try {
    const url = `https://v.douyin.com/${shortCode}/`
    const res = await fetch(url, {
      headers: {
        'User-Agent': MOBILE_UA,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9',
      },
      redirect: 'manual',
    })

    // 检查 HTTP 重定向
    const location = res.headers.get('location')
    if (location) {
      // 重定向 URL 格式可能是:
      // - https://www.douyin.com/share/video/123456...
      // - https://www.douyin.com/video/123456...
      // - https://www.douyin.com?redirect=...
      const awemeId = extractAwemeId(location)
      if (awemeId && /^\d+$/.test(awemeId)) {
        console.log('[抖音音乐] 短链接重定向解析成功:', awemeId)
        return awemeId
      }

      // 有时重定向到首页带参数，尝试从 body 提取
      if (location.includes('douyin.com')) {
        console.log('[抖音音乐] 重定向到:', location, '尝试从 URL 参数提取')
        const urlObj = new URL(location.startsWith('http') ? location : `https://www.douyin.com${location}`)
        const redirectParam = urlObj.searchParams.get('redirect_url') || urlObj.searchParams.get('url')
        if (redirectParam) {
          const nestedId = extractAwemeId(decodeURIComponent(redirectParam))
          if (nestedId && /^\d+$/.test(nestedId)) return nestedId
        }
      }
    }

    // 策略 2: HTTP 200 时，尝试从 HTML body 中解析重定向
    if (res.status === 200) {
      const html = await res.text()
      // 查找重定向 URL 模式
      const redirectMatch = html.match(/location\.(?:href|replace)\s*=\s*["']([^"']+)["']/)
      if (redirectMatch) {
        const targetUrl = redirectMatch[1]
        const awemeId = extractAwemeId(targetUrl)
        if (awemeId && /^\d+$/.test(awemeId)) return awemeId
      }

      // 查找 window.location 赋值
      const locMatch = html.match(/window\.location\s*=\s*["']([^"']+)["']/)
      if (locMatch) {
        const awemeId = extractAwemeId(locMatch[1])
        if (awemeId && /^\d+$/.test(awemeId)) return awemeId
      }

      // 从 HTML 中直接提取视频 ID (有些页面会在 JS 中硬编码)
      const idMatches = html.match(/(\d{17,19})/g)
      if (idMatches) {
        // 取第一个匹配的长数字 ID
        for (const id of idMatches) {
          if (id.length >= 17 && id.length <= 19) {
            console.log('[抖音音乐] 从 HTML 中提取到可能的视频 ID:', id)
            return id
          }
        }
      }
    }
  } catch (e) {
    console.error('[抖音音乐] 短链接解析异常:', e)
  }

  return null
}

export async function POST(request: Request): Promise<NextResponse<DouyinMusicResponse>> {
  let body: { url?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ success: false, error: '请求格式错误' }, { status: 400 })
  }

  try {
    const { url } = body

    if (!url || typeof url !== 'string' || !url.trim()) {
      return NextResponse.json({ success: false, error: '请提供抖音分享链接' }, { status: 400 })
    }

    const trimmedUrl = url.trim()

    // 校验是否是抖音链接
    if (!trimmedUrl.includes('douyin.com') && !trimmedUrl.includes('iesdouyin.com')) {
      return NextResponse.json({
        success: false,
        error: '请粘贴抖音分享链接（如 https://v.douyin.com/xxxxx/ 或 https://www.douyin.com/video/...）',
      })
    }

    let awemeId: string | null = extractAwemeId(trimmedUrl)

    // 如果是短链接/短码，解析获取真实 aweme_id
    if (awemeId && !/^\d{15,}$/.test(awemeId)) {
      console.log('[抖音音乐] 检测到短链接，尝试解析:', awemeId)
      const resolvedId = await resolveShortLink(awemeId)
      if (resolvedId) {
        awemeId = resolvedId
      } else {
        return NextResponse.json({
          success: false,
          error: '未能解析该短链接，请确认链接有效或粘贴完整URL',
          videoUrl: `https://www.douyin.com/search/${encodeURIComponent(awemeId)}`,
        })
      }
    }

    if (!awemeId) {
      return NextResponse.json({
        success: false,
        error: '未能从链接中识别视频 ID，请确认链接格式正确',
      })
    }

    console.log('[抖音音乐] 解析 aweme_id:', awemeId)

    // 构建视频页面 URL（供用户手动查看）
    const videoUrl = `https://www.douyin.com/video/${awemeId}`

    // 尝试调用服务端 API 获取音乐信息
    // 注意：此 API 通常需要 a_bogus 签名，大概率会失败
    try {
      const mobileRes = await fetch(
        `https://www.douyin.com/aweme/v1/web/aweme/detail/?aweme_id=${awemeId}&aid=6383`,
        {
          headers: {
            'User-Agent': DESKTOP_UA,
            'Accept': 'application/json, text/plain, */*',
            'Referer': 'https://www.douyin.com/',
            'Origin': 'https://www.douyin.com',
          },
        }
      )

      if (mobileRes.ok) {
        const data = await mobileRes.json()
        const aweme = data?.aweme_detail

        if (aweme) {
          const music = aweme.music || {}

          // 过滤掉原声音频
          if (music.title && music.title !== '原声' && music.title !== 'original sound') {
            const musicInfo: DouyinMusicInfo = {
              title: music.title || '',
              artist: music.author || music.artist_name || '未知艺术家',
              duration: Math.round(music.duration || 0),
              coverUrl:
                music.cover_medium?.url_list?.[0] ||
                music.cover_large?.url_list?.[0] ||
                music.cover_thumb?.url_list?.[0] ||
                '',
              musicId: String(music.id || music.id_str || ''),
              playUrl: music.play_url?.url_list?.[0] || music.uri || '',
            }

            console.log('[抖音音乐] ✅ API 识别成功:', musicInfo.title, '-', musicInfo.artist)

            return NextResponse.json({
              success: true,
              music: musicInfo,
            })
          }

          // 原声音频
          console.log('[抖音音乐] 该视频使用原声音频')
          return NextResponse.json({
            success: false,
            error: '该视频使用的是原声音频，非平台音乐。请在抖音页面查看后手动输入BGM信息',
            videoUrl,
          })
        }
      }
    } catch (e) {
      console.error('[抖音音乐] API 调用异常:', e)
    }

    // 服务端 API 失败（预期行为，因为缺少 a_bogus 签名）
    // 返回视频 URL 供用户手动查看
    console.log('[抖音音乐] 服务端 API 未返回数据，返回视频链接供手动查看')

    return NextResponse.json({
      success: false,
      error: '无法自动识别BGM（抖音接口需要浏览器环境）。请点击下方链接在抖音页面查看音乐信息后手动输入',
      videoUrl,
    })
  } catch (e) {
    console.error('[抖音音乐] 请求处理异常:', e)
    return NextResponse.json({ success: false, error: '网络异常，请稍后重试' }, { status: 500 })
  }
}

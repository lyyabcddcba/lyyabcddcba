// ═══════════════════════════════════════════
// 共享类型定义
// ═══════════════════════════════════════════

/** 用户状态枚举 */
export type UserStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'ADMIN'

/** 管理员列表中的用户行 */
export interface AdminUserRow {
  id: string
  email: string
  name: string | null
  status: UserStatus
  createdAt: string
}

/** BGM 趋势项 */
export interface TrendBgm {
  title: string
  bgm: string
}

/** 作品集项 (localStorage 中存储的) */
export interface GalleryItem {
  id: string
  imageUrl: string
  prompt: string
  createdAt: string
}

/** 抖音热点项 */
export interface TrendItem {
  id: string
  title: string
  hotIndex?: number
  category: string
  bgm?: string
  emotion?: string
  description?: string
  status?: 'interested' | 'shot' | 'published' | null
}

/** 从抖音链接中提取的音乐元数据 */
export interface DouyinMusicInfo {
  /** 歌曲名 */
  title: string
  /** 艺术家 */
  artist: string
  /** 时长（秒） */
  duration: number
  /** 专辑封面图 URL */
  coverUrl?: string
  /** 抖音音乐 ID */
  musicId?: string
  /** 音频播放 URL */
  playUrl?: string
}

/** /api/douyin/music 响应 */
export interface DouyinMusicResponse {
  success: boolean
  music?: DouyinMusicInfo
  error?: string
  /** 视频页面 URL，供用户手动查看 BGM 信息 */
  videoUrl?: string
}

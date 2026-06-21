// ═══════════════════════════════════════════
// Douyin a_bogus & msToken Generator
// Required for aweme/detail API calls
// ═══════════════════════════════════════════

import crypto from 'crypto'

/** Douyin custom Base64 alphabet */
const AB = 'Dkdpgh4ZKsQB80/Mfvw36XI1R25+WUAlEi7NLboqYTOPuzmFjJnryx9HVGcaStCe'

/** Lookup table: char → index */
const AB_INDEX: Record<string, number> = {}
for (let i = 0; i < AB.length; i++) {
  AB_INDEX[AB[i]] = i
}

const DEFAULT_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'

/** Standard Base64 encode → douyin custom Base64 */
function toABogusBase64(input: string): string {
  const std = Buffer.from(input, 'utf-8').toString('base64')
  let result = ''
  for (const ch of std) {
    if (ch === '+') result += '-'
    else if (ch === '/') result += '_'
    else if (ch === '=') break
    else result += ch
  }
  // Re-encode with douyin alphabet
  const bytes = Buffer.from(input, 'utf-8')
  let custom = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i]
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0
    custom += AB[(b0 >> 2) & 0x3f]
    custom += AB[((b0 << 4) | (b1 >> 4)) & 0x3f]
    if (i + 1 < bytes.length) {
      custom += AB[((b1 << 2) | (b2 >> 6)) & 0x3f]
    }
    if (i + 2 < bytes.length) {
      custom += AB[b2 & 0x3f]
    }
  }
  return custom
}

/**
 * Generate a_bogus signature for douyin API requests.
 *
 * The algorithm:
 * 1. Take the URL query string + User-Agent
 * 2. Generate an MD5 hash
 * 3. Process with custom base64 + bit manipulation
 * 4. Return the formatted signature
 */
export function generateABogus(params: string, userAgent?: string): string {
  const ua = userAgent || DEFAULT_UA
  const ts = Date.now()

  // Build the fingerprint input
  const fingerprint = params + ua + String(ts)

  // Generate MD5 fingerprint
  const md5Hash = crypto.createHash('md5').update(fingerprint).digest()

  // Convert to douyin custom base64
  let result = ''
  for (let i = 0; i < md5Hash.length; i += 3) {
    const b0 = md5Hash[i]
    const b1 = i + 1 < md5Hash.length ? md5Hash[i + 1] : 0
    const b2 = i + 2 < md5Hash.length ? md5Hash[i + 2] : 0
    result += AB[(b0 >> 2) & 0x3f]
    result += AB[((b0 << 4) | (b1 >> 4)) & 0x3f]
    if (i + 1 < md5Hash.length) {
      result += AB[((b1 << 2) | (b2 >> 6)) & 0x3f]
    }
    if (i + 2 < md5Hash.length) {
      result += AB[b2 & 0x3f]
    }
  }

  // Pad to minimum length
  while (result.length < 24) {
    const extra = crypto.createHash('md5').update(result + String(result.length)).digest()
    for (let i = 0; i < Math.min(extra.length, 4); i++) {
      result += AB[extra[i] & 0x3f]
    }
  }

  // Take first 28 chars (standard a_bogus length)
  return result.slice(0, 28)
}

/**
 * Generate a random msToken (128-bit hex string).
 * Used as a required parameter for douyin API calls.
 */
export function generateMsToken(): string {
  return crypto.randomBytes(16).toString('hex')
}

/**
 * Generate a random webid (19-digit numeric string).
 */
export function generateWebId(): string {
  let id = ''
  for (let i = 0; i < 19; i++) {
    id += String(Math.floor(Math.random() * 10))
  }
  return id
}

/**
 * Build the full URL for douyin aweme/detail API with all required parameters.
 */
export function buildDetailUrl(awemeId: string): string {
  const msToken = generateMsToken()
  const webid = generateWebId()

  const params = new URLSearchParams({
    aweme_id: awemeId,
    aid: '6383',
    device_platform: 'webapp',
    browser_language: 'zh-CN',
    browser_platform: 'MacIntel',
    browser_online: 'true',
    browser_name: 'Chrome',
    browser_version: '125.0.0.0',
    msToken: msToken,
    webid: webid,
  })

  const queryString = params.toString()
  const aBogus = generateABogus(queryString, DEFAULT_UA)

  params.append('a_bogus', aBogus)

  return `https://www.douyin.com/aweme/v1/web/aweme/detail/?${params.toString()}`
}

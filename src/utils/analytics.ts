/**
 * 安全的 GA gtag 封装
 * 排除自己：在浏览器控制台执行 localStorage.setItem('skipAnalytics', '1') 即可
 * 恢复上报：localStorage.removeItem('skipAnalytics')
 */

const SKIP_KEY = 'skipAnalytics'
const ALLOWED_DOMAIN = 'devtool123'

function shouldSkip(): boolean {
  // 域名白名单：只在包含 devtool123 的域名下发包
  if (!location.hostname.includes(ALLOWED_DOMAIN)) {
    return true
  }
  try {
    return localStorage.getItem(SKIP_KEY) === '1'
  } catch {
    return false
  }
}

export function trackEvent(action: string, params?: Record<string, any>): void {
  debugger
  if (shouldSkip()) {
    console.log(`[analytics] skipped (domain/${SKIP_KEY}):`, action, params)
    return
  }
  if (typeof window.gtag === 'function') {
    window.gtag('event', action, params)
  }
}

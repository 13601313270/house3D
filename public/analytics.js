/**
 * Google Analytics 初始化 + 安全埋点封装
 * 供 public 下的静态 HTML 直接 <script src="/analytics.js"> 引入
 *
 * 排除自己：浏览器控制台执行 localStorage.setItem('skipAnalytics', '1')
 * 恢复上报：localStorage.removeItem('skipAnalytics')
 */
(function () {
  // 1. 挂 gtag 空函数（即使 GA SDK 还没加载完也不报错）
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
    window.dataLayer.push(arguments);
  };

  // 2. 生产环境异步加载 GA SDK
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    (function () {
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=G-5VKG2P1E8V';
      document.head.appendChild(s);
    })();
    window.gtag('js', new Date());
    window.gtag('config', 'G-5VKG2P1E8V');
  }

  // 3. 安全封装 trackEvent，供 HTML 内联脚本调用
  var SKIP_KEY = 'skipAnalytics';
  var ALLOWED_DOMAIN = 'devtool123';
  function shouldSkip() {
    // 域名白名单：只在包含 devtool123 的域名下发包
    if (location.hostname.indexOf(ALLOWED_DOMAIN) === -1) return true;
    try { return localStorage.getItem(SKIP_KEY) === '1'; }
    catch (e) { return false; }
  }
  window.trackEvent = function (action, params) {
    if (shouldSkip()) {
      console.log('[analytics] skipped (domain/' + SKIP_KEY + '):', action, params);
      return;
    }
    if (typeof window.gtag === 'function') {
      window.gtag('event', action, params);
    }
  };

  // 4. 彩蛋：logo 连点 10 次 → 切换 skipAnalytics
  (function () {
    var CLICK_LIMIT = 10;
    var CLICK_WINDOW = 2000; // 2 秒内累计
    var clicks = 0;
    var lastClickTime = 0;

    function showToast(msg) {
      var el = document.createElement('div');
      el.textContent = msg;
      el.style.cssText = 'position:fixed;top:24px;left:50%;transform:translateX(-50%);background:#1f2937;color:#fff;padding:10px 20px;border-radius:8px;font-size:14px;z-index:99999;box-shadow:0 4px 12px rgba(0,0,0,.2);transition:opacity .3s';
      document.body.appendChild(el);
      setTimeout(function () { el.style.opacity = '0'; }, 2000);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2500);
    }

    document.addEventListener('click', function (e) {
      // 只响应 .logo 元素
      if (!e.target || !e.target.closest('.logo')) return;
      var now = Date.now();
      if (now - lastClickTime > CLICK_WINDOW) {
        clicks = 0;
      }
      lastClickTime = now;
      clicks++;

      if (clicks >= CLICK_LIMIT) {
        clicks = 0;
        var current = localStorage.getItem(SKIP_KEY);
        if (current === '1') {
          localStorage.removeItem(SKIP_KEY);
          showToast('Analytics 上报已恢复');
        } else {
          localStorage.setItem(SKIP_KEY, '1');
          showToast('Analytics 上报已屏蔽（恢复请连点 Logo 10 次）');
        }
      }
    }, true); // capture 阶段监听，确保不放过任何 .logo 点击
  })();
})();

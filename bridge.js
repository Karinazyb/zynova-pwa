/* Android WebView bridge: native HTTP bypasses CORS, keeps cookies and streams.
   On desktop browsers this file falls back to the regular fetch. */
(function () {
  'use strict';
  const pending = new Map();
  let seq = 0;
  const Native = window.NativeHttp || null;

  function parseJSON(text, fallback) {
    if (text && typeof text === 'object') return text;
    try { return JSON.parse(text); } catch (e) { return fallback; }
  }

  const chunkJobs = new Map();
  window.__nativeHttpChunk = function (id, seq, total, chunk) {
    const key = String(id);
    let job = chunkJobs.get(key);
    if (!job) { job = { parts: new Array(Number(total) || 0), got: 0, total: Number(total) || 0 }; chunkJobs.set(key, job); }
    if (!job.parts[Number(seq)]) { job.parts[Number(seq)] = String(chunk == null ? '' : chunk); job.got += 1; }
    if (job.got >= job.total) {
      chunkJobs.delete(key);
      window.__nativeHttpDone(key, job.parts.join(''));
    }
  };

  window.__nativeHttpDone = function (id, raw) {
    const job = pending.get(String(id));
    if (!job) return;
    pending.delete(String(id));
    const data = parseJSON(raw, { error: 'native response parse failed' });
    if (data && data.error) { job.reject(new Error(String(data.error))); return; }
    const headers = data.headers || {};
    const setCookies = data.setCookies || [];
    const headerBag = {
      get(name) {
        const key = String(name || '').toLowerCase();
        for (const k of Object.keys(headers)) if (String(k).toLowerCase() === key) return headers[k];
        return null;
      },
      has(name) { return this.get(name) !== null; },
      getSetCookie() { return setCookies.slice(); },
      forEach(fn) { Object.keys(headers).forEach((k) => fn(headers[k], k)); }
    };
    const body = data.body == null ? '' : String(data.body);
    const status = Number(data.status) || 200;
    job.resolve({
      ok: status >= 200 && status < 300,
      status,
      statusText: data.statusText || '',
      url: data.url || job.url,
      headers: headerBag,
      text: async () => body,
      json: async () => JSON.parse(body)
    });
  };

  function toHeaderObject(input) {
    const out = {};
    if (!input) return out;
    if (typeof input.forEach === 'function' && !Array.isArray(input)) {
      input.forEach((value, key) => { out[String(key)] = String(value); });
      return out;
    }
    if (Array.isArray(input)) {
      input.forEach((pair) => { if (pair && pair.length === 2) out[String(pair[0])] = String(pair[1]); });
      return out;
    }
    Object.keys(input).forEach((k) => { out[String(k)] = String(input[k]); });
    return out;
  }

  function bodyText(body) {
    if (body == null) return '';
    if (typeof body === 'string') return body;
    if (body instanceof URLSearchParams) return body.toString();
    if (typeof body === 'object') {
      try { return JSON.stringify(body); } catch (e) { return String(body); }
    }
    return String(body);
  }

  function nativeFetch(input, init) {
    const opts = init || {};
    const url = typeof input === 'string' ? input : (input && input.url) || String(input);
    const method = String((opts.method || (input && input.method) || 'GET')).toUpperCase();
    const headers = toHeaderObject(opts.headers || (input && input.headers));
    let body = bodyText(opts.body);
    const id = String(++seq);
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject, url });
      const timer = setTimeout(() => {
        if (!pending.has(id)) return;
        pending.delete(id);
        reject(new Error('网络请求超时，请检查网络后重试'));
      }, 45000);
      const done = (fn) => (value) => { clearTimeout(timer); fn(value); };
      pending.set(id, { resolve: done(resolve), reject: done(reject), url });
      try {
        Native.fetch(id, url, method, JSON.stringify(headers), body);
      } catch (e) {
        clearTimeout(timer);
        pending.delete(id);
        reject(e);
      }
    });
  }

  const originalFetch = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    if (Native && /^https?:\/\//i.test(url)) return nativeFetch(input, init);
    if (originalFetch) return originalFetch(input, init);
    return nativeFetch(input, init);
  };

  window.ZY_NATIVE = {
    android: !!Native,
    setTheme(theme) {
      if (Native && Native.setTheme) {
        try { Native.setTheme(String(theme || 'dark')); } catch (e) {}
      }
    },
    openExternal(url) {
      if (!url) return;
      if (Native && Native.openExternal) Native.openExternal(String(url));
      else {
        try { window.open(url, '_blank', 'noopener'); } catch (e) {}
      }
    },
    share(title, text, url) {
      if (Native && Native.share) Native.share(String(title || ''), String(text || ''), String(url || ''));
      else if (navigator.share) navigator.share({ title, text, url }).catch(() => {});
      else this.openExternal(url);
    },
    toast(text) {
      if (Native && Native.toast) Native.toast(String(text || ''));
    },
    info() {
      if (!Native || !Native.info) return { version: '4.1.1', platform: 'web' };
      try { return JSON.parse(Native.info()); } catch (e) { return { version: '4.1.1', platform: 'android' }; }
    },
    playYouTube(id, title) {
      if (!Native || !Native.playYouTube || !id) return false;
      try { Native.playYouTube(String(id), String(title || '')); return true; } catch (e) { return false; }
    },
    openWeb(url, title) {
      if (!url) return false;
      if (Native && Native.openWeb) {
        try { Native.openWeb(String(url), String(title || '')); return true; } catch (e) { return false; }
      }
      this.openExternal(url);
      return false;
    },
    loginStatus(platform) {
      if (!Native || !Native.loginStatus) return { platform: String(platform || ''), loggedIn: false, cookieCount: 0, account: '' };
      try { return JSON.parse(Native.loginStatus(String(platform || ''))); }
      catch (e) { return { platform: String(platform || ''), loggedIn: false, cookieCount: 0, account: '' }; }
    },
    cookieHeader(platform) {
      if (!Native || !Native.cookieHeader) return '';
      try { return String(Native.cookieHeader(String(platform || '')) || ''); } catch (e) { return ''; }
    },
    login(platform) {
      const p = String(platform || '');
      const urls = {
        weibo: 'https://passport.weibo.cn/signin/login?entry=mweibo&r=https%3A%2F%2Fm.weibo.cn%2F',
        douyin: 'https://www.douyin.com/user/self',
        instagram: 'https://www.instagram.com/accounts/login/'
      };
      if (!urls[p]) return false;
      if (Native && Native.login) {
        try { Native.login(p, urls[p], '登录' + p); return true; } catch (e) { return false; }
      }
      this.openExternal(urls[p]);
      return false;
    },
    logout(platform) {
      if (Native && Native.logout) {
        try { Native.logout(String(platform || '')); return true; } catch (e) { return false; }
      }
      return false;
    },
    download(url, filename, referer, cookie, mime) {
      if (!Native || !Native.download) return { error: '当前版本不支持系统下载' };
      try { return JSON.parse(Native.download(String(url || ''), String(filename || ''), String(referer || ''), String(cookie || ''), String(mime || ''))); }
      catch (e) { return { error: e.message || String(e) }; }
    },
    downloadInfo(id) {
      if (!Native || !Native.downloadInfo) return { status: -1 };
      try { return JSON.parse(Native.downloadInfo(String(id || ''))); }
      catch (e) { return { status: -1, error: e.message || String(e) }; }
    },
    cancelDownload(id) {
      if (Native && Native.cancelDownload) { try { Native.cancelDownload(String(id || '')); } catch (e) {} }
    },
    openDownload(id, mime) {
      if (Native && Native.openDownload) { try { Native.openDownload(String(id || ''), String(mime || '')); } catch (e) {} }
    },
    downloadsDir() {
      if (!Native || !Native.downloadsDir) return 'Downloads/ZYNOVA';
      try { return String(Native.downloadsDir() || 'Downloads/ZYNOVA'); } catch (e) { return 'Downloads/ZYNOVA'; }
    }
  };
})();

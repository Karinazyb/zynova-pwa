/* ZYNOVA PWA — 浏览器环境下的网络与下载兜底
   1) 跨域 GET 在浏览器 CORS 失败时，尝试公共只读代理（不携带 Cookie）
   2) PWA 没有系统下载器，图片走 Blob 保存，视频/大文件打开原地址
   原生 Android / iOS WebView 里 NativeHttp 存在时，本文件不会接管。 */
(function () {
  'use strict';

  window.__ZYNOVA_PWA__ = !window.NativeHttp;
  if (!window.__ZYNOVA_PWA__) return;

  const native = window.ZY_NATIVE || {};
  const baseFetch = window.fetch ? window.fetch.bind(window) : null;
  if (!baseFetch) return;

  const PROXIES = [
    (url) => 'https://proxy.cors.dev/' + url,
    (url) => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(url),
    (url) => 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(url)
  ];

  function urlOf(input) {
    if (typeof input === 'string') return input;
    if (input && typeof input.url === 'string') return input.url;
    return String(input || '');
  }

  function isHttp(url) {
    return /^https?:\/\//i.test(url);
  }

  function sameOrigin(url) {
    try { return new URL(url, location.href).origin === location.origin; }
    catch (e) { return false; }
  }

  function authLike(url) {
    return /(^|\.)accounts\.|passport\.|appleid|\/login|oauth|session|cookie|signin|auth/i.test(url);
  }

  function proxyFetch(target) {
    let lastError = null;
    return PROXIES.reduce((chain, make) => chain.catch(() => {
      return baseFetch(make(target), {
        method: 'GET',
        credentials: 'omit',
        cache: 'no-store',
        headers: { Accept: 'application/json,text/plain,image/*,*/*' }
      }).then((response) => {
        if (!response || !response.ok) throw new Error('proxy ' + (response ? response.status : 'failed'));
        return response;
      }).catch((error) => {
        lastError = error;
        throw error;
      });
    }), Promise.reject(new Error('proxy start'))).catch(() => {
      throw lastError || new Error('网络请求失败');
    });
  }

  window.fetch = function (input, init) {
    const url = urlOf(input);
    const options = init || {};
    const method = String(options.method || (input && input.method) || 'GET').toUpperCase();

    if (!isHttp(url) || sameOrigin(url)) return baseFetch(input, init);

    const direct = baseFetch(input, init).then((response) => {
      if (response && response.ok) return response;
      if (method !== 'GET' || authLike(url)) return response;
      return proxyFetch(url).catch(() => response);
    }).catch((error) => {
      if (method !== 'GET' || authLike(url)) throw error;
      return proxyFetch(url);
    });

    return direct;
  };

  /* ---------- PWA 下载 ---------- */
  const jobs = new Map();
  let seq = 0;

  function job(id, patch) {
    const old = jobs.get(id) || {};
    jobs.set(id, Object.assign(old, patch));
  }

  function filenameOf(name) {
    return String(name || 'zynova-file').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 120) || 'zynova-file';
  }

  function openUrl(url) {
    try { window.open(url, '_blank', 'noopener'); } catch (e) {}
  }

  function saveBlob(blob, filename) {
    const href = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = href;
    a.download = filename;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 300000);
    return href;
  }

  native.download = function (url, filename, referer, cookie, mime) {
    if (native.android && typeof native.__download === 'function') {
      return native.__download(url, filename, referer, cookie, mime);
    }
    if (!url) return { error: '下载地址为空' };

    const id = 'pwa-' + Date.now().toString(36) + '-' + (++seq);
    const name = filenameOf(filename);
    job(id, { status: 2, downloaded: 0, total: 0, path: name, filename: name, localUri: '', url: String(url), mime: String(mime || '') });

    const isImage = /^image\//i.test(String(mime || '')) || /\.(jpe?g|png|webp|gif|avif)(\?|#|$)/i.test(String(url));
    if (!isImage) {
      /* 浏览器不允许静默写文件；B 站 CDN 还要求 Referer，直接开直链会 403，
         所以优先打开原视频页，让系统/平台 App 接手保存。 */
      const page = /bilibili\.com\/video\//i.test(String(referer || '')) ? String(referer) : String(url);
      job(id, { status: 8, localUri: page, page: page, note: '已打开原视频页' });
      openUrl(page);
      return { id, path: name, page };
    }

    fetch(String(url), { credentials: 'omit' })
      .then((response) => {
        if (!response || !response.ok) throw new Error('图片读取失败');
        return response.blob();
      })
      .then((blob) => {
        if (!blob || !blob.size) throw new Error('图片为空');
        const local = saveBlob(blob, name);
        job(id, { status: 8, downloaded: blob.size, total: blob.size, localUri: local, path: name });
      })
      .catch(() => {
        job(id, { status: 8, localUri: String(url), path: name });
        openUrl(String(url));
      });

    return { id, path: name };
  };

  native.downloadInfo = function (id) {
    return jobs.get(String(id || '')) || { status: -1 };
  };

  native.cancelDownload = function (id) {
    job(String(id || ''), { status: 16, error: '已取消' });
  };

  native.openDownload = function (id, mime) {
    const record = jobs.get(String(id || ''));
    if (record && record.localUri) openUrl(record.localUri);
    else if (record && record.url) openUrl(record.url);
  };

  native.downloadsDir = function () {
    return '浏览器下载 / 文件 App';
  };

  native.info = function () {
    return { version: '4.1.1', platform: 'pwa', name: 'ZYNOVA' };
  };

  native.openExternal = function (url) {
    if (url) openUrl(String(url));
  };
  native.openWeb = function (url) {
    if (url) openUrl(String(url));
  };
  native.cookieHeader = function () { return ''; };
  native.loginStatus = function () { return { loggedIn: false, name: '' }; };
  native.setTheme = function () {};
  native.toast = function () {};
  native.logout = function () {};

  window.ZY_NATIVE = native;
})();

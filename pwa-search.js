/* ZYNOVA PWA — 浏览器环境下用 Bing 视频检索兜底
   PWA 没有原生 HTTP 桥，B 站/微博/IG 的站内接口会被 CORS 与风控拦截；
   这里用可跨域的 Bing 视频结果页做真实搜索，并保持 ZYNOVA 的结果卡片结构。 */
(function () {
  'use strict';
  if (!window.__ZYNOVA_PWA__ || !window.ZYNOVA_CORE || typeof window.ZYNOVA_CORE.searchAll !== 'function') return;

  const core = window.ZYNOVA_CORE;
  const original = core.searchAll;

  const SITE = {
    youtube: 'site:youtube.com',
    bilibili: 'site:bilibili.com',
    weibo: 'site:weibo.com',
    instagram: 'site:instagram.com',
    douyin: 'site:douyin.com'
  };
  const NAMES = {
    youtube: 'youtube',
    bilibili: 'bilibili',
    weibo: 'weibo',
    instagram: 'instagram',
    douyin: 'douyin'
  };

  function platformOfUrl(url) {
    try {
      const host = new URL(url).hostname.toLowerCase();
      if (host.includes('youtube.com') || host.includes('youtu.be')) return 'youtube';
      if (host.includes('bilibili.com') || host.includes('b23.tv')) return 'bilibili';
      if (host.includes('weibo.com') || host.includes('weibo.cn')) return 'weibo';
      if (host.includes('instagram.com')) return 'instagram';
      if (host.includes('douyin.com') || host.includes('iesdouyin.com')) return 'douyin';
    } catch (e) {}
    return '';
  }

  function youtubeId(url) {
    const m = String(url || '').match(/(?:youtube\.com\/watch\?[^#]*v=|youtu\.be\/)([\w-]{6,})/i);
    return m ? m[1] : '';
  }

  function clean(value) {
    return String(value || '').replace(/\s+/g, ' ').trim();
  }

  function cleanTitle(value) {
    return clean(value)
      .replace(/^\d{1,2}:\d{2}\s*/, '')
      .replace(/来源\s*:.*$/i, '')
      .replace(/已浏览.*$/i, '')
      .replace(/上传时间\s*:.*$/i, '')
      .replace(/上传人\s*:.*$/i, '')
      .replace(/单击以播放.*$/i, '')
      .replace(/\s*[|｜]\s*$/,'')
      .trim();
  }

  function parseBing(html, platforms, query) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const nodes = Array.from(doc.querySelectorAll('.mc_vtvc, .mc_vtvc_link, [mmeta]'));
    const seen = new Set();
    const items = [];
    const allow = Array.isArray(platforms) && platforms.length && platforms.indexOf('all') < 0
      ? new Set(platforms)
      : null;
    const stop = /^(site:|youtube|bilibili|weibo|instagram|douyin|打歌|舞台|直拍|练习室|视频|合集|最新|4k|高清|官方|完整版)$/i;
    const tokens = String(query || '')
      .replace(/site:\S+/gi, ' ')
      .split(/\s+/)
      .map((x) => x.trim().toLowerCase())
      .filter((x) => x.length >= 2 && !stop.test(x));

    for (const node of nodes) {
      let meta = {};
      try { meta = JSON.parse(node.getAttribute('mmeta') || '{}'); } catch (e) { continue; }
      const url = clean(meta.murl || meta.pgurl);
      if (!url || !/^https?:\/\//i.test(url)) continue;
      const platform = platformOfUrl(url);
      if (!platform) continue;
      if (allow && !allow.has(platform)) continue;
      if (seen.has(url)) continue;
      seen.add(url);

      const anchor = node.querySelector('a[aria-label], a[title], a') || node.closest('a');
      const title = cleanTitle(
        (anchor && (anchor.getAttribute('aria-label') || anchor.getAttribute('title'))) ||
        (node.getAttribute('aria-label') || node.getAttribute('title')) ||
        (anchor && anchor.textContent) ||
        ''
      );
      if (!title) continue;

      const authorEl = node.querySelector('.meta_row_channel, .mc_vtvc_meta_channel');
      const author = clean(authorEl && authorEl.textContent).slice(0, 40);
      // Bing 偶尔会在结果页塞“热门视频/猜你喜欢”；只保留和查询词有关的条目。
      const hay = (title + ' ' + author + ' ' + url).toLowerCase();
      if (tokens.length && !tokens.some((t) => hay.includes(t))) continue;

      let cover = clean(meta.turl || '');
      if (!cover) {
        const img = node.querySelector('img');
        cover = clean(img && (img.getAttribute('src') || img.getAttribute('data-src') || ''));
      }
      const vid = platform === 'youtube' ? youtubeId(url) : '';
      if (cover) {
        cover = cover.replace(/[?&]W=\d+/i, '&W=480').replace(/[?&]H=\d+/i, '&H=270');
      } else if (vid) {
        cover = 'https://i.ytimg.com/vi/' + vid + '/hqdefault.jpg';
      }
      if (cover.startsWith('//')) cover = 'https:' + cover;

      let durationText = '';
      try {
        const vrh = JSON.parse(node.getAttribute('vrhm') || '{}');
        if (vrh.du) durationText = String(vrh.du);
      } catch (e) {}

      items.push({
        id: platform + ':' + (vid || url),
        platform,
        title,
        url,
        cover,
        author,
        durationText,
        views: 0,
        date: ''
      });
    }
    return items;
  }

  async function bingSearch(opts) {
    const query = clean(opts && opts.query);
    if (!query) return { items: [] };
    const platforms = Array.isArray(opts.platforms) ? opts.platforms : [];
    const single = platforms.length === 1 ? platforms[0] : '';
    const site = single && SITE[single] ? ' ' + SITE[single] : '';
    const page = Math.max(1, Number(opts.page) || 1);
    const first = (page - 1) * 10 + 1;
    const url = 'https://www.bing.com/videos/search?q=' + encodeURIComponent(query + site) +
      '&first=' + first + '&form=HDRSC3';

    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, 22000);
    if (opts.signal) {
      if (opts.signal.aborted) controller.abort();
      else opts.signal.addEventListener('abort', function () { controller.abort(); }, { once: true });
    }
    try {
      const response = await fetch(url, { signal: controller.signal, credentials: 'omit' });
      if (!response || !response.ok) throw new Error('搜索暂时不可用');
      const html = await response.text();
      let items = parseBing(html, platforms, query + site);
      if (!items.length) {
        const fallback = await original(opts).catch(function () { return { items: [] }; });
        return fallback || { items: [] };
      }
      const want = Math.max(1, Math.min(40, Number(opts.want) || 20));
      return { items: items.slice(0, want) };
    } finally {
      clearTimeout(timer);
    }
  }

  core.searchAll = function (opts) {
    if (!window.__ZYNOVA_PWA__) return original(opts);
    return bingSearch(opts).catch(function () {
      return original(opts).catch(function () { return { items: [] }; });
    });
  };
})();

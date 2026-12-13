/* ZYNOVA Mobile */
(function () {
  'use strict';
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const html = document.documentElement;
  const LS = {
    get(key, fallback) { try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} },
    raw(key, fallback) { try { return localStorage.getItem(key) || fallback; } catch (e) { return fallback; } },
    rawSet(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  };
  const DATA = window.ZY_DATA || { artists: [], types: [] };
  const ARTISTS = DATA.artists || [];
  const TYPES = DATA.types || [];
  const PLATFORM_NAME = { bilibili: '哔哩哔哩', youtube: 'YouTube', weibo: '微博', instagram: 'Instagram', douyin: '抖音' };
  const PLATFORM_SHORT = { bilibili: 'B站', youtube: 'YT', weibo: '微博', instagram: 'IG', douyin: '抖音' };
  const BILI_BUVID = '06442BF4-21CB-97CF-32C1-40F6AC31735B69835infoc';
  const COMPANY_ZH = {
    'SM Entertainment': 'SM 娱乐', 'JYP Entertainment': 'JYP 娱乐', 'YG Entertainment': 'YG 娱乐',
    'HYBE': 'HYBE', 'BIGHIT MUSIC': 'BIGHIT MUSIC（大黑）', 'ADOR': 'ADOR', 'Source Music': 'Source Music',
    'Pledis Entertainment': 'Pledis（P 社）', 'Starship Entertainment': 'Starship（星船）',
    'Cube Entertainment': 'CUBE（方块）', 'FNC Entertainment': 'FNC 娱乐', 'RBW': 'RBW',
    'WM Entertainment': 'WM 娱乐', 'KQ Entertainment': 'KQ 娱乐', 'IST Entertainment': 'IST 娱乐',
    'WakeOne': 'WakeOne', 'Yuehua Entertainment': '乐华娱乐', 'Jellyfish Entertainment': 'Jellyfish（水母）',
    'DSP Media': 'DSP 娱乐', 'Woollim Entertainment': 'Woollim（武林）', 'Fantagio': 'Fantagio',
    'THE BLACK LABEL': 'THE BLACK LABEL（黑厂）', 'ABYSS Company': 'ABYSS', 'BPM Entertainment': 'BPM 娱乐',
    'CUBE Entertainment': 'CUBE 娱乐（方块）', 'PLEDIS Entertainment': 'PLEDIS 娱乐（P 社）',
    'STARSHIP Entertainment': 'STARSHIP 娱乐（星船）', 'WAKEONE': 'WAKEONE（WakeOne）',
    'THEBLACKLABEL': 'THE BLACK LABEL（黑厂）', 'SOURCE MUSIC': 'SOURCE MUSIC',
    'BELIFT LAB': 'BELIFT LAB', 'KOZ Entertainment': 'KOZ 娱乐', 'P NATION': 'P NATION',
    'Modhaus': 'Modhaus', 'MORE VISION': 'MORE VISION', 'INB100': 'INB100',
    'MBK Entertainment': 'MBK 娱乐', 'C9 Entertainment': 'C9 娱乐', 'MYSTIC STORY': 'MYSTIC STORY',
    'Swing Entertainment': 'Swing 娱乐', 'High Up Entertainment': 'High Up 娱乐', 'S2 Entertainment': 'S2 娱乐',
    'F&F Entertainment': 'F&F 娱乐', 'HYBE LABELS JAPAN': 'HYBE LABELS JAPAN', 'XGALX': 'XGALX',
    'Dream T Entertainment': 'Dream T 娱乐', 'INFINITE Company': 'INFINITE Company',
    '143 Entertainment': '143 娱乐', 'Dreamcatcher Company': 'Dreamcatcher Company',
    'Blockberry Creative': 'Blockberry Creative', 'Brand New Music': 'Brand New Music',
    'M25 Entertainment': 'M25 娱乐', 'Around US Entertainment': 'Around US 娱乐',
    'J.Tune Camp': 'J.Tune Camp', 'TOP Media': 'TOP Media', 'Seven Seasons': 'Seven Seasons',
    'AB Entertainment': 'AB 娱乐', 'YMC Entertainment': 'YMC 娱乐', 'ATTRAKT': 'ATTRAKT',
    'Tamago Production': 'Tamago Production', 'NH Media': 'NH Media', 'Star Empire': 'Star Empire',
    'Windfall': 'Windfall', 'OUI Entertainment': 'OUI 娱乐', 'CTDENM': 'CTDENM',
    'Great M Entertainment': 'Great M 娱乐', 'EDEN Entertainment': 'EDEN 娱乐', 'iNKODE': 'iNKODE',
    'THE MUZE': 'THE MUZE', 'Off The Record': 'Off The Record', 'MLD Entertainment': 'MLD 娱乐',
    'Brave Entertainment': 'Brave 娱乐', 'EDAM Entertainment': 'EDAM 娱乐',
    'Galaxy Corporation': 'Galaxy Corporation', 'Very Cherry': 'Very Cherry',
    'AT AREA': 'AT AREA', 'KONNECT Entertainment': 'KONNECT 娱乐', 'OA Entertainment': 'OA 娱乐',
    'LLOUD': 'LLOUD', 'BLISSOO': 'BLISSOO', 'AOMG': 'AOMG', 'Management SOOP': 'Management SOOP',
    'MZ Entertainment': 'MZ 娱乐', 'D-Nation Entertainment': 'D-Nation 娱乐', 'Brid3': 'Brid3',
    'A2Z Entertainment': 'A2Z 娱乐', 'Feel Ghood Music': 'Feel Ghood Music', 'TEAM WANG': 'TEAM WANG',
    'Chromosome Entertainment': '染色体娱乐', 'Maroo Entertainment': 'Maroo 娱乐', 'ATRP': 'ATRP',
    'n.CH Entertainment': 'n.CH 娱乐', 'HYBE x Geffen': 'HYBE x Geffen', 'UNCORE': 'UNCORE',
    'One Hundred': 'One Hundred'
  };
  const state = {
    view: 'home',
    platform: LS.get('zy-platform', 'all'),
    type: 'all',
    gender: 'all',
    gen: 'all',
    company: 'all',
    query: '',
    results: [],
    resultsPage: 1,
    searchPlatforms: [],
    moreDone: false,
    loadingMore: false,
    loading: false,
    error: '',
    favs: LS.get('zy-favs', []),
    recent: LS.get('zy-recent', []),
    watch: LS.get('zy-watch', []),
    downloads: LS.get('zy-downloads', []),
    dlFilter: 'all',
    mediaMode: 'images',
    mediaPlatform: LS.get('zy-media-platform', 'all'),
    scrolls: {},
    firstPaint: false,
    theme: LS.raw('zy-theme', 'dark'),
    token: 0,
    homeSeed: 0,
    rec: { items: [], seen: new Set(), loading: false, token: 0, base: '', suffix: '', rendered: 0, error: '', page: 0, lastAt: 0, basesUsed: new Set(), lastBases: [] },
    playing: null,
    progress: {},
    platformErrors: {},
    pending: {},
    logins: {}
  };
  if (!['all', 'bilibili', 'youtube', 'weibo', 'instagram', 'douyin'].includes(state.platform)) state.platform = 'all';
  if (!['all', 'bilibili', 'youtube', 'weibo', 'instagram', 'douyin'].includes(state.mediaPlatform)) state.mediaPlatform = 'all';

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2200);
  }
  function haptic(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms || 6); } catch (e) {}
  }
  let tabGlideInit = false;
  function updateTabIndicator(view, instant) {
    const bar = $('#tabbar');
    const glide = $('#tabGlide');
    const tabs = $$('.tab');
    if (!bar || !glide || !tabs.length) return;
    const active = tabs.find((t) => t.dataset.tab === view);
    if (!active) { glide.classList.remove('ready'); return; }
    const br = bar.getBoundingClientRect();
    const tr = active.getBoundingClientRect();
    if (!br.width || !tr.width) return;
    const x = tr.left - br.left - bar.clientLeft;
    const y = tr.top - br.top - bar.clientTop;
    if (!tabGlideInit || instant) glide.style.transition = 'none';
    glide.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    glide.style.width = `${tr.width}px`;
    glide.style.height = `${tr.height}px`;
    if (!tabGlideInit) {
      tabGlideInit = true;
      requestAnimationFrame(() => {
        glide.style.transition = '';
        glide.classList.add('ready');
      });
    } else if (instant) {
      requestAnimationFrame(() => { glide.style.transition = ''; });
    } else {
      glide.classList.add('ready');
    }
  }
  function fmtViews(n) {
    n = Number(n) || 0;
    if (n >= 100000000) return (n / 100000000).toFixed(1).replace('.0', '') + '亿';
    if (n >= 10000) return (n / 10000).toFixed(1).replace('.0', '') + '万';
    if (n >= 1000) return (n / 1000).toFixed(1).replace('.0', '') + 'k';
    return String(n);
  }
  function fmtDuration(sec) {
    sec = Number(sec) || 0;
    if (!sec) return '';
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
  }
  function companyText(raw) {
    const s = String(raw || '').trim();
    if (!s) return '—';
    return COMPANY_ZH[s] || s;
  }
  function altName(a) {
    const n = String((a && a.name) || '').trim();
    const list = [a && a.zh, a && a.ko].map((v) => String(v || '').trim()).filter(Boolean);
    return list.find((v) => v !== n) || '';
  }
  function initials(name) {
    const s = String(name || '?').replace(/[^\p{L}\p{N}]/gu, '');
    return (s.slice(0, 2) || '?').toUpperCase();
  }
  function coverLetter(name) {
    const s = String(name || '?').replace(/[^\p{L}\p{N}]/gu, '');
    return (s.slice(0, 1) || '?').toUpperCase();
  }
  function hueOf(s) {
    let h = 0;
    for (const c of String(s || '')) h = (h * 31 + c.codePointAt(0)) % 360;
    return h;
  }
  function avatarStyle(name) {
    const h = hueOf(name);
    return `background:linear-gradient(145deg,hsl(${h} 42% 48%),hsl(${(h + 34) % 360} 48% 28%))`;
  }
  function isExternalPlatform(p) { return ['weibo', 'instagram', 'douyin'].includes(p); }
  function platformSearchUrl(p, q) {
    const query = String(q || '').trim() || 'aespa';
    if (p === 'weibo') return 'https://m.weibo.cn/search?containerid=' + encodeURIComponent('100103type=1&q=' + query);
    if (p === 'douyin') return 'https://www.douyin.com/search/' + encodeURIComponent(query);
    if (p === 'instagram') {
      const tag = query.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase() || 'kpop';
      return 'https://www.instagram.com/explore/tags/' + encodeURIComponent(tag) + '/';
    }
    return '';
  }
  function platformOf(item) { return PLATFORM_NAME[item.platform] || item.platform || '平台'; }
  function idOf(item) { return String(item.id || item.url || item.title || ''); }
  function favIndex(id) { return state.favs.findIndex((x) => idOf(x) === String(id)); }
  function isFav(item) { return favIndex(idOf(item)) >= 0; }

  /* ---------- 主题 ---------- */
  function applyTheme(theme, quiet) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    html.setAttribute('data-theme', state.theme);
    LS.rawSet('zy-theme', state.theme);
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', state.theme === 'light' ? '#e7e9ed' : '#0a0b0d');
    const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>';
    const moon = '<path d="M20 15.2A8.3 8.3 0 0 1 8.8 4 8.5 8.5 0 1 0 20 15.2Z"/>';
    const icon = $('#themeIcon');
    if (icon) icon.innerHTML = state.theme === 'dark' ? sun : moon;
    $$('#themeSeg button').forEach((b) => b.classList.toggle('on', b.dataset.theme === state.theme));
    if (window.ZY_NATIVE && window.ZY_NATIVE.setTheme) window.ZY_NATIVE.setTheme(state.theme);
    if (!quiet && window.ZY_NATIVE && window.ZY_NATIVE.toast) window.ZY_NATIVE.toast(state.theme === 'dark' ? '已切换到黑夜模式' : '已切换到白天模式');
  }

  /* ---------- 页面切换 ---------- */
  function setView(view) {
    const prev = state.view;
    if (prev === view) {
      if ((window.scrollY || 0) > 0) window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if ($('#playerMask') && !$('#playerMask').classList.contains('hidden')) closePlayer();
    if ($('#sheetMask') && !$('#sheetMask').classList.contains('hidden')) closeSheet();
    hideSuggest();
    state.scrolls[prev] = window.scrollY || 0;
    const order = ['home', 'search', 'idols', 'media', 'downloads', 'favs', 'settings'];
    const a = order.indexOf(prev);
    const b = order.indexOf(view);
    document.body.dataset.nav = b >= a ? 'forward' : 'back';
    state.view = view;
    document.body.classList.toggle('search-mode', view === 'search');
    $$('.view').forEach((v) => v.classList.toggle('active', v.dataset.view === view));
    $$('.tab').forEach((t) => t.classList.toggle('on', t.dataset.tab === view));
    updateTabIndicator(view);
    if (view === 'search') {
      $('#searchQ').value = state.query || '';
      syncClear('#searchQ', '#searchClear');
    }
    if (view === 'home' && !state.rec.items.length && !state.rec.loading) {
      setTimeout(() => loadRec(true), 120);
    }
    if (view === 'idols') { renderIdols(); }
    if (view === 'media') { renderMedia(); }
    if (view === 'downloads') { renderDownloads(); refreshDownloads(); }
    if (view === 'favs') { renderFavs(); }
    if (view === 'settings') { renderSettings(); }
    const y = state.scrolls[view] || 0;
    requestAnimationFrame(() => window.scrollTo(0, y));
  }

  /* ---------- 搜索历史 ---------- */
  function addRecent(q) {
    const s = String(q || '').trim();
    if (!s) return;
    state.recent = [s, ...state.recent.filter((x) => x !== s)].slice(0, 12);
    LS.set('zy-recent', state.recent);
    renderRecent();
    renderHomeArtists();
  }
  function renderRecent() {
    const box = $('#recentWrap');
    if (!box) return;
    box.innerHTML = '';
    if (!state.recent.length) {
      ['aespa Whiplash 打歌舞台', 'NewJeans 直拍', 'BLACKPINK 舞台'].forEach((q) => {
        const b = document.createElement('button');
        b.className = 'recent-chip';
        b.textContent = q;
        b.onclick = () => { $('#homeQ').value = q; doSearch(q); };
        box.appendChild(b);
      });
      return;
    }
    state.recent.slice(0, 6).forEach((q) => {
      const b = document.createElement('button');
      b.className = 'recent-chip';
      b.textContent = q;
      b.onclick = () => { $('#homeQ').value = q; doSearch(q); };
      box.appendChild(b);
    });
  }

  /* ---------- 首页 ---------- */
  const POPULAR = ['aespa', 'IVE', 'NewJeans', 'BLACKPINK', 'TWICE', 'BTS', 'SEVENTEEN', 'LE SSERAFIM', 'NMIXX', 'ITZY', 'Stray Kids', 'ENHYPEN'];
  const REC_ARTISTS = ['aespa', 'IVE', 'NewJeans', 'BLACKPINK', 'TWICE', 'LE SSERAFIM', 'NMIXX', 'ITZY', 'SEVENTEEN', 'BTS', 'Stray Kids', 'ENHYPEN', 'TXT', 'RIIZE', 'ILLIT', 'KISS OF LIFE', 'Red Velvet', '(G)I-DLE', 'EXO', 'NCT 127', 'NCT DREAM', 'WayV', 'TREASURE', 'ATEEZ', 'fromis_9', 'Kep1er', 'CORTIS', 'KATSEYE', 'BOYNEXTDOOR', 'ZEROBASEONE', 'BABYMONSTER', 'MEOVV', 'izna', 'TWS', 'NCT WISH', 'Hearts2Hearts', 'KiiiKiii', 'ALLDAY PROJECT', 'QWER', 'FIFTY FIFTY', 'STAYC', 'VIVIZ', 'OH MY GIRL', 'Apink', 'Girls Generation', 'SHINee', 'MONSTA X', 'THE BOYZ', 'P1Harmony', 'xikers'];
  const REC_SUFFIXES = [' 打歌舞台', ' 直拍', ' 练习室', ' 4K 舞台'];
  const recData = () => (Array.isArray(window.ZY_REC_FEED) ? window.ZY_REC_FEED : []).filter((it) => it && it.title && it.url);
  function recTypeMatch(it, suffix) {
    if (!suffix) return true;
    const title = String(it.title || it.artist || '');
    if (suffix.indexOf('练习室') >= 0) return /练习室|dance practice/i.test(title) || it.type === '练习室';
    if (suffix.indexOf('直拍') >= 0) return /直拍|fancam/i.test(title) || it.type === '直拍';
    if (suffix.indexOf('4K') >= 0) return /4K|2160|超清|高清/i.test(title);
    return /舞台|打歌|现场|演唱会|音银|人歌|MCD|音中|KBS|SBS|MBC|KCON|年末|庆典|颁奖|AAA|MAMA/i.test(title) || it.type === '打歌舞台';
  }
  function normText(s) { return String(s || '').toLowerCase().replace(/[\s._'’\-]+/g, ''); }
  function localSearch(q) {
    const raw = String(q || '').trim();
    if (!raw) return [];
    const feed = recData();
    const key = normText(raw);
    const hitArtist = ARTISTS.find((a) => [a.name, a.zh, a.ko].filter(Boolean).some((v) => {
      const n = normText(v);
      return n.length >= 2 && key.includes(n);
    }));
    let rows = [];
    if (hitArtist) {
      const n = normText(hitArtist.name);
      rows = feed.filter((it) => normText(it.artist) === n || normText(it.title).includes(n));
    } else {
      const tokens = raw.toLowerCase().split(/\s+/).filter((t) => t.length >= 2);
      rows = feed.filter((it) => tokens.length && tokens.every((t) => String(it.title + ' ' + it.artist + ' ' + (it.author || '')).toLowerCase().includes(t)));
    }
    const seen = new Set();
    return rows
      .sort((a, b) => (Number(b.views) || 0) - (Number(a.views) || 0))
      .filter((it) => { const id = idOf(it); if (seen.has(id)) return false; seen.add(id); return true; })
      .slice(0, 24);
  }
  function renderHomeArtists() {
    const box = $('#homeArtists');
    if (!box) return;
    let pool = ARTISTS.filter((a) => POPULAR.includes(a.name));
    if (pool.length < 8) pool = ARTISTS.slice(0, 12);
    const offset = state.homeSeed % Math.max(1, pool.length);
    const picked = pool.slice(offset).concat(pool.slice(0, offset)).slice(0, 8);
    box.innerHTML = '';
    picked.forEach((a) => {
      const b = document.createElement('button');
      b.className = 'artist-chip';
      b.innerHTML = `<b>${esc(a.name)}</b><span>${esc(a.zh || a.ko || a.gender || '')}</span>`;
      b.onclick = () => doSearch(a.name);
      box.appendChild(b);
    });
  }
  /* ---------- 推荐流（首页像 B 站一样往下刷） ----------
     每批从不同团体各取一点，再交错混排；不再整屏都是最近搜索的那一个团。 */
  function shuffleList(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  function pickRecBases(n) {
    const feedArtists = Array.from(new Set(recData().map((x) => String(x.artist || '').trim()).filter(Boolean)));
    const source = feedArtists.length ? feedArtists : REC_ARTISTS;
    let pool = source.filter((x) => !state.rec.basesUsed.has(x));
    if (pool.length < n) {
      state.rec.basesUsed = new Set();
      pool = source.slice();
    }
    // 最近搜索/收藏只做一个轻加权候选，不再决定整批内容。
    const personal = (() => {
      const fromRecent = state.recent.find((q) => source.some((a) => String(q).toLowerCase().includes(String(a).toLowerCase())));
      if (fromRecent) {
        const hit = source.find((a) => String(fromRecent).toLowerCase().includes(String(a).toLowerCase()));
        if (hit && !state.rec.basesUsed.has(hit)) return hit;
      }
      return '';
    })();
    const picks = [];
    if (personal && Math.random() < 0.55) picks.push(personal);
    for (const name of shuffleList(pool)) {
      if (picks.length >= n) break;
      if (!picks.includes(name)) picks.push(name);
    }
    picks.forEach((x) => state.rec.basesUsed.add(x));
    return shuffleList(picks).slice(0, n);
  }
  function recQueryFor(base, index) {
    const suffix = state.rec.suffix || REC_SUFFIXES[(state.rec.page + index) % REC_SUFFIXES.length];
    return base + suffix;
  }
  function interleaveRec(lists) {
    const out = [];
    const max = Math.max(0, ...lists.map((x) => x.length));
    for (let i = 0; i < max; i++) {
      lists.forEach((list) => { if (list[i]) out.push(list[i]); });
    }
    return out;
  }
  function recCard(item, index) {
    const el = document.createElement('article');
    el.className = 'rec-card';
    el.style.setProperty('--i', String(Math.min(index || 0, 12)));
    const cover = item.cover || '';
    const meta = [];
    if (item.author) meta.push(`<span>${esc(item.author)}</span>`);
    if (item.views) meta.push(`<span>${fmtViews(item.views)} 播放</span>`);
    el.innerHTML = `
      <div class="rec-cover">
        ${cover ? `<img loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="" src="${esc(cover)}">` : '<span class="cover-fallback">▶</span>'}
        <span class="plat-badge">${esc(PLATFORM_SHORT[item.platform] || platformOf(item))}</span>
        ${item.durationText ? `<span class="duration">${esc(item.durationText)}</span>` : ''}
        <span class="rec-play"><svg viewBox="0 0 12 12"><path d="M3 2l7 4-7 4z"/></svg></span>
      </div>
      <div class="rec-title">${esc(item.title || '未命名视频')}</div>
      <div class="rec-meta">${meta.join('<i>·</i>')}</div>`;
    const img = $('img', el);
    if (img) {
      img.onload = () => img.classList.add('loaded');
      img.onerror = () => { img.remove(); el.querySelector('.rec-cover').insertAdjacentHTML('beforeend', '<span class="cover-fallback">▶</span>'); };
    }
    el.onclick = () => openPlayer(item);
    return el;
  }
  function renderRec(reset) {
    const grid = $('#recGrid');
    if (!grid) return;
    if (reset) { grid.innerHTML = ''; state.rec.rendered = 0; }
    const items = state.rec.items;
    if (items.length && grid.querySelector('.rec-skeleton')) grid.innerHTML = '';
    if (reset && !items.length) {
      for (let i = 0; i < 4; i++) {
        const sk = document.createElement('div');
        sk.innerHTML = '<div class="rec-skeleton cover"></div><div class="rec-skeleton line"></div><div class="rec-skeleton line short"></div>';
        grid.appendChild(sk);
      }
    }
    for (let i = state.rec.rendered; i < items.length; i++) grid.appendChild(recCard(items[i], i));
    state.rec.rendered = items.length;
    const status = $('#recStatus');
    if (status) {
      status.classList.toggle('hidden', items.length > 0 && !state.rec.error && !state.rec.loading);
      status.textContent = state.rec.loading ? '正在从 K-POP 舞台库里随机挑选…' : (state.rec.error || `已随机挑选 ${items.length} 条 K-POP 舞台与直拍`);
    }
  }
  function localRecBatch(bases, perBase) {
    const feed = recData().filter((it) => recTypeMatch(it, state.rec.suffix));
    const lists = bases.map((base) => {
      const rows = feed
        .filter((it) => String(it.artist || '').toLowerCase() === String(base).toLowerCase())
        .sort((a, b) => (Number(b.views) || 0) - (Number(a.views) || 0));
      // 取播放量靠前的一批再打乱，既保证内容靠谱，也不会每次都是同一组。
      const top = rows.slice(0, Math.max(perBase * 2, perBase));
      return shuffleList(top).slice(0, perBase);
    });
    return interleaveRec(lists);
  }
  async function loadRec(reset) {
    if (state.rec.loading) return;
    if (!reset && state.rec.items.length >= 180) return;
    const feed = recData();
    if (reset) {
      state.rec.items = [];
      state.rec.seen = new Set();
      state.rec.rendered = 0;
      state.rec.page = 0;
      state.rec.error = '';
      state.rec.basesUsed = new Set();
      renderRec(true);
    }
    if (!feed.length) {
      state.rec.error = 'K-POP 推荐库没有加载，重新打开应用即可';
      renderRec(false);
      return;
    }
    state.rec.loading = true;
    state.rec.lastAt = Date.now();
    const token = ++state.rec.token;
    const status = $('#recStatus');
    if (status) {
      status.classList.remove('hidden');
      status.textContent = '正在从 K-POP 舞台库里随机挑选…';
    }
    const bases = pickRecBases(5);
    state.rec.lastBases = bases;
    try {
      // 先让骨架屏出现一帧，避免页面像突然“弹”出内容。
      await new Promise((r) => setTimeout(r, 140));
      if (token !== state.rec.token) return;
      let incoming = localRecBatch(bases, 2).filter((it) => {
        const id = idOf(it);
        if (state.rec.seen.has(id)) return false;
        state.rec.seen.add(id);
        return true;
      });
      if (incoming.length < 9) {
        const extra = shuffleList(feed.filter((it) => !state.rec.seen.has(idOf(it))));
        for (const it of extra) {
          if (incoming.length >= 10) break;
          state.rec.seen.add(idOf(it));
          incoming.push(it);
        }
      }
      incoming = shuffleList(incoming).slice(0, 10);
      state.rec.items = state.rec.items.concat(incoming);
      state.rec.page += 1;
      state.rec.error = incoming.length ? '' : '这一批没有更多了，点「换一换」再随机抽一批';
      renderRec(false);
    } finally {
      if (token === state.rec.token) {
        state.rec.loading = false;
        renderRec(false);
      }
    }
  }

  function renderFeatured() {
    const box = $('#featuredRow');
    if (!box) return;
    const picks = [];
    POPULAR.forEach((name) => {
      const a = ARTISTS.find((x) => x.name.toLowerCase() === String(name).toLowerCase());
      if (a && !picks.includes(a)) picks.push(a);
    });
    ARTISTS.slice(0, 12).forEach((a) => { if (picks.length < 8 && !picks.includes(a)) picks.push(a); });
    box.innerHTML = '';
    picks.slice(0, 8).forEach((a) => {
      const b = document.createElement('button');
      b.className = 'featured-card';
      b.innerHTML = `<span class="featured-cover" style="${avatarStyle(a.name)}"><span>${esc(coverLetter(a.name))}</span></span><b class="featured-name">${esc(a.name)}</b><span class="featured-sub">${esc(altName(a) || companyText(a.company))}</span>`;
      b.onclick = () => openArtist(a);
      box.appendChild(b);
    });
  }

  /* ---------- 继续看 ---------- */
  function pushWatch(item) {
    if (!item || !item.title) return;
    const id = idOf(item);
    state.watch = [item, ...state.watch.filter((x) => idOf(x) !== id)].slice(0, 12);
    LS.set('zy-watch', state.watch);
    renderWatch();
  }
  function renderWatch() {
    const block = $('#watchBlock');
    const box = $('#watchRow');
    if (!block || !box) return;
    block.classList.toggle('hidden', !state.watch.length);
    box.innerHTML = '';
    state.watch.slice(0, 8).forEach((it) => {
      const b = document.createElement('button');
      b.className = 'watch-card';
      const cover = it.cover
        ? `<img loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="" src="${esc(it.cover)}">`
        : '<span class="cover-fallback">▶</span>';
      b.innerHTML = `<span class="watch-cover">${cover}<span class="plat-badge">${esc(PLATFORM_SHORT[it.platform] || platformOf(it))}</span></span><span class="watch-name">${esc(it.title)}</span>`;
      const img = $('img', b);
      if (img) img.onerror = () => { img.remove(); b.querySelector('.watch-cover').insertAdjacentHTML('beforeend', '<span class="cover-fallback">▶</span>'); };
      b.onclick = () => openPlayer(it);
      box.appendChild(b);
    });
  }
  function renderCompanyOptions() {
    const sel = $('#idolCompany');
    if (!sel) return;
    const map = new Map();
    ARTISTS.forEach((a) => {
      const raw = String(a.company || '').trim();
      if (!raw) return;
      if (!map.has(raw)) map.set(raw, companyText(raw));
    });
    const rows = [...map.entries()].sort((a, b) => a[1].localeCompare(b[1], 'zh-Hans-CN'));
    sel.innerHTML = '<option value="all">全部公司</option>' + rows.map(([raw, label]) => `<option value="${esc(raw)}">${esc(label)}</option>`).join('');
    sel.value = state.company;
  }
  function renderPlatformStatus() {
    const box = $('#platformStatus');
    if (!box) return;
    const rows = [
      ['bilibili', '哔哩哔哩', '站内检索 · 国内直连', 'bili'],
      ['youtube', 'YouTube', '站内检索 · 需要网络可达', 'yt'],
      ['weibo', '微博', '应用内打开 · 搜索页', 'wb'],
      ['instagram', 'Instagram', '应用内打开 · 标签页', 'ig'],
      ['douyin', '抖音', '应用内打开 · 搜索页', 'dy']
    ];
    box.innerHTML = rows.map(([p, name, desc, dot]) => `<div class="status-card"><i class="dot ${dot}"></i><div><b>${name}</b><span>${desc}</span></div></div>`).join('');
  }
  function updatePlatformChips() {
    $$('#homePlatforms .p-chip').forEach((b) => b.classList.toggle('on', b.dataset.platform === state.platform));
    $$('#searchPlatforms .f-chip').forEach((b) => b.classList.toggle('on', b.dataset.platform === state.platform));
    const sel = $('#defaultPlatform');
    if (sel) sel.value = state.platform;
  }

  /* ---------- 搜索 ---------- */
  function syncClear(inputSel, btnSel) {
    const input = $(inputSel);
    const btn = $(btnSel);
    if (!input || !btn) return;
    btn.classList.toggle('hidden', !input.value);
  }

  /* ---------- 搜索联想 ---------- */
  function hideSuggest() {
    const panel = $('#suggestPanel');
    if (panel) panel.classList.add('hidden');
  }
  function queryHits(hay, q) {
    const h = String(hay || '').toLowerCase();
    const key = String(q || '').trim().toLowerCase();
    if (!key) return true;
    if (h.includes(key)) return true;
    const tokens = key.split(/\s+/).filter(Boolean);
    return tokens.length > 0 && tokens.every((t) => h.includes(t));
  }
  function artistHits(q) {
    const key = String(q || '').trim().toLowerCase();
    if (!key) return [];
    const hits = [];
    ARTISTS.forEach((a) => {
      let member = '';
      const am = (a.members || []).find((m) => queryHits([m.name, m.zh, ...(m.aliases || [])].filter(Boolean).join(' '), key));
      if (am) member = am.name + (am.zh ? ' · ' + am.zh : '');
      const own = queryHits([a.name, a.zh, a.ko].filter(Boolean).join(' '), key);
      if (own || am) hits.push({ artist: a, member });
    });
    return hits.sort((x, y) => {
      const sx = String(x.artist.name).toLowerCase().startsWith(key) ? 0 : 1;
      const sy = String(y.artist.name).toLowerCase().startsWith(key) ? 0 : 1;
      return sx - sy;
    }).slice(0, 5);
  }
  function showSuggest(input) {
    const panel = $('#suggestPanel');
    const box = input && input.closest('.search-box');
    if (!panel || !box) return;
    const q = String(input.value || '').trim();
    const rows = [];
    if (!q && state.recent.length) {
      rows.push('<div class="suggest-label">最近搜索</div>');
      state.recent.slice(0, 5).forEach((s) => rows.push(`<button class="suggest-item" data-q="${esc(s)}"><span class="suggest-avatar" style="background:var(--bg-soft);color:var(--text-2)">↺</span><span class="suggest-copy"><b>${esc(s)}</b><span>历史记录</span></span></button>`));
    }
    if (q) {
      const hits = artistHits(q);
      if (hits.length) {
        rows.push('<div class="suggest-label">艺人</div>');
        hits.forEach(({ artist: a, member }) => {
          const label = a.name + (member ? ' · ' + member.split(' · ')[0] : '');
          const sub = [altName(a), member ? '成员 ' + member : (a.gender || ''), companyText(a.company)].filter(Boolean).join(' · ');
          const qq = a.name + (member ? ' ' + member.split(' · ')[0] : '');
          rows.push(`<button class="suggest-item" data-q="${esc(qq)}"><span class="suggest-avatar" style="${avatarStyle(a.name)}">${esc(initials(a.name))}</span><span class="suggest-copy"><b>${esc(label)}</b><span>${esc(sub)}</span></span><span class="suggest-kind">${member ? '成员' : '团体'}</span></button>`);
        });
      }
      rows.push(`<button class="suggest-item suggest-query" data-q="${esc(q)}"><span class="suggest-avatar">⌕</span><span class="suggest-copy"><b>搜索「${esc(q)}」</b><span>五个平台一起找</span></span></button>`);
    }
    if (!rows.length) { hideSuggest(); return; }
    panel.innerHTML = rows.join('');
    $$('.suggest-item', panel).forEach((b) => {
      b.onclick = () => {
        const target = b.dataset.q || '';
        input.value = target;
        const clearSel = input.id === 'homeQ' ? '#homeClear' : '#searchClear';
        syncClear('#' + input.id, clearSel);
        hideSuggest();
        doSearch(target);
      };
    });
    const r = box.getBoundingClientRect();
    panel.style.left = Math.max(10, r.left) + 'px';
    panel.style.width = Math.min(window.innerWidth - 20, Math.max(260, r.width)) + 'px';
    panel.style.top = (r.bottom + 8) + 'px';
    panel.classList.remove('hidden');
  }
  function setLoading(on) {
    state.loading = on;
    $('#homeGo').disabled = on;
    $('#searchGo').disabled = on;
    if (on) {
      $('#searchEmpty').classList.add('hidden');
      const skeleton = Array.from({ length: 6 }).map(() => '<div class="skeleton"><div class="sk-cover"></div><div class="sk-line"></div><div class="sk-line short"></div></div>').join('');
      $('#results').innerHTML = skeleton;
      $('#resultMeta').textContent = '正在连接平台…';
    }
  }
  function mergeResults(items) {
    const seen = new Set(state.results.map(idOf));
    (items || []).forEach((it) => {
      const id = idOf(it);
      if (!id || seen.has(id)) return;
      seen.add(id);
      state.results.push(it);
    });
  }
  function updateSearchMeta() {
    const el = $('#resultMeta');
    if (!el) return;
    const counts = {};
    state.results.forEach((it) => { counts[it.platform] = (counts[it.platform] || 0) + 1; });
    const parts = Object.keys(counts).map((p) => `${PLATFORM_SHORT[p] || p} ${counts[p]}`);
    const pending = Object.keys(state.pending).filter((p) => state.pending[p]).map((p) => PLATFORM_SHORT[p] || p);
    const errors = state.platform === 'all' ? [] : Object.keys(state.platformErrors)
      .filter((p) => state.platformErrors[p])
      .map((p) => `${PLATFORM_NAME[p] || p} ${state.platformErrors[p]}`);
    if (state.results.length) {
      el.textContent = `找到 ${state.results.length} 条${parts.length ? ' · ' + parts.join(' / ') : ''}${pending.length ? ' · ' + pending.join('、') + '搜索中…' : ''}`;
      if (errors.length && !pending.length) el.textContent += ` · ${errors.join('，')}`;
    } else if (pending.length) {
      el.textContent = `正在搜索 ${pending.join('、')}…`;
    } else {
      el.textContent = errors.length ? errors.join('，') : '没有找到结果，换个关键词试试';
    }
  }
  async function doSearch(query) {
    const q = String(query == null ? (state.view === 'search' ? $('#searchQ').value : $('#homeQ').value) : query).trim();
    if (!q) { toast('先输入要搜索的内容'); return; }
    refreshLogins();
    state.query = q;
    addRecent(q);
    $('#searchQ').value = q;
    $('#homeQ').value = q;
    syncClear('#homeQ', '#homeClear');
    syncClear('#searchQ', '#searchClear');
    hideSuggest();
    state.scrolls.search = 0;
    setView('search');
    state.loading = true;
    state.error = '';
    state.results = [];
    state.resultsPage = 1;
    state.moreDone = false;
    state.loadingMore = false;
    state.firstPaint = false;
    state.jumps = [];
    state.progress = {};
    state.platformErrors = {};
    state.pending = {};
    const token = ++state.token;
    setLoading(true);
    const loginReady = LOGIN_PLATFORMS.filter((p) => state.logins[p] && state.logins[p].loggedIn);
    const platforms = state.platform === 'all'
      ? ['bilibili', 'youtube', ...loginReady]
      : [state.platform];
    state.searchPlatforms = platforms.slice();
    const typeId = state.type === 'all' ? undefined : state.type;
    platforms.forEach((p) => { state.pending[p] = true; state.progress[p] = 0; });
    if (state.platform === 'all') {
      LOGIN_PLATFORMS.filter((p) => !loginReady.includes(p)).forEach((p) => {
        state.platformErrors[p] = '未登录';
      });
    }
    updateSearchMeta();

    // 先用本地 K-POP 索引秒出结果，再让远端平台继续补；这样搜团名/歌名不会再空屏。
    if ((state.platform === 'all' || state.platform === 'bilibili') && state.type !== 'image') {
      const local = localSearch(q);
      if (local.length) {
        mergeResults(local);
        renderResults();
        updateSearchMeta();
      }
    }

    if (!window.ZYNOVA_CORE || typeof window.ZYNOVA_CORE.searchAll !== 'function') {
      state.loading = false;
      state.error = '搜索核心未加载，请重新打开应用';
      setLoading(false);
      renderResults();
      updateSearchMeta();
      return;
    }

    const tasks = platforms.map((platform) => {
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      const waitMs = ['weibo', 'douyin', 'instagram'].includes(platform) ? 28000 : 20000;
      const timer = setTimeout(() => { try { if (controller) controller.abort(); } catch (e) {} }, waitMs);
      return window.ZYNOVA_CORE.searchAll({
        query: q,
        platforms: [platform],
        typeId,
        want: 32,
        page: 1,
        settings: {},
        signal: controller ? controller.signal : undefined,
        onProgress: (p) => {
          if (token !== state.token) return;
          state.progress[p.platform] = p.count;
          updateSearchMeta();
        }
      }).then((result) => {
        if (token !== state.token) return;
        mergeResults((result && result.items) || []);
        if (!state.jumps.length && result && result.jumps) state.jumps = result.jumps;
        const errors = (result && result.errors) || [];
        const err = errors.find((e) => e.platform === platform);
        if (err) state.platformErrors[platform] = err.message;
        state.pending[platform] = false;
        renderResults();
        updateSearchMeta();
      }).catch((e) => {
        if (token !== state.token) return;
        const msg = String((e && e.message) || e);
        state.platformErrors[platform] = /abort/i.test(msg) ? '请求超时' : (msg || '搜索失败');
        state.pending[platform] = false;
        renderResults();
        updateSearchMeta();
      }).finally(() => {
        clearTimeout(timer);
        if (token === state.token) {
          state.pending[platform] = false;
          updateSearchMeta();
        }
      });
    });

    try {
      await Promise.all(tasks);
      if (token !== state.token) return;
      state.loading = false;
      renderResults();
      updateSearchMeta();
      $('#searchEmpty').classList.toggle('hidden', !!state.results.length);
    } finally {
      if (token === state.token) {
        state.loading = false;
        $('#homeGo').disabled = false;
        $('#searchGo').disabled = false;
      }
    }
  }

  async function loadMoreResults() {
    if (state.loading || state.loadingMore || state.moreDone) return;
    const q = String(state.query || '').trim();
    const platforms = (state.searchPlatforms || []).slice();
    if (!q || !platforms.length) return;
    if (!window.ZYNOVA_CORE || typeof window.ZYNOVA_CORE.searchAll !== 'function') return;
    const token = state.token;
    const nextPage = (state.resultsPage || 1) + 1;
    const typeId = state.type === 'all' ? undefined : state.type;
    const before = state.results.length;
    state.loadingMore = true;
    renderResults();
    updateSearchMeta();
    const tasks = platforms.map((platform) => {
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      const waitMs = ['weibo', 'douyin', 'instagram'].includes(platform) ? 28000 : 20000;
      const timer = setTimeout(() => { try { if (controller) controller.abort(); } catch (e) {} }, waitMs);
      return window.ZYNOVA_CORE.searchAll({
        query: q,
        platforms: [platform],
        typeId,
        want: 32,
        page: nextPage,
        settings: {},
        signal: controller ? controller.signal : undefined
      }).then((result) => {
        if (token !== state.token) return;
        mergeResults((result && result.items) || []);
      }).catch(() => {}).finally(() => clearTimeout(timer));
    });
    try {
      await Promise.all(tasks);
    } finally {
      if (token !== state.token) return;
      state.resultsPage = nextPage;
      state.loadingMore = false;
      if (state.results.length <= before) {
        state.moreDone = true;
        toast('没有更多结果了');
      }
      renderResults();
      updateSearchMeta();
    }
  }

  function resultCard(item, index) {
    const el = document.createElement('article');
    el.className = 'result-card';
    el.dataset.id = idOf(item);
    el.style.setProperty('--i', String(Math.min(Number(index) || 0, 10)));
    const cover = item.cover || '';
    const fav = isFav(item);
    const meta = [];
    if (item.author) meta.push(`<span class="author">${esc(item.author)}</span>`);
    if (item.views) meta.push(`<span>${fmtViews(item.views)} 播放</span>`);
    if (item.date) meta.push(`<span>${esc(item.date)}</span>`);
    el.innerHTML = `
      <div class="cover">
        <img loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="" src="${esc(cover)}">
        <span class="plat-badge">${esc(PLATFORM_SHORT[item.platform] || platformOf(item))}</span>
        ${item.durationText ? `<span class="duration">${esc(item.durationText)}</span>` : ''}
        <span class="play-badge"><svg viewBox="0 0 12 12"><path d="M3 2l7 4-7 4z"/></svg></span>
        <button class="fav-btn ${fav ? 'on' : ''}" data-fav="${esc(idOf(item))}" aria-label="收藏"><svg viewBox="0 0 24 24"><path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8Z"/></svg></button>
        <button class="dl-btn" data-dl-card aria-label="下载"><svg viewBox="0 0 24 24"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 19.5h16"/></svg></button>
      </div>
      <div class="result-body">
        <div class="result-title">${esc(item.title || '未命名视频')}</div>
        <div class="result-meta-row">${meta.join('<i>·</i>')}</div>
      </div>`;
    const img = $('img', el);
    const coverEl = $('.cover', el);
    const fallback = () => {
      if (!coverEl || coverEl.classList.contains('no-cover')) return;
      if (img) img.remove();
      coverEl.classList.add('no-cover');
      coverEl.insertAdjacentHTML('beforeend', '<span class="cover-fallback">▶</span>');
    };
    if (cover) {
      img.onload = () => img.classList.add('loaded');
      img.onerror = fallback;
    } else {
      fallback();
    }
    el.onclick = (ev) => {
      if (ev.target.closest('[data-fav]')) return;
      if (ev.target.closest('[data-dl-card]')) { ev.stopPropagation(); enqueueDownload(item, 'video'); return; }
      openPlayer(item);
    };
    const favBtn = $('[data-fav]', el);
    if (favBtn) favBtn.onclick = (ev) => { ev.stopPropagation(); toggleFav(item); };
    const dlBtn = $('[data-dl-card]', el);
    if (dlBtn) dlBtn.onclick = (ev) => { ev.stopPropagation(); enqueueDownload(item, 'video'); };
    return el;
  }

  function displayResults() {
    if (state.platform !== 'all') return state.results;
    const order = ['weibo', 'douyin', 'instagram', 'youtube', 'bilibili'];
    const groups = {};
    state.results.forEach((it) => { (groups[it.platform] = groups[it.platform] || []).push(it); });
    const keys = order.filter((p) => groups[p] && groups[p].length);
    const out = [];
    let i = 0;
    while (out.length < state.results.length) {
      const k = keys[i % keys.length];
      if (groups[k] && groups[k].length) out.push(groups[k].shift());
      i++;
      if (i > 2000) break;
    }
    return out;
  }

  function renderResults() {
    const box = $('#results');
    if (!box) return;
    const bar = $('.result-bar');
    if (bar) bar.classList.toggle('hidden', !state.query && !state.results.length);
    box.innerHTML = '';
    if (!state.firstPaint) { state.firstPaint = true; box.classList.remove('no-anim'); }
    else box.classList.add('no-anim');
    if (!state.results.length) {
      if (!state.loading) $('#searchEmpty').classList.remove('hidden');
      return;
    }
    displayResults().forEach((it, i) => box.appendChild(resultCard(it, i)));
    const pending = Object.keys(state.pending).filter((p) => state.pending[p]);
    if (pending.length) {
      const more = document.createElement('div');
      more.className = 'result-loading';
      more.textContent = `正在加载 ${pending.map((p) => PLATFORM_NAME[p] || p).join('、')}…`;
      box.appendChild(more);
    } else if (state.results.length) {
      const more = document.createElement('button');
      more.className = 'load-more-btn';
      more.disabled = state.loadingMore || state.moreDone;
      more.textContent = state.loadingMore ? '正在加载更多…' : (state.moreDone ? '已经到底了' : '加载更多结果');
      more.onclick = () => loadMoreResults();
      box.appendChild(more);
    }
    if (state.jumps && state.jumps.length) {
      const wrap = document.createElement('div');
      wrap.className = 'empty';
      wrap.innerHTML = '<h3>其他平台</h3><p>在平台内直接打开搜索页</p><div class="sheet-actions" style="justify-content:center"></div>';
      const actions = $('.sheet-actions', wrap);
      state.jumps.forEach((j) => {
        const b = document.createElement('button');
        b.className = 'ghost-btn';
        b.textContent = j.name;
        b.onclick = () => {
          if (window.ZY_NATIVE && window.ZY_NATIVE.openWeb) window.ZY_NATIVE.openWeb(j.url, j.name);
          else window.ZY_NATIVE.openExternal(j.url);
        };
        actions.appendChild(b);
      });
      box.appendChild(wrap);
    }
  }

  function toggleFav(item) {
    const id = idOf(item);
    const idx = favIndex(id);
    haptic(6);
    if (idx >= 0) {
      state.favs.splice(idx, 1);
      toast('已取消收藏');
    } else {
      state.favs.unshift(item);
      state.favs = state.favs.slice(0, 120);
      toast('已收藏');
    }
    LS.set('zy-favs', state.favs);
    $$(`[data-fav="${CSS.escape(id)}"]`).forEach((b) => b.classList.toggle('on', idx < 0));
    renderFavs();
    renderMedia();
    renderSettings();
  }

  /* ---------- 媒体中心 ---------- */
  function mediaPool() {
    const seen = new Set();
    const out = [];
    [...state.results, ...state.watch, ...state.favs].forEach((it) => {
      const id = idOf(it);
      if (!id || seen.has(id)) return;
      seen.add(id);
      out.push(it);
    });
    return out;
  }
  function imagePool() {
    const seen = new Set();
    return mediaPool().filter((it) => {
      const u = String(it.cover || '').trim();
      if (!u || seen.has(u)) return false;
      seen.add(u);
      return true;
    });
  }
  function imageCard(it, index) {
    const el = document.createElement('div');
    el.className = 'image-card';
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    el.style.setProperty('--i', String(Math.min(index || 0, 12)));
    el.innerHTML = `
      <img loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="" src="${esc(it.cover)}">
      <span class="image-shade"></span>
      <span class="plat-badge">${esc(PLATFORM_SHORT[it.platform] || platformOf(it))}</span>
      <span class="image-title">${esc(it.title || '')}</span>
      <span class="image-dl" data-img-dl="${esc(idOf(it))}" aria-label="保存图片">
        <svg viewBox="0 0 24 24" class="ico"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 19.5h16"/></svg>
      </span>`;
    const img = $('img', el);
    if (img) img.onerror = () => el.classList.add('no-cover');
    el.onclick = (ev) => {
      if (ev.target.closest('[data-img-dl]')) { ev.stopPropagation(); enqueueDownload(it, 'image'); return; }
      openImage(it);
    };
    return el;
  }
  function renderMediaPlatforms(pool) {
    const box = $('#mediaPlatforms');
    if (!box) return;
    const counts = {};
    (pool || []).forEach((it) => {
      const p = String((it && it.platform) || '');
      if (p) counts[p] = (counts[p] || 0) + 1;
    });
    const order = ['bilibili', 'youtube', 'weibo', 'instagram', 'douyin'];
    const items = [{ id: 'all', label: '全部平台', n: (pool || []).length }];
    order.forEach((p) => { if (counts[p]) items.push({ id: p, label: PLATFORM_NAME[p] || p, n: counts[p] }); });
    box.innerHTML = items.map((x) => (
      `<button class="f-chip ${state.mediaPlatform === x.id ? 'on' : ''}" data-mplatform="${x.id}">${esc(x.label)} · ${x.n}</button>`
    )).join('');
    $$('#mediaPlatforms .f-chip').forEach((b) => {
      b.onclick = () => {
        haptic(4);
        state.mediaPlatform = b.dataset.mplatform || 'all';
        LS.set('zy-media-platform', state.mediaPlatform);
        renderMedia();
      };
    });
  }

  function renderMedia() {
    const allVideos = mediaPool();
    const allImages = imagePool();
    const favsAll = state.favs;
    const mode = state.mediaMode;
    const byPlatform = (it) => state.mediaPlatform === 'all' || String(it.platform || '') === state.mediaPlatform;
    const images = allImages.filter(byPlatform);
    const pool = allVideos.filter(byPlatform);
    const favs = favsAll.filter(byPlatform);
    renderMediaPlatforms(mode === 'images' ? allImages : mode === 'videos' ? allVideos : favsAll);
    $$('#mediaSeg button').forEach((b) => b.classList.toggle('on', b.dataset.media === mode));
    const grid = $('#mediaImages');
    const videos = $('#mediaVideos');
    const favBox = $('#mediaFavs');
    const empty = $('#mediaEmpty');
    if (!grid || !videos || !favBox || !empty) return;
    grid.classList.toggle('hidden', mode !== 'images');
    videos.classList.toggle('hidden', mode !== 'videos');
    favBox.classList.toggle('hidden', mode !== 'favs');
    $('#mediaCount').textContent = String(mode === 'images' ? images.length : mode === 'videos' ? pool.length : favs.length);
    grid.innerHTML = '';
    videos.innerHTML = '';
    favBox.innerHTML = '';
    if (mode === 'images') images.forEach((it, i) => grid.appendChild(imageCard(it, i)));
    if (mode === 'videos') pool.forEach((it, i) => videos.appendChild(resultCard(it, i)));
    if (mode === 'favs') favs.forEach((it, i) => favBox.appendChild(resultCard(it, i)));
    const total = mode === 'images' ? images.length : mode === 'videos' ? pool.length : favs.length;
    empty.classList.toggle('hidden', total > 0);
  }
  function openImage(item) {
    if (!item || !item.cover) return;
    state.imageItem = item;
    $('#imageViewerTitle').textContent = item.title || '图片';
    const img = $('#imageFull');
    img.src = hiResImage(item) || item.cover;
    $('#imageViewerFoot').textContent = `${platformOf(item)}${item.author ? ' · ' + item.author : ''}`;
    $('#imageMask').classList.remove('hidden');
    document.body.classList.add('image-open');
  }
  function closeImage() {
    $('#imageMask').classList.add('hidden');
    document.body.classList.remove('image-open');
    state.imageItem = null;
  }

  /* ---------- 收藏 ---------- */
  function renderFavs() {
    const box = $('#favResults');
    if (!box) return;
    box.innerHTML = '';
    const count = state.favs.length;
    $('#favCount').textContent = String(count);
    $('#favEmpty').classList.toggle('hidden', count > 0);
    if (!count) return;
    state.favs.forEach((it) => box.appendChild(resultCard(it)));
  }

  /* ---------- 资料库 ---------- */
  function matchArtist(a, q) {
    if (!q) return true;
    const hay = [a.name, a.zh, a.ko, a.company, companyText(a.company), a.gender, a.gen, ...(a.members || []).flatMap((m) => [m.name, m.zh, ...(m.aliases || [])])].join(' ').toLowerCase();
    return queryHits(hay, q);
  }
  function renderGenChips() {
    const box = $('#idolGens');
    if (!box) return;
    const gens = ['all', '2代', '3代', '4代', '5代', '6代', '个人'];
    box.innerHTML = gens.map((g) => `<button class="f-chip ${g === state.gen ? 'on' : ''}" data-gen="${g}">${g === 'all' ? '全部世代' : g}</button>`).join('');
    $$('#idolGens .f-chip').forEach((b) => {
      b.onclick = () => { state.gen = b.dataset.gen; renderGenChips(); renderIdols(); };
    });
  }
  function sortName(name) {
    return String(name || '').replace(/[^\p{L}\p{N}]/gu, '').toUpperCase();
  }
  function currentIdols() {
    const q = ($('#idolQ') && $('#idolQ').value || '').trim();
    return ARTISTS.filter((a) => {
      if (state.gender !== 'all' && a.gender !== state.gender) return false;
      if (state.gen !== 'all' && a.gen !== state.gen) return false;
      if (state.company !== 'all' && String(a.company || '') !== state.company) return false;
      return matchArtist(a, q);
    }).sort((a, b) => {
      const ka = sortName(a.name);
      const kb = sortName(b.name);
      const na = /^[0-9]/.test(ka);
      const nb = /^[0-9]/.test(kb);
      if (na !== nb) return na ? 1 : -1;
      return ka.localeCompare(kb, 'en');
    });
  }
  function renderIdols() {
    const box = $('#idolGrid');
    if (!box) return;
    const list = currentIdols();
    const q = ($('#idolQ') && $('#idolQ').value || '').trim();
    $('#idolCount').textContent = String(list.length);
    $('#idolEmpty').classList.toggle('hidden', list.length > 0);
    box.innerHTML = '';
    let lastLetter = '';
    list.forEach((a) => {
      const key = sortName(a.name);
      const letter = /^[0-9]/.test(key) ? '#' : (key[0] || '#');
      if (letter !== lastLetter) {
        const head = document.createElement('div');
        head.className = 'alpha-head';
        head.textContent = letter;
        box.appendChild(head);
        lastLetter = letter;
      }
      const memberHit = q
        ? (a.members || []).filter((m) => {
          const fields = [m.name, m.zh, ...(m.aliases || [])].filter(Boolean).join(' ');
          return q.split(/\s+/).filter(Boolean).some((t) => queryHits(fields, t));
        }).map((m) => m.zh || m.name).slice(0, 2)
        : [];
      const b = document.createElement('button');
      b.className = 'idol-card';
      b.innerHTML = `
        <div class="idol-top"><span class="idol-avatar" style="${avatarStyle(a.name)}">${esc(initials(a.name))}</span><span class="idol-name"><b>${esc(a.name)}</b><span>${esc(altName(a))}</span></span></div>
        <div class="idol-meta"><i class="g">${esc(a.gen || '—')}</i><i>${esc(a.gender || '—')}</i><i>${(a.members || []).length ? (a.members.length + ' 人') : '个人'}</i><i>${esc(companyText(a.company))}</i>${memberHit.length ? `<i class="hit">成员：${esc(memberHit.join(' / '))}</i>` : ''}</div>`;
      b.onclick = () => openArtist(a);
      box.appendChild(b);
    });
  }
  function openArtist(a) {
    const alt = altName(a);
    const extras = [a.ko, a.zh].map((v) => String(v || '').trim()).filter((v) => v && v !== a.name && v !== alt);
    $('#sheetEyebrow').textContent = `ARTIST · ${a.gen || '—'} · ${a.gender || '—'}`;
    $('#sheetTitle').textContent = a.name + (alt ? ' · ' + alt : '');
    const members = a.members || [];
    const songs = a.songs || [];
    const memHtml = members.length
      ? `<div class="member-list">${members.map((m) => {
        const sub = [m.zh, ...(m.aliases || [])].map((v) => String(v || '').trim()).find((v) => v && v !== m.name) || '';
        return `<button class="member-chip" data-member="${esc(m.name)}"><b>${esc(m.name)}</b><span>${esc(sub)}</span></button>`;
      }).join('')}</div>`
      : '<p class="sheet-desc">个人歌手</p>';
    const songHtml = songs.length
      ? `<div class="song-list">${songs.slice(0, 12).map((s) => `<button class="song-chip" data-song="${esc(s)}">${esc(s)}</button>`).join('')}</div>`
      : '';
    $('#sheetBody').innerHTML = `
      <p class="sheet-desc">${esc(a.name)}${extras.length ? ' · ' + esc(extras.join(' · ')) : ''}，${esc(a.company ? companyText(a.company) : '公司未收录')}。</p>
      <div class="sheet-actions"><button class="primary-btn" id="sheetSearch">搜索这个团</button><button class="ghost-btn" id="sheetExternal">在平台打开</button></div>
      <div class="sheet-section"><h3>资料</h3><div class="info-grid">
        <div class="info-cell"><span>出道</span><b>${esc(a.debutDate || a.debut || '—')}</b></div>
        <div class="info-cell"><span>世代</span><b>${esc(a.gen || '—')}</b></div>
        <div class="info-cell"><span>公司</span><b>${esc(companyText(a.company))}</b></div>
        <div class="info-cell"><span>成员</span><b>${members.length ? members.length + ' 人' : '个人'}</b></div>
      </div></div>
      <div class="sheet-section"><h3>成员</h3>${memHtml}</div>
      ${songHtml ? `<div class="sheet-section"><h3>代表曲</h3>${songHtml}</div>` : ''}`;
    $('#sheetSearch').onclick = () => { closeSheet(); doSearch(a.name); };
    $('#sheetExternal').onclick = () => { const url = platformSearchUrl('bilibili', a.name); window.ZY_NATIVE.openExternal(url); };
    $$('#sheetBody [data-member]').forEach((b) => { b.onclick = () => { const m = b.dataset.member; closeSheet(); doSearch(`${a.name} ${m}`); }; });
    $$('#sheetBody [data-song]').forEach((b) => { b.onclick = () => { closeSheet(); doSearch(`${a.name} ${b.dataset.song}`); }; });
    $('#sheetMask').classList.remove('hidden');
    document.body.classList.add('sheet-open');
  }
  function closeSheet() {
    $('#sheetMask').classList.add('hidden');
    document.body.classList.remove('sheet-open');
  }

  /* ---------- 播放器 ---------- */
  function bvidOf(item) {
    if (item.platform !== 'bilibili') return '';
    const m = /(BV[0-9A-Za-z]+)/.exec(item.url || item.id || '') || /bili:(BV[0-9A-Za-z]+)/.exec(item.id || '');
    return m ? m[1] : '';
  }
  function ytIdOf(item) {
    if (item.platform !== 'youtube') return '';
    const m = /(?:v=|youtu\.be\/|shorts\/|embed\/)([0-9A-Za-z_-]{6,})/.exec(item.url || '') || /youtube:([0-9A-Za-z_-]{6,})/.exec(item.id || '');
    return m ? m[1] : '';
  }
  function playerUrl(item) {
    if (item.platform === 'bilibili') {
      const bv = bvidOf(item);
      if (bv) return `https://player.bilibili.com/player.html?bvid=${encodeURIComponent(bv)}&page=1&high_quality=1&danmaku=0&autoplay=1`;
    }
    if (item.platform === 'youtube') {
      const id = ytIdOf(item);
      if (id) return `https://www.youtube.com/embed/${encodeURIComponent(id)}?autoplay=1&playsinline=1&rel=0&modestbranding=1`;
    }
    return '';
  }
  function openPlayer(item) {
    state.playing = item;
    pushWatch(item);
    if (item.platform === 'youtube') {
      const yid = ytIdOf(item);
      if (yid && window.ZY_NATIVE && window.ZY_NATIVE.playYouTube && window.ZY_NATIVE.playYouTube(yid, item.title || '')) return;
    }
    if (['weibo', 'douyin', 'instagram'].includes(item.platform) && item.url) {
      if (window.ZY_NATIVE && window.ZY_NATIVE.openWeb) {
        window.ZY_NATIVE.openWeb(item.url, item.title || platformOf(item));
        return;
      }
    }
    $('#playerTitle').textContent = item.title || '播放';
    const stage = $('#playerStage');
    stage.innerHTML = '';
    const url = playerUrl(item);
    if (url) {
      const iframe = document.createElement('iframe');
      iframe.src = url;
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      iframe.setAttribute('webkitallowfullscreen', 'true');
      iframe.referrerPolicy = item.platform === 'youtube' ? 'strict-origin-when-cross-origin' : 'no-referrer';
      stage.appendChild(iframe);
      $('#playerFoot').innerHTML = `<b>${esc(platformOf(item))}</b> · ${esc(item.author || '')}<br>若视频无法播放，点右上角在浏览器打开。<div class="player-dl"><button class="ghost-btn" id="pfVideo">下载视频</button>${item.cover ? '<button class="ghost-btn" id="pfCover">保存封面</button>' : ''}</div>`;
      const pfv = $('#pfVideo');
      if (pfv) pfv.onclick = () => enqueueDownload(item, 'video');
      const pfc = $('#pfCover');
      if (pfc) pfc.onclick = () => enqueueDownload(item, 'image');
    } else {
      stage.innerHTML = '<div class="empty" style="color:#aeb7c4"><h3>这个平台需要跳转</h3><p>在浏览器中打开原视频。</p></div>';
      $('#playerFoot').innerHTML = '该平台没有可直接嵌入的播放器。';
    }
    $('#playerMask').classList.remove('hidden');
    document.body.classList.add('player-open');
  }
  function closePlayer() {
    const stage = $('#playerStage');
    if (stage) stage.innerHTML = '';
    $('#playerMask').classList.add('hidden');
    document.body.classList.remove('player-open');
    state.playing = null;
  }

  /* ---------- 下载 ---------- */
  const DL_STATUS = { 1: 'pending', 2: 'running', 4: 'paused', 8: 'done', 16: 'failed' };
  const DL_LABEL = { pending: '等待中', running: '下载中', paused: '已暂停', done: '已完成', failed: '失败' };
  const DL_REASON = {
    1: '等待网络', 2: '等待 Wi-Fi', 3: '等待网络（漫游）', 4: '排队等待 Wi-Fi',
    1001: '未知错误', 1002: '文件错误', 1003: '服务器返回异常', 1004: '网络数据错误',
    1005: '重定向过多', 1006: '存储空间不足', 1007: '存储不可用', 1008: '无法续传', 1009: '文件已存在'
  };
  let dlTimer = 0;
  function fmtBytes(n) {
    n = Number(n) || 0;
    if (n >= 1024 * 1024 * 1024) return (n / 1024 / 1024 / 1024).toFixed(2) + ' GB';
    if (n >= 1024 * 1024) return (n / 1024 / 1024).toFixed(1) + ' MB';
    if (n >= 1024) return Math.round(n / 1024) + ' KB';
    return n + ' B';
  }
  function safeName(s) {
    return String(s || '').replace(/[\\/:*?"<>|\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 66);
  }
  function extOf(url, fallback) {
    const m = /\.([a-z0-9]{2,5})(?:[?#]|$)/i.exec(String(url || ''));
    if (m) {
      const e = m[1].toLowerCase();
      if (['mp4', 'm4v', 'webm', 'mov', 'flv', 'jpg', 'jpeg', 'png', 'webp', 'gif'].includes(e)) return '.' + e;
    }
    return fallback || '.mp4';
  }
  function hiResImage(item) {
    if (!item) return '';
    const direct = String(item.full || item.original || item.hd || '').trim();
    if (direct) return direct;
    const raw = String(item.cover || '').trim();
    if (!raw) return '';
    if (item.platform === 'bilibili') return raw.replace(/@[^/]*$/, '');
    if (item.platform === 'weibo') return raw.replace(/\/(orj360|orj480|orj960|mw690|thumb150|bmiddle|small|square)\//i, '/large/');
    return raw;
  }
  function decodeMediaUrl(s) {
    return String(s || '')
      .replace(/\\u002F/gi, '/').replace(/\\u0026/gi, '&').replace(/\\\//g, '/')
      .replace(/&amp;/g, '&').replace(/\\u003D/gi, '=').trim();
  }
  async function fetchText(url, referer, platform) {
    const headers = {
      Accept: 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
      'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.7'
    };
    if (referer) headers.Referer = referer;
    const cookie = window.ZY_NATIVE && window.ZY_NATIVE.cookieHeader ? window.ZY_NATIVE.cookieHeader(platform || '') : '';
    if (cookie) headers.Cookie = cookie;
    const res = await fetch(url, { headers });
    const text = await res.text();
    if (!res.ok) throw new Error(`页面返回 ${res.status}`);
    return text;
  }
  async function resolveBilibili(item) {
    const bv = bvidOf(item);
    if (!bv) throw new Error('没有识别到 B 站 BV 号');
    const common = `&buvid3=${encodeURIComponent(BILI_BUVID)}`;
    const view = await (await fetch(`https://api.bilibili.com/x/web-interface/view?bvid=${encodeURIComponent(bv)}${common}`, {
      headers: { Referer: 'https://www.bilibili.com/video/' + bv, Accept: 'application/json' }
    })).json();
    if (!view || view.code !== 0 || !view.data || !view.data.cid) throw new Error('B 站视频信息读取失败');
    const cid = view.data.cid;
    const play = await (await fetch(`https://api.bilibili.com/x/player/playurl?bvid=${encodeURIComponent(bv)}&cid=${cid}&qn=80&fnval=1&fourk=1${common}`, {
      headers: { Referer: 'https://www.bilibili.com/video/' + bv, Accept: 'application/json' }
    })).json();
    const durl = play && play.data && play.data.durl;
    if (!durl || !durl[0] || !durl[0].url) throw new Error('B 站没有返回可下载的合并流');
    const qn = Number(play.data.quality) || 64;
    const quality = qn >= 112 ? '1080P+' : qn >= 80 ? '1080P' : qn >= 64 ? '720P' : qn >= 32 ? '480P' : '流畅';
    return {
      url: durl[0].url,
      referer: 'https://www.bilibili.com/video/' + bv,
      cookie: '',
      mime: 'video/mp4',
      ext: '.mp4',
      quality
    };
  }
  function pickVideoUrl(html, platform) {
    const patterns = [
      /"playAddr"\s*:\s*"([^"]+)"/i,
      /"play_addr"\s*:\s*\{[^}]*?"url_list"\s*:\s*\[\s*"([^"]+)"/i,
      /"stream_url"\s*:\s*"([^"]+)"/i,
      /"video_url"\s*:\s*"([^"]+)"/i,
      /"video_versions"\s*:\s*\[\s*\{[^}]*?"url"\s*:\s*"([^"]+)"/i,
      /<video[^>]+src=["']([^"']+)["']/i,
      /https?:\\?\/\\?\/[^"'\s]+?\.mp4[^"'\s]*/i
    ];
    for (const re of patterns) {
      const m = re.exec(html || '');
      if (m && m[1]) return decodeMediaUrl(m[1]);
    }
    if (platform === 'weibo') {
      const m = /(https?:\\?\/\\?\/[^"']+?\.mp4[^"']*)/i.exec(html || '');
      if (m) return decodeMediaUrl(m[1]);
    }
    return '';
  }
  async function resolveWeibo(item) {
    const mid = String(item.id || '').replace(/^weibo:/, '');
    if (!mid) throw new Error('没有识别到微博视频 ID');
    const api = `https://weibo.com/ajax/statuses/show?id=${encodeURIComponent(mid)}&locale=zh-CN`;
    const res = await fetch(api, { headers: { Referer: 'https://weibo.com/', Accept: 'application/json' } });
    const j = await res.json();
    const mi = (j && j.page_info && j.page_info.media_info) || {};
    const direct = mi.mp4_720p_mp4 || mi.mp4_hd_url || mi.stream_url_hd || mi.stream_url || mi.mp4_sd_url;
    if (!direct) throw new Error('微博这条内容没有返回视频直链');
    return {
      url: decodeMediaUrl(direct), referer: 'https://weibo.com/',
      cookie: window.ZY_NATIVE.cookieHeader ? window.ZY_NATIVE.cookieHeader('weibo') : '',
      mime: 'video/mp4', ext: '.mp4', quality: '720P'
    };
  }
  async function resolvePageVideo(item) {
    const p = item.platform;
    const referer = p === 'weibo' ? 'https://weibo.com/' : p === 'douyin' ? 'https://www.douyin.com/' : 'https://www.instagram.com/';
    const candidates = [item.url];
    if (p === 'douyin') {
      const id = String(item.id || '').replace(/^douyin:/, '');
      if (id) candidates.unshift('https://www.iesdouyin.com/share/video/' + encodeURIComponent(id) + '/');
    }
    let last = '';
    for (const url of candidates.filter(Boolean)) {
      try {
        const html = await fetchText(url, referer, p);
        const direct = pickVideoUrl(html, p);
        if (direct) {
          return {
            url: direct, referer, cookie: window.ZY_NATIVE.cookieHeader ? window.ZY_NATIVE.cookieHeader(p) : '',
            mime: 'video/mp4', ext: '.mp4', quality: ''
          };
        }
        last = '页面里没有找到视频直链';
      } catch (e) { last = e.message || String(e); }
    }
    throw new Error(last || '没有解析到视频直链');
  }
  async function resolveYouTube(item) {
    const id = ytIdOf(item);
    if (!id) throw new Error('没有识别到 YouTube 视频 ID');
    const body = {
      context: { client: { clientName: 'ANDROID', clientVersion: '19.09.37', androidSdkVersion: 30, hl: 'en', gl: 'US' } },
      videoId: id, contentCheckOk: true, racyCheckOk: true
    };
    const res = await fetch('https://www.youtube.com/youtubei/v1/player?key=AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': 'com.google.android.youtube/19.09.37 (Linux; U; Android 11) gzip' },
      body: JSON.stringify(body)
    });
    const j = await res.json();
    const mux = ((j.streamingData && j.streamingData.formats) || [])
      .filter((f) => f.url && /video\/mp4/i.test(f.mimeType || ''))
      .sort((a, b) => (Number(b.height) || 0) - (Number(a.height) || 0))[0];
    if (!mux) throw new Error('YouTube 没有返回可直接保存的合并流');
    return { url: mux.url, referer: 'https://www.youtube.com/', cookie: '', mime: 'video/mp4', ext: '.mp4', quality: mux.qualityLabel || '' };
  }
  async function resolveDownload(item, kind) {
    if (kind === 'image') {
      const url = hiResImage(item);
      if (!url) throw new Error('这条内容没有封面图');
      return { url, referer: item.url || '', cookie: '', mime: 'image/jpeg', ext: extOf(url, '.jpg'), quality: '高清' };
    }
    if (item.platform === 'bilibili') return resolveBilibili(item);
    if (item.platform === 'youtube') return resolveYouTube(item);
    if (item.platform === 'weibo') return resolveWeibo(item);
    if (['douyin', 'instagram'].includes(item.platform)) return resolvePageVideo(item);
    throw new Error('这个平台暂不支持下载');
  }
  function persistDownloads() {
    state.downloads = state.downloads.slice(0, 120);
    LS.set('zy-downloads', state.downloads);
  }
  async function enqueueDownload(item, kind) {
    if (!window.ZY_NATIVE || !window.ZY_NATIVE.download) { toast('当前环境不支持下载，请在 ZYNOVA 应用内打开'); return; }
    const k = kind === 'image' ? 'image' : 'video';
    toast(k === 'image' ? '正在保存原图…' : '正在解析视频地址…');
    try {
      const info = await resolveDownload(item, k);
      const base = safeName(item.title || 'ZYNOVA');
      const suffix = k === 'image' ? ' 图片' : (info.quality ? ' ' + info.quality : '');
      const filename = `[${Date.now().toString(36)}] ${base}${suffix}${info.ext}`;
      const r = window.ZY_NATIVE.download(info.url, filename, info.referer || item.url || '', info.cookie || '', info.mime || '');
      if (!r || r.error || !r.id) throw new Error((r && r.error) || '系统下载器没有返回任务 ID');
      const rec = {
        id: String(r.id), kind: k, title: item.title || filename, cover: item.cover || '',
        platform: item.platform || '', source: item, file: r.path || filename,
        status: 'pending', downloaded: 0, total: 0, created: Date.now(), mime: info.mime || '', quality: info.quality || ''
      };
      state.downloads = [rec, ...state.downloads.filter((x) => x.id !== rec.id)];
      persistDownloads();
      renderDownloads();
      toast(k === 'image' ? '原图已保存 / 已打开下载' : (window.__ZYNOVA_PWA__ ? '已打开原视频页 · 在平台内缓存或分享保存' : '视频已加入下载 · 可在下载页查看'));
      refreshDownloads();
    } catch (e) {
      if (item.platform === 'youtube') {
        try { window.ZY_NATIVE.openExternal(item.url); } catch (err) {}
        toast('YouTube 直链受签名保护，已打开原页');
      } else {
        toast(e && e.message ? e.message : '下载失败');
      }
    }
  }
  function refreshDownloads() {
    clearTimeout(dlTimer);
    const active = state.downloads.filter((d) => d.id && !['done', 'failed'].includes(d.status));
    if (!active.length) return;
    let changed = false;
    active.forEach((d) => {
      const info = window.ZY_NATIVE && window.ZY_NATIVE.downloadInfo ? window.ZY_NATIVE.downloadInfo(d.id) : { status: -1 };
      const st = DL_STATUS[info.status] || 'pending';
      if (st !== d.status) { d.status = st; changed = true; }
      if (Number(info.downloaded) !== Number(d.downloaded)) { d.downloaded = Number(info.downloaded) || 0; changed = true; }
      if (Number(info.total) !== Number(d.total)) { d.total = Number(info.total) || 0; changed = true; }
      if (info.reason != null) d.reason = Number(info.reason) || 0;
      if (info.mime) d.mime = info.mime;
      if (info.localUri) d.localUri = info.localUri;
    });
    if (changed) {
      persistDownloads();
      if (state.view === 'downloads') renderDownloads();
    }
    if (state.downloads.some((d) => d.id && !['done', 'failed'].includes(d.status))) {
      dlTimer = setTimeout(refreshDownloads, 1400);
    }
  }
  function downloadCard(rec) {
    const el = document.createElement('article');
    el.className = 'dl-card ' + rec.status;
    const pct = rec.total > 0 ? Math.min(100, Math.round(rec.downloaded / rec.total * 100)) : (rec.status === 'done' ? 100 : 0);
    const cover = rec.cover
      ? `<img loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="" src="${esc(rec.cover)}">`
      : '<span class="dl-fallback">↓</span>';
    const actions = [];
    if (rec.status === 'running' || rec.status === 'pending') actions.push('<button class="ghost-btn" data-dl-cancel>取消</button>');
    if (rec.status === 'done') actions.push('<button class="ghost-btn accent-ghost" data-dl-open>打开</button>');
    if (rec.status === 'failed') actions.push('<button class="ghost-btn" data-dl-retry>重试</button>');
    el.innerHTML = `
      <div class="dl-thumb">${cover}<i class="dot ${rec.platform === 'bilibili' ? 'bili' : rec.platform === 'youtube' ? 'yt' : rec.platform === 'weibo' ? 'wb' : rec.platform === 'douyin' ? 'dy' : 'ig'}"></i></div>
      <div class="dl-main">
        <div class="dl-title">${esc(rec.title)}</div>
        <div class="dl-meta">${esc(PLATFORM_SHORT[rec.platform] || '媒体')} · ${esc(DL_LABEL[rec.status] || '处理中')}${rec.quality ? ' · ' + esc(rec.quality) : ''}${rec.status === 'failed' && rec.reason ? ' · ' + esc(DL_REASON[rec.reason] || ('错误 ' + rec.reason)) : ''}${rec.total > 0 ? ` · ${fmtBytes(rec.downloaded)} / ${fmtBytes(rec.total)}` : ''}</div>
        <div class="dl-progress"><i style="width:${pct}%"></i></div>
        <div class="dl-actions">${actions.join('')}<button class="dl-remove" data-dl-remove aria-label="移除记录">×</button></div>
      </div>`;
    const img = $('img', el);
    if (img) img.onerror = () => { img.remove(); };
    const cancel = $('[data-dl-cancel]', el);
    if (cancel) cancel.onclick = () => {
      window.ZY_NATIVE.cancelDownload(rec.id);
      state.downloads = state.downloads.filter((x) => x.id !== rec.id);
      persistDownloads(); renderDownloads();
    };
    const open = $('[data-dl-open]', el);
    if (open) open.onclick = () => window.ZY_NATIVE.openDownload(rec.id, rec.mime || (rec.kind === 'image' ? 'image/*' : 'video/*'));
    const retry = $('[data-dl-retry]', el);
    if (retry) retry.onclick = () => enqueueDownload(rec.source || { title: rec.title, cover: rec.cover, platform: rec.platform }, rec.kind);
    const rm = $('[data-dl-remove]', el);
    if (rm) rm.onclick = () => { state.downloads = state.downloads.filter((x) => x.id !== rec.id); persistDownloads(); renderDownloads(); };
    return el;
  }
  function renderDownloads() {
    const box = $('#dlList');
    if (!box) return;
    const all = state.downloads;
    const list = all.filter((d) => state.dlFilter === 'all' || (state.dlFilter === 'active' ? !['done', 'failed'].includes(d.status) : d.kind === state.dlFilter));
    $('#dlCount').textContent = String(all.length);
    $('#dlPath').textContent = window.ZY_NATIVE && window.ZY_NATIVE.downloadsDir ? window.ZY_NATIVE.downloadsDir() : 'Downloads/ZYNOVA';
    $('#dlEmpty').classList.toggle('hidden', list.length > 0);
    box.innerHTML = '';
    list.forEach((d) => box.appendChild(downloadCard(d)));
  }

  /* ---------- 设置 ---------- */
  const LOGIN_PLATFORMS = ['weibo', 'douyin', 'instagram'];
  function updateLoginRow(p) {
    const row = document.querySelector(`[data-account="${p}"]`);
    if (!row) return;
    const st = state.logins[p] || { loggedIn: false, cookieCount: 0, account: '' };
    const text = document.getElementById('acct-' + p);
    const btn = row.querySelector('[data-account-btn]');
    row.classList.toggle('logged', !!st.loggedIn);
    if (text) {
      text.textContent = st.loggedIn
        ? `已登录${st.account ? ' · ID ' + st.account : ''}`
        : '未登录 · 登录后可搜站内视频';
    }
    if (btn) {
      btn.textContent = st.loggedIn ? '退出' : '登录';
      btn.classList.toggle('on', !!st.loggedIn);
    }
  }
  function refreshLogins() {
    LOGIN_PLATFORMS.forEach((p) => {
      state.logins[p] = window.ZY_NATIVE && window.ZY_NATIVE.loginStatus
        ? window.ZY_NATIVE.loginStatus(p)
        : { loggedIn: false, cookieCount: 0, account: '' };
      updateLoginRow(p);
    });
  }
  function renderSettings() {
    $('#historyCount').textContent = `${state.recent.length} 条`;
    $('#favSummary').textContent = `${state.favs.length} 条`;
    const sel = $('#defaultPlatform');
    if (sel) sel.value = state.platform;
    const info = window.ZY_NATIVE.info();
    $('#buildInfo').textContent = `${info.platform || 'android'} · ${info.version || '4.1.1'}`;
    $$('#themeSeg button').forEach((b) => b.classList.toggle('on', b.dataset.theme === state.theme));
    refreshLogins();
  }
  async function netTest() {
    const el = $('#netStatus');
    el.textContent = '正在测试…';
    const t0 = Date.now();
    try {
      const res = await fetch('https://www.bilibili.com', { headers: { Accept: 'text/html' } });
      el.textContent = res.ok ? `连通正常 · ${Date.now() - t0}ms` : `返回 ${res.status} · ${Date.now() - t0}ms`;
    } catch (e) {
      el.textContent = '连接失败，请检查网络';
    }
  }

  /* ---------- 事件绑定 ---------- */
  function bind() {
    applyTheme(state.theme, true);
    renderRecent();
    renderHomeArtists();
    renderFeatured();
    renderRec(true);
    setTimeout(() => { if (state.view === 'home' && !state.rec.items.length) loadRec(true); }, 500);
    renderWatch();
    renderPlatformStatus();
    renderGenChips();
    renderCompanyOptions();
    updatePlatformChips();
    renderSettings();
    renderFavs();
    renderMedia();
    renderDownloads();
    renderResults();
    updateTabIndicator(state.view);
    const tabbarEl = $('#tabbar');
    if (tabbarEl && window.ResizeObserver) {
      new ResizeObserver(() => updateTabIndicator(state.view, true)).observe(tabbarEl);
    }
    window.addEventListener('resize', () => updateTabIndicator(state.view, true));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => updateTabIndicator(state.view, true));
    setTimeout(() => updateTabIndicator(state.view, true), 80);

    $$('.tab').forEach((b) => b.onclick = () => { haptic(5); setView(b.dataset.tab); });
    $('#btnSettings').onclick = () => setView('settings');
    $$('#mediaSeg button').forEach((b) => {
      b.onclick = () => { haptic(4); state.mediaMode = b.dataset.media || 'images'; renderMedia(); };
    });
    $('#mediaGoSearch').onclick = () => setView('search');
    $$('#dlFilters .f-chip').forEach((b) => {
      b.onclick = () => {
        state.dlFilter = b.dataset.dlfilter || 'all';
        $$('#dlFilters .f-chip').forEach((x) => x.classList.toggle('on', x === b));
        renderDownloads();
      };
    });
    $('#dlGoSearch').onclick = () => setView('search');
    $('#dlClear').onclick = () => {
      const active = state.downloads.filter((d) => !['done', 'failed'].includes(d.status));
      state.downloads = active;
      persistDownloads();
      renderDownloads();
      toast('已清理完成记录');
    };
    $('#imageClose').onclick = closeImage;
    $('#imageMask').onclick = (e) => { if (e.target === $('#imageMask')) closeImage(); };
    $('#imageSave').onclick = () => { if (state.imageItem) enqueueDownload(state.imageItem, 'image'); };
    $('#btnTheme').onclick = () => { haptic(5); applyTheme(state.theme === 'dark' ? 'light' : 'dark'); };
    $('#btnShuffle').onclick = () => { haptic(4); state.homeSeed += 1; renderHomeArtists(); };
    $('#recShuffle').onclick = () => {
      haptic(4);
      loadRec(true);
    };
    $$('#recFilters .f-chip').forEach((b) => {
      b.onclick = () => {
        haptic(4);
        state.rec.suffix = b.dataset.suffix || '';
        $$('#recFilters .f-chip').forEach((x) => x.classList.toggle('on', x === b));
        loadRec(true);
      };
    });
    $('#btnSearchBack').onclick = () => setView('home');
    $('#idolCompany').onchange = (e) => { state.company = e.target.value; renderIdols(); };
    let scrollTick = 0;
    const onScroll = () => {
      if (scrollTick) return;
      scrollTick = requestAnimationFrame(() => {
        scrollTick = 0;
        const y = window.scrollY || 0;
        $('#appbar').classList.toggle('scrolled', y > 4);
        document.body.classList.toggle('scrolled', y > 4);
        if (y > 8) hideSuggest();
        document.body.classList.add('scrolling');
        clearTimeout(onScroll._t);
        onScroll._t = setTimeout(() => document.body.classList.remove('scrolling'), 140);
        const top = $('#backTop');
        if (top) top.classList.toggle('hidden', y < 720);
        const now = Date.now();
        if (state.view === 'home' && y > 120 && now - (onScroll._bottomAt || 0) > 240) {
          onScroll._bottomAt = now;
          if (y + window.innerHeight > document.documentElement.scrollHeight - 760) {
            if (!state.rec.loading && Date.now() - (state.rec.lastAt || 0) > 7000) loadRec(false);
          }
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', hideSuggest);
    $('#backTop').onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
    const clearWatchBtn = $('#btnClearWatch');
    if (clearWatchBtn) clearWatchBtn.onclick = () => { state.watch = []; LS.set('zy-watch', []); renderWatch(); toast('已清空继续看'); };

    ['homeQ', 'searchQ', 'idolQ'].forEach((id) => {
      const input = $('#' + id);
      if (!input) return;
      input.addEventListener('focus', () => { if (id !== 'idolQ') showSuggest(input); });
      input.addEventListener('input', () => {
        const map = { homeQ: '#homeClear', searchQ: '#searchClear', idolQ: '#idolClear' };
        syncClear('#' + id, map[id]);
        if (id === 'idolQ') renderIdols();
        else showSuggest(input);
      });
      input.addEventListener('blur', () => { if (id !== 'idolQ') setTimeout(hideSuggest, 150); });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); hideSuggest(); if (id === 'idolQ') renderIdols(); else doSearch(input.value); }
      });
    });
    const suggestPanel = $('#suggestPanel');
    if (suggestPanel) suggestPanel.addEventListener('pointerdown', (e) => e.preventDefault());
    document.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('#suggestPanel') && !e.target.closest('.search-box')) hideSuggest();
    }, true);
    $('#homeClear').onclick = () => { $('#homeQ').value = ''; syncClear('#homeQ', '#homeClear'); };
    $('#searchClear').onclick = () => { $('#searchQ').value = ''; syncClear('#searchQ', '#searchClear'); };
    $('#idolClear').onclick = () => { $('#idolQ').value = ''; syncClear('#idolQ', '#idolClear'); renderIdols(); };
    $('#homeGo').onclick = () => doSearch($('#homeQ').value);
    $('#searchGo').onclick = () => doSearch($('#searchQ').value);

    $$('#homePlatforms .p-chip').forEach((b) => {
      b.onclick = () => {
        haptic(4);
        state.platform = b.dataset.platform;
        LS.set('zy-platform', state.platform);
        updatePlatformChips();
      };
    });
    $$('#searchPlatforms .f-chip').forEach((b) => {
      b.onclick = () => {
        state.platform = b.dataset.platform;
        LS.set('zy-platform', state.platform);
        updatePlatformChips();
        if (state.query) doSearch(state.query);
      };
    });
    // 类型筛选：默认收起，点“类型”再展开，避免搜索页堆两排筛选
    const typeBox = $('#searchTypes');
    const typeToggle = $('#typeToggle');
    const quickTypes = ['stage', 'fancam', 'practice', 'mv', 'variety'];
    const allTypes = [{ id: 'all', name: '全部' }, ...quickTypes.map((id) => TYPES.find((t) => t.id === id)).filter(Boolean)];
    if (!allTypes.some((t) => t.id === state.type)) state.type = 'all';
    typeBox.innerHTML = allTypes.map((t) => `<button class="f-chip ${t.id === state.type ? 'on' : ''}" data-type="${t.id}">${esc(t.id === 'all' ? '全部' : (t.short || t.name))}</button>`).join('');
    const syncTypeToggle = () => {
      if (!typeToggle) return;
      const current = allTypes.find((t) => t.id === state.type);
      const active = state.type !== 'all';
      typeToggle.textContent = active ? `类型 · ${current ? (current.short || current.name) : state.type}` : '类型';
      typeToggle.classList.toggle('on', active);
    };
    syncTypeToggle();
    if (typeToggle) {
      typeToggle.onclick = () => {
        haptic(4);
        const open = typeBox.classList.toggle('open');
        typeToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      };
    }
    $$('#searchTypes .f-chip').forEach((b) => {
      b.onclick = () => {
        state.type = b.dataset.type;
        $$('#searchTypes .f-chip').forEach((x) => x.classList.toggle('on', x === b));
        syncTypeToggle();
        typeBox.classList.remove('open');
        if (typeToggle) typeToggle.setAttribute('aria-expanded', 'false');
        if (state.query) doSearch(state.query);
      };
    });

    $$('#idolGenders .f-chip').forEach((b) => {
      b.onclick = () => {
        state.gender = b.dataset.gender;
        $$('#idolGenders .f-chip').forEach((x) => x.classList.toggle('on', x === b));
        renderIdols();
      };
    });
    $('#sheetClose').onclick = closeSheet;
    $('#sheetMask').onclick = (e) => { if (e.target === $('#sheetMask')) closeSheet(); };
    $('#playerClose').onclick = closePlayer;
    $('#playerExternal').onclick = () => {
      if (state.playing) window.ZY_NATIVE.openExternal(state.playing.url);
    };

    $('#themeSeg').onclick = (e) => { const b = e.target.closest('button'); if (b) applyTheme(b.dataset.theme); };
    $('#defaultPlatform').onchange = (e) => { state.platform = e.target.value; LS.set('zy-platform', state.platform); updatePlatformChips(); };
    $('#btnClearHistory').onclick = () => { state.recent = []; LS.set('zy-recent', []); renderRecent(); renderSettings(); toast('搜索历史已清空'); };
    $('#btnClearFavs').onclick = () => { state.favs = []; LS.set('zy-favs', []); renderFavs(); renderSettings(); toast('收藏已清空'); };
    $$('[data-account-btn]').forEach((btn) => {
      btn.onclick = () => {
        const p = btn.dataset.accountBtn;
        const st = state.logins[p];
        if (st && st.loggedIn) {
          if (window.ZY_NATIVE.logout) window.ZY_NATIVE.logout(p);
          setTimeout(() => { refreshLogins(); toast(`已退出${PLATFORM_NAME[p]}`); }, 350);
          return;
        }
        if (window.ZY_NATIVE && window.ZY_NATIVE.login) {
          window.ZY_NATIVE.login(p);
        } else {
          toast('请在安卓应用内登录');
        }
      };
    });
    $('#btnNetTest').onclick = netTest;
    $('#favGoSearch').onclick = () => setView('search');

    $('#homeSearchBox').addEventListener('focusin', () => $('#homeSearchBox').classList.add('focus'));
    $('#homeSearchBox').addEventListener('focusout', () => $('#homeSearchBox').classList.remove('focus'));
  }

  window.__platformLoginSaved = function (platform, count) {
    if (!platform) return;
    state.logins[platform] = window.ZY_NATIVE.loginStatus(platform);
    updateLoginRow(platform);
    toast(`已保存${PLATFORM_NAME[platform] || platform}登录`);
    if (state.view === 'settings') renderSettings();
  };

  window.mobileBack = function () {
    if ($('#imageMask') && !$('#imageMask').classList.contains('hidden')) { closeImage(); return true; }
    if (!$('#playerMask').classList.contains('hidden')) { closePlayer(); return true; }
    if (!$('#sheetMask').classList.contains('hidden')) { closeSheet(); return true; }
    if (state.view !== 'home') { setView('home'); return true; }
    return false;
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
})();

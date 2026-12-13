/* ZYNOVA PWA — 独立窗口手感与安装提示 */
(function () {
  'use strict';

  const standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;
  document.documentElement.classList.toggle('pwa-standalone', !!standalone);

  if ('serviceWorker' in navigator) {
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (refreshing) return;
      refreshing = true;
      location.reload();
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).then(function (registration) {
        registration.update().catch(function () {});
        if (registration.waiting) registration.waiting.postMessage('SKIP_WAITING');
      }).catch(function () {});
    });
  }

  function showInstallTip() {
    if (standalone || document.querySelector('.pwa-tip')) return;
    if (!/iPhone|iPad|iPod/i.test(navigator.userAgent)) return;
    if (sessionStorage.getItem('zy-pwa-tip') === '1') return;
    sessionStorage.setItem('zy-pwa-tip', '1');

    const tip = document.createElement('div');
    tip.className = 'pwa-tip';
    tip.innerHTML = '<div class="pwa-tip-copy"><b>安装 ZYNOVA</b><span>点 Safari 底部「分享」→「添加到主屏幕」</span></div><button class="pwa-tip-close" aria-label="关闭">×</button>';
    document.body.appendChild(tip);
    requestAnimationFrame(function () { tip.classList.add('show'); });

    const close = function () {
      tip.classList.remove('show');
      setTimeout(function () { tip.remove(); }, 220);
    };
    tip.querySelector('.pwa-tip-close').addEventListener('click', close);
    setTimeout(close, 9000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(showInstallTip, 1600); });
  } else {
    setTimeout(showInstallTip, 1600);
  }
})();

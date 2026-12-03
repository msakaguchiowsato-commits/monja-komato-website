/* MONJA KOMATO mobile CTA test / 2026-11.
 * Set START_AT to the actual launch date/time (JST) before deployment.
 * Existing delegated GA4 handlers send the click events. Do NOT send clicks here.
 */
(() => {
  'use strict';
  const START_AT = '2026-11-30T00:00:00+09:00'; // CHANGE BEFORE RELEASE
  const DURATION_DAYS = 28;
  const KEY = 'komato_mobile_sticky_ab_v1';
  const STORES = {
    nakameguro: { ja: '中目黒', ko: '나카메구로', walkJa: '中目黒駅 徒歩2分', walkKo: '나카메구로역 도보 2분', phone: '03-6452-2345', rcd: '13286293' },
    'higashi-gotanda': { ja: '東五反田', ko: '히가시고탄다', walkJa: '五反田駅 徒歩2分', walkKo: '고탄다역 도보 2분', phone: '03-6277-3390', rcd: '13302209' },
    'nishi-gotanda': { ja: '西五反田', ko: '니시고탄다', walkJa: '五反田駅 徒歩5分', walkKo: '고탄다역 도보 5분', phone: '03-6417-3302', rcd: '13318684' }
  };

  // Use one assignment across Japanese / Korean pages on the same origin.
  function readAssignment() {
    try {
      const value = localStorage.getItem(KEY);
      if (value === 'A' || value === 'B') return value;
    } catch (_) {}
    const cookie = document.cookie.match(/(?:^|;\s*)komato_ab_variant=([AB])(?:;|$)/);
    if (cookie) return cookie[1];
    const b = new Uint32Array(1);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(b);
    else b[0] = Math.floor(Math.random() * 0x100000000);
    const variant = b[0] % 2 === 0 ? 'A' : 'B';
    try { localStorage.setItem(KEY, variant); } catch (_) {}
    document.cookie = `komato_ab_variant=${variant};path=/;max-age=31536000;SameSite=Lax;Secure`;
    return variant;
  }

  const variant = readAssignment();
  window.KOMATO_AB_VARIANT = variant;
  document.documentElement.dataset.komatoAbVariant = variant;

  const path = location.pathname;
  const ko = /^\/ko(?:\/|$)/.test(path);
  const lang = ko ? 'ko' : 'ja';
  const storeMatch = path.match(/\/(?:ko\/)?stores\/(nakameguro|higashi-gotanda|nishi-gotanda)(?:\/|\/index\.html|$)/);
  const storeId = storeMatch ? storeMatch[1] : null;
  const homeOrMenu = /^\/(?:ko\/)?(?:index\.html|menu\.html|monja_komato_menu_final\.html)?$/.test(path);
  const now = Date.now();
  const start = Date.parse(START_AT);
  const end = start + DURATION_DAYS * 86400000;
  const active = Number.isFinite(start) && now >= start && now < end;
  const mobile = matchMedia('(max-width: 900px)');
  if (variant !== 'B' || !active || !mobile.matches || (!storeId && !homeOrMenu)) return;

  const strings = ko ? {
    phone: '전화하기', book: '온라인 예약', phoneLabel: '전화할 매장을 선택', bookLabel: '예약할 매장을 선택',
    provider: '타베로그', choose: '매장 선택', close: '닫기'
  } : {
    phone: '電話する', book: 'WEB予約', phoneLabel: '電話する店舗を選択', bookLabel: '予約する店舗を選択',
    provider: '食べログ', choose: '店舗を選択', close: '閉じる'
  };
  const order = ['nakameguro', 'higashi-gotanda', 'nishi-gotanda'];
  const displayName = id => STORES[id][lang];
  const urlFor = (id, action) => action === 'phone'
    ? `tel:${STORES[id].phone}`
        : ko
    ? (storeId ? '#ko-reserve' : `/ko/stores/${id}/#ko-reserve`)
    : `https://yoyaku-tabelog.com/yoyaku/net_booking_form/index?rcd=${STORES[id].rcd}`;
  const makeAnchor = (id, action, smallOverride) => {
    const a = document.createElement('a');
    a.className = `komato-ab-action komato-ab-${action}`;
    a.href = urlFor(id, action);
    if (action === 'book') { a.target = '_blank'; a.rel = 'noopener'; }
    const title = document.createElement('span');
    title.className = 'komato-ab-action-title';
    title.textContent = action === 'phone' ? strings.phone : strings.book;
    const sub = document.createElement('small');
    sub.textContent = smallOverride || `${displayName(id)}${action === 'book' ? ` · ${strings.provider}` : ''}`;
    a.append(title, sub);
    return a;
  };

  const css = document.createElement('style');
  css.textContent = `
    @media (max-width:900px) {
      html[data-komato-ab-variant="B"] .mobile-sticky,
      html[data-komato-ab-variant="B"] .mobile-reservation-bar { display:none!important; }
      body.komato-ab-active { padding-bottom:calc(84px + env(safe-area-inset-bottom, 0px))!important; }
      .komato-ab-sticky { box-sizing:border-box; position:fixed; z-index:10000; left:0; right:0; bottom:0;
        background:#fff; border-top:1px solid #e7e7e7; box-shadow:0 -3px 16px rgba(0,0,0,.12);
        padding:9px 12px calc(9px + env(safe-area-inset-bottom, 0px)); font-family:inherit; }
      .komato-ab-row { display:grid; grid-template-columns:1fr 1fr; gap:9px; max-width:620px; margin:auto; }
      .komato-ab-action { box-sizing:border-box; display:flex; align-items:center; justify-content:center; flex-direction:column;
        min-height:52px; padding:6px 7px; border-radius:10px; line-height:1.2; text-decoration:none!important; font-size:15px;
        font-weight:700; text-align:center; cursor:pointer; border:2px solid transparent; }
      .komato-ab-action small { margin-top:4px; font-size:10px; font-weight:500; letter-spacing:0; }
      .komato-ab-phone { border-color:#23834f; background:#fff; color:#23834f!important; }
      .komato-ab-book { background:#b52b35; border-color:#b52b35; color:#fff!important; }
      .komato-ab-action:focus-visible,.komato-ab-choice:focus-visible,.komato-ab-close:focus-visible { outline:3px solid #1b72d0; outline-offset:2px; }
      .komato-ab-trigger { appearance:none; width:100%; font-family:inherit; }
      .komato-ab-panel[hidden] {display:none!important;}
      .komato-ab-panel { position:absolute; bottom:100%; left:10px; right:10px; max-width:620px; margin:0 auto 8px;
        background:#fff; border:1px solid #ddd; border-radius:14px; box-shadow:0 -5px 30px rgba(0,0,0,.18);
        padding:12px; color:#222; }
      .komato-ab-panel-head { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:8px; font-weight:700; font-size:15px; }
      .komato-ab-close { border:0; border-radius:8px; background:#f1f1f1; padding:6px 10px; color:#222; font-size:14px; }
      .komato-ab-choices { display:grid; gap:7px; }
      .komato-ab-choice { display:block; border:1px solid #ddd; border-radius:9px; padding:10px 12px; text-decoration:none!important; color:#222!important; background:#fff; }
      .komato-ab-choice strong { display:block; font-size:15px; }
      .komato-ab-choice small { display:block; margin-top:3px; font-size:11px; color:#555; }
    }
    @media (min-width:901px) { .komato-ab-sticky {display:none!important;} }
  `;
  document.head.appendChild(css);

  const root = document.createElement('nav');
  root.className = 'komato-ab-sticky';
  root.setAttribute('aria-label', ko ? '모바일 예약 및 전화' : '電話・WEB予約');
  const row = document.createElement('div');
  row.className = 'komato-ab-row';
  root.appendChild(row);
  if (storeId) {
    row.append(makeAnchor(storeId, 'phone'), makeAnchor(storeId, 'book'));
  } else {
    const panel = document.createElement('div');
    panel.className = 'komato-ab-panel';
    panel.hidden = true;
    const heading = document.createElement('div');
    heading.className = 'komato-ab-panel-head';
    const headingText = document.createElement('span');
    const close = document.createElement('button');
    close.type = 'button'; close.className = 'komato-ab-close'; close.textContent = strings.close;
    heading.append(headingText, close);
    const choices = document.createElement('div'); choices.className = 'komato-ab-choices';
    panel.append(heading, choices); root.append(panel);
    let currentTrigger = null;
    const hide = () => {panel.hidden = true; if (currentTrigger) currentTrigger.setAttribute('aria-expanded', 'false');};
    const show = (action, trigger) => {
      if (!panel.hidden && currentTrigger === trigger) { hide(); return; }
      currentTrigger = trigger;
      headingText.textContent = action === 'phone' ? strings.phoneLabel : strings.bookLabel;
      choices.replaceChildren();
      order.forEach(id => {
        const a = document.createElement('a'); a.className = 'komato-ab-choice';
        a.href = urlFor(id, action);
        if (action === 'book') {a.target = '_blank'; a.rel = 'noopener';}
        const strong = document.createElement('strong'); strong.textContent = displayName(id);
        const small = document.createElement('small');
        small.textContent = ko ? STORES[id].walkKo : STORES[id].walkJa;
        a.append(strong, small); choices.append(a);
      });
      panel.hidden = false;
      root.querySelectorAll('.komato-ab-trigger').forEach(x => x.setAttribute('aria-expanded', String(x === trigger)));
      choices.querySelector('a')?.focus();
    };
    for (const action of ['phone', 'book']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `komato-ab-action komato-ab-${action} komato-ab-trigger`;
      button.setAttribute('aria-haspopup', 'true'); button.setAttribute('aria-expanded', 'false');
      const title = document.createElement('span'); title.className = 'komato-ab-action-title';
      title.textContent = action === 'phone' ? strings.phone : strings.book;
      const subtitle = document.createElement('small'); subtitle.textContent = strings.choose;
      button.append(title, subtitle);
      button.addEventListener('click', () => show(action, button)); row.append(button);
    }
    close.addEventListener('click', () => {hide(); currentTrigger?.focus();});
    document.addEventListener('pointerdown', e => {if (!root.contains(e.target)) hide();});
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !panel.hidden) {hide(); currentTrigger?.focus();}
    });
  }
  document.body.appendChild(root);
  document.body.classList.add('komato-ab-active');
  // Click events bubble to the existing per-page GA4 listener. No duplicate event sent here.
})();

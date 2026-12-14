/* MONJA KOMATO Korean reservation selector / 2026-12-03.
 * Renders a Korean date/people/time selector into [data-ko-reserve] placeholders
 * on Korean store pages. The outbound link opens the Tabelog booking form
 * step 2 via Google Translate (Korean UI) with the chosen values.
 * Measurement: sends GA4 reservation_click itself (the existing per-page
 * delegated handler only matches yoyaku.tabelog.com, so no double count).
 */
(() => {
  'use strict';
  const STORES = {
    nakameguro: {
      jaName: '中目黒', koName: '나카메구로', rcd: '13286293', maxPeople: 11,
      hours: { weekday: [[17 * 60, 23 * 60]], weekend: [[14 * 60, 23 * 60]] }
    },
    'higashi-gotanda': {
      jaName: '東五反田', koName: '히가시고탄다', rcd: '13302209', maxPeople: 25,
      hours: { weekday: [[17 * 60, 25 * 60]], weekend: [[17 * 60, 25 * 60]] }
    },
    'nishi-gotanda': {
      jaName: '西五反田', koName: '니시고탄다', rcd: '13318684', maxPeople: 18,
      hours: { weekday: [[11 * 60 + 30, 13 * 60], [17 * 60, 21 * 60]], weekend: [[12 * 60, 21 * 60]] }
    }
  };
  const pad = n => String(n).padStart(2, '0');
  const fmtTime = mins => `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
  const paramTime = mins => `${pad(Math.floor(mins / 60))}${pad(mins % 60)}`;
  const nowJst = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }));
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const minDate = iso(nowJst);
  const maxD = new Date(nowJst.getFullYear(), nowJst.getMonth() + 3, 0);
  const maxDate = iso(maxD);
  const css = document.createElement('style');
  css.textContent = `
    .ko-reserve { box-sizing:border-box; max-width:620px; margin:18px auto; padding:16px;
      border:1px solid #e3e3e3; border-radius:14px; background:#fff; color:#222; }
    .ko-reserve h3 { margin:0 0 4px; font-size:18px; }
    .ko-reserve p { margin:0 0 12px; font-size:13px; color:#555; line-height:1.6; }
    .ko-reserve label { display:block; font-size:13px; font-weight:700; margin:10px 0 5px; }
    .ko-reserve select, .ko-reserve input[type="date"] { box-sizing:border-box; width:100%;
      padding:10px; font-size:16px; border:1px solid #ccc; border-radius:9px; background:#fff; color:#222; }
    .ko-reserve a.ko-reserve-btn { display:block; margin-top:14px; padding:13px; text-align:center;
      background:#b52b35; color:#fff!important; font-weight:700; font-size:16px; border-radius:10px;
      text-decoration:none!important; }
    .ko-reserve small { display:block; margin-top:10px; font-size:11px; color:#777; line-height:1.6; }
  `;
  document.head.appendChild(css);
  document.querySelectorAll('[data-ko-reserve]').forEach(box => {
    const id = box.getAttribute('data-ko-reserve');
    const s = STORES[id];
    if (!s) return;
    box.classList.add('ko-reserve');
    box.innerHTML = `
      <h3>${s.koName} 온라인 예약</h3>
      <p>방문 날짜, 인원 수, 시간을 선택해 주세요. 한국어로 표시되는 예약 화면으로 이동합니다.</p>
      <label>방문 날짜</label>
      <input type="date" min="${minDate}" max="${maxDate}" value="${minDate}">
      <label>인원 수</label>
      <select class="ko-reserve-people"></select>
      <label>시간</label>
      <select class="ko-reserve-time"></select>
      <a class="ko-reserve-btn" href="#" target="_blank" rel="noopener">예약하기</a>
      <small>선택한 시간대가 만석인 경우 예약할 수 없습니다. 인원이 많은 경우 전화로 문의해 주세요.</small>`;
    const dateEl = box.querySelector('input[type="date"]');
    const peopleEl = box.querySelector('.ko-reserve-people');
    const timeEl = box.querySelector('.ko-reserve-time');
    const btn = box.querySelector('.ko-reserve-btn');
    for (let i = 1; i <= s.maxPeople; i++) {
      const o = document.createElement('option');
      o.value = i; o.textContent = `${i}명`;
      if (i === 2) o.selected = true;
      peopleEl.appendChild(o);
    }
    const rebuildTimes = () => {
      // Keep the visitor's chosen time across date changes (2026-12-14 fix:
      // previously every date change reset the time to 19:00). If the chosen
      // time is not offered on the new date (e.g. weekday/weekend hours
      // differ), fall back to the nearest offered time; first load uses 19:00.
      const prev = timeEl.value;
      const target = prev
        ? Number(prev.slice(0, 2)) * 60 + Number(prev.slice(2))
        : 19 * 60;
      const d = new Date(`${dateEl.value}T12:00:00+09:00`);
      const day = d.getDay();
      const ranges = (day === 0 || day === 6) ? s.hours.weekend : s.hours.weekday;
      const values = [];
      ranges.forEach(([from, to]) => {
        for (let m = from; m <= to; m += 15) values.push(m);
      });
      let chosen = values[0];
      let best = Infinity;
      values.forEach(m => {
        const diff = Math.abs(m - target);
        if (diff < best) { best = diff; chosen = m; }
      });
      timeEl.innerHTML = '';
      values.forEach(m => {
        const o = document.createElement('option');
        o.value = paramTime(m); o.textContent = fmtTime(m);
        if (m === chosen) o.selected = true;
        timeEl.appendChild(o);
      });
      update();
    };
    const update = () => {
      const v = (dateEl.value || minDate).replace(/-/g, '');
      btn.href = `https://yoyaku-tabelog-com.translate.goog/yoyaku/net_booking_form/new?member=${peopleEl.value}&rcd=${s.rcd}&visit_date=${v}&visit_time=${timeEl.value}&_x_tr_sl=ja&_x_tr_tl=ko&_x_tr_hl=ko`;
    };
    dateEl.addEventListener('change', rebuildTimes);
    peopleEl.addEventListener('change', update);
    timeEl.addEventListener('change', update);
    btn.addEventListener('click', () => {
      if (typeof gtag !== 'function') return;
      gtag('event', 'reservation_click', {
        link_url: btn.href,
        link_text: '예약하기',
        destination_store: s.jaName,
        page_language: 'ko',
        store_name: s.jaName,
        reservation_provider: 'tabelog',
        booking_route: 'ko_translated',
        ab_variant: window.KOMATO_AB_VARIANT || 'A',
        cta_location: 'ko_selector',
        ad_platform: (function () { try { return sessionStorage.getItem('komato_ad_platform') || 'none'; } catch (e) { return 'none'; } })(),
        ad_campaign: (function () { try { return sessionStorage.getItem('komato_ad_campaign') || ''; } catch (e) { return ''; } })(),
        transport_type: 'beacon'
      });
    });
    rebuildTimes();
  });
})();

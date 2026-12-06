// ============================================================
// tier_preview.js — 會員等級視覺稿（假資料）
// Mock-up only: the tier and the ledger unlocks live in this
// device's localStorage under one preview key. Nothing is paid
// for and nothing is written to Firestore. The real version
// needs sign-in and protected entitlement data first.
// ============================================================

const TIER_PREVIEW_KEY = 'clsp_tier_preview';
const TIER_HOLDER_NAME = '小明';           // sample name until sign-in exists
const DAY_MS = 24 * 60 * 60 * 1000;

const TIER_META = {
  free:   { label: '免費版', member: '免費版',   en: 'FREE',   short: 'FREE', icon: 'receipt_long' },
  silver: { label: '一般卡', member: '一般卡',   en: 'SILVER', short: 'LV.N', icon: 'confirmation_number' },
  gold:   { label: '金卡',   member: '金卡會員', en: 'GOLD',   short: 'LV.G', icon: 'workspace_premium' },
  black:  { label: '黑卡',   member: '黑卡會員', en: 'BLACK',  short: 'LV.B', icon: 'diamond' },
};

// ── Preview state ───────────────────────────────────────────
function tierLoad() {
  try {
    const s = JSON.parse(localStorage.getItem(TIER_PREVIEW_KEY)) || {};
    return { tier: s.tier || 'free', basicCards: Array.isArray(s.basicCards) ? s.basicCards : [] };
  } catch (_) {
    return { tier: 'free', basicCards: [] };
  }
}
function tierSave(state) { localStorage.setItem(TIER_PREVIEW_KEY, JSON.stringify(state)); }

// A pretend gold card bought a week ago, so the countdown looks lived-in
function tierGoldDates() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const bought = new Date(today.getTime() - 7 * DAY_MS);
  const expiry = new Date(bought.getTime() + 30 * DAY_MS);
  return { expiry, daysLeft: Math.round((expiry - today) / DAY_MS) };
}
function tierFmtDate(d) {
  const dt = d instanceof Date ? d : new Date(d);
  return `${dt.getFullYear()}/${String(dt.getMonth() + 1).padStart(2, '0')}/${String(dt.getDate()).padStart(2, '0')}`;
}

// Where a ledger's unlock comes from: its own 一般卡 first, then the holder's personal card
function tierLedgerUnlock(pid, state = tierLoad()) {
  const card = state.basicCards.find(c => c.pid === pid);
  if (card) return { by: 'silver', date: card.date };
  if (state.tier === 'gold' || state.tier === 'black') return { by: state.tier };
  return null;
}

// ── Pieces ──────────────────────────────────────────────────
// Mini card. The regular size carries its short code (FREE / LV.N / LV.G / LV.B);
// the xs swatch beside chip text is too small for letters.
function tierMini(tier, xs) {
  const code = xs ? '' : TIER_META[tier].short;
  return `<span class="tier-mini${xs ? ' is-xs' : ''}" data-tier="${tier}" aria-hidden="true">${code}</span>`;
}

// Emblems are drawn as SVG so a light band can sweep across the shape itself.
// Each copy needs its own gradient/clip ids, hence the running counter.
let tierSvgSeq = 0;

function tierShineDefs(id) {
  return `
    <linearGradient id="${id}-shine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#fff" stop-opacity="0.95"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>`;
}
function tierShineRect(id) {
  return `<rect class="tier-shine" x="-1.5" y="-4" width="4.5" height="32" fill="url(#${id}-shine)"/>`;
}

// Black: a faceted black diamond with platinum light on the crown
function tierDiamondSVG(id) {
  const outline = 'M6 3h12l4 5.5L12 21.5 2 8.5z';
  return `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <defs>${tierShineDefs(id)}<clipPath id="${id}-clip"><path d="${outline}"/></clipPath></defs>
      <g clip-path="url(#${id}-clip)">
        <path d="M6 3L2 8.5h7z" fill="#2c2d33"/>
        <path d="M6 3h6L9 8.5z" fill="#62656c"/>
        <path d="M12 3l3 5.5H9z" fill="#d3d6db"/>
        <path d="M12 3h6l-3 5.5z" fill="#83868d"/>
        <path d="M18 3l4 5.5h-7z" fill="#3b3c42"/>
        <path d="M2 8.5h7l3 13z" fill="#16171a"/>
        <path d="M9 8.5h6l-3 13z" fill="#4d4f56"/>
        <path d="M15 8.5h7l-10 13z" fill="#0b0b0d"/>
        ${tierShineRect(id)}
      </g>
      <path d="M2 8.5h20M6 3l3 5.5L12 3l3 5.5L18 3M9 8.5l3 13 3-13" fill="none" stroke="rgba(255,255,255,0.32)" stroke-width="0.5" stroke-linejoin="round"/>
      <path d="${outline}" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="0.8" stroke-linejoin="round"/>
    </svg>`;
}

// Gold: a medal with a bronze ribbon and an engraved star
function tierMedalSVG(id) {
  const strapL = 'M6 1.5h4.5L13 9H8.5z';
  const strapR = 'M13.5 1.5H18L15.5 9H11z';
  const star = 'M12 12l.74 1.99 2.11.08-1.66 1.32.57 2.04L12 16.25l-1.76 1.18.57-2.04-1.66-1.32 2.11-.08z';
  return `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        ${tierShineDefs(id)}
        <linearGradient id="${id}-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#8a6526"/>
          <stop offset="0.35" stop-color="#f6dd9b"/>
          <stop offset="0.6" stop-color="#c89a46"/>
          <stop offset="0.8" stop-color="#fbe7b0"/>
          <stop offset="1" stop-color="#a57a30"/>
        </linearGradient>
        <clipPath id="${id}-clip">
          <path d="${strapL}"/><path d="${strapR}"/><circle cx="12" cy="15" r="6.5"/>
        </clipPath>
      </defs>
      <g clip-path="url(#${id}-clip)">
        <path d="${strapL}" fill="#7a5520"/>
        <path d="${strapR}" fill="#a3772f"/>
        <circle cx="12" cy="15" r="6.5" fill="url(#${id}-gold)"/>
        <circle cx="12" cy="15" r="4.9" fill="none" stroke="rgba(92,62,16,0.45)" stroke-width="0.8"/>
        <path d="${star}" fill="#6b4a14"/>
        ${tierShineRect(id)}
      </g>
      <circle cx="12" cy="15" r="6.2" fill="none" stroke="rgba(255,246,214,0.75)" stroke-width="0.6"/>
    </svg>`;
}

function tierBadgeSVG(tier) {
  const id = `tier-svg-${++tierSvgSeq}`;
  if (tier === 'black') return tierDiamondSVG(id);
  if (tier === 'gold')  return tierMedalSVG(id);
  return '';
}

function tierApplyAvatar(el, tier) {
  if (!el) return;
  const changed = el.dataset.tier !== tier;
  el.dataset.tier = tier;
  const badge = el.querySelector('.tier-avatar-badge');
  // Redraw only when the tier changes (or the slot is empty) so the sweep keeps its rhythm
  if (badge && (changed || !badge.firstElementChild)) badge.innerHTML = tierBadgeSVG(tier);
  const prefix = el.tagName === 'BUTTON' ? '會員中心' : '頭像';
  el.setAttribute('aria-label', `${prefix}（${TIER_META[tier].member}）`);
}

function tierCardHTML(tier) {
  const m = TIER_META[tier];
  let sub, endLabel, endValue;
  if (tier === 'gold') {
    sub = '金卡 VIP';
    endLabel = '有效期限';
    endValue = tierFmtDate(tierGoldDates().expiry);
  } else if (tier === 'black') {
    sub = '黑卡 VVIP';
    endLabel = '期限';
    endValue = '無期限';
  } else {
    sub = '免費版';
    endLabel = '分帳功能';
    endValue = '永久免費';
  }
  return `
    <div class="tier-card is-shining is-entering" data-tier="${tier}" role="img"
         aria-label="${m.label}，持卡人${TIER_HOLDER_NAME}，${endLabel}${endValue}">
      <div class="tier-card-top">
        <div>
          <p class="tier-card-brand">ClearSplit</p>
          <p class="tier-card-name">${m.en}</p>
          <p class="tier-card-sub">${sub}</p>
        </div>
        <div class="tier-seal"><span class="material-symbols-outlined">${m.icon}</span></div>
      </div>
      <div class="tier-chip"></div>
      <div class="tier-card-bottom">
        <div>
          <p class="tier-card-label">持卡人</p>
          <p class="tier-card-value">${TIER_HOLDER_NAME}</p>
        </div>
        <div class="text-right">
          <p class="tier-card-label">${endLabel}</p>
          <p class="tier-card-value is-num">${endValue}</p>
        </div>
      </div>
    </div>`;
}

function tierBenefits(tier) {
  if (tier === 'gold') {
    const { expiry } = tierGoldDates();
    return [
      ['auto_awesome', '你加入的帳本自動開通', `${tierFmtDate(expiry)} 前加入或建立的帳本，全團都能用進階功能。`],
      ['payments', '單次付款，不會自動續約', '到期後想再用，再買一次就好。'],
    ];
  }
  if (tier === 'black') {
    return [
      ['auto_awesome', '你加入的帳本自動開通', '沒有期限，全團都能用進階功能。'],
      ['science', '新功能搶先體驗', '新功能會先開放給黑卡，第一次使用會有教學。'],
    ];
  }
  return [
    ['groups', '分帳、結算、退款都免費', '記帳、均分、按份數分攤、結算，都不用錢。'],
    ['table_view', '匯出 Excel 明細', '帳目明細可以匯出成表格。'],
    ['lock_open', '想用進階功能？', '一般卡 NT$29 開通一本帳本；金卡 NT$69，30 天內加入的帳本都開通。'],
  ];
}

// ── 會員中心 page ───────────────────────────────────────────────
function renderMeScreen() {
  const state = tierLoad();
  const tier  = state.tier;

  tierApplyAvatar(document.getElementById('me-avatar'), tier);
  document.getElementById('me-tier-chip').innerHTML = `${tierMini(tier, true)}${TIER_META[tier].member}`;

  let hint = '還沒有會員卡。分帳功能都免費。';
  if (tier === 'gold') {
    const { expiry, daysLeft } = tierGoldDates();
    hint = `還有 ${daysLeft} 天到期（${tierFmtDate(expiry)}）`;
  } else if (tier === 'black') {
    hint = '沒有期限';
  }
  document.getElementById('me-tier-hint').textContent = hint;

  document.getElementById('me-card-slot').innerHTML = tierCardHTML(tier);
  document.getElementById('me-benefits').innerHTML = tierBenefits(tier).map(([icon, title, desc]) => `
    <div class="tier-benefit">
      <div class="tier-benefit-icon" aria-hidden="true"><span class="material-symbols-outlined">${icon}</span></div>
      <div>
        <p class="tier-benefit-title font-headline">${title}</p>
        <p class="tier-benefit-desc font-body">${desc}</p>
      </div>
    </div>`).join('');

  // 我的一般卡
  const projects = getAllProjects();
  const list = document.getElementById('me-basic-list');
  if (!state.basicCards.length) {
    list.innerHTML = `<div class="tier-empty font-body">還沒有一般卡。在帳本的「設定」裡，可以用一般卡開通那一本。</div>`;
  } else {
    list.innerHTML = state.basicCards.map(c => {
      const p = projects.find(x => x.id === c.pid);
      return `
        <div class="tier-row">
          ${tierMini('silver')}
          <div class="min-w-0 flex-1">
            <p class="tier-row-title font-headline truncate">${p ? esc(p.name) : '（已刪除的帳本）'}</p>
            <p class="tier-row-meta font-body">${tierFmtDate(c.date)} 開通・全團可用</p>
          </div>
        </div>`;
    }).join('');
  }

  // Preview toolbox
  document.querySelectorAll('#me-preview-tier button').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.tier === tier));
  });
  const ledgers = document.getElementById('me-preview-ledgers');
  ledgers.innerHTML = projects.length
    ? projects.map(p => {
        const on = state.basicCards.some(c => c.pid === p.id);
        return `
          <div class="tier-switch-row">
            <span class="txt-md font-body clr-surface truncate">${esc(p.name)}</span>
            <button type="button" class="tier-switch" role="switch" aria-checked="${on}"
                    aria-label="${esc(p.name)} 用一般卡開通" data-pid="${p.id}"></button>
          </div>`;
      }).join('')
    : `<p class="txt-sm clr-muted font-label">首頁還沒有帳本，先建一本再回來試。</p>`;
}

function tierToggleBasic(pid, on) {
  const state = tierLoad();
  state.basicCards = state.basicCards.filter(c => c.pid !== pid);
  if (on) state.basicCards.push({ pid, date: new Date().toISOString() });
  tierSave(state);
}

// ── Compare sheet ───────────────────────────────────────────
let tierCompareReturnFocus = null;

function openTierCompare() {
  const rows = [
    ['free',   '免費版', 'NT$0',      '分帳、結算、退款、匯出 Excel 明細。'],
    ['silver', '一般卡', 'NT$29／本',  '開通一本帳本，全團都能用進階功能。適合一個月只出遊一兩次。'],
    ['gold',   '金卡',   'NT$69／30 天', '30 天內你加入的帳本都自動開通。單次付款，不會自動續約。'],
    ['black',  '黑卡',   '尚未開放',   '你加入的帳本都自動開通，沒有期限，還能搶先體驗新功能。'],
  ];
  const features = [
    ['summarize', '旅行報表（含結算摘要）'],
    ['donut_large', '分類統計'],
    ['history', '修改紀錄'],
  ];
  document.getElementById('tier-compare-body').innerHTML = `
    <p class="txt-md clr-muted font-body" style="line-height:1.6;">分帳、結算、退款永遠免費。進階功能以「帳本」為單位開通，一本開通後全團都能用。</p>
    <div class="mt-2">
      ${rows.map(([t, name, price, desc]) => `
        <div class="tier-compare-item">
          ${tierMini(t)}
          <div class="min-w-0 flex-1">
            <div class="flex items-baseline justify-between gap-3">
              <p class="tier-compare-name font-headline">${name}</p>
              <p class="tier-compare-price font-headline">${price}</p>
            </div>
            <p class="tier-compare-desc font-body">${desc}</p>
          </div>
        </div>`).join('')}
    </div>
    <h4 class="section-label font-label mt-5 mb-3">開通後可以用</h4>
    <div class="flex flex-col gap-3">
      ${features.map(([icon, name]) => `
        <div class="tier-compare-feature font-body">
          <span class="material-symbols-outlined" aria-hidden="true">${icon}</span>
          <span class="flex-1">${name}</span>
          <span class="tier-soon font-label">製作中</span>
        </div>`).join('')}
      <div class="tier-compare-feature font-body">
        <span class="material-symbols-outlined" aria-hidden="true">science</span>
        <span class="flex-1">新功能搶先體驗</span>
        <span class="tier-pill font-label" style="padding:1px 8px 1px 4px;">${tierMini('black', true)}黑卡</span>
      </div>
    </div>
    <p class="txt-sm clr-muted font-label mt-6 text-center">付款功能還沒開放</p>`;

  tierCompareReturnFocus = document.activeElement;
  document.getElementById('modal-tier-compare').classList.remove('hidden');
  document.getElementById('btn-tier-compare-close').focus();
}

function closeTierCompare() {
  document.getElementById('modal-tier-compare').classList.add('hidden');
  if (tierCompareReturnFocus && tierCompareReturnFocus.focus) tierCompareReturnFocus.focus();
}

// ── Decorations on existing screens ─────────────────────────
function tierUnlockText(u) {
  if (u.by === 'silver') return `由一般卡開通・${tierFmtDate(u.date)}`;
  if (u.by === 'gold')   return `由你的金卡開通（${tierFmtDate(tierGoldDates().expiry)} 前加入的帳本）`;
  return '由你的黑卡開通';
}

function tierDecorateHome() {
  const state = tierLoad();
  tierApplyAvatar(document.getElementById('btn-open-me'), state.tier);
  document.querySelectorAll('#home-project-list .project-card').forEach(card => {
    const u = tierLedgerUnlock(card.dataset.pid, state);
    const title = card.querySelector('.project-card-title');
    if (!tierShowLedgerTag(u) || !title) return;
    // Title on the left, a small silver tag on the right of its first line
    const row = document.createElement('div');
    row.className = 'flex items-start justify-between gap-3';
    title.replaceWith(row);
    title.classList.add('min-w-0');
    row.append(title);
    // Shows the code only (no tag = free ledger); screen readers get the words
    row.insertAdjacentHTML('beforeend',
      `<span class="tier-tag font-label" data-tier="silver"><span aria-hidden="true">${TIER_META.silver.short}</span><span class="sr-only">已用一般卡開通</span></span>`);
  });
}

// Your own gold or black card unlocks every ledger you join, so tagging each
// one adds nothing. Only a ledger unlocked by its own 一般卡 gets a tag.
function tierShowLedgerTag(u) {
  return !!u && u.by === 'silver';
}

function tierDecorateDetail(pid) {
  const strip = document.getElementById('detail-tier-strip');
  if (!strip) return;
  const u = tierLedgerUnlock(pid);
  if (!tierShowLedgerTag(u)) { strip.classList.add('hidden'); strip.innerHTML = ''; return; }
  strip.innerHTML = `<span class="tier-pill font-label">${tierMini(u.by, true)}已開通進階功能・${TIER_META[u.by].label}</span>`;
  strip.classList.remove('hidden');
}

function tierDecorateSettings(pid) {
  const box = document.getElementById('settings-tier-section');
  if (!box) return;
  const u = tierLedgerUnlock(pid);
  const head = `
    <div class="flex items-center justify-between mb-4">
      <h3 class="section-label font-label">進階功能</h3>
      <span class="tier-soon font-label">視覺稿</span>
    </div>`;
  if (u) {
    box.innerHTML = `${head}
      <div class="tier-row">
        ${tierMini(u.by)}
        <div class="min-w-0 flex-1">
          <p class="tier-row-title font-headline">這本帳本已開通</p>
          <p class="tier-row-meta font-body">${tierUnlockText(u)}</p>
        </div>
        <span class="material-symbols-outlined clr-primary" style="font-variation-settings:'FILL' 1;" aria-hidden="true">verified</span>
      </div>
      <p class="txt-sm clr-muted font-label mt-3">全團都能用旅行報表、分類統計、修改紀錄（製作中）。</p>`;
    return;
  }
  box.innerHTML = `${head}
    <div class="tier-row">
      ${tierMini('free')}
      <div class="min-w-0 flex-1">
        <p class="tier-row-title font-headline">這本帳本還沒開通</p>
        <p class="tier-row-meta font-body">分帳、結算、退款都免費</p>
      </div>
    </div>
    <div class="flex gap-3 mt-4">
      <button type="button" id="btn-tier-unlock-ledger"
        class="nm-btn-secondary flex-1 py-3 rounded-2xl font-headline clr-surface flex items-center justify-center gap-2">
        ${tierMini('silver', true)}用一般卡開通・NT$29
      </button>
      <button type="button" id="btn-tier-settings-compare"
        class="nm-btn-secondary py-3 px-4 rounded-2xl font-label font-semibold txt-md clr-surface">
        各卡差在哪
      </button>
    </div>`;
  document.getElementById('btn-tier-unlock-ledger').addEventListener('click', () => {
    tierToggleBasic(pid, true);
    tierDecorateSettings(pid);
    tierDecorateDetail(pid);
    showToast('預覽：已開通，沒有真的付款');
  });
  document.getElementById('btn-tier-settings-compare').addEventListener('click', openTierCompare);
}

// ── Hook into the existing renderers ────────────────────────
// Top-level function declarations in script.js are global bindings, so
// replacing them here also changes every call made from inside script.js.
(function tierWrapRenderers() {
  const origHome = renderHomeScreen;
  renderHomeScreen = function () { origHome.apply(this, arguments); tierDecorateHome(); };

  const origDetail = renderProjectDetail;
  renderProjectDetail = function (pid) { origDetail.apply(this, arguments); tierDecorateDetail(pid); };

  const origSettings = renderSettings;
  renderSettings = function (pid) { origSettings.apply(this, arguments); tierDecorateSettings(pid); };
})();

// ── Events ──────────────────────────────────────────────────
document.getElementById('btn-open-me').addEventListener('click', () => {
  renderMeScreen();
  showScreen('screen-me');
});
document.getElementById('btn-me-back').addEventListener('click', () => {
  renderHomeScreen();
  showScreen('screen-home');
});
document.getElementById('btn-me-compare').addEventListener('click', openTierCompare);
document.getElementById('btn-tier-compare-close').addEventListener('click', closeTierCompare);
document.getElementById('modal-tier-compare').addEventListener('click', e => {
  if (e.target.id === 'modal-tier-compare') closeTierCompare();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !document.getElementById('modal-tier-compare').classList.contains('hidden')) closeTierCompare();
});
document.getElementById('me-preview-tier').addEventListener('click', e => {
  const btn = e.target.closest('button[data-tier]');
  if (!btn) return;
  const state = tierLoad();
  state.tier = btn.dataset.tier;
  tierSave(state);
  renderMeScreen();
});
document.getElementById('me-preview-ledgers').addEventListener('click', e => {
  const sw = e.target.closest('.tier-switch');
  if (!sw) return;
  tierToggleBasic(sw.dataset.pid, sw.getAttribute('aria-checked') !== 'true');
  renderMeScreen();
});

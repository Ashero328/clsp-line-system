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
  free:   { label: '免費版', member: '免費版',   en: 'FREE',   icon: 'receipt_long' },
  silver: { label: '一般卡', member: '一般卡',   en: 'SILVER', icon: 'confirmation_number' },
  gold:   { label: '金卡',   member: '金卡會員', en: 'GOLD',   icon: 'workspace_premium' },
  black:  { label: '黑卡',   member: '黑卡會員', en: 'BLACK',  icon: 'diamond' },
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
function tierMini(tier, xs) {
  return `<span class="tier-mini${xs ? ' is-xs' : ''}" data-tier="${tier}" aria-hidden="true"></span>`;
}

function tierApplyAvatar(el, tier) {
  if (!el) return;
  el.dataset.tier = tier;
  const badgeIcon = el.querySelector('.tier-avatar-badge .material-symbols-outlined');
  if (badgeIcon) badgeIcon.textContent = TIER_META[tier].icon;
  const prefix = el.tagName === 'BUTTON' ? '我的' : '頭像';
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
    sub = '黑卡 VVIP・親友限定';
    endLabel = '期限';
    endValue = '無期限';
  } else {
    sub = '免費版';
    endLabel = '分帳功能';
    endValue = '永久免費';
  }
  return `
    <div class="tier-card is-shining" data-tier="${tier}" role="img"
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
      ['favorite', '親友限定', '只送不賣，由 ClearSplit 親自邀請。'],
    ];
  }
  return [
    ['groups', '分帳、結算、退款都免費', '記帳、均分、按份數分攤、結算，都不用錢。'],
    ['table_view', '匯出 Excel 明細', '帳目明細可以匯出成表格。'],
    ['lock_open', '想用進階功能？', '一般卡 NT$29 開通一本帳本；金卡 NT$69，30 天內加入的帳本都開通。'],
  ];
}

// ── 我的 page ───────────────────────────────────────────────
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
    hint = '親友限定・沒有期限';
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
    ['black',  '黑卡',   '只送不賣',   '你加入的帳本都自動開通，沒有期限，還能搶先體驗新功能。親友限定。'],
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
    const badge = card.querySelector('.project-card-badge');
    if (!u || !badge) return;
    badge.insertAdjacentHTML('afterend',
      `<span class="tier-pill font-label" style="margin-top:8px;align-self:flex-start;">${tierMini(u.by, true)}已開通</span>`);
  });
}

function tierDecorateDetail(pid) {
  const strip = document.getElementById('detail-tier-strip');
  if (!strip) return;
  const u = tierLedgerUnlock(pid);
  if (!u) { strip.classList.add('hidden'); strip.innerHTML = ''; return; }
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

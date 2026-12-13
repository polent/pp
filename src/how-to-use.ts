import './styles/main.css';
import { HOW_TO_USE_COPY } from './data/i18n';
import { loadState, saveState, STORAGE_KEY, type Lang } from './engine/state';
import { initPwaUpdates } from './pwa/register';
import { hydrateIcons } from './ui/icons';

const LANG_ACTIVE_CLASS =
  'min-h-6 px-gutter-sm py-1 rounded-full font-label text-label-sm bg-light-primary text-light-on-primary transition-colors duration-state-change';
const LANG_INACTIVE_CLASS =
  'min-h-6 px-gutter-sm py-1 rounded-full font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change';

function setText(selector: string, value: string): void {
  const el = document.querySelector<HTMLElement>(selector);
  if (el) el.textContent = value;
}

function applyLang(lang: Lang, persist: boolean): void {
  const safeLang: Lang = lang === 'de' ? 'de' : 'en';
  const c = HOW_TO_USE_COPY[safeLang];
  document.documentElement.lang = safeLang;
  document.title = c.pageTitle;
  document.getElementById('group-lang')?.setAttribute('aria-label', c.langGroup);

  setText('#lbl-back', c.back);
  setText('#lbl-title', c.title);
  setText('#sec-buttons', c.secButtons);
  setText('#btn-a-title', c.btnA[0]);
  setText('#btn-a-desc', c.btnA[1]);
  setText('#btn-b-title', c.btnB[0]);
  setText('#btn-b-desc', c.btnB[1]);
  setText('#btn-c-title', c.btnC[0]);
  setText('#btn-c-desc', c.btnC[1]);
  setText('#sec-icons', c.secIcons);
  setText('#ico-feed-t', c.icons.feed[0]);
  setText('#ico-feed-d', c.icons.feed[1]);
  setText('#ico-play-t', c.icons.play[0]);
  setText('#ico-play-d', c.icons.play[1]);
  setText('#ico-clean-t', c.icons.clean[0]);
  setText('#ico-clean-d', c.icons.clean[1]);
  setText('#ico-med-t', c.icons.med[0]);
  setText('#ico-med-d', c.icons.med[1]);
  setText('#ico-light-t', c.icons.light[0]);
  setText('#ico-light-d', c.icons.light[1]);
  setText('#ico-stat-t', c.icons.stat[0]);
  setText('#ico-stat-d', c.icons.stat[1]);
  setText('#ico-disc-t', c.icons.disc[0]);
  setText('#ico-disc-d', c.icons.disc[1]);
  setText('#sec-life', c.secLife);
  setText('#life-1 span:last-child', c.life[0]);
  setText('#life-2 span:last-child', c.life[1]);
  setText('#life-3 span:last-child', c.life[2]);
  setText('#lbl-local-only', c.localOnly);
  setText('#link-imprint', c.imprint);

  const btnEn = document.getElementById('lang-en');
  const btnDe = document.getElementById('lang-de');
  if (btnEn && btnDe) {
    btnEn.setAttribute('aria-pressed', String(safeLang === 'en'));
    btnDe.setAttribute('aria-pressed', String(safeLang === 'de'));
    if (safeLang === 'en') {
      btnEn.className = LANG_ACTIVE_CLASS;
      btnDe.className = LANG_INACTIVE_CLASS;
    } else {
      btnDe.className = LANG_ACTIVE_CLASS;
      btnEn.className = LANG_INACTIVE_CLASS;
    }
  }

  if (persist) {
    const state = loadState();
    state.lang = safeLang;
    saveState(state);
  }
}

initPwaUpdates();
hydrateIcons();

const initialState = loadState();
applyLang(initialState.lang, false);

document.getElementById('lang-en')?.addEventListener('click', () => applyLang('en', true));
document.getElementById('lang-de')?.addEventListener('click', () => applyLang('de', true));

window.addEventListener('storage', (e) => {
  if (e.key !== STORAGE_KEY) return;
  const latest = loadState();
  applyLang(latest.lang, false);
});

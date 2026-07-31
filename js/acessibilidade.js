let isPanelOpen = false;

let linksHighlighted = false;
let titlesHighlighted = false;

let textSizeLevel = 0;   // 0..3
let lineHeightLevel = 0; // 0..3

let expandButtons = false;

let bigCursorMode = ""; // "", "black", "white"

let contrastMode = "";   // "", "dark", "light"
let lowSaturation = false;
let grayscale = false;

let readingMaskOn = false;
let readingGuideOn = false;

let mouseMoveHandler = null;

const A11Y_STORAGE_KEY = "redi_a11y_prefs_v1";

function getScope() {
  return document.getElementById("a11y-scope");
}

/* =========================================================
   BOTÃO ATIVO (UI)
   ========================================================= */
function setBtnActive(id, active) {
  const el = document.getElementById(id);
  if (!el) return;

  el.classList.toggle("is-active", !!active);
  el.setAttribute("aria-pressed", active ? "true" : "false");
}


function syncActiveButtonsUI() {
  setBtnActive("btn-highlight-links", linksHighlighted);
  setBtnActive("btn-highlight-titles", titlesHighlighted);
  setBtnActive("btn-expandables", expandButtons);

  setBtnActive("btn-contrast-dark", contrastMode === "dark");
  setBtnActive("btn-contrast-light", contrastMode === "light");

  setBtnActive("btn-low-sat", lowSaturation);
  setBtnActive("btn-grayscale", grayscale);

  setBtnActive("btn-reading-mask", readingMaskOn);
  setBtnActive("btn-reading-guide", readingGuideOn);

  setBtnActive("btn-cursor-black", bigCursorMode === "black");
  setBtnActive("btn-cursor-white", bigCursorMode === "white");

  syncSegmentedUI();

}

function setSegmentActive(containerId, index1based) {
  const box = document.getElementById(containerId);
  if (!box) return;

  const btns = box.querySelectorAll(".seg-btn");
  btns.forEach((b, i) => b.classList.toggle("is-active", (i + 1) === index1based));
}

function syncSegmentedUI() {
  // Aumentar texto (1..3) 
  if (textSizeLevel >= 1 && textSizeLevel <= 3) setSegmentActive("aumentar-texto", textSizeLevel);
  else setSegmentActive("aumentar-texto", -1);

  // Altura da linha (1..3)
  if (lineHeightLevel >= 1 && lineHeightLevel <= 3) setSegmentActive("line-height-card", lineHeightLevel);
  else setSegmentActive("line-height-card", -1);
}


/* =========================================================
   PERSISTÊNCIA (localStorage)
   ========================================================= */
function savePrefs() {
  try {
    const prefs = {
      linksHighlighted,
      titlesHighlighted,
      textSizeLevel,
      lineHeightLevel,
      expandButtons,
      contrastMode,
      lowSaturation,
      grayscale,
      bigCursorMode,
      readingMaskOn,
      readingGuideOn
    };

    localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(prefs));
  } catch (e) {}
}


function clearPrefs() {
  try {
    localStorage.removeItem(A11Y_STORAGE_KEY);
  } catch (e) {}
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(A11Y_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

/* Aplica o estado salvo sem “dar toggle” */
function applyPrefs(p) {
  if (!p) return;

  const scope = getScope();
  if (!scope) return;

  // ===== Destaques / Expansíveis =====
  linksHighlighted = !!p.linksHighlighted;
  titlesHighlighted = !!p.titlesHighlighted;
  expandButtons = !!p.expandButtons;

  scope.classList.toggle("a11y-links-highlight", linksHighlighted);
  scope.classList.toggle("a11y-titles-highlight", titlesHighlighted);
  scope.classList.toggle("a11y-expand-buttons", expandButtons);

  // ===== Tamanho do texto =====
  textSizeLevel = Number(p.textSizeLevel || 0);
  scope.classList.remove("a11y-text-1", "a11y-text-2", "a11y-text-3");
  if (textSizeLevel >= 1 && textSizeLevel <= 3) {
    scope.classList.add(`a11y-text-${textSizeLevel}`);
  } else {
    textSizeLevel = 0;
  }

  // ===== Altura da linha =====
  lineHeightLevel = Number(p.lineHeightLevel || 0);
  scope.classList.remove("a11y-line-1", "a11y-line-2", "a11y-line-3");
  if (lineHeightLevel >= 1 && lineHeightLevel <= 3) {
    scope.classList.add(`a11y-line-${lineHeightLevel}`);
  } else {
    lineHeightLevel = 0;
  }

  // ===== Contraste =====
  contrastMode = (p.contrastMode === "dark" || p.contrastMode === "light") ? p.contrastMode : "";
  scope.classList.remove("a11y-contrast-dark", "a11y-contrast-light");
  if (contrastMode) scope.classList.add(`a11y-contrast-${contrastMode}`);

  // ===== Saturação / Cinza =====
  lowSaturation = !!p.lowSaturation;
  grayscale = !!p.grayscale;
  scope.classList.toggle("a11y-low-sat", lowSaturation);
  scope.classList.toggle("a11y-grayscale", grayscale);

// ===== Cursor grande (GLOBAL no <html>) =====
const root = document.documentElement;

const savedCursor = (p.bigCursorMode || p.cursorMode || "");
bigCursorMode = (savedCursor === "black" || savedCursor === "white") ? savedCursor : "";

root.classList.remove("a11y-cursor-black", "a11y-cursor-white");
if (bigCursorMode) {
  root.classList.add(`a11y-cursor-${bigCursorMode}`);
}

  // ===== Máscara / Guia =====
  const mask = document.getElementById("reading-mask");
  const guide = document.getElementById("reading-guide");

  readingMaskOn = !!p.readingMaskOn;
  readingGuideOn = !!p.readingGuideOn;

  if (mask) mask.hidden = !readingMaskOn;
  if (guide) guide.hidden = !readingGuideOn;

  if (readingMaskOn || readingGuideOn) ensureMouseTracking();
  else cleanupMouseTrackingIfUnused();

  syncActiveButtonsUI();
}


/* =========================================================
   PAINEL: abrir/fechar + esconder botão quando aberto
   ========================================================= */
let lastFocusBeforePanel = null;

function toggleAccessibilityPanel() {
  const panel = document.getElementById("accessibility-panel");
  const btn = document.querySelector(".accessibility-button");
  if (!panel) return;

  const willOpen = !panel.classList.contains("open");

  panel.classList.toggle("open");
  isPanelOpen = panel.classList.contains("open");

  document.body.classList.toggle("a11y-panel-open", isPanelOpen);

  if (btn) btn.setAttribute("aria-expanded", isPanelOpen ? "true" : "false");

  if (willOpen) {
    lastFocusBeforePanel = document.activeElement;
    enableTrapFocus();
    setTimeout(focusFirstInPanel, 0);
  } else {
    disableTrapFocus();
    if (lastFocusBeforePanel && typeof lastFocusBeforePanel.focus === "function") {
      lastFocusBeforePanel.focus();
    } else if (btn) {
      btn.focus();
    }
    lastFocusBeforePanel = null;
  }
}

function closeAccessibilityPanel() {
  const panel = document.getElementById("accessibility-panel");
  if (!panel) return;
  if (panel.classList.contains("open")) toggleAccessibilityPanel();
}

/* =========================================================
   AJUSTES DE CONTEÚDO (escopo)
   ========================================================= */
function toggleHighlightLinks() {
  const scope = getScope();
  if (!scope) return;

  scope.classList.toggle("a11y-links-highlight");
  linksHighlighted = scope.classList.contains("a11y-links-highlight");
  savePrefs();
  syncActiveButtonsUI();
}

function toggleHighlightTitles() {
  const scope = getScope();
  if (!scope) return;

  scope.classList.toggle("a11y-titles-highlight");
  titlesHighlighted = scope.classList.contains("a11y-titles-highlight");
  savePrefs();
  syncActiveButtonsUI();
}

function setTextSize(level) {
  const scope = getScope();
  if (!scope) return;

  textSizeLevel = (textSizeLevel === level) ? 0 : level;

  scope.classList.remove("a11y-text-1", "a11y-text-2", "a11y-text-3");
  if (textSizeLevel >= 1 && textSizeLevel <= 3) {
    scope.classList.add(`a11y-text-${textSizeLevel}`);
  }

  savePrefs();
  syncActiveButtonsUI();
}

function setLineHeight(level) {
  const scope = getScope();
  if (!scope) return;

  lineHeightLevel = (lineHeightLevel === level) ? 0 : level;

  scope.classList.remove("a11y-line-1", "a11y-line-2", "a11y-line-3");
  if (lineHeightLevel >= 1 && lineHeightLevel <= 3) {
    scope.classList.add(`a11y-line-${lineHeightLevel}`);
  }

  savePrefs();
  syncActiveButtonsUI();
}

function toggleExpandableButtons() {
  const scope = getScope();
  if (!scope) return;

  scope.classList.toggle("a11y-expand-buttons");
  expandButtons = scope.classList.contains("a11y-expand-buttons");
  savePrefs();
  syncActiveButtonsUI();
}

/* =========================================================
   AJUSTES DE COR (escopo)
   ========================================================= */
function setContrastMode(mode) {
  const scope = getScope();
  if (!scope) return;

  const next = (contrastMode === mode) ? "" : mode;

  scope.classList.remove("a11y-contrast-dark", "a11y-contrast-light");
  contrastMode = next;

  if (contrastMode === "dark") scope.classList.add("a11y-contrast-dark");
  if (contrastMode === "light") scope.classList.add("a11y-contrast-light");

  savePrefs();
  syncActiveButtonsUI();
}

function toggleLowSaturation() {
  const scope = getScope();
  if (!scope) return;

  scope.classList.toggle("a11y-low-sat");
  lowSaturation = scope.classList.contains("a11y-low-sat");
  if (lowSaturation) {
    grayscale = false;
    scope.classList.remove("a11y-grayscale");
  }
  savePrefs();
  syncActiveButtonsUI();
}

function toggleGrayscale() {
  const scope = getScope();
  if (!scope) return;

  scope.classList.toggle("a11y-grayscale");
  grayscale = scope.classList.contains("a11y-grayscale");
  if (grayscale) {
    lowSaturation = false;
    scope.classList.remove("a11y-low-sat");
  }
  savePrefs();
  syncActiveButtonsUI();
}

/* =========================================================
   ORIENTAÇÃO (escopo)
   ========================================================= */
function setBigCursor(mode) {
  const root = document.documentElement; // <html>
  if (!root) return;

  // toggle: clicar no mesmo desliga
  bigCursorMode = (bigCursorMode === mode) ? "" : mode;

  // remove ambos e aplica o escolhido
  root.classList.remove("a11y-cursor-black", "a11y-cursor-white");
  if (bigCursorMode) {
    root.classList.add(`a11y-cursor-${bigCursorMode}`);
  }

  savePrefs();
  syncActiveButtonsUI();
}


function toggleReadingMask() {
  const mask = document.getElementById("reading-mask");
  if (!mask) return;

  readingMaskOn = !readingMaskOn;

  if (readingMaskOn) {
    mask.hidden = false;
    ensureMouseTracking();
  } else {
    mask.hidden = true;
    cleanupMouseTrackingIfUnused();
  }

  savePrefs();
  syncActiveButtonsUI();
}

function toggleReadingGuide() {
  const guide = document.getElementById("reading-guide");
  if (!guide) return;

  readingGuideOn = !readingGuideOn;

  if (readingGuideOn) {
    guide.hidden = false;
    ensureMouseTracking();
  } else {
    guide.hidden = true;
    cleanupMouseTrackingIfUnused();
  }

  savePrefs();
  syncActiveButtonsUI();
}

/* Mouse tracking para máscara/guia */
function ensureMouseTracking() {
  if (mouseMoveHandler) return;

  mouseMoveHandler = (e) => {
    const y = e.clientY;

    const guide = document.getElementById("reading-guide");
    if (readingGuideOn && guide && !guide.hidden) {
      guide.style.top = (y - 2) + "px";
    }

    const mask = document.getElementById("reading-mask");
    if (readingMaskOn && mask && !mask.hidden) {
      const x = e.clientX;
      const w = 560;
      const h = 120;
      const left = Math.max(0, x - (w / 2));
      const top  = Math.max(0, y - (h / 2));

      mask.style.background =
        `linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,.55)) 0 0/100% ${top}px no-repeat,
         linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,.55)) 0 ${top}px/${left}px ${h}px no-repeat,
         linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,.55)) ${left + w}px ${top}px/100% ${h}px no-repeat,
         linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,.55)) 0 ${top + h}px/100% 100% no-repeat`;
    }
  };

  window.addEventListener("mousemove", mouseMoveHandler);
}

function cleanupMouseTrackingIfUnused() {
  if (readingMaskOn || readingGuideOn) return;
  if (!mouseMoveHandler) return;
  window.removeEventListener("mousemove", mouseMoveHandler);
  mouseMoveHandler = null;
}

/* =========================================================
   RESET (escopo)
   ========================================================= */
function resetChanges() {
  const scope = getScope();
  if (scope) {
    scope.classList.remove(
      "a11y-links-highlight",
      "a11y-titles-highlight",
      "a11y-expand-buttons",
      "a11y-text-1","a11y-text-2","a11y-text-3",
      "a11y-line-1","a11y-line-2","a11y-line-3",
      "a11y-contrast-dark","a11y-contrast-light",
      "a11y-low-sat","a11y-grayscale",
      "a11y-cursor-black","a11y-cursor-white"
    );
  }

  linksHighlighted = false;
  titlesHighlighted = false;
  expandButtons = false;
  textSizeLevel = 0;
  lineHeightLevel = 0;

  contrastMode = "";
  lowSaturation = false;
  grayscale = false;

  const mask = document.getElementById("reading-mask");
  const guide = document.getElementById("reading-guide");

  readingMaskOn = false;
  readingGuideOn = false;

  if (mask) mask.hidden = true;
  if (guide) guide.hidden = true;

  document.documentElement.classList.remove("a11y-cursor-black", "a11y-cursor-white");
  bigCursorMode = "";


  cleanupMouseTrackingIfUnused();
  clearPrefs();
  syncActiveButtonsUI();
}

/* =========================================================
   INIT
   ========================================================= */
function initA11y() {
  const prefs = loadPrefs();
  if (prefs) applyPrefs(prefs);
  else syncActiveButtonsUI();

  // ESC fecha o painel
  if (!window.__a11yEscListenerAdded) {
    window.__a11yEscListenerAdded = true;

    document.addEventListener("keydown", function (e) {
      const isEsc = (e.key === "Escape" || e.key === "Esc" || e.keyCode === 27);
      if (!isEsc) return;

      const panel = document.getElementById("accessibility-panel");
      if (!panel || !panel.classList.contains("open")) return;

      e.preventDefault();
      e.stopPropagation();
      closeAccessibilityPanel();
    }, true);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initA11y);
} else {
  initA11y();
}

/* =========================================================
   TRAP FOCUS (Tab preso no painel)
   ========================================================= */
function getFocusableElements(container) {
  if (!container) return [];
  const selectors = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(',');

  return Array.from(container.querySelectorAll(selectors))
    .filter(el => {
      const style = window.getComputedStyle(el);
      return style.display !== "none" && style.visibility !== "hidden" && el.offsetParent !== null;
    });
}

function focusFirstInPanel() {
  const panel = document.getElementById("accessibility-panel");
  if (!panel) return;

  const focusables = getFocusableElements(panel);
  if (focusables.length) {
    focusables[0].focus();
  } else {
    panel.setAttribute("tabindex", "-1");
    panel.focus();
  }
}

function handleTrapFocusKeydown(e) {
  const panel = document.getElementById("accessibility-panel");
  if (!panel || !panel.classList.contains("open")) return;
  if (e.key !== "Tab") return;

  const focusables = getFocusableElements(panel);
  if (!focusables.length) return;

  const first = focusables[0];
  const last = focusables[focusables.length - 1];

  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
    return;
  }

  if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
    return;
  }
}

function enableTrapFocus() {
  document.addEventListener("keydown", handleTrapFocusKeydown, true);
}

function disableTrapFocus() {
  document.removeEventListener("keydown", handleTrapFocusKeydown, true);
}

/* =========================================================
   TOAST + CONFIRMAÇÃO
   ========================================================= */
function showToast(message) {
  let toast = document.getElementById("a11y-toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "a11y-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.className = "a11y-toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;

  toast.classList.remove("show");
  void toast.offsetWidth;
  toast.classList.add("show");

  clearTimeout(window.__a11yToastTimer);
  window.__a11yToastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

function confirmReset() {
  const ok = window.confirm("Restaurar as configurações de acessibilidade?");
  if (!ok) return;

  resetChanges();
  showToast("Configurações restauradas.");
}

// ===================================================================
// Fichero: find-in-view.js
// Descripción: Buscador de Ctrl+F limitado a lo que el usuario está viendo: el popup abierto que
// esté encima o, si no hay ninguno, la vista activa. No busca en menús, botones, pestañas,
// filtros ni cabeceras de tabla, solo en el contenido. Se hace en el renderer porque
// webContents.findInPage de Electron busca siempre en toda la ventana.
// Resalta con la CSS Custom Highlight API para no modificar el DOM de las vistas.
// ===================================================================
import elements from './dom-elements.js';

// Contenedores que se consideran popup. Además se tienen en cuenta los hijos directos de <body>
// con position:fixed, que es como se crean los popups dinámicos.
const POPUP_SELECTORS = [
    '.modal-overlay', '.cp-detail-drawer', '#audit-drill-modal', '.log-drawer.open', '[role="dialog"]'
].join(',');

// Elementos que no forman parte del contenido: controles, navegación y rótulos de la interfaz.
const EXCLUDED_SELECTORS = [
    'button', 'select', 'option', 'input', 'textarea', 'label', 'script', 'style', 'noscript',
    'summary', 'thead', '[role="button"]', '[role="tab"]',
    '.section-header', '.header-actions', '.header-filters', '.tab-buttons', '.um-tab-buttons',
    '.tabs-header-container', '.pagination-controls', '.modal-actions', '.um-filter-bar',
    '.back-button', '#find-in-page-box', '#loader-overlay'
].join(',');

const HIGHLIGHT_ALL = 'find-in-view';
const HIGHLIGHT_ACTIVE = 'find-in-view-active';
const SEARCH_DELAY_MS = 200;

let ranges = [];
let activeIndex = -1;
let lastTerm = '';
let lastScope = null;
let searchTimer = null;

/**
 * Pasa un texto a minúsculas y sin tildes carácter a carácter, manteniendo la misma longitud
 * para que las posiciones encontradas valgan sobre el texto original.
 * @param {string} text - Texto a normalizar.
 * @returns {string}
 */
function foldText(text) {
    let out = '';
    for (const ch of text) {
        const folded = ch.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
        // Si el carácter ocupa dos posiciones (fuera del plano básico) se conserva tal cual.
        out += folded.length === ch.length ? folded : ch;
    }
    return out;
}

/**
 * Indica si un elemento se ve en pantalla (descarta display:none, visibility:hidden y el
 * contenido de <details> cerrados).
 * @param {Element} el - Elemento a comprobar.
 * @returns {boolean}
 */
function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    if (typeof el.checkVisibility === 'function') {
        return el.checkVisibility({ visibilityProperty: true, contentVisibilityAuto: true });
    }
    return el.getClientRects().length > 0;
}

/**
 * Devuelve el contenedor donde buscar: el popup visible que esté más arriba (mayor z-index y,
 * a igualdad, el último del documento) o, si no hay, la vista activa.
 * @returns {Element|null}
 */
function getSearchScope() {
    const candidates = new Set(document.querySelectorAll(POPUP_SELECTORS));
    Array.from(document.body.children).forEach(child => {
        if (getComputedStyle(child).position === 'fixed') candidates.add(child);
    });

    let best = null;
    let bestZ = -Infinity;
    candidates.forEach(el => {
        if (el.closest('#find-in-page-box, #loader-overlay, .log-drawer-backdrop, .cp-detail-backdrop')) return;
        // Botones flotantes (p. ej. la pestaña de logs) y rótulos fijos no son popups.
        if (el.matches(EXCLUDED_SELECTORS)) return;
        if (!isElementVisible(el)) return;
        const rect = el.getBoundingClientRect();
        if (rect.width < 150 || rect.height < 80 || !el.textContent.trim()) return;
        // Los drawers cerrados siguen en el DOM desplazados fuera de la ventana o transparentes.
        const onScreen = rect.bottom > 0 && rect.right > 0 && rect.top < window.innerHeight && rect.left < window.innerWidth;
        const style = getComputedStyle(el);
        if (!onScreen || parseFloat(style.opacity) === 0 || style.pointerEvents === 'none') return;
        const z = parseInt(style.zIndex, 10) || 0;
        if (z >= bestZ) { best = el; bestZ = z; }
    });
    if (best) return best;

    const activeSection = Array.from(document.querySelectorAll('#main-content .section'))
        .find(section => isElementVisible(section));
    if (activeSection) return activeSection;
    return isElementVisible(elements.mainMenu) ? elements.mainMenu : null;
}

/**
 * Recorre los textos visibles del contenedor (sin controles ni rótulos) y devuelve un Range por
 * cada aparición del término.
 * @param {Element} scope - Contenedor donde buscar.
 * @param {string} term - Texto buscado.
 * @returns {Range[]}
 */
function collectRanges(scope, term) {
    const needle = foldText(term);
    const visibility = new Map();
    const found = [];

    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
            const parent = node.parentElement;
            if (!parent || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
            if (parent.closest(EXCLUDED_SELECTORS)) return NodeFilter.FILTER_REJECT;
            // La visibilidad se cachea por elemento: muchas celdas comparten padre.
            if (!visibility.has(parent)) visibility.set(parent, isElementVisible(parent));
            return visibility.get(parent) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
        }
    });

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const haystack = foldText(node.nodeValue);
        let from = 0;
        let pos;
        while ((pos = haystack.indexOf(needle, from)) !== -1) {
            const range = document.createRange();
            range.setStart(node, pos);
            range.setEnd(node, pos + needle.length);
            found.push(range);
            from = pos + needle.length;
        }
    }
    return found;
}

/** Pinta los resaltados (todas las coincidencias y la activa) y el contador. */
function paint() {
    if (typeof CSS !== 'undefined' && CSS.highlights) {
        CSS.highlights.set(HIGHLIGHT_ALL, new Highlight(...ranges));
        const active = ranges[activeIndex];
        if (active) CSS.highlights.set(HIGHLIGHT_ACTIVE, new Highlight(active));
        else CSS.highlights.delete(HIGHLIGHT_ACTIVE);
    }
    if (!elements.findResults) return;
    if (!lastTerm) elements.findResults.textContent = '';
    else elements.findResults.textContent = ranges.length ? `${activeIndex + 1} de ${ranges.length}` : 'Sin resultados';
}

/** Desplaza la vista (y los contenedores con scroll) hasta la coincidencia activa. */
function scrollToActive() {
    const range = ranges[activeIndex];
    const target = range?.startContainer?.parentElement;
    if (target) target.scrollIntoView({ block: 'center', inline: 'nearest' });
}

/** Borra resaltados y estado de la búsqueda. */
function clearSearch() {
    ranges = [];
    activeIndex = -1;
    lastTerm = '';
    lastScope = null;
    if (typeof CSS !== 'undefined' && CSS.highlights) {
        CSS.highlights.delete(HIGHLIGHT_ALL);
        CSS.highlights.delete(HIGHLIGHT_ACTIVE);
    }
    paint();
}

/**
 * Busca el texto del input en el contenedor actual y salta a la primera coincidencia.
 */
function runSearch() {
    const term = (elements.findInput?.value || '').trim();
    if (!term) { clearSearch(); return; }
    lastTerm = term;
    lastScope = getSearchScope();
    ranges = lastScope ? collectRanges(lastScope, term) : [];
    activeIndex = ranges.length ? 0 : -1;
    paint();
    scrollToActive();
}

/**
 * Salta a la coincidencia siguiente o anterior. Si el texto, el popup o el contenido han
 * cambiado desde la última búsqueda (otra página de la tabla, un popup nuevo...), busca de nuevo
 * y mantiene la posición aproximada.
 * @param {boolean} forward - true para la siguiente, false para la anterior.
 */
function navigate(forward) {
    const term = (elements.findInput?.value || '').trim();
    if (!term) return;
    const stale = term !== lastTerm || getSearchScope() !== lastScope ||
        ranges.some(r => !r.startContainer.isConnected);
    if (stale) {
        const previous = activeIndex;
        runSearch();
        if (term === lastTerm && previous > 0 && ranges.length) {
            activeIndex = Math.min(previous, ranges.length - 1);
            paint();
            scrollToActive();
        }
        return;
    }
    if (!ranges.length) return;
    activeIndex = (activeIndex + (forward ? 1 : -1) + ranges.length) % ranges.length;
    paint();
    scrollToActive();
}

/** Cierra la caja del buscador y limpia los resaltados. */
export function closeFindBox() {
    if (elements.findBox) elements.findBox.style.display = 'none';
    if (elements.findInput) elements.findInput.value = '';
    clearTimeout(searchTimer);
    clearSearch();
}

/**
 * Engancha el buscador: Ctrl+F lo abre, escribir busca, Enter / Shift+Enter y los botones
 * recorren las coincidencias, Escape lo cierra.
 */
export function initFindInView() {
    const { findBox, findInput, findPrevBtn, findNextBtn, findCloseBtn } = elements;
    if (!findBox || !findInput) return;

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
            e.preventDefault();
            findBox.style.display = 'flex';
            findInput.select();
            findInput.focus();
            // Al reabrir con texto, se busca en lo que se esté viendo ahora.
            if (findInput.value.trim()) runSearch();
        }
        if (e.key === 'Escape' && findBox.style.display === 'flex') {
            e.preventDefault();
            closeFindBox();
        }
    });

    findInput.addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(runSearch, SEARCH_DELAY_MS);
    });

    findInput.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        clearTimeout(searchTimer);
        navigate(!e.shiftKey);
    });

    findPrevBtn?.addEventListener('click', () => navigate(false));
    findNextBtn?.addEventListener('click', () => navigate(true));
    findCloseBtn?.addEventListener('click', closeFindBox);
}

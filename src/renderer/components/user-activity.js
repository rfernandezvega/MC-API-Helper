// ===================================================================
// Fichero: user-activity.js
// Descripción: Vista con lo que un usuario ha creado o modificado (contenidos, automatismos,
// journeys, Data Extensions y actividades de Automation Studio), en pestañas.
// ===================================================================
import * as mcApiService from '../api/mc-api-service.js';
import * as ui from '../ui/ui-helpers.js';
import * as logger from '../ui/logger.js';
import elements from '../ui/dom-elements.js';
import { escapeHtml, formatDate } from '../ui/format-utils.js';
import { createTableSorter } from '../ui/table-utils.js';
import { buildDeExtractionScript, normalizeUserName } from './audit/de-extraction-script.js';
import { AUTOMATION_ACTIVITY_TYPES } from './automations-cache.js';
import { downloadCsv, downloadCsvSections, buildCsvFileName } from '../ui/csv-export.js';

let getAuthenticatedConfig;
let _bound = false;

let currentUser = null;
// Cliente/BU (clave de caché) en el que se consultaron los resultados que se están mostrando.
let viewContextKey = '';
// Filas ya normalizadas de cada pestaña, para reordenar sin volver a la API.
const rowsByTab = { contents: [], packages: [], automations: [], activities: [], dataExtensions: [], journeys: [] };
// JSON de DEs pegado desde el script, ligado al contexto y usuario para no mezclar BUs ni usuarios.
let pastedDes = null; // { cacheKey, userId, items }
const sorters = {};
// En Journeys, false muestra solo la última acción del usuario en cada journey; true, todas.
let journeysShowAll = false;

// Columnas de cada tabla: clave de la fila y si se pinta como fecha.
const COLUMNS = {
    contents:    [['action'], ['name'], ['type'], ['folder'], ['createdDate', true], ['modifiedDate', true]],
    packages:    [['action'], ['name'], ['type'], ['createdDate', true], ['modifiedDate', true]],
    automations: [['action'], ['name'], ['type'], ['createdDate', true], ['modifiedDate', true]],
    activities:  [['action'], ['name'], ['type'], ['automation'], ['createdDate', true], ['modifiedDate', true]],
    dataExtensions: [['action'], ['name'], ['key'], ['folder'], ['createdDate', true], ['modifiedDate', true]],
    journeys:    [['lastDate', true], ['action'], ['name'], ['version'], ['type']]
};
const TABLE_IDS = {
    contents: '#ua-table-contents', packages: '#ua-table-packages', automations: '#ua-table-automations', activities: '#ua-table-activities', dataExtensions: '#ua-table-des',
    journeys: '#ua-table-journeys'
};
// Columna de orden inicial: la fecha de modificación, salvo en Journeys, donde cada fila es una acción con su fecha.
const INITIAL_SORT = { contents: 'modifiedDate', packages: 'modifiedDate', automations: 'modifiedDate', activities: 'modifiedDate', dataExtensions: 'modifiedDate', journeys: 'lastDate' };
const DATE_TYPES = { lastDate: 'date', createdDate: 'date', modifiedDate: 'date', version: 'number' };
// Tipos de asset que Package Manager guarda en Content Builder; van a la pestaña Paquetes.
const PACKAGE_ASSET_LABELS = {
    packagedefinition: 'Paquete',
    packagedeployment: 'Despliegue de paquete'
};
// Panel de cada pestaña (data-tab de su botón), para saber cuál está viendo el usuario.
const TAB_PANELS = {
    contents: 'ua-tab-contents', packages: 'ua-tab-packages', automations: 'ua-tab-automations', activities: 'ua-tab-activities',
    dataExtensions: 'ua-tab-des', journeys: 'ua-tab-journeys'
};

/**
 * Guarda las dependencias inyectadas desde app.js.
 * @param {object} dependencies - { getAuthenticatedConfig }.
 */
export function init(dependencies) {
    getAuthenticatedConfig = dependencies.getAuthenticatedConfig;
}

/** Engancha los listeners y los ordenadores la primera vez que se muestra la vista. */
function _bind() {
    if (_bound) return;
    _bound = true;

    elements.userActivityRefreshBtn?.addEventListener('click', loadActivity);
    elements.userActivityDownloadBtn?.addEventListener('click', downloadActivity);
    elements.uaDeCbLink?.addEventListener('click', ui.handleExternalLink);
    elements.uaDeCopyScriptBtn?.addEventListener('click', copyDeScript);
    elements.uaDeJsonInput?.addEventListener('input', handleDeJsonPaste);
    elements.uaTabs?.journeys?.detailBtn?.addEventListener('click', toggleJourneysDetail);
    updateJourneysDetailButton();

    Object.keys(TABLE_IDS).forEach(tab => {
        sorters[tab] = createTableSorter({
            tableSelector: TABLE_IDS[tab],
            initialColumn: INITIAL_SORT[tab],
            initialDirection: 'desc',
            types: DATE_TYPES,
            onSort: () => renderTab(tab)
        });
        sorters[tab].attach();
    });
}

/**
 * Prepara la vista para el usuario indicado sin consultar nada: la consulta se lanza con el botón
 * Consultar una vez elegido el periodo, para no repetirla si el periodo por defecto no sirve.
 * Si se vuelve a abrir para el mismo usuario en el mismo cliente/BU, se conservan los resultados
 * ya obtenidos; solo se vacía al cambiar de usuario o de contexto.
 * @param {object} user - Usuario de la vista de usuarios ({ id, name, userName, email }).
 */
export function view(user) {
    _bind();
    const contextKey = elements.clientNameInput?.value?.trim() || '';
    const sameSession = currentUser && String(currentUser.id) === String(user.id) && contextKey === viewContextKey;
    currentUser = user;
    viewContextKey = contextKey;
    if (elements.userActivityTitle) {
        elements.userActivityTitle.textContent = `${user.name} (${user.userName})`;
    }
    renderDeScript();
    if (sameSession) return;

    if (elements.uaDeJsonInput) elements.uaDeJsonInput.value = '';
    resetTabs();
}

/**
 * Descarta los resultados guardados. La llama org-manager al cambiar de cliente o BU, porque
 * la actividad consultada pertenece a la BU en la que se obtuvo.
 */
export function clearCache() {
    currentUser = null;
    viewContextKey = '';
    pastedDes = null;
    if (elements.uaDeJsonInput) elements.uaDeJsonInput.value = '';
    resetTabs();
}

/** Vacía todas las pestañas y muestra la indicación de elegir periodo y consultar. */
function resetTabs() {
    if (elements.userActivityDownloadBtn) elements.userActivityDownloadBtn.disabled = true;
    Object.keys(rowsByTab).forEach(tab => {
        rowsByTab[tab] = [];
        setNotice(tab, '', false);
        const refs = elements.uaTabs?.[tab];
        if (refs?.count) refs.count.textContent = '';
        if (refs?.tbody) {
            refs.tbody.innerHTML = `<tr class="ua-empty-row"><td colspan="${COLUMNS[tab].length}">Elige el periodo y pulsa Consultar.</td></tr>`;
        }
    });
}

/** Calcula la fecha de inicio del periodo elegido, en ISO sin zona (formato que esperan las APIs). */
function getSinceIso() {
    const days = Number(elements.userActivityRange?.value) || 90;
    const since = new Date();
    since.setHours(0, 0, 0, 0);
    since.setDate(since.getDate() - days);
    const pad = n => String(n).padStart(2, '0');
    return `${since.getFullYear()}-${pad(since.getMonth() + 1)}-${pad(since.getDate())}T00:00:00`;
}

/**
 * Extrae el id numérico de usuario de un valor de la API. La API legacy de automatismos lo devuelve
 * en base64 con el formato "<id>:<tipo>:0" (p. ej. "NzM3NDkxMDA5OjQ6MA" = "737491009:4:0").
 * @param {string|number} value - Id tal como viene en la API.
 * @returns {string|null} El id numérico como texto, o null si no se reconoce.
 */
function extractUserId(value) {
    if (value === null || value === undefined || value === '') return null;
    const s = String(value).trim();
    if (/^-?\d+$/.test(s)) return s;
    if (!/^[A-Za-z0-9+/_-]+=*$/.test(s)) return null;
    try {
        const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
        const decoded = atob(b64 + '='.repeat((4 - b64.length % 4) % 4));
        const match = decoded.match(/^(-?\d+):/);
        return match ? match[1] : null;
    } catch {
        return null;
    }
}

/**
 * Indica si un campo de autoría de la API (objeto {id, email, name} o valor suelto) es del usuario.
 * Si trae un id reconocible se compara solo por id: el email no basta porque usuarios técnicos
 * (p. ej. "API User") pueden compartir el email de una persona. Sin id se compara por email,
 * userName o nombre (las DEs solo traen el nombre visible del autor).
 * @param {object|string|number} owner - Valor de createdBy/modifiedBy.
 * @returns {boolean}
 */
function isCurrentUser(owner) {
    if (owner === null || owner === undefined || owner === '') return false;
    const u = currentUser;
    const objectOwner = typeof owner === 'object';

    const ownerId = objectOwner
        ? (extractUserId(owner.id) || extractUserId(owner.userId) || extractUserId(owner.employeeId))
        : extractUserId(owner);
    if (ownerId) return ownerId === String(u.id);

    const email = (u.email && u.email !== '---') ? u.email.toLowerCase() : null;
    const userName = (u.userName || '').toLowerCase();
    const fullName = normalizeUserName(u.name);
    const candidates = objectOwner ? [owner.email, owner.userName, owner.name] : [owner];
    return candidates.some(c => {
        if (c === null || c === undefined || c === '') return false;
        const s = String(c).toLowerCase();
        return (email && s === email) || (userName && s === userName) ||
            (fullName && normalizeUserName(c) === fullName);
    });
}

/**
 * Clasifica un asset según si es compartido.
 * @param {object} asset - Asset devuelto por la búsqueda de contenidos.
 * @returns {'external'|'out'|null} 'external' si pertenece a otra BU (Shared Content de la
 *   principal), 'out' si es de la BU activa y lo comparte con otras, null si no es compartido.
 */
function isSharedAsset(asset) {
    const activeMid = elements.activeMidInput?.value?.trim();
    if (asset.memberId && activeMid && String(asset.memberId) !== activeMid) return 'external';
    const sharedWith = Array.isArray(asset.sharingProperties?.sharedWith) && asset.sharingProperties.sharedWith.length > 0;
    return sharedWith ? 'out' : null;
}

/** Devuelve true si el elemento trae algún campo de autoría, para avisar cuando la API no lo da. */
function hasOwnerInfo(item) {
    return Boolean(item.createdBy || item.modifiedBy);
}

/**
 * Convierte un objeto con createdBy/modifiedBy y fechas en una fila de actividad si el usuario lo
 * creó o modificó dentro del periodo; si no, devuelve null.
 * @param {object} item - Elemento de la API.
 * @param {number} sinceTime - Inicio del periodo en milisegundos.
 * @param {object} extra - Columnas propias del tipo (name, type, folder, version...).
 * @returns {object|null}
 */
function toActivityRow(item, sinceTime, extra) {
    const createdDate = item.createdDate || null;
    const modifiedDate = item.modifiedDate || item.lastSavedDate || null;
    const inRange = d => d && new Date(d).getTime() >= sinceTime;
    const created = isCurrentUser(item.createdBy) && inRange(createdDate);
    const modified = isCurrentUser(item.modifiedBy) && inRange(modifiedDate);
    if (!created && !modified) return null;

    const action = created && modified ? 'Creado y modificado' : (created ? 'Creado' : 'Modificado');
    return { ...extra, action, createdDate, modifiedDate };
}

/**
 * Consulta todas las fuentes del periodo elegido. Cada fuente va por separado: si una falla
 * (p. ej. falta de permisos), las demás se muestran igualmente y la pestaña explica el error.
 */
async function loadActivity() {
    if (!currentUser) return;
    const sinceIso = getSinceIso();
    const sinceTime = new Date(sinceIso).getTime();

    ui.blockUI('Consultando actividad del usuario...');
    logger.startLogBuffering();
    mcApiService.setLogger(logger);
    try {
        const apiConfig = await getAuthenticatedConfig();
        // El stack se rellena al obtener el token: hasta entonces el script no tiene URL válida.
        renderDeScript();

        ui.blockUI('Consultando actividad del usuario...', 'Contenidos');
        // Los paquetes de Package Manager llegan en la misma búsqueda de assets: se separan a su pestaña.
        let packageRows = [];
        await runSource('contents', async () => {
            const { items } = await mcApiService.searchAssetsByUser(currentUser.id, sinceIso, apiConfig);
            const isPackage = a => PACKAGE_ASSET_LABELS[String(a.assetType?.name || '').toLowerCase()];
            packageRows = items.filter(isPackage).map(a => toActivityRow(a, sinceTime, {
                name: a.name || '---',
                type: PACKAGE_ASSET_LABELS[String(a.assetType.name).toLowerCase()]
            })).filter(Boolean);
            const rows = items.filter(a => !isPackage(a)).map(a => toActivityRow(a, sinceTime, {
                name: a.name || '---',
                type: a.assetType?.displayName || a.assetType?.name || '---',
                folderId: a.category?.id ? String(a.category.id) : null,
                shared: isSharedAsset(a)
            })).filter(Boolean);
            // Las rutas solo se resuelven para los assets que quedan, no para todo el periodo.
            const paths = await mcApiService.resolveFolderPaths(rows.map(r => r.folderId).filter(Boolean), apiConfig);
            rows.forEach(r => {
                const path = r.folderId ? (paths.get(r.folderId) || '') : '';
                // Las carpetas de Shared Content son de la BU principal y desde una hija a veces no
                // se resuelven: se prefija el origen para que se distinga siempre.
                if (r.shared === 'external') {
                    r.folder = /^shared/i.test(path) ? path : `Shared Content${path ? ' > ' + path : ''}`;
                } else {
                    r.folder = (path || 'Carpeta Raíz') + (r.shared === 'out' ? ' (compartido)' : '');
                }
            });
            const notice = items.length > 0 && !items.some(hasOwnerInfo)
                ? 'La API de contenidos no ha devuelto el usuario que creó o modificó cada asset.' : '';
            return { rows, notice };
        });
        await runSource('packages', async () => ({
            rows: packageRows,
            notice: 'Paquetes creados en Package Manager y despliegues de paquetes en esta BU. Un despliegue crea o sobrescribe objetos (journeys, automatismos, contenidos, Data Extensions...).'
        }));

        ui.blockUI('Consultando actividad del usuario...', 'Automatismos');
        // Automatismos del usuario en el periodo: la pestaña Actividades lista lo que contienen.
        let userAutomations = [];
        await runSource('automations', async () => {
            const autos = await mcApiService.fetchAllAutomations(apiConfig);
            const rows = autos.map(a => toActivityRow(a, sinceTime, {
                id: a.id,
                name: a.name || '---',
                type: a.status || '---'
            })).filter(Boolean);
            userAutomations = rows;
            const notice = autos.length > 0 && !autos.some(hasOwnerInfo)
                ? 'La API de automatismos no ha devuelto el usuario que creó o modificó cada automatismo.' : '';
            return { rows, notice };
        });

        ui.blockUI('Consultando actividad del usuario...', 'Actividades');
        await runSource('activities', () => loadActivityRows(apiConfig, sinceTime, userAutomations));

        ui.blockUI('Consultando actividad del usuario...', 'Data Extensions');
        await runSource('dataExtensions', () => loadDataExtensionRows(sinceTime));

        ui.blockUI('Consultando actividad del usuario...', 'Journeys');
        await runSource('journeys', () => loadJourneyRows(apiConfig, sinceTime));
    } catch (error) {
        ui.showCustomAlert(error.message);
    } finally {
        ui.unblockUI();
        logger.endLogBuffering();
    }
}

/**
 * Ejecuta una fuente de datos y pinta su pestaña, capturando su error para no cortar el resto.
 * @param {string} tab - Clave de la pestaña (contents, automations, activities, dataExtensions, journeys).
 * @param {function} loader - Función async que devuelve { rows, notice }.
 * @param {function} [describeError] - Traduce un error conocido a un mensaje para el usuario.
 */
async function runSource(tab, loader, describeError) {
    try {
        const { rows, notice } = await loader();
        rowsByTab[tab] = rows;
        setNotice(tab, notice, false);
    } catch (error) {
        rowsByTab[tab] = [];
        logger.logMessage(`Actividad de usuario (${tab}): ${error.message}`);
        setNotice(tab, describeError?.(error) || `No se pudo consultar: ${error.message}`, true);
    }
    renderTab(tab);
}

/**
 * Muestra u oculta el aviso de una pestaña.
 * @param {string} tab - Clave de la pestaña.
 * @param {string} message - Texto del aviso; vacío lo oculta.
 * @param {boolean} isError - Si es un error (estilo rojo) o un aviso informativo.
 */
function setNotice(tab, message, isError) {
    const el = elements.uaTabs?.[tab]?.notice;
    if (!el) return;
    el.textContent = message || '';
    el.hidden = !message;
    el.classList.toggle('ua-notice-error', Boolean(isError));
}

/**
 * Pinta la tabla de una pestaña con sus filas ordenadas y actualiza el contador del botón.
 * @param {string} tab - Clave de la pestaña.
 */
function renderTab(tab) {
    const refs = elements.uaTabs?.[tab];
    if (!refs?.tbody) return;
    sorters[tab]?.sort(rowsByTab[tab]);
    const rows = getVisibleRows(tab);
    if (refs.count) refs.count.textContent = `(${rows.length})`;
    updateDownloadButton();

    const columns = COLUMNS[tab];
    if (rows.length === 0) {
        refs.tbody.innerHTML = `<tr class="ua-empty-row"><td colspan="${columns.length}">Sin actividad en el periodo.</td></tr>`;
    } else {
        refs.tbody.innerHTML = rows.map(r => `<tr>${columns.map(([key, isDate]) => {
            const value = r[key];
            const text = isDate ? formatDate(value) : escapeHtml(value ?? '---');
            return `<td>${text}</td>`;
        }).join('')}</tr>`).join('');
    }
    sorters[tab]?.updateIndicators();
}

// ============================================================
// DATA EXTENSIONS (script de consola compartido con la auditoría)
// ============================================================

/**
 * Convierte la lista de DEs del script (formato de la auditoría) en filas de actividad del usuario.
 * @param {Array} items - DEs con createdByName/modifiedByName, fechas y folderPath.
 * @param {number} sinceTime - Inicio del periodo en milisegundos.
 * @returns {Array} Filas de la pestaña.
 */
function deItemsToRows(items, sinceTime) {
    return (items || []).map(d => toActivityRow(
        { createdBy: d.createdByName, modifiedBy: d.modifiedByName, createdDate: d.createdDate, modifiedDate: d.modifiedDate },
        sinceTime,
        { name: d.name || '---', key: d.key || '---', folder: d.folderPath || '---' }
    )).filter(Boolean);
}

/**
 * Obtiene las filas de DEs del usuario: primero las pegadas desde el script en esta vista y, si
 * no hay, las de la última auditoría guardada para el cliente y BU activos.
 * @param {number} sinceTime - Inicio del periodo en milisegundos.
 * @returns {Promise<{rows: Array, notice: string}>}
 */
async function loadDataExtensionRows(sinceTime) {
    const cacheKey = elements.clientNameInput?.value?.trim() || '';
    if (pastedDes && pastedDes.cacheKey === cacheKey && pastedDes.userId === currentUser.id) {
        return { rows: deItemsToRows(pastedDes.items, sinceTime), notice: 'Datos del JSON pegado desde el script de consola.' };
    }

    let cached = null;
    if (cacheKey) {
        const result = await window.electronAPI.loadAuditCache(cacheKey);
        cached = result?.success ? result.data : null;
    }
    if (!cached?.deJson) {
        if (elements.uaDeCapture) elements.uaDeCapture.open = true;
        return { rows: [], notice: 'No hay datos de Data Extensions en la última auditoría de esta BU. Usa el script de consola de abajo.' };
    }

    const items = JSON.parse(cached.deJson);
    const savedAt = cached.savedAt ? formatDate(cached.savedAt) : 'fecha desconocida';
    return {
        rows: deItemsToRows(items, sinceTime),
        notice: `Datos de la última auditoría (${savedAt}). Para datos al día, usa el script de consola de abajo.`
    };
}

/** Pinta el script de extracción filtrado por el usuario actual y el enlace a Contact Builder. */
function renderDeScript() {
    const built = buildDeExtractionScript(elements.stackKeyInput?.value?.trim(), currentUser?.name);
    if (elements.uaDeScriptPre) {
        elements.uaDeScriptPre.textContent = built
            ? built.script
            : 'Stack no disponible. Haz login o realiza cualquier acción con la API para que se detecte el stack automáticamente.';
    }
    if (elements.uaDeCbLink) elements.uaDeCbLink.href = built ? built.contactBuilderUrl : '#';
    if (elements.uaDeCopyScriptBtn) elements.uaDeCopyScriptBtn.disabled = !built;
}

/** Copia el script al portapapeles y lo indica en el propio botón. */
function copyDeScript() {
    const btn = elements.uaDeCopyScriptBtn;
    navigator.clipboard.writeText(elements.uaDeScriptPre?.textContent || '').then(() => {
        if (!btn) return;
        const original = btn.textContent;
        btn.textContent = 'Copiado';
        setTimeout(() => { btn.textContent = original; }, 2000);
    });
}

/**
 * Procesa el JSON pegado del script: lo guarda para el usuario y BU actuales y repinta la pestaña
 * sin volver a consultar el resto de fuentes.
 */
function handleDeJsonPaste() {
    const raw = elements.uaDeJsonInput?.value?.trim();
    if (!raw || !currentUser) return;
    let items;
    try {
        items = JSON.parse(raw);
    } catch {
        setNotice('dataExtensions', 'El texto pegado no es un JSON válido. Copia el JSON completo que muestra el script al terminar.', true);
        return;
    }
    if (!Array.isArray(items)) {
        setNotice('dataExtensions', 'El JSON pegado no es una lista de Data Extensions.', true);
        return;
    }
    pastedDes = { cacheKey: elements.clientNameInput?.value?.trim() || '', userId: currentUser.id, items };
    rowsByTab.dataExtensions = deItemsToRows(items, new Date(getSinceIso()).getTime());
    setNotice('dataExtensions', 'Datos del JSON pegado desde el script de consola.', false);
    renderTab('dataExtensions');
}

// ============================================================
// JOURNEYS (historial de auditoría de cada journey)
// ============================================================

/** Llamadas simultáneas al historial de journeys: equilibrio entre rapidez y no saturar la API. */
const JOURNEY_AUDIT_CONCURRENCY = 5;

/** Traducción de las acciones del historial de Journey Builder. */
const JOURNEY_ACTION_LABELS = {
    create: 'Creado', modify: 'Modificado (guardado)', publish: 'Publicado',
    stop: 'Detenido', delete: 'Eliminado'
};

/**
 * Indica si una entrada del historial de un journey la hizo el usuario actual. Quien hizo la acción
 * viene en `user` ({ name, userId }); `userId` es el mismo id que el de AccountUser.
 * @param {object} entry - Entrada del historial.
 * @returns {boolean}
 */
function journeyAuditEntryIsUser(entry) {
    return isCurrentUser(entry?.user);
}

/**
 * Busca las acciones del usuario en el historial de los journeys modificados dentro del periodo
 * (el resto no pueden tener acciones en él, y así se evita una llamada por cada journey de la BU).
 * @param {object} apiConfig - Configuración autenticada de la API.
 * @param {number} sinceTime - Inicio del periodo en milisegundos.
 * @returns {Promise<{rows: Array, notice: string}>}
 */
async function loadJourneyRows(apiConfig, sinceTime) {
    const inRange = d => d && new Date(d).getTime() >= sinceTime;
    const journeys = (await mcApiService.fetchAllJourneys(apiConfig))
        .filter(j => j.key && (inRange(j.modifiedDate) || inRange(j.createdDate)));

    const rows = [];
    let done = 0;
    let failed = 0;
    let firstError = null;
    const queue = [...journeys];

    /** Procesa journeys de la cola hasta vaciarla (varios workers en paralelo). */
    const worker = async () => {
        while (queue.length > 0) {
            const j = queue.shift();
            try {
                const entries = await mcApiService.fetchJourneyAuditLog(j.key, apiConfig);
                entries.forEach(entry => {
                    const date = entry.timeStamp || null;
                    if (!inRange(date) || !journeyAuditEntryIsUser(entry)) return;
                    const action = String(entry.action || '').toLowerCase();
                    rows.push({
                        journeyKey: j.key,
                        lastDate: date,
                        action: JOURNEY_ACTION_LABELS[action] || entry.action || '---',
                        name: entry.name || j.name || '---',
                        version: entry.versionNumber ?? null,
                        type: j.status || '---'
                    });
                });
            } catch (error) {
                failed++;
                firstError = firstError || error;
            }
            done++;
            ui.blockUI('Consultando actividad del usuario...', `Journeys (${done}/${journeys.length})`);
        }
    };
    await Promise.all(Array.from({ length: Math.min(JOURNEY_AUDIT_CONCURRENCY, journeys.length) }, worker));

    if (journeys.length > 0 && failed === journeys.length) throw firstError;
    const notice = failed > 0
        ? `No se pudo leer el historial de ${failed} de ${journeys.length} journeys (${firstError.message}).`
        : 'Acciones del historial de Journey Builder (crear, guardar, publicar, detener, eliminar). Pausar y reanudar no quedan registrados.';
    return { rows, notice };
}

/**
 * Devuelve las filas que se muestran y descargan de una pestaña, en el orden actual. En Journeys,
 * salvo que se pida el detalle, se deja una fila por journey: la de la acción más reciente.
 * @param {string} tab - Clave de la pestaña.
 * @returns {Array} Filas visibles.
 */
function getVisibleRows(tab) {
    const rows = rowsByTab[tab];
    if (tab !== 'journeys' || journeysShowAll) return rows;
    const latest = new Map();
    rows.forEach(r => {
        const current = latest.get(r.journeyKey);
        if (!current || new Date(r.lastDate).getTime() > new Date(current.lastDate).getTime()) latest.set(r.journeyKey, r);
    });
    return rows.filter(r => latest.get(r.journeyKey) === r);
}

/** Alterna en Journeys entre la última acción por journey y el detalle de todas las acciones. */
function toggleJourneysDetail() {
    journeysShowAll = !journeysShowAll;
    updateJourneysDetailButton();
    renderTab('journeys');
}

/** Ajusta el texto del botón de Journeys a la vista que se mostraría al pulsarlo. */
function updateJourneysDetailButton() {
    const btn = elements.uaTabs?.journeys?.detailBtn;
    if (btn) btn.textContent = journeysShowAll ? 'Ver última acción por journey' : 'Ver todas las acciones';
}

// ============================================================
// ACTIVIDADES DE AUTOMATION STUDIO
// ============================================================

/** Detalles de automatismo que se piden a la vez. */
const AUTOMATION_DETAIL_CONCURRENCY = 4;

/** Texto de la acción de una actividad según lo que el usuario hizo con su automatismo. */
const CONTAINER_ACTION_LABELS = {
    'Creado': 'En automatismo creado',
    'Modificado': 'En automatismo modificado',
    'Creado y modificado': 'En automatismo creado y modificado'
};

/**
 * Junta las actividades del usuario de dos formas: los Data Extracts, cuya API sí indica el autor,
 * y las actividades de los automatismos que el usuario creó o modificó en el periodo. Estas últimas
 * no prueban que el usuario las creara, solo que están en un automatismo que tocó.
 * @param {object} apiConfig - Configuración autenticada de la API.
 * @param {number} sinceTime - Inicio del periodo en milisegundos.
 * @param {Array} userAutomations - Filas de la pestaña Automatismos (con id, name, action y fechas).
 * @returns {Promise<{rows: Array, notice: string}>}
 */
async function loadActivityRows(apiConfig, sinceTime, userAutomations) {
    const extracts = await mcApiService.fetchAllDataExtracts(apiConfig);
    const rows = extracts.map(d => toActivityRow(d, sinceTime, {
        name: d.name || '---',
        type: 'Data Extract',
        automation: '---'
    })).filter(Boolean);

    let failed = 0;
    let done = 0;
    const queue = userAutomations.filter(a => a.id);
    // Actividades encontradas en los automatismos, a las que luego se les ponen sus fechas.
    const pendingDates = [];

    /** Descarga detalles de la cola hasta vaciarla (varios workers en paralelo). */
    const worker = async () => {
        while (queue.length > 0) {
            const auto = queue.shift();
            try {
                const detail = await mcApiService.fetchAutomationDetailsById(auto.id, apiConfig);
                (detail.steps || []).forEach(step => (step.activities || []).forEach(act => {
                    const row = {
                        action: CONTAINER_ACTION_LABELS[auto.action] || 'En automatismo',
                        name: act.name || '---',
                        type: AUTOMATION_ACTIVITY_TYPES[act.objectTypeId] || `Tipo ${act.objectTypeId}`,
                        automation: auto.name,
                        createdDate: null,
                        modifiedDate: null
                    };
                    rows.push(row);
                    pendingDates.push({ row, objectTypeId: act.objectTypeId, objectId: act.activityObjectId });
                }));
            } catch {
                failed++;
            }
            done++;
            ui.blockUI('Consultando actividad del usuario...', `Actividades de automatismos (${done}/${userAutomations.length})`);
        }
    };
    await Promise.all(Array.from({ length: Math.min(AUTOMATION_DETAIL_CONCURRENCY, queue.length) }, worker));

    const datesFailed = await fillActivityDates(pendingDates, apiConfig);

    const parts = ['Las actividades "En automatismo..." están en un automatismo que el usuario creó o modificó, pero la API no indica quién creó cada actividad.'];
    if (failed > 0) parts.push(`No se pudo leer el detalle de ${failed} automatismo(s).`);
    if (datesFailed > 0) parts.push(`No se pudieron obtener las fechas de ${datesFailed} actividad(es).`);
    return { rows, notice: parts.join(' ') };
}

// ============================================================
// DESCARGA CSV
// ============================================================

/** Habilita "Descargar" solo cuando alguna pestaña tiene registros. */
function updateDownloadButton() {
    if (!elements.userActivityDownloadBtn) return;
    elements.userActivityDownloadBtn.disabled = !Object.values(rowsByTab).some(rows => rows.length > 0);
}

/** Devuelve la clave de la pestaña que está viendo el usuario. */
function getActiveTabKey() {
    const activeBtn = Array.from(elements.uaTabButtons || []).find(b => b.classList.contains('active'));
    const panel = activeBtn?.dataset.tab;
    return Object.keys(TAB_PANELS).find(key => TAB_PANELS[key] === panel) || 'contents';
}

/**
 * Prepara una pestaña para el CSV: su nombre, los títulos de las columnas (los de la tabla) y
 * las filas en el orden en que se ven, con las fechas ya formateadas.
 * @param {string} tab - Clave de la pestaña.
 * @returns {{title: string, headers: Array<string>, rows: Array<Array<string>>}}
 */
function buildTabExport(tab) {
    const button = Array.from(elements.uaTabButtons || []).find(b => b.dataset.tab === TAB_PANELS[tab]);
    const title = (button?.firstChild?.textContent || tab).trim();
    const headers = Array.from(document.querySelectorAll(`${TABLE_IDS[tab]} thead th`)).map(th => th.textContent.trim());
    const rows = getVisibleRows(tab).map(r => COLUMNS[tab].map(([key, isDate]) => isDate ? formatDate(r[key]) : (r[key] ?? '')));
    return { title, headers, rows };
}

/**
 * Descarga la actividad en CSV. Si la pestaña visible tiene registros y hay otras con datos,
 * pregunta si se quiere solo esa o todas; las pestañas sin registros nunca se incluyen.
 */
async function downloadActivity() {
    if (!currentUser) return;
    const withRows = Object.keys(TAB_PANELS).filter(tab => rowsByTab[tab].length > 0);
    if (withRows.length === 0) {
        ui.showCustomAlert('No hay resultados que descargar.');
        return;
    }

    const activeTab = getActiveTabKey();
    const userSlug = String(currentUser.userName || currentUser.id).replace(/[\\/:*?"<>|\s]/g, '_');
    let onlyActive = false;
    if (rowsByTab[activeTab].length > 0 && withRows.length > 1) {
        const choice = await ui.showChoiceModal({
            title: 'Descargar actividad',
            message: 'Las pestañas sin registros no se incluyen.',
            choices: [
                { value: 'active', label: 'Solo la pestaña actual' },
                { value: 'all', label: 'Todas las pestañas con datos' }
            ]
        });
        if (!choice) return;
        onlyActive = choice === 'active';
    } else if (rowsByTab[activeTab].length > 0) {
        onlyActive = true;
    }

    if (onlyActive) {
        const { title, headers, rows } = buildTabExport(activeTab);
        await downloadCsv({ headers, rows, fileName: buildCsvFileName(`actividad_${userSlug}_${title.replace(/[\\/\s]/g, '_')}`) });
        return;
    }
    await downloadCsvSections({
        sections: withRows.map(buildTabExport),
        fileName: buildCsvFileName(`actividad_${userSlug}`)
    });
}

/**
 * Cómo obtener las fechas de cada tipo de actividad (objectTypeId), reutilizando las llamadas de
 * detalle que ya usan el buscador y el analizador. Los tipos sin entrada (ELT, verificaciones,
 * esperas...) no tienen una API de detalle con fechas y se quedan sin ellas.
 */
const ACTIVITY_DATE_FETCHERS = {
    300: (id, cfg) => mcApiService.fetchQueryDefinitionDetails(id, cfg),
    423: (id, cfg) => mcApiService.fetchScriptDetails(id, cfg),
    43:  (id, cfg) => mcApiService.fetchImportDefinitionDetails(id, cfg),
    53:  (id, cfg) => mcApiService.fetchFileTransferDetails(id, cfg),
    73:  (id, cfg) => mcApiService.fetchDataExtractDetails(id, cfg),
    303: (id, cfg) => mcApiService.fetchFilterActivityDetails(id, cfg),
    42:  (id, cfg) => mcApiService.fetchEmailSendDefinitionDetails(id, cfg)
};

/**
 * Rellena las fechas de creación y modificación de las actividades encontradas en los
 * automatismos, pidiendo cada actividad a su API una sola vez aunque esté en varios automatismos.
 * @param {Array<{row: object, objectTypeId: number, objectId: string}>} pending - Actividades a completar.
 * @param {object} apiConfig - Configuración autenticada de la API.
 * @returns {Promise<number>} Número de actividades cuyas fechas no se pudieron obtener.
 */
async function fillActivityDates(pending, apiConfig) {
    const byObject = new Map();
    pending.forEach(p => {
        if (!p.objectId || !ACTIVITY_DATE_FETCHERS[p.objectTypeId]) return;
        const key = `${p.objectTypeId}:${p.objectId}`;
        if (!byObject.has(key)) byObject.set(key, { objectTypeId: p.objectTypeId, objectId: p.objectId, rows: [] });
        byObject.get(key).rows.push(p.row);
    });

    const queue = [...byObject.values()];
    const total = queue.length;
    let done = 0;
    let failed = 0;

    /** Pide fechas de la cola hasta vaciarla (varios workers en paralelo). */
    const worker = async () => {
        while (queue.length > 0) {
            const item = queue.shift();
            try {
                const detail = await ACTIVITY_DATE_FETCHERS[item.objectTypeId](item.objectId, apiConfig);
                item.rows.forEach(row => {
                    row.createdDate = detail?.createdDate || null;
                    row.modifiedDate = detail?.modifiedDate || null;
                });
            } catch {
                failed++;
            }
            done++;
            ui.blockUI('Consultando actividad del usuario...', `Fechas de actividades (${done}/${total})`);
        }
    };
    await Promise.all(Array.from({ length: Math.min(AUTOMATION_DETAIL_CONCURRENCY, queue.length) }, worker));
    return failed;
}

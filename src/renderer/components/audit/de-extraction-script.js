// ===================================================================
// Fichero: de-extraction-script.js
// Descripción: Script de consola que extrae las Data Extensions desde Contact Builder con la
// sesión del navegador: propias, compartidas (Shared), sincronizadas y de Salesforce. Lo usan la auditoría (todas las DEs) y la actividad de usuario (solo las
// creadas o modificadas por un usuario): la API con token no devuelve el autor de las DEs.
// ===================================================================

/**
 * Normaliza un nombre de usuario igual que lo hace el script en el navegador (sin tildes,
 * sin espacios a los lados y en minúsculas), para comparar createdByName/modifiedByName.
 * @param {string} name - Nombre a normalizar.
 * @returns {string}
 */
export function normalizeUserName(name) {
    return String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
}

/**
 * Construye el script de extracción de Data Extensions para el stack del cliente activo.
 * @param {string} stackKey - Stack detectado al hacer login (p. ej. "S50"); si no hay, devuelve null.
 * @param {string|null} [userName=null] - Si se indica, el script solo recoge las DEs creadas o
 *   modificadas por ese usuario (comparando por nombre), lo que deja un JSON mucho más pequeño.
 * @returns {{script: string, contactBuilderUrl: string, stack: string}|null}
 */
export function buildDeExtractionScript(stackKey, userName = null) {
    if (!stackKey || stackKey === 'No disponible') return null;

    const stackNum = stackKey.toLowerCase().replace('s', '');
    const finalStack = 's' + stackNum;
    const mcBaseUrl = `https://mc.${finalStack}.marketingcloudapps.com`;
    const userFilterName = userName ? normalizeUserName(userName) : null;

    const script = `(async () => {
        console.log("Iniciando extracción de Data Extensions en ${finalStack}...");
        const baseUrl = "${mcBaseUrl}";
        const allDEs = [];
        // Nombre normalizado del usuario a filtrar (null = todas las DEs, como en la auditoría).
        const userFilter = ${JSON.stringify(userFilterName)};
        const norm = s => String(s || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').trim().toLowerCase();

        async function fetchApi(url) {
            try {
                const r = await fetch(url);
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return await r.json();
            } catch (err) {
                console.error('Error en', url, err);
                return null;
            }
        }

        // Raíces de Contact Builder que se recorren y origen con el que se marca cada DE.
        const ROOT_TYPES = { dataextension: 'own', shared_data: 'shared', synchronizeddataextension: 'synchronized', salesforcedataextension: 'salesforce' };

        async function processFolder(folderId, folderName, rootType) {
            console.log('Procesando:', folderName);
            let page = 1, pageSize = 200, hasMore = true;
            while (hasMore) {
                const deUrl = \`\${baseUrl}/contactsmeta/fuelapi/data-internal/v1/customobjects/category/\${folderId}?retrievalType=1&$page=\${page}&$pagesize=\${pageSize}&$orderBy=modifiedDate%20DESC\`;
                const data = await fetchApi(deUrl);
                if (data && data.items && data.items.length > 0) {
                    data.items.forEach(item => {
                        if (userFilter && norm(item.createdByName) !== userFilter && norm(item.modifiedByName) !== userFilter) return;
                        allDEs.push({
                            name: item.name,
                            key: item.key,
                            description: item.description,
                            categoryId: item.categoryId,
                            folderPath: folderName,
                            rootType: rootType,
                            isSendable: item.isSendable,
                            isTestable: item.isTestable,
                            createdByName: item.createdByName,
                            createdDate: item.createdDate,
                            modifiedByName: item.modifiedByName,
                            modifiedDate: item.modifiedDate,
                            dataRetentionProperties: item.dataRetentionProperties,
                            fieldCount: item.fieldCount,
                            rowCount: item.rowCount
                        });
                    });
                    if (data.items.length < pageSize) hasMore = false; else page++;
                } else hasMore = false;
            }
            const childrenUrl = \`\${baseUrl}/contactsmeta/fuelapi/legacy/v1/beta/folder/\${folderId}/children?Localization=true&$top=1000&$skip=0\`;
            const children = await fetchApi(childrenUrl);
            if (children && children.entry) {
                for (const child of children.entry) {
                    await processFolder(child.id, \`\${folderName} > \${child.name}\`, rootType);
                }
            }
        }

        const rootUrl = \`\${baseUrl}/contactsmeta/fuelapi/legacy/v1/beta/folder?$where=allowedtypes%20in%20(%27synchronizeddataextension%27,%20%27dataextension%27,%20%27shared_data%27,%20%27salesforcedataextension%27,%20%27recyclebin%27)&Localization=true\`;
        const root = await fetchApi(rootUrl);

        if (root && root.entry) {
            const roots = root.entry.filter(f => ROOT_TYPES[f.type]);
            if (roots.length > 0) {
                for (const r of roots) await processFolder(r.id, r.name, ROOT_TYPES[r.type]);
                const json = JSON.stringify(allDEs, null, 2);

                const modal = document.createElement('div');
                modal.style.cssText = 'position:fixed;top:10%;left:20%;width:60%;height:70%;background:#fff;border:2px solid #0070d2;border-radius:8px;z-index:999999;padding:20px;box-shadow:0 0 20px rgba(0,0,0,.5);display:flex;flex-direction:column;font-family:sans-serif;';
                modal.innerHTML = \`
                    <h2 style="margin-top:0;color:#0070d2;">Extracción finalizada — \${allDEs.length} Data Extensions\${userFilter ? ' del usuario' : ''}</h2>
                    <p>Copia el JSON de abajo y pégalo en MC API Helper.</p>
                    <div style="display:flex;gap:8px;margin-bottom:10px;">
                        <button id="de-copy-btn" style="padding:8px 16px;background:#0070d2;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;">Copiar JSON</button>
                        <button id="de-close-btn" style="padding:8px 16px;background:#ccc;color:#333;border:none;border-radius:4px;cursor:pointer;">Cerrar</button>
                    </div>
                    <textarea id="de-json-area" style="flex:1;font-size:11px;font-family:monospace;resize:none;border:1px solid #ccc;border-radius:4px;padding:8px;">\${json}</textarea>
                \`;
                document.body.appendChild(modal);
                // Dentro del iframe de Contact Builder la API del portapapeles está bloqueada por la
                // política de permisos: se copia seleccionando el textarea, y si tampoco se puede,
                // se deja seleccionado para copiarlo a mano.
                document.getElementById('de-copy-btn').onclick = () => {
                    const btn = document.getElementById('de-copy-btn');
                    const area = document.getElementById('de-json-area');
                    const done = (ok) => {
                        btn.textContent = ok ? 'Copiado' : 'Pulsa Ctrl+C';
                        btn.style.background = ok ? '#2e844a' : '#dd7a01';
                        setTimeout(() => { btn.textContent = 'Copiar JSON'; btn.style.background = '#0070d2'; }, 3000);
                    };
                    area.focus();
                    area.select();
                    let copied = false;
                    try { copied = document.execCommand('copy'); } catch (e) { copied = false; }
                    if (copied) { done(true); return; }
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(json).then(() => done(true), () => done(false));
                    } else {
                        done(false);
                    }
                };
                document.getElementById('de-close-btn').onclick = () => modal.remove();
            } else { console.error('No se encontró la carpeta raíz de Data Extensions.'); }
        } else { console.error('No se pudo obtener el árbol de carpetas.'); }
    })();`;

    return {
        script,
        contactBuilderUrl: `${mcBaseUrl}/contactsmeta/fuelapi/data-internal/v1/customobjects/category/`,
        stack: finalStack
    };
}

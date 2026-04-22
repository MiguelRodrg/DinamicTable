/* ============================================================
   PivotCSV — app.js
   Tabla dinámica desde CSV con drag & drop y generación HTML
   ============================================================ */

'use strict';

// ─── Estado global ───────────────────────────────────────────
const state = {
  headers: [],        // nombres de columnas del CSV
  data:    [],        // array de objetos {campo: valor}
  available: [],      // campos no asignados
  columns:   [],      // campos en grupo Columnas (ordenados)
  rows:      [],      // campos en grupo Filas (ordenados)
  value:     null,    // campo único de Valores
  dragging:  null,    // { field, fromGroup } durante drag
  zonesReady: false,  // evitar duplicar listeners de drop zones
};

// ─── Init ────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  setupUpload();
  document.getElementById('generate-btn').addEventListener('click', onGenerate);
});

// ─── Carga de archivo ────────────────────────────────────────
function setupUpload() {
  const fileInput = document.getElementById('file-input');
  const dropZone  = document.getElementById('drop-zone');

  dropZone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', e => {
    if (e.target.files[0]) loadFile(e.target.files[0]);
  });

  dropZone.addEventListener('dragover', e => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
  });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
  dropZone.addEventListener('drop', e => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) loadFile(file);
  });
}

function loadFile(file) {
  if (!file.name.toLowerCase().endsWith('.csv')) {
    setStatus('error', '✕ El archivo debe tener extensión .csv');
    return;
  }
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const parsed = parseCSV(e.target.result);
      if (!parsed || !parsed.headers.length) {
        setStatus('error', '✕ No se pudo leer el CSV. Verifica el formato.');
        return;
      }
      state.headers   = parsed.headers;
      state.data      = parsed.rows;
      state.available = [...parsed.headers];
      state.columns   = [];
      state.rows      = [];
      state.value     = null;

      setStatus('success',
        `✓ Archivo "${file.name}" cargado — ${parsed.headers.length} campos, ${parsed.rows.length} registros.`);
      document.getElementById('config-section').hidden = false;
      document.getElementById('output-section').hidden = true;
      renderConfig();
      if (!state.zonesReady) {
        setupDropZones();
        state.zonesReady = true;
      }
    } catch (err) {
      setStatus('error', '✕ Error al parsear: ' + err.message);
    }
  };
  reader.readAsText(file, 'UTF-8');
}

function setStatus(type, msg) {
  const el = document.getElementById('file-status');
  el.textContent = msg;
  el.className   = 'file-status ' + type;
}

// ─── Parser CSV ──────────────────────────────────────────────
function parseCSV(raw) {
  const text = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // Tokenizar respetando comillas
  function splitLine(line) {
    const parts = [];
    let f = '', inQ = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') {
        if (inQ && line[i + 1] === '"') { f += '"'; i++; }
        else inQ = !inQ;
      } else if (c === ',' && !inQ) {
        parts.push(f.trim()); f = '';
      } else {
        f += c;
      }
    }
    parts.push(f.trim());
    return parts;
  }

  // Separar líneas respetando comillas multilínea
  const lines = [];
  let line = '', inQ = false;
  for (const c of text) {
    if (c === '"') { inQ = !inQ; line += c; }
    else if (c === '\n' && !inQ) { if (line.trim()) lines.push(line); line = ''; }
    else { line += c; }
  }
  if (line.trim()) lines.push(line);

  if (!lines.length) return null;

  const headers = splitLine(lines[0]);
  const rows = lines.slice(1).map(l => {
    const vals = splitLine(l);
    const obj  = {};
    headers.forEach((h, i) => { obj[h] = (vals[i] ?? '').trim(); });
    return obj;
  });

  return { headers, rows };
}

// ─── Render Config UI ────────────────────────────────────────
function renderConfig() {
  renderAvailable();
  renderZone('columns');
  renderZone('rows');
  renderZone('value');
  validate();
}

function renderAvailable() {
  const pool = document.getElementById('available-pool');
  pool.innerHTML = '';
  if (!state.available.length) {
    pool.innerHTML = '<span class="empty-hint">Todos los campos están asignados</span>';
    return;
  }
  state.available.forEach(field => pool.appendChild(makeChip(field, 'available')));
}

function renderZone(group) {
  const zone = document.getElementById('zone-' + group);
  zone.innerHTML = '';

  const items = group === 'value'
    ? (state.value ? [state.value] : [])
    : state[group];

  if (!items.length) {
    zone.innerHTML = `<span class="drop-hint-inner">${
      group === 'value' ? 'Arrastra un campo aquí' : 'Arrastra campos aquí'
    }</span>`;
    return;
  }

  items.forEach((field, idx) => {
    zone.appendChild(makeGroupItem(field, group, idx, items.length));
  });
}

// Chip de campo disponible
function makeChip(field, source) {
  const el = document.createElement('div');
  el.className    = 'field-chip';
  el.draggable    = true;
  el.dataset.field  = field;
  el.dataset.source = source;
  el.innerHTML = `<span class="chip-drag">⠿</span>${esc(field)}`;
  el.addEventListener('dragstart', onDragStart);
  return el;
}

// Item dentro de un grupo
function makeGroupItem(field, group, idx, total) {
  const el = document.createElement('div');
  el.className    = 'group-item';
  el.draggable    = true;
  el.dataset.field  = field;
  el.dataset.source = group;

  const handle = document.createElement('span');
  handle.className = 'drag-handle';
  handle.textContent = '⠿';

  const label = document.createElement('span');
  label.className = 'item-label';
  label.textContent = field;

  const ctrl = document.createElement('div');
  ctrl.className = 'item-controls';

  if (group !== 'value') {
    if (idx > 0) {
      const up = btn('↑', 'Subir', () => shiftField(field, group, -1));
      ctrl.appendChild(up);
    }
    if (idx < total - 1) {
      const dn = btn('↓', 'Bajar', () => shiftField(field, group, +1));
      ctrl.appendChild(dn);
    }
  }

  const rm = btn('×', 'Quitar', () => moveField(field, group, 'available'));
  rm.classList.add('remove');
  ctrl.appendChild(rm);

  el.appendChild(handle);
  el.appendChild(label);
  el.appendChild(ctrl);
  el.addEventListener('dragstart', onDragStart);
  return el;
}

function btn(text, title, onClick) {
  const b = document.createElement('button');
  b.className = 'ctrl-btn';
  b.textContent = text;
  b.title = title;
  b.addEventListener('click', e => { e.stopPropagation(); onClick(); });
  return b;
}

// ─── Drag & Drop ─────────────────────────────────────────────
function onDragStart(e) {
  state.dragging = {
    field:     e.currentTarget.dataset.field,
    fromGroup: e.currentTarget.dataset.source,
  };
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', state.dragging.field);
}

function setupDropZones() {
  // Pool de disponibles
  const pool = document.getElementById('available-pool');
  makeDroppable(pool, 'available');

  // Los tres grupos
  ['columns', 'rows', 'value'].forEach(g => {
    makeDroppable(document.getElementById('zone-' + g), g);
  });
}

function makeDroppable(el, group) {
  el.addEventListener('dragover', e => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    el.classList.add('drag-over');
  });
  el.addEventListener('dragleave', () => el.classList.remove('drag-over'));
  el.addEventListener('drop', e => {
    e.preventDefault();
    el.classList.remove('drag-over');
    if (state.dragging) {
      moveField(state.dragging.field, state.dragging.fromGroup, group);
      state.dragging = null;
    }
  });
}

// ─── Movimiento de campos ─────────────────────────────────────
function moveField(field, from, to) {
  if (from === to) return;

  // Quitar del origen
  if (from === 'available') {
    state.available = state.available.filter(f => f !== field);
  } else if (from === 'value') {
    state.value = null;
  } else {
    state[from] = state[from].filter(f => f !== field);
  }

  // Agregar al destino
  if (to === 'available') {
    state.available.push(field);
  } else if (to === 'value') {
    if (state.value) state.available.push(state.value); // devolver anterior
    state.value = field;
  } else {
    // No duplicar si ya está (puede ocurrir al re-renderizar)
    if (!state[to].includes(field)) state[to].push(field);
  }

  renderConfig();
}

function shiftField(field, group, delta) {
  const arr = state[group];
  const i   = arr.indexOf(field);
  if (i < 0) return;
  const j = i + delta;
  if (j < 0 || j >= arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
  renderConfig();
}

// ─── Validación ───────────────────────────────────────────────
function validate() {
  const errors = [];

  if (!state.columns.length) {
    errors.push('⚠ Debe haber al menos un campo en <strong>Columnas</strong>.');
  }
  if (!state.value) {
    errors.push('⚠ Debe asignar un campo a <strong>Valores</strong>.');
  }

  // Detectar duplicados entre grupos
  const allGroups = [...state.columns, ...state.rows, ...(state.value ? [state.value] : [])];
  const seen = new Set();
  for (const f of allGroups) {
    if (seen.has(f)) {
      errors.push(`⚠ El campo <strong>"${esc(f)}"</strong> aparece en más de un grupo.`);
    }
    seen.add(f);
  }

  // Info de tipo de valor
  if (state.value && state.data.length) {
    const numeric = isNumericField(state.data, state.value);
    const infoEl  = document.createElement('div');
    const tipo    = numeric ? 'numérico (se sumará)' : 'texto (se contarán ocurrencias)';
    errors.push(`ℹ Campo "<strong>${esc(state.value)}</strong>" detectado como ${tipo}.`);
  }

  const area = document.getElementById('validation-area');
  area.innerHTML = errors.map((msg, i) => {
    const cls = msg.startsWith('⚠') ? 'error' : 'info';
    return `<div class="val-msg ${cls}">${msg}</div>`;
  }).join('');

  const realErrors = errors.filter(m => m.startsWith('⚠'));
  document.getElementById('generate-btn').disabled = realErrors.length > 0;
}

// ─── ¿Es campo numérico? ──────────────────────────────────────
function isNumericField(data, field) {
  return data.every(r => {
    const v = r[field];
    return v === '' || v === null || (!isNaN(Number(v)) && v.trim() !== '');
  });
}

// ─── Generar tabla ────────────────────────────────────────────
function onGenerate() {
  const errors = Array.from(document.querySelectorAll('.val-msg.error'));
  if (errors.length) return;

  const groupLevels = [...state.columns, ...state.rows];
  const valueField  = state.value;
  const isNumeric   = isNumericField(state.data, valueField);
  // effectiveN: nº real de niveles (columnas+filas para numérico; +1 para texto)
  const effectiveN  = isNumeric ? groupLevels.length : groupLevels.length + 1;

  const tree = buildTree(state.data, groupLevels, valueField, isNumeric);

  const meta = document.getElementById('output-meta');
  meta.innerHTML = `
    Columnas: <strong>${state.columns.map(esc).join(' → ')}</strong>
    ${state.rows.length ? `| Filas: <strong>${state.rows.map(esc).join(' → ')}</strong>` : ''}
    | Valores: <strong>${esc(valueField)}</strong>
    | Tipo: <strong>${isNumeric ? 'Numérico' : 'Texto (conteo)'}</strong>
    | Niveles efectivos: <strong>${effectiveN}</strong>
  `;

  const tableHTML = renderPivotTable(tree, groupLevels, valueField, isNumeric, effectiveN);
  document.getElementById('table-container').innerHTML = tableHTML;

  const out = document.getElementById('output-section');
  out.hidden = false;
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ─── Construcción del árbol JSON ──────────────────────────────
function buildTree(data, groupLevels, valueField, isNumeric) {
  function group(records, lvlIdx) {
    if (lvlIdx === groupLevels.length) {
      // Nivel hoja: nodos de valor
      if (isNumeric) {
        return records.map(r => ({
          Nivel: lvlIdx + 1,
          Campo: valueField,
          Grupo: 2,
          Valor: parseFloat(r[valueField]) || 0,
        }));
      } else {
        // Agrupar por texto único y contar
        const counts = new Map();
        const order  = [];
        for (const r of records) {
          const v = r[valueField];
          if (!counts.has(v)) { counts.set(v, 0); order.push(v); }
          counts.set(v, counts.get(v) + 1);
        }
        return order.map(v => ({
          Nivel:  lvlIdx + 1,
          Campo:  valueField,
          Nombre: v,
          Grupo:  2,
          Valor:  counts.get(v),
        }));
      }
    }

    // Agrupar por campo actual
    const field   = groupLevels[lvlIdx];
    const groups  = new Map();
    const order   = [];

    for (const r of records) {
      const key = r[field];
      if (!groups.has(key)) { groups.set(key, []); order.push(key); }
      groups.get(key).push(r);
    }

    return order.map(name => {
      const children = group(groups.get(name), lvlIdx + 1);
      const subtotal = sumNodes(children);
      return {
        Nivel:    lvlIdx + 1,
        Campo:    field,
        Nombre:   name,
        Grupo:    1,
        Subtotal: subtotal,
        Hijos:    children,
      };
    });
  }

  return group(data, 0);
}

function sumNodes(nodes) {
  return nodes.reduce((s, n) => s + (n.Grupo === 2 ? n.Valor : n.Subtotal), 0);
}

// ─── Aplanado del árbol en filas ──────────────────────────────
// Devuelve array de {type:'data'|'subtotal', path, valueNode, node, ancestors}
function flattenTree(nodes, effectiveN) {
  const out = [];

  function walk(list, path) {
    for (const node of list) {
      if (node.Grupo === 2) {
        // Nodo hoja
        out.push({ type: 'data', path: [...path], valueNode: node });
      } else {
        walk(node.Hijos, [...path, node]);
        // Generar fila de subtotal SOLO para niveles < effectiveN
        // (el nivel más profundo de agrupación no lleva subtotal propio)
        if (node.Nivel < effectiveN) {
          out.push({ type: 'subtotal', node, ancestors: [...path] });
        }
      }
    }
  }

  walk(nodes, []);
  return out;
}

// ─── Cálculo de rowspans ──────────────────────────────────────
function computeRowspans(flatRows, effectiveN) {
  const firstRow = new Map();  // node → primer índice de fila
  const lastRow  = new Map();  // node → último índice (inclusivo)

  for (let ri = 0; ri < flatRows.length; ri++) {
    const row = flatRows[ri];

    if (row.type === 'data') {
      for (const node of row.path) {
        if (!firstRow.has(node)) firstRow.set(node, ri);
        lastRow.set(node, ri);
      }
    } else {
      // Fila de subtotal:
      // - Los ancestros incluyen esta fila en su rowspan
      for (const anc of row.ancestors) {
        lastRow.set(anc, ri);
      }
      // - El nodo mismo incluye esta fila si nivel >= 2
      if (row.node.Nivel >= 2) {
        lastRow.set(row.node, ri);
      }
      // - Nivel 1: el nodo NO incluye su propia fila de subtotal en el rowspan
    }
  }

  return node => {
    const f = firstRow.get(node) ?? 0;
    const l = lastRow.get(node) ?? f;
    return l - f + 1;
  };
}

// ─── Renderizado de la tabla HTML ─────────────────────────────
function renderPivotTable(tree, groupLevels, valueField, isNumeric, effectiveN) {
  const TOTAL = 2 * effectiveN;

  const flatRows    = flattenTree(tree, effectiveN);
  const getRowspan  = computeRowspans(flatRows, effectiveN);
  const rendered    = new Set();  // nodos ya renderizados (con rowspan)

  // ── Encabezado ──
  let thead = '<tr>';

  // Columnas de agrupación (todas)
  for (const gl of groupLevels) {
    thead += `<th>${esc(gl)}</th>`;
  }
  // Para no-numérico: columna extra con el campo de valor como agrupación texto
  if (!isNumeric) {
    thead += `<th>${esc(valueField)}</th>`;
  }
  // Columna de valor / conteo
  thead += `<th class="th-value">${esc(isNumeric ? valueField : 'Conteo')}</th>`;
  // Columnas de subtotales (de nivel effectiveN-1 hacia nivel 1)
  for (let k = effectiveN - 1; k >= 1; k--) {
    const levelName = k <= groupLevels.length ? groupLevels[k - 1] : valueField;
    thead += `<th class="th-sub">Subtotal ${esc(levelName)}</th>`;
  }
  thead += '</tr>';

  // ── Cuerpo ──
  let tbody = '';

  for (let ri = 0; ri < flatRows.length; ri++) {
    const row = flatRows[ri];
    tbody += '<tr>';

    if (row.type === 'data') {
      // ── Celdas de agrupación (con rowspan) ──
      for (const node of row.path) {
        if (!rendered.has(node)) {
          rendered.add(node);
          const rs  = getRowspan(node);
          const cls = `group-cell lv${Math.min(node.Nivel, 5)}`;
          tbody += `<td rowspan="${rs}" class="${cls}">${esc(node.Nombre)}</td>`;
        }
        // Si ya fue renderizado, el rowspan cubre esta fila → omitir td
      }

      // Para no-numérico: nombre del valor texto en columna extra
      if (!isNumeric) {
        tbody += `<td class="val-name-cell">${esc(row.valueNode.Nombre ?? '')}</td>`;
      }

      // Celda de valor/conteo
      tbody += `<td class="data-val">${fmt(row.valueNode.Valor)}</td>`;

      // Celdas vacías para columnas de subtotal (effectiveN - 1 columnas)
      for (let s = 0; s < effectiveN - 1; s++) {
        tbody += '<td class="empty-st"></td>';
      }

    } else {
      // ── Fila de subtotal ──
      const { node } = row;
      const k = node.Nivel; // 1..effectiveN-1

      /*
        Fórmula (derivada del ejemplo HTML):
          TOTAL = 2 * effectiveN
          valueCol = TOTAL - k + 1   (col 1-indexed donde va el valor del subtotal)
          Para k = 1: todas las cols libres → colspan = TOTAL-1, value en col TOTAL
          Para k ≥ 2: cols 1..k cubiertas por rowspan
            firstFree = k + 1
            colspan   = valueCol - firstFree = 2*(effectiveN - k)
            value en col valueCol
            Celdas vacías después = k - 1
      */
      const valueCol = TOTAL - k + 1;

      if (k === 1) {
        // Nivel 1: el td del elemento NO cubre la fila de subtotal
        // → todas las TOTAL columnas están libres
        const label = `Subtotal "${esc(node.Nombre)}"`;
        tbody += `<td colspan="${TOTAL - 1}" class="subtotal-label">${label}</td>`;
        tbody += `<td class="subtotal-value">${fmt(node.Subtotal)}</td>`;

      } else {
        // Niveles 2..effectiveN-1: cols 1..k cubiertas por rowspans
        const firstFree = k + 1;
        const colspan   = valueCol - firstFree; // = 2*(effectiveN - k)
        const label     = `Subtotal "${esc(node.Nombre)}"`;

        if (colspan > 0) {
          tbody += `<td colspan="${colspan}" class="subtotal-label">${label}</td>`;
        } else {
          // colspan=0 no existe en HTML; igual ponemos algo para que no quede vacío
          // Esto solo ocurre cuando el nivel es tan profundo que no hay espacio para el texto.
          // En ese caso ponemos el label dentro de la celda del valor.
        }

        // Celda de valor
        const valLabel = colspan === 0
          ? `<small style="color:var(--muted);font-size:.75em">${label} </small>${fmt(node.Subtotal)}`
          : fmt(node.Subtotal);
        tbody += `<td class="subtotal-value">${valLabel}</td>`;

        // Celdas vacías para las columnas de subtotal de niveles superiores (k-1 celdas)
        for (let s = 0; s < k - 1; s++) {
          tbody += '<td class="empty-st"></td>';
        }
      }
    }

    tbody += '</tr>';
  }

  // ── Fila de TOTAL GENERAL ──
  const grandTotal = sumNodes(tree);
  tbody += `<tr class="grand-total-row">`;
  tbody += `<td colspan="${TOTAL - 1}" class="grand-total-label">▶ TOTAL GENERAL</td>`;
  tbody += `<td class="grand-total-value">${fmt(grandTotal)}</td>`;
  tbody += `</tr>`;

  return `<table class="pivot-table">
  <thead>${thead}</thead>
  <tbody>${tbody}</tbody>
</table>`;
}

// ─── Utilidades ───────────────────────────────────────────────
// Escapado HTML básico
function esc(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Formato numérico colombiano
function fmt(n) {
  if (n == null) return '';
  if (typeof n !== 'number') return esc(String(n));
  const opts = n % 1 === 0
    ? { maximumFractionDigits: 0 }
    : { minimumFractionDigits: 2, maximumFractionDigits: 2 };
  return n.toLocaleString('es-CO', opts);
}

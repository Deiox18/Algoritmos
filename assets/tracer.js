/* ==========================================================================
   TRACER — resuelve paso a paso los ejercicios escritos del parcial:
   montículos, counting sort, radix, bucket, quicksort y programación dinámica.
   Produce HTML. Sin dependencias (usa EOS.esc si existe).
   ========================================================================== */
(function () {
  'use strict';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const INF = Infinity;
  const f = v => (v === INF ? '∞' : esc(v));

  /* ------------------------------------------------------------ utilidades */
  function parseList(s) {
    const t = String(s).replace(/[\[\]]/g, ' ').split(/[\s,;]+/).filter(Boolean);
    const nums = t.every(x => /^-?\d+(\.\d+)?$/.test(x));
    return { vals: nums ? t.map(Number) : t, raw: t, numeric: nums };
  }
  const arr = (A, cls) => '<div class="tr-arr">' + A.map((x, i) => '<span class="' + ((cls && cls[i]) || '') + '"><b>' + f(x) + '</b><i>' + i + '</i></span>').join('') + '</div>';
  const step = (title, body, kind) => '<div class="tr-step' + (kind ? ' ' + kind : '') + '"><div class="tr-step-t">' + title + '</div>' + body + '</div>';
  const note = t => '<p class="tr-note">' + t + '</p>';
  const lst = A => '<code class="tr-list">[' + A.map(f).join(', ') + ']</code>';

  function treeSVG(A, n, hl) {
    n = n == null ? A.length : n;
    if (n === 0) return '<div class="tr-note">(montículo vacío)</div>';
    const levels = Math.floor(Math.log2(n)) + 1, W = Math.max(320, Math.min(760, 2 ** (levels - 1) * 56)), LH = 58, R = 17;
    const H = levels * LH + 10;
    const pos = i => { const d = Math.floor(Math.log2(i + 1)), k = i - (2 ** d - 1); return [(k + 0.5) / 2 ** d * W, 24 + d * LH]; };
    let e = '', nd = '';
    for (let i = 1; i < n; i++) { const [x1, y1] = pos((i - 1) >> 1), [x2, y2] = pos(i); e += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }
    for (let i = 0; i < n; i++) {
      const [x, y] = pos(i), c = hl && hl[i] ? ' class="' + hl[i] + '"' : '';
      nd += `<g${c}><circle cx="${x}" cy="${y}" r="${R}"/><text x="${x}" y="${y}">${esc(A[i])}</text><text class="ix" x="${x + R + 3}" y="${y - R + 2}">${i}</text></g>`;
    }
    return `<svg class="tr-tree" viewBox="0 0 ${W} ${H}" style="max-width:${W}px">${e}${nd}</svg>`;
  }

  /* ------------------------------------------------------------ MONTÍCULOS */
  function heapLess(type) { return type === 'min' ? (a, b) => a < b : (a, b) => a > b; }
  function siftDown(A, n, i, better, log) {
    while (true) {
      const l = 2 * i + 1, r = 2 * i + 2;
      let m = i;
      if (l < n && better(A[l], A[m])) m = l;
      if (r < n && better(A[r], A[m])) m = r;
      if (m === i) { if (log && l < n) log.push(`${esc(A[i])} (pos ${i}) ya cumple frente a sus hijos ${esc(A[l])}${r < n ? ', ' + esc(A[r]) : ''}.`); break; }
      if (log) log.push(`${esc(A[i])} (pos ${i}) ↔ ${esc(A[m])} (pos ${m})`);
      [A[i], A[m]] = [A[m], A[i]];
      i = m;
    }
  }
  function siftUp(A, i, better, log) {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (better(A[i], A[p])) { if (log) log.push(`${esc(A[i])} (pos ${i}) sube: es ${better === heapLess('min') ? 'menor' : 'mejor'} que su padre ${esc(A[p])} (pos ${p}) → intercambio`); [A[i], A[p]] = [A[p], A[i]]; i = p; }
      else { if (log) log.push(`${esc(A[i])} (pos ${i}) se queda: su padre ${esc(A[p])} ya cumple.`); break; }
    }
  }
  const word = t => (t === 'min' ? 'mínimo' : 'máximo');
  const cmpWord = t => (t === 'min' ? 'menor' : 'mayor');

  function heapBuild(A0, type, opts) {
    opts = opts || {};
    const A = A0.slice(), n = A.length, better = heapLess(type);
    let h = '';
    if (!opts.noIntro) h += step('Arreglo inicial (leído como árbol por niveles)', arr(A) + treeSVG(A));
    h += note(`Build-Heap: aplicamos <b>heapify</b> desde <code>i = n//2 − 1 = ${Math.floor(n / 2) - 1}</code> hasta <code>0</code>. Las posiciones ≥ ${Math.floor(n / 2)} son hojas.`);
    let rows = '';
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      const log = [];
      siftDown(A, n, i, better, log);
      rows += `<tr><td class="mono">i = ${i}</td><td>${log.join('<br>')}</td><td>${lst(A)}</td></tr>`;
    }
    h += '<div class="tr-tw"><table class="tr-table"><thead><tr><th>Paso</th><th>Qué pasa (el ' + cmpWord(type) + ' de padre e hijos sube)</th><th>Arreglo</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    h += step(`Montículo ${word(type)} construido`, arr(A) + treeSVG(A), 'ok');
    return { A, html: h };
  }

  function heapSortTrace(A0, type) {
    const b = heapBuild(A0, type), A = b.A, n = A.length, better = heapLess(type);
    let h = b.html, rows = '';
    for (let i = n - 1; i > 0; i--) {
      const top = A[0];
      [A[0], A[i]] = [A[i], A[0]];
      const log = [];
      siftDown(A, i, 0, better, log);
      const cls = {}; for (let k = i; k < n; k++) cls[k] = 'done';
      rows += `<tr><td class="mono">${n - i}</td><td>Raíz <b>${esc(top)}</b> ↔ A[${i}]. ${log.length ? 'Heapify(0): ' + log.join('; ') : ''}</td><td>${lst(A.slice(0, i))} <span class="tr-sep">|</span> ${lst(A.slice(i))}</td></tr>`;
    }
    h += '<div class="tr-tw"><table class="tr-table"><thead><tr><th>#</th><th>Extracción</th><th>heap <span class="tr-sep">|</span> parte ordenada</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    h += step(`Resultado (${type === 'min' ? 'con min-heap queda DESCENDENTE' : 'con max-heap queda ASCENDENTE'})`, arr(A, Object.fromEntries(A.map((_, i) => [i, 'done']))), 'ok');
    return { A, html: h };
  }

  function heapExtract(A0, type) {
    const A = A0.slice(), better = heapLess(type), top = A[0], last = A[A.length - 1];
    let h = step('Montículo de partida', arr(A) + treeSVG(A));
    A[0] = last; A.pop();
    h += note(`Sacamos la raíz <b>${esc(top)}</b> (el ${word(type)}). El último elemento <b>${esc(last)}</b> pasa a la raíz y el arreglo se acorta en 1.`);
    h += step('Después de mover el último a la raíz', arr(A, { 0: 'hl' }));
    const log = []; siftDown(A, A.length, 0, better, log);
    h += note('Lo bajamos (heapify desde la raíz) intercambiándolo con su hijo ' + cmpWord(type) + ':<br>' + (log.join('<br>') || '—'));
    h += step(`Montículo tras eliminar ${esc(top)}`, arr(A) + treeSVG(A), 'ok');
    return { A, html: h };
  }

  function heapInsert(A0, x, type) {
    const A = A0.slice(), better = heapLess(type);
    let h = step('Montículo de partida', arr(A) + treeSVG(A));
    A.push(x);
    h += note(`Insertamos <b>${esc(x)}</b> al final (posición ${A.length - 1}, la primera hoja libre) y lo subimos comparando con su padre <code>(i − 1) // 2</code>:`);
    const log = []; siftUp(A, A.length - 1, better, log);
    h += note(log.join('<br>') || '—');
    h += step(`Montículo tras insertar ${esc(x)}`, arr(A) + treeSVG(A), 'ok');
    return { A, html: h };
  }

  /* ------------------------------------------------------------ COUNTING SORT */
  function countingTrace(A, labels) {
    const isStr = A.some(x => typeof x === 'string');
    const key = isStr ? (c => c.charCodeAt(0)) : (x => x);
    const ks = A.map(key), mn = isStr ? Math.min(...ks) : Math.min(0, ...ks), mx = Math.max(...ks), k = mx - mn;
    const C = new Array(k + 1).fill(0), B = new Array(A.length).fill('');
    const idx = Array.from({ length: k + 1 }, (_, i) => i + mn);
    const head = idx.map(v => '<th>' + (isStr ? esc(String.fromCharCode(v)) : v) + '</th>').join('');
    const row = (name, vals) => '<tr><th>' + name + '</th>' + vals.map(v => '<td>' + f(v) + '</td>').join('') + '</tr>';
    let h = step('Entrada', arr(A));
    if (mn !== 0) h += note(`Hay valores desde ${isStr ? 'el código ' + mn : mn}: la casilla de x es <code>x − ${mn}</code>.`);
    A.forEach(x => C[key(x) - mn]++);
    let t = '<div class="tr-tw"><table class="tr-table tr-grid"><thead><tr><th>valor</th>' + head + '</tr></thead><tbody>' + row('C contado', C);
    for (let i = 1; i <= k; i++) C[i] += C[i - 1];
    t += row('C acumulado', C) + '</tbody></table></div>';
    h += step('Fases 1 y 2: contar y acumular', t + note('C acumulado[v] = cuántos elementos son ≤ v = la posición (1-index) donde va el ÚLTIMO v.'));
    let rows = '';
    for (let j = A.length - 1; j >= 0; j--) {
      const c = key(A[j]) - mn;
      const pos = C[c] - 1;
      B[pos] = A[j]; C[c]--;
      rows += `<tr><td class="mono">j = ${j}</td><td>A[${j}] = <b>${esc(A[j])}</b>${labels ? ' (' + esc(labels[j]) + ')' : ''}</td><td>B[${pos}] ← ${esc(A[j])}</td><td>C[${isStr ? esc(String.fromCharCode(c + mn)) : c + mn}] = ${C[c]}</td></tr>`;
    }
    h += step('Fase 3: colocar de atrás hacia adelante (estable)', '<div class="tr-tw"><table class="tr-table"><thead><tr><th>j</th><th>Elemento</th><th>Va a</th><th>C queda</th></tr></thead><tbody>' + rows + '</tbody></table></div>');
    h += step('Resultado B', arr(B), 'ok');
    return { A: B, html: h };
  }

  /* ------------------------------------------------------------ RADIX LSD */
  function digitsOf(raw, numeric) {
    // devuelve {digits: [[d0..dm-1]], m, label}
    const isDec = raw.some(s => /\./.test(String(s)));
    if (isDec) {
      const fr = raw.map(s => String(s).split('.')[1] || '');
      const m = Math.max(...fr.map(x => x.length));
      return { m, digits: fr.map(x => (x + '0'.repeat(m - x.length)).split('').map(Number)), kind: 'dec', pad: raw.map((s, i) => String(s).split('.')[0] + '.' + fr[i] + '<span class="tr-pad">' + '0'.repeat(m - fr[i].length) + '</span>') };
    }
    if (numeric) {
      const m = Math.max(...raw.map(s => String(Math.abs(+s)).length));
      return { m, digits: raw.map(s => String(Math.abs(+s)).padStart(m, '0').split('').map(Number)), kind: 'int', pad: raw.map(s => '<span class="tr-pad">' + '0'.repeat(m - String(s).length) + '</span>' + s) };
    }
    const m = Math.max(...raw.map(s => s.length));
    return { m, digits: raw.map(s => s.padEnd(m, '\0').split('').map(c => c.charCodeAt(0))), kind: 'str', pad: raw.map(s => esc(s) + '<span class="tr-pad">' + '·'.repeat(m - s.length) + '</span>') };
  }

  function radixTrace(raw, numeric) {
    const D = digitsOf(raw, numeric);
    let order = raw.map((_, i) => i);
    const name = D.kind === 'dec' ? 'decimal' : D.kind === 'int' ? 'dígito' : 'carácter';
    let h = step('Entrada (rellenada para que todos tengan ' + D.m + ' ' + name + (D.m > 1 ? 'es' : '') + ')', '<div class="tr-chips">' + D.pad.map(p => '<span>' + p + '</span>').join('') + '</div>');
    h += note(D.kind === 'dec' ? 'Empezamos por el decimal de más a la DERECHA (el menos significativo). Cada pasada reparte en 10 casilleros respetando el orden de llegada (estable) y luego se leen en orden 0 → 9.' : D.kind === 'int' ? 'Pasada 1 = unidades, pasada 2 = decenas, … Cada pasada es estable: dentro de un casillero se respeta el orden de llegada.' : 'Desde la última letra hasta la primera; las palabras cortas se rellenan con un carácter menor que cualquier letra (·).');
    for (let p = D.m - 1, pass = 1; p >= 0; p--, pass++) {
      const B = new Map();
      order.forEach(i => { const d = D.digits[i][p]; if (!B.has(d)) B.set(d, []); B.get(d).push(i); });
      const keys = D.kind === 'str' ? [...B.keys()].sort((a, b) => a - b) : Array.from({ length: 10 }, (_, d) => d);
      let rows = keys.map(d => '<tr><th>' + (D.kind === 'str' ? (d === 0 ? '·' : esc(String.fromCharCode(d))) : d) + '</th><td>' + (B.get(d) || []).map(i => esc(raw[i])).join(', ') + '</td></tr>').join('');
      order = [].concat(...keys.map(d => B.get(d) || []));
      const lbl = D.kind === 'dec' ? `${p + 1}º decimal` : D.kind === 'int' ? ['unidades', 'decenas', 'centenas', 'miles', 'decenas de mil', 'centenas de mil'][D.m - 1 - p] || `posición ${p}` : `letra ${p + 1}`;
      h += step(`Pasada ${pass}: por el ${lbl}`, '<div class="tr-tw"><table class="tr-table tr-buckets"><tbody>' + rows + '</tbody></table></div>' + '<div class="tr-res">Lista: ' + lst(order.map(i => raw[i])) + '</div>', pass === D.m ? 'ok' : '');
    }
    return { A: order.map(i => raw[i]), html: h };
  }

  /* ------------------------------------------------------------ BUCKET */
  function bucketTrace(raw, mode) {
    const vals = raw.map(Number), n = vals.length;
    const nb = mode === 'n' ? n : 10;
    const keyOf = (s, x) => mode === 'n' ? Math.floor(n * x) : Number((String(s).split('.')[1] || '0')[0]);
    const B = Array.from({ length: nb }, () => []);
    let rows = '';
    raw.forEach((s, i) => {
      const k = keyOf(s, vals[i]); const L = B[k];
      let j = L.length; L.push(null);
      while (j > 0 && Number(L[j - 1]) > vals[i]) { L[j] = L[j - 1]; j--; }
      L[j] = s;
      rows += `<tr><td>${esc(s)}</td><td class="mono">${mode === 'n' ? `⌊${n}·${esc(s)}⌋ = ${k}` : `1er decimal = ${k}`}</td><td>${lst(L)}</td></tr>`;
    });
    let h = note(mode === 'n' ? `n = ${n} números en [0, 1): el número x va al casillero ⌊n·x⌋.` : 'La llave es el primer decimal (el más significativo): 10 casilleros, del 0 al 9. Cada casillero se mantiene ORDENADO al insertar (inserción).');
    h += step('Inserción uno por uno', '<div class="tr-tw"><table class="tr-table"><thead><tr><th>Número</th><th>Casillero</th><th>Casillero queda</th></tr></thead><tbody>' + rows + '</tbody></table></div>');
    h += step('Las ' + nb + ' listas (filas)', '<div class="tr-tw"><table class="tr-table tr-buckets"><tbody>' + B.map((L, d) => '<tr><th>' + d + '</th><td>' + (L.length ? L.map(esc).join(', ') : '<span class="tr-empty">vacío</span>') + '</td></tr>').join('') + '</tbody></table></div>');
    const out = [].concat(...B);
    h += step('Concatenando las listas en orden', '<div class="tr-res">' + lst(out) + '</div>', 'ok');
    return { A: out, html: h };
  }

  /* ------------------------------------------------------------ QUICKSORT */
  function quickTrace(A0, strat) {
    const A = A0.slice(); let rows = '', cnt = 0;
    const part = (p, r) => {
      const pv = A[r]; let i = p - 1;
      for (let j = p; j < r; j++) if (A[j] <= pv) { i++; [A[i], A[j]] = [A[j], A[i]]; }
      [A[i + 1], A[r]] = [A[r], A[i + 1]]; return i + 1;
    };
    const med = (p, r) => { const m = (p + r) >> 1, a = A[p], b = A[m], c = A[r]; if ((a <= b && b <= c) || (c <= b && b <= a)) return m; if ((b <= a && a <= c) || (c <= a && a <= b)) return p; return r; };
    const qs = (p, r) => {
      if (p >= r) return;
      const sub = A.slice(p, r + 1);
      let how = 'último';
      if (strat === 'first') { [A[p], A[r]] = [A[r], A[p]]; how = `primero (${esc(A[r])}) enviado al final`; }
      if (strat === 'median') { const m = (p + r) >> 1, k = med(p, r); how = `mediana de {${esc(sub[0])}, ${esc(A[m])}, ${esc(sub[sub.length - 1])}} = ${esc(A[k])}`; [A[k], A[r]] = [A[r], A[k]]; }
      const q = part(p, r); cnt++;
      const cls = {}; for (let t = 0; t < A.length; t++) cls[t] = t < p || t > r ? 'dim' : t === q ? 'piv' : '';
      rows += `<tr><td class="mono">${cnt}</td><td class="mono">[${p}..${r}]</td><td>${lst(sub)}</td><td>${how}<br>pivote <b>${esc(A[q])}</b> → pos ${q}</td><td>${arr(A, cls)}</td></tr>`;
      qs(p, q - 1); qs(q + 1, r);
    };
    qs(0, A.length - 1);
    const name = { last: 'pivote = último elemento (Lomuto)', first: 'pivote = primer elemento, enviado al final', median: 'pivote = mediana de tres (primero, medio, último)' }[strat];
    let h = note(`Estrategia: <b>${name}</b>. En cada llamada se particiona: lo ≤ pivote a la izquierda, el pivote en su lugar final y lo mayor a la derecha. Los subarreglos de tamaño 0 o 1 no se particionan.`);
    h += '<div class="tr-tw"><table class="tr-table tr-qs"><thead><tr><th>#</th><th>Rango</th><th>Subarreglo</th><th>Pivote</th><th>Arreglo completo después</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    h += step('Resultado', arr(A), 'ok');
    return { A, html: h };
  }

  /* ------------------------------------------------------------ PROGRAMACIÓN DINÁMICA */
  function table(rh, ch, cells, cls, corner) {
    let t = '<div class="tr-tw"><table class="tr-table tr-grid"><thead><tr><th>' + (corner || '') + '</th>' + ch.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>';
    cells.forEach((r, i) => { t += '<tr><th>' + esc(rh[i]) + '</th>' + r.map((v, j) => '<td class="' + ((cls && cls[i + ',' + j]) || '') + '">' + f(v) + '</td>').join('') + '</tr>'; });
    return t + '</tbody></table></div>';
  }

  function dpCoinsMin(coins, M) {
    const dp = new Array(M + 1).fill(INF), last = new Array(M + 1).fill(null); dp[0] = 0;
    const why = [''];
    for (let m = 1; m <= M; m++) {
      const opts = [];
      coins.forEach(c => { if (c <= m && dp[m - c] !== INF) { opts.push(`${c}: 1+dp[${m - c}]=${dp[m - c] + 1}`); if (dp[m - c] + 1 < dp[m]) { dp[m] = dp[m - c] + 1; last[m] = c; } } });
      why.push(opts.join(' · ') || 'ninguna moneda sirve');
    }
    const used = []; let m = M; while (m > 0 && last[m] != null) { used.push(last[m]); m -= last[m]; }
    const cls = {}; m = M; while (m > 0 && last[m] != null) { cls['0,' + m] = 'ok'; m -= last[m]; } cls['0,0'] = 'ok';
    let h = note(`Estado: <code>dp[m]</code> = mínimo de monedas para pagar m. Base <code>dp[0] = 0</code>. Recurrencia: <code>dp[m] = 1 + min(dp[m − c])</code> para cada moneda c ≤ m.`);
    h += table(['dp'], Array.from({ length: M + 1 }, (_, i) => 'm=' + i), [dp], cls);
    h += '<div class="tr-tw"><table class="tr-table"><thead><tr><th>m</th><th>Opciones (moneda: valor)</th><th>dp[m]</th></tr></thead><tbody>' + why.map((w, i) => i ? `<tr><td class="mono">${i}</td><td>${w}</td><td class="mono">${f(dp[i])}</td></tr>` : '').join('') + '</tbody></table></div>';
    h += step('Respuesta', dp[M] === INF ? 'No se puede pagar ' + M + '.' : `<b>${dp[M]}</b> monedas: ${used.join(' + ')} = ${M}`, 'ok');
    return { html: h };
  }

  function dpCoinsWays(coins, M) {
    const dp = new Array(M + 1).fill(0); dp[0] = 1; const rows = [], rh = [];
    rows.push(dp.slice()); rh.push('inicio');
    coins.forEach(c => { for (let m = c; m <= M; m++) dp[m] += dp[m - c]; rows.push(dp.slice()); rh.push('con ' + c); });
    let h = note('Estado: <code>dp[m]</code> = formas de pagar m. Base <code>dp[0] = 1</code>. Por cada moneda c (afuera), <code>dp[m] += dp[m − c]</code> para m de c a M. Cada fila muestra el arreglo después de agregar una moneda.');
    h += table(rh, Array.from({ length: M + 1 }, (_, i) => 'm=' + i), rows, { [(rows.length - 1) + ',' + M]: 'ok' });
    h += step('Respuesta', `<b>${dp[M]}</b> formas`, 'ok');
    return { html: h };
  }

  function dpLIS(A) {
    const n = A.length, dp = new Array(n).fill(1), pr = new Array(n).fill(-1);
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (A[j] < A[i] && dp[j] + 1 > dp[i]) { dp[i] = dp[j] + 1; pr[i] = j; }
    let e = 0; for (let i = 0; i < n; i++) if (dp[i] > dp[e]) e = i;
    const seq = [], cls = {}; let t = e; while (t !== -1) { seq.push(A[t]); cls['1,' + t] = 'ok'; t = pr[t]; }
    let h = note('Estado: <code>dp[i]</code> = largo de la mejor subsecuencia creciente que TERMINA en A[i]. <code>dp[i] = 1 + max(dp[j])</code> con j &lt; i y A[j] &lt; A[i]; si no hay ninguno, 1. <code>prev[i]</code> guarda de dónde vino.');
    h += table(['A', 'dp', 'prev'], A.map((_, i) => String(i)), [A, dp, pr.map(x => (x < 0 ? '—' : x))], cls, 'i');
    h += step('Respuesta', `Largo <b>${dp[e]}</b>: ${seq.reverse().join(' &lt; ')}`, 'ok');
    return { html: h };
  }

  function dpKnap(items, W) {
    const n = items.length, dp = Array.from({ length: n + 1 }, () => new Array(W + 1).fill(0));
    for (let i = 1; i <= n; i++) for (let w = 0; w <= W; w++) { const [v, p] = items[i - 1]; dp[i][w] = dp[i - 1][w]; if (p <= w) dp[i][w] = Math.max(dp[i][w], v + dp[i - 1][w - p]); }
    const cls = {}, took = []; let w = W;
    for (let i = n; i >= 1; i--) { cls[i + ',' + w] = 'ok'; if (dp[i][w] !== dp[i - 1][w]) { took.push(i); w -= items[i - 1][1]; } }
    cls['0,' + w] = 'ok';
    let h = note('<code>dp[i][w]</code> = mejor valor con los primeros i objetos y capacidad w. <code>dp[i][w] = max(dp[i−1][w], v<sub>i</sub> + dp[i−1][w − p<sub>i</sub>])</code> si cabe.');
    h += table(['0 (nada)'].concat(items.map(([v, p], i) => `${i + 1} (v=${v}, p=${p})`)), Array.from({ length: W + 1 }, (_, i) => 'w=' + i), dp, cls, 'objeto');
    h += step('Respuesta', `Valor máximo <b>${dp[n][W]}</b>, objetos ${took.reverse().join(', ') || 'ninguno'} (verde = camino de reconstrucción).`, 'ok');
    return { html: h };
  }

  function dpLCS(X, Y) {
    const n = X.length, m = Y.length, dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) dp[i][j] = X[i - 1] === Y[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    const cls = {}, s = []; let i = n, j = m;
    while (i > 0 && j > 0) { cls[i + ',' + j] = 'ok'; if (X[i - 1] === Y[j - 1]) { s.push(X[i - 1]); i--; j--; } else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--; }
    let h = note('Si <code>X[i−1] == Y[j−1]</code>: diagonal + 1. Si no: <code>max(arriba, izquierda)</code>. Fila 0 y columna 0 en cero.');
    h += table(['∅'].concat(X.split('')), ['∅'].concat(Y.split('')), dp, cls, 'X \\ Y');
    h += step('Respuesta', `Largo <b>${dp[n][m]}</b>, una LCS: <code>${esc(s.reverse().join('')) || '(vacía)'}</code>`, 'ok');
    return { html: h };
  }

  function dpRod(prices) {
    const n = prices.length, dp = new Array(n + 1).fill(0), cut = new Array(n + 1).fill(0);
    for (let j = 1; j <= n; j++) for (let i = 1; i <= j; i++) if (prices[i - 1] + dp[j - i] > dp[j]) { dp[j] = prices[i - 1] + dp[j - i]; cut[j] = i; }
    const parts = []; let j = n; while (j > 0) { parts.push(cut[j]); j -= cut[j]; }
    let h = note('<code>dp[j]</code> = mejor ganancia para una varilla de largo j = <code>max(precio[i] + dp[j − i])</code> para i = 1..j. <code>corte[j]</code> = primer trozo óptimo.');
    h += table(['precio', 'dp', 'corte'], Array.from({ length: n + 1 }, (_, i) => String(i)), [[0].concat(prices), dp, cut], {}, 'largo');
    h += step('Respuesta', `Ganancia <b>${dp[n]}</b> cortando en trozos ${parts.join(' + ')}`, 'ok');
    return { html: h };
  }

  function dpLinear(kind, A) {
    const n = A.length, dp = new Array(n).fill(0);
    let h = '', ans;
    if (kind === 'robber') {
      dp[0] = A[0]; if (n > 1) dp[1] = Math.max(A[0], A[1]);
      for (let i = 2; i < n; i++) dp[i] = Math.max(dp[i - 1], dp[i - 2] + A[i]);
      h = note('<code>dp[i] = max(dp[i−1], dp[i−2] + v[i])</code>: o no robo la casa i, o la robo y salto la anterior.'); ans = dp[n - 1];
    } else if (kind === 'kadane') {
      dp[0] = A[0]; for (let i = 1; i < n; i++) dp[i] = Math.max(A[i], dp[i - 1] + A[i]);
      h = note('<code>dp[i] = max(A[i], dp[i−1] + A[i])</code>: mejor suma que termina en i. La respuesta es el máximo de dp.'); ans = Math.max(...dp);
    } else {
      dp[0] = A[0]; if (n > 1) dp[1] = A[1];
      for (let i = 2; i < n; i++) dp[i] = A[i] + Math.min(dp[i - 1], dp[i - 2]);
      h = note('<code>dp[i] = costo[i] + min(dp[i−1], dp[i−2])</code>; la respuesta es min(dp[n−1], dp[n−2]).'); ans = n > 1 ? Math.min(dp[n - 1], dp[n - 2]) : dp[0];
    }
    h += table(['valor', 'dp'], A.map((_, i) => String(i)), [A, dp], {}, 'i');
    h += step('Respuesta', '<b>' + ans + '</b>', 'ok');
    return { html: h };
  }

  function dpStairs(n, steps) {
    const dp = new Array(n + 1).fill(0); dp[0] = 1;
    for (let i = 1; i <= n; i++) steps.forEach(p => { if (i - p >= 0) dp[i] += dp[i - p]; });
    let h = note(`<code>dp[i]</code> = formas de llegar al escalón i = suma de dp[i − p] para cada paso p ∈ {${steps.join(', ')}}. Base dp[0] = 1.`);
    h += table(['dp'], Array.from({ length: n + 1 }, (_, i) => String(i)), [dp], { ['0,' + n]: 'ok' }, 'i');
    h += step('Respuesta', '<b>' + dp[n] + '</b> formas', 'ok');
    return { html: h };
  }


  /* ------------------------------------------------------------ EXTRA (sección nueva) */
  function heapCheck(A, type) {
    const n = A.length, better = heapLess(type); let rows = '', ok = true;
    for (let i = 0; i < Math.floor(n / 2); i++) {
      [2 * i + 1, 2 * i + 2].forEach(h => {
        if (h >= n) return;
        const bad = better(A[h], A[i]);
        if (bad) ok = false;
        rows += `<tr><td class="mono">${i} → ${h}</td><td>padre <b>${esc(A[i])}</b>, hijo <b>${esc(A[h])}</b></td><td>${bad ? '<b style="color:#F5B5B5">VIOLA</b>' : 'cumple'}</td></tr>`;
      });
    }
    const cls = {}; for (let i = 0; i < Math.floor(n / 2); i++) [2 * i + 1, 2 * i + 2].forEach(h => { if (h < n && better(A[h], A[i])) { cls[i] = 'hl'; cls[h] = 'hl'; } });
    let h = step('Arreglo como árbol', arr(A, cls) + treeSVG(A, n, cls));
    h += note(`Se revisa cada padre i &lt; n//2 = ${Math.floor(n / 2)} contra sus hijos 2i+1 y 2i+2. En un ${type === 'min' ? 'min' : 'max'}-heap ningún hijo puede ser ${cmpWord(type)} que su padre.`);
    h += '<div class="tr-tw"><table class="tr-table"><thead><tr><th>padre → hijo</th><th>Valores</th><th>¿Cumple?</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    h += step('Respuesta', ok ? `<b>SÍ</b> es un montículo ${word(type)}.` : `<b>NO</b> es un montículo ${word(type)} (ver las parejas marcadas).`, 'ok');
    return { html: h };
  }

  function heapHeapifyOne(A0, i0, type) {
    const A = A0.slice(), better = heapLess(type);
    let h = step(`Arreglo inicial (heapify en la posición ${i0})`, arr(A, { [i0]: 'hl' }) + treeSVG(A, A.length, { [i0]: 'hl' }));
    const log = []; siftDown(A, A.length, i0, better, log);
    h += note('El nodo baja intercambiándose con su hijo ' + cmpWord(type) + ' mientras haga falta:<br>' + (log.join('<br>') || '—'));
    h += step('Después del heapify', arr(A) + treeSVG(A), 'ok');
    return { A, html: h };
  }

  function heapInsertAll(L, type) {
    const H = [], better = heapLess(type); let rows = '';
    L.forEach(x => {
      H.push(x); const log = []; siftUp(H, H.length - 1, better, log);
      rows += `<tr><td class="mono">${esc(x)}</td><td>${log.filter(t => /sube/.test(t)).length ? log.filter(t => /sube/.test(t)).join('<br>') : 'se queda en la hoja'}</td><td>${lst(H)}</td></tr>`;
    });
    let h = note('Se empieza con el montículo vacío. Cada llave entra al <b>final</b> y <b>sube</b> mientras sea ' + cmpWord(type) + ' que su padre <code>(i − 1)//2</code>.');
    h += '<div class="tr-tw"><table class="tr-table"><thead><tr><th>Llave</th><th>Subidas</th><th>Arreglo</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    h += step('Montículo final (compáralo con el de Build-Heap: puede ser distinto)', arr(H) + treeSVG(H), 'ok');
    return { A: H, html: h };
  }

  function quickHoare(A0) {
    const A = A0.slice(); let rows = '', cnt = 0;
    const part = (p, r) => {
      const x = A[p]; let i = p - 1, j = r + 1; const sw = [];
      while (true) {
        do j--; while (A[j] > x);
        do i++; while (A[i] < x);
        if (i < j) { sw.push(`${esc(A[i])}↔${esc(A[j])}`); [A[i], A[j]] = [A[j], A[i]]; } else return [j, x, sw];
      }
    };
    const qs = (p, r) => {
      if (p >= r) return;
      const sub = A.slice(p, r + 1); const [q, x, sw] = part(p, r); cnt++;
      const cls = {}; for (let t = 0; t < A.length; t++) cls[t] = t < p || t > r ? 'dim' : t <= q ? 'piv' : '';
      rows += `<tr><td class="mono">${cnt}</td><td class="mono">[${p}..${r}]</td><td>${lst(sub)}</td><td>x = <b>${esc(x)}</b><br>${sw.length ? 'swaps: ' + sw.join(', ') : 'sin swaps'}<br>devuelve j = ${q}</td><td>${arr(A, cls)}</td></tr>`;
      qs(p, q); qs(q + 1, r);
    };
    qs(0, A.length - 1);
    let h = note('Partición de <b>Hoare</b>: x = A[p]. <code>j</code> baja hasta encontrar A[j] ≤ x, <code>i</code> sube hasta A[i] ≥ x; si i &lt; j se intercambian, si no se devuelve j. Luego se ordena [p..j] y [j+1..r] (morado = lado izquierdo).');
    h += '<div class="tr-tw"><table class="tr-table tr-qs"><thead><tr><th>#</th><th>Rango</th><th>Subarreglo</th><th>Partición</th><th>Arreglo después</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    h += step('Resultado', arr(A), 'ok');
    return { A, html: h };
  }

  function quickHybrid(A0, t, mode) {
    const A = A0.slice(); const lines = []; let rows = '';
    const part = (p, r) => { const pv = A[r]; let i = p - 1; for (let j = p; j < r; j++) if (A[j] <= pv) { i++; [A[i], A[j]] = [A[j], A[i]]; } [A[i + 1], A[r]] = [A[r], A[i + 1]]; return i + 1; };
    const sel = (p, r) => { if (r - p + 1 >= 2) { lines.push(['selection', A.slice(p, r + 1)]); let m = p; for (let k = p + 1; k <= r; k++) if (A[k] > A[m]) m = k; [A[m], A[r]] = [A[r], A[m]]; sel(p, r - 1); } };
    const ins = (p, r) => { if (r - p + 1 >= 2) lines.push(['insertion', A.slice(p, r + 1)]); for (let j = p + 1; j <= r; j++) { const k = A[j]; let i = j - 1; while (i >= p && A[i] > k) { A[i + 1] = A[i]; i--; } A[i + 1] = k; } };
    const qs = (p, r) => { if (r - p + 1 <= t) { mode === 'insertion' ? ins(p, r) : sel(p, r); } else { const q = part(p, r); lines.push(['pivote', A[q]]); qs(p, q - 1); qs(q + 1, r); } };
    qs(0, A.length - 1);
    lines.forEach(([k, v]) => { rows += `<tr><td>${k === 'pivote' ? 'Pivote' : k === 'selection' ? 'Selection sort' : 'Insertion sort'}</td><td class="mono">${k === 'pivote' ? '<b>' + esc(v) + '</b>' : v.map(esc).join(' ')}</td></tr>`; });
    let h = note(`Si el subarreglo tiene <b>≤ ${t}</b> elementos se ordena con <b>${mode === 'insertion' ? 'insertion sort' : 'selection sort recursivo (mayor al final)'}</b>; si no, se particiona (Lomuto) y se imprime el pivote. Cada fila es una línea que imprimiría el programa del lab.`);
    h += '<div class="tr-tw"><table class="tr-table"><thead><tr><th>Qué pasa</th><th>Línea impresa</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    h += step('Última línea: arreglo ordenado', arr(A), 'ok');
    return { A, html: h };
  }

  function quickSelectTrace(A0, k) {
    const A = A0.slice(); let p = 0, r = A.length - 1, rows = '', ans = null; const kk = k - 1;
    while (ans === null) {
      if (p === r) { ans = A[p]; rows += `<tr><td class="mono">[${p}..${r}]</td><td colspan="2">Un solo elemento: es la respuesta.</td></tr>`; break; }
      const pv = A[r]; let i = p - 1; for (let j = p; j < r; j++) if (A[j] <= pv) { i++; [A[i], A[j]] = [A[j], A[i]]; } [A[i + 1], A[r]] = [A[r], A[i + 1]]; const q = i + 1;
      const cls = {}; for (let t = 0; t < A.length; t++) cls[t] = t < p || t > r ? 'dim' : t === q ? 'piv' : '';
      const dec = kk === q ? '¡q = k − 1! encontrado' : kk < q ? `k − 1 = ${kk} &lt; ${q}: sigo a la IZQUIERDA` : `k − 1 = ${kk} &gt; ${q}: sigo a la DERECHA`;
      rows += `<tr><td class="mono">[${p}..${r}]</td><td>pivote <b>${esc(pv)}</b> → pos ${q}<br>${dec}</td><td>${arr(A, cls)}</td></tr>`;
      if (kk === q) ans = A[q]; else if (kk < q) r = q - 1; else p = q + 1;
    }
    let h = note(`Buscamos el <b>${k}º menor</b> = la posición <b>${kk}</b> del arreglo ordenado. Se particiona y solo se sigue por el lado donde cae esa posición.`);
    h += '<div class="tr-tw"><table class="tr-table tr-qs"><thead><tr><th>Rango</th><th>Decisión</th><th>Arreglo</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    h += step('Respuesta', `El ${k}º menor es <b>${esc(ans)}</b>`, 'ok');
    return { html: h };
  }

  function dpMCM(p) {
    const n = p.length - 1, m = Array.from({ length: n + 1 }, () => new Array(n + 1).fill('')), s = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(''));
    for (let i = 1; i <= n; i++) m[i][i] = 0;
    for (let L = 2; L <= n; L++) for (let i = 1; i <= n - L + 1; i++) { const j = i + L - 1; m[i][j] = INF; for (let k = i; k < j; k++) { const q = m[i][k] + m[k + 1][j] + p[i - 1] * p[k] * p[j]; if (q < m[i][j]) { m[i][j] = q; s[i][j] = k; } } }
    const par = (i, j) => i === j ? 'A' + i : '(' + par(i, s[i][j]) + par(s[i][j] + 1, j) + ')';
    const sub = a => a.slice(1).map(r => r.slice(1));
    const hdr = Array.from({ length: n }, (_, i) => 'j=' + (i + 1)), rh = Array.from({ length: n }, (_, i) => 'i=' + (i + 1));
    let h = note(`Matrices A<sub>i</sub> de tamaño p<sub>i−1</sub> × p<sub>i</sub> con p = ⟨${p.join(', ')}⟩. <code>m[i][j] = min<sub>k</sub> (m[i][k] + m[k+1][j] + p<sub>i−1</sub>·p<sub>k</sub>·p<sub>j</sub>)</code>, llenando por largo de cadena (diagonales). <code>s[i][j]</code> = mejor k.`);
    h += step('Tabla m', table(rh, hdr, sub(m), { ['0,' + (n - 1)]: 'ok' }, ''));
    h += step('Tabla s', table(rh, hdr, sub(s), {}, ''));
    h += step('Respuesta', `<b>${m[1][n]}</b> multiplicaciones escalares con <code>${par(1, n)}</code>`, 'ok');
    return { html: h };
  }

  function dpEdit(X, Y) {
    const n = X.length, m = Y.length, dp = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) dp[i][j] = X[i - 1] === Y[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    let h = note('<code>dp[i][j]</code> = operaciones para convertir los primeros i de X en los primeros j de Y. Iguales: diagonal. Distintos: 1 + min(arriba = borrar, izquierda = insertar, diagonal = reemplazar).');
    h += table(['∅'].concat(X.split('')), ['∅'].concat(Y.split('')), dp, { [n + ',' + m]: 'ok' }, 'X \\ Y');
    h += step('Respuesta', `Distancia de edición = <b>${dp[n][m]}</b>`, 'ok');
    return { html: h };
  }

  /* ------------------------------------------------------------ despachador */
  function run(cfg) {
    const L = cfg.list != null ? parseList(cfg.list) : null;
    switch (cfg.algo) {
      case 'heap-build': return heapBuild(L.vals, cfg.type || 'min');
      case 'heap-sort': return heapSortTrace(L.vals, cfg.type || 'max');
      case 'heap-extract': return heapExtract(cfg.fromBuild ? heapBuild(L.vals, cfg.type).A : L.vals, cfg.type || 'min');
      case 'heap-insert': {
        let base = L.vals;
        if (cfg.fromBuild) base = heapBuild(base, cfg.type).A;
        if (cfg.extractFirst) base = heapExtract(base, cfg.type).A;
        const x = parseList(cfg.key).vals[0];
        return heapInsert(base, x, cfg.type || 'min');
      }
      case 'counting': return countingTrace(L.vals);
      case 'radix': return radixTrace(L.raw, L.numeric);
      case 'bucket': return bucketTrace(L.raw, cfg.mode || 'digit');
      case 'quick': return quickTrace(L.vals, cfg.strat || 'last');
      case 'dp-coins-min': return dpCoinsMin(parseList(cfg.list).vals, +cfg.M);
      case 'dp-coins-ways': return dpCoinsWays(parseList(cfg.list).vals, +cfg.M);
      case 'dp-lis': return dpLIS(L.vals);
      case 'dp-knap': return dpKnap(String(cfg.items).split(/[;\n]+/).map(s => s.trim()).filter(Boolean).map(s => s.split(/[\s,]+/).map(Number)), +cfg.W);
      case 'dp-lcs': return dpLCS(String(cfg.X).trim(), String(cfg.Y).trim());
      case 'dp-rod': return dpRod(L.vals);
      case 'dp-robber': return dpLinear('robber', L.vals);
      case 'dp-kadane': return dpLinear('kadane', L.vals);
      case 'dp-mincost': return dpLinear('mincost', L.vals);
      case 'heap-check': return heapCheck(L.vals, cfg.type || 'max');
      case 'heap-heapify': return heapHeapifyOne(L.vals, +cfg.i, cfg.type || 'max');
      case 'heap-insert-all': return heapInsertAll(L.vals, cfg.type || 'min');
      case 'quick-hoare': return quickHoare(L.vals);
      case 'quick-hybrid': return quickHybrid(L.vals, +cfg.t || 7, cfg.mode || 'selection');
      case 'quickselect': return quickSelectTrace(L.vals, +cfg.k);
      case 'dp-mcm': return dpMCM(L.vals);
      case 'dp-edit': return dpEdit(String(cfg.X).trim(), String(cfg.Y).trim());
      case 'dp-stairs': return dpStairs(+cfg.n, parseList(cfg.list).vals);
    }
    throw new Error('algoritmo desconocido ' + cfg.algo);
  }

  /* ------------------------------------------------------------ montaje en la página */
  function mountSolutions() {
    document.querySelectorAll('[data-trace]').forEach(el => {
      const cfg = JSON.parse(el.getAttribute('data-trace'));
      const btn = el.querySelector('.tr-toggle'), out = el.querySelector('.tr-out');
      let done = false;
      const render = () => { if (!done) { try { out.innerHTML = run(cfg).html; } catch (e) { out.textContent = 'Error: ' + e.message; } done = true; } };
      if (!btn) { if (!out.innerHTML.trim()) render(); return; }   // las demos vienen prerenderizadas
      btn.addEventListener('click', () => {
        render();
        const open = out.hasAttribute('hidden');
        if (open) out.removeAttribute('hidden'); else out.setAttribute('hidden', '');
        btn.setAttribute('aria-expanded', String(open));
        btn.querySelector('span').textContent = open ? 'Ocultar solución' : 'Ver solución paso a paso';
      });
    });
  }

  const FORMS = {
    'heap-build': { label: 'Construir montículo', fields: [['list', 'Lista', 'Q H X J W S U C R P V E M'], ['type', 'Tipo', 'min', ['min', 'max']]] },
    'heap-sort': { label: 'Heapsort', fields: [['list', 'Lista', '4 10 3 5 1 8 7'], ['type', 'Montículo', 'max', ['max', 'min']]] },
    'heap-extract': { label: 'Eliminar raíz', fields: [['list', 'Montículo (ya armado)', 'C H E J P M U Q R W V S X'], ['type', 'Tipo', 'min', ['min', 'max']]] },
    'heap-insert': { label: 'Insertar llave', fields: [['list', 'Montículo (ya armado)', 'E H M J P S U Q R W V X'], ['key', 'Llave', 'D'], ['type', 'Tipo', 'min', ['min', 'max']]] },
    'counting': { label: 'Counting Sort', fields: [['list', 'Lista', '2 5 3 0 2 3 0 3']] },
    'radix': { label: 'Radix LSD', fields: [['list', 'Lista (enteros, decimales o palabras)', '170 45 75 90 802 24 2 66']] },
    'bucket': { label: 'Bucket Sort', fields: [['list', 'Decimales en [0, 1)', '0.78 0.17 0.39 0.26 0.72 0.94 0.21 0.12 0.23 0.68'], ['mode', 'Casillero', 'digit', ['digit', 'n']]] },
    'quick': { label: 'QuickSort', fields: [['list', 'Lista', 'd i j s S l B w o f e C k K H x'], ['strat', 'Pivote', 'last', ['last', 'first', 'median']]] },
    'heap-check': { label: '¿Es montículo?', fields: [['list', 'Arreglo', '33 19 20 15 13 10 2 13 16 12'], ['type', 'Tipo', 'max', ['max', 'min']]] },
    'heap-heapify': { label: 'Un solo heapify(i)', fields: [['list', 'Arreglo', '27 17 3 16 13 10 1 5 7 12 4 8 9 0'], ['i', 'Posición i (desde 0)', '2'], ['type', 'Tipo', 'max', ['max', 'min']]] },
    'heap-insert-all': { label: 'Montículo insertando una por una', fields: [['list', 'Llaves', 'Q H X J W S U C R P V E M'], ['type', 'Tipo', 'min', ['min', 'max']]] },
    'quick-hoare': { label: 'QuickSort (Hoare)', fields: [['list', 'Lista', '13 19 9 5 12 8 7 4 11 2 6 21']] },
    'quick-hybrid': { label: 'QuickSort híbrido', fields: [['list', 'Lista', '7 -1 9 1 5 0 6 2 8 3 4'], ['t', 'Tamaño máximo', '7'], ['mode', 'Ordenar pequeños con', 'selection', ['selection', 'insertion']]] },
    'quickselect': { label: 'Quickselect (k-ésimo menor)', fields: [['list', 'Lista', '7 10 4 3 20 15 8 1 12'], ['k', 'k', '5']] },
    'dp-mcm': { label: 'PD: cadena de matrices', fields: [['list', 'Dimensiones p0 … pn', '5 10 3 12 5 50 6']] },
    'dp-edit': { label: 'PD: distancia de edición', fields: [['X', 'Cadena X', 'SABADO'], ['Y', 'Cadena Y', 'DOMINGO']] },
    'dp-coins-min': { label: 'PD: mínimo de monedas', fields: [['list', 'Monedas', '1 3 4'], ['M', 'Monto', '10']] },
    'dp-coins-ways': { label: 'PD: formas de pagar', fields: [['list', 'Monedas', '1 2 5'], ['M', 'Monto', '8']] },
    'dp-stairs': { label: 'PD: escaleras', fields: [['n', 'Escalones', '6'], ['list', 'Pasos permitidos', '1 2']] },
    'dp-robber': { label: 'PD: ladrón de casas', fields: [['list', 'Valores', '2 7 9 3 1']] },
    'dp-kadane': { label: 'PD: subarreglo máximo', fields: [['list', 'Arreglo', '-2 1 -3 4 -1 2 1 -5 4']] },
    'dp-mincost': { label: 'PD: escalera costo mínimo', fields: [['list', 'Costos', '1 100 1 1 1 100 1 1 100 1']] },
    'dp-lis': { label: 'PD: LIS', fields: [['list', 'Arreglo', '10 9 2 5 3 7 101 18']] },
    'dp-rod': { label: 'PD: corte de varilla', fields: [['list', 'Precios (largo 1, 2, …)', '1 5 8 9 10 17 17 20']] },
    'dp-knap': { label: 'PD: mochila 0-1', fields: [['items', 'Objetos "valor peso; …"', '3 2; 4 3; 5 4; 6 5'], ['W', 'Capacidad', '5']] },
    'dp-lcs': { label: 'PD: LCS', fields: [['X', 'Cadena X', 'ABCBDAB'], ['Y', 'Cadena Y', 'BDCABA']] }
  };
  const OPT_LABEL = { min: 'mínimo', max: 'máximo', digit: 'primer decimal (10 casilleros)', n: '⌊n·x⌋ (n casilleros)', last: 'último', first: 'primero → final', median: 'mediana de tres', selection: 'selection sort', insertion: 'insertion sort' };

  function fieldsHTML(algo) {
    return FORMS[algo].fields.map(([k, l, d, opts]) => '<label class="vf-field"><span>' + l + '</span>' + (opts ? '<select data-k="' + k + '">' + opts.map(o => '<option value="' + o + '"' + (o === d ? ' selected' : '') + '>' + OPT_LABEL[o] + '</option>').join('') + '</select>' : '<input data-k="' + k + '" value="' + esc(d) + '">') + '</label>').join('');
  }
  // HTML inicial del verificador (se genera al construir la página: así no hay saltos al cargar)
  function verifierInitial() {
    const algo = Object.keys(FORMS)[0], cfg = { algo };
    FORMS[algo].fields.forEach(([k, , d]) => { cfg[k] = d; });
    return { options: Object.keys(FORMS).map(k => '<option value="' + k + '">' + FORMS[k].label + '</option>').join(''), fields: fieldsHTML(algo), out: run(cfg).html };
  }

  function mountVerifier() {
    const root = document.getElementById('verificador');
    if (!root) return;
    const sel = root.querySelector('.vf-algo'), fields = root.querySelector('.vf-fields'), out = root.querySelector('.vf-out');
    const wire = () => fields.querySelectorAll('input').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }));
    const build = () => { fields.innerHTML = fieldsHTML(sel.value); wire(); go(); };
    const go = () => {
      const cfg = { algo: sel.value };
      fields.querySelectorAll('[data-k]').forEach(i => { cfg[i.dataset.k] = i.value; });
      try { out.innerHTML = run(cfg).html; out.classList.remove('tr-fade'); void out.offsetWidth; out.classList.add('tr-fade'); }
      catch (e) { out.innerHTML = '<p class="tr-note">Revisa la entrada: ' + esc(e.message) + '</p>'; }
    };
    if (!sel.options.length) sel.innerHTML = verifierInitial().options;
    sel.addEventListener('change', build);
    root.querySelector('.vf-go').addEventListener('click', go);
    if (fields.children.length) wire(); else build();   // ya viene prerenderizado
  }

  window.TRACER = { run, parseList, verifierInitial };
  const init = () => { mountSolutions(); mountVerifier(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

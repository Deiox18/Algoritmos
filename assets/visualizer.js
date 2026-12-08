/* ==========================================================================
   Visualizador paso a paso de los 12 códigos del parcial.
   Cada algoritmo genera una lista de "fotogramas" (frames) que replica
   exactamente lo que hace el código Python, línea por línea.
   ========================================================================== */
(function () {
  'use strict';

  const INF = Infinity;
  const fmt = v => (v === INF ? '∞' : v === -INF ? '-∞' : Array.isArray(v) ? '[' + v.map(fmt).join(', ') + ']' : (typeof v === 'number' && !Number.isInteger(v)) ? (+v.toFixed(2)).toString() : String(v));
  const clone = o => JSON.parse(JSON.stringify(o, (k, v) => (v === INF ? '__INF__' : v)), (k, v) => (v === '__INF__' ? INF : v));

  /* ---------------------------------------------------------------- */
  /*  Constructores de fotogramas para arreglos                          */
  /* ---------------------------------------------------------------- */
  function arrFrame(items, o) {
    const cls = Object.assign({}, o.cls || {});
    if (o.hs != null) for (let k = o.hs; k < items.length; k++) if (!cls[k]) cls[k] = 'ok';
    if (o.done) o.done.forEach(k => { if (!cls[k]) cls[k] = 'ok'; });
    if (o.lo != null) items.forEach((_, k) => { if ((k < o.lo || k > o.hi) && !cls[k]) cls[k] = 'dim'; });
    const f = { line: o.line, msg: o.msg, vars: o.vars, bars: { items: items.map(x => ({ id: x.id, v: x.v })), cls, ptr: o.ptr || {} } };
    if (o.tree) f.tree = { vals: items.map(x => x.v), n: o.hs, cls };
    return f;
  }

  /* 1. HEAPSORT */
  function heapsortFrames(A) {
    const it = A.map((v, i) => ({ id: i, v })), fr = [], N = it.length;
    const P = o => fr.push(arrFrame(it, Object.assign({ tree: true }, o)));
    P({ hs: N, line: 'def heapsort', msg: `Arreglo inicial con <code>n = ${N}</code>. Lo leemos como un árbol: los hijos de la posición <code>i</code> están en <code>2i+1</code> y <code>2i+2</code>.`, vars: { n: N } });
    function heapify(n, i) {
      const l = 2 * i + 1, r = 2 * i + 2;
      let m = i;
      P({ hs: n, cls: { [i]: 'act' }, line: 'def max_heapify', msg: `<code>max_heapify(A, n=${n}, i=${i})</code>: revisamos el nodo <b>${it[i].v}</b> (posición ${i}).`, vars: { n, i, izq: l, der: r } });
      if (l >= n) {
        P({ hs: n, cls: { [i]: 'ok' }, line: 'if izq < n and A[izq] > A[mayor]', msg: `izq = ${l} ≥ n = ${n}: el nodo <b>${it[i].v}</b> es una hoja, no tiene hijos que revisar.`, vars: { n, i, izq: l, der: r, mayor: m } });
        return;
      }
      if (it[l].v > it[m].v) m = l;
      if (r < n && it[r].v > it[m].v) m = r;
      const c = { [i]: 'act', [l]: 'cmp' };
      if (r < n) c[r] = 'cmp';
      P({ hs: n, cls: c, line: 'if izq < n and A[izq] > A[mayor]', msg: `Comparamos el padre <b>${it[i].v}</b> con sus hijos <b>${it[l].v}</b>${r < n ? ' y <b>' + it[r].v + '</b>' : ''}. El mayor de los tres es <b>${it[m].v}</b>.`, vars: { n, i, izq: l, der: r, mayor: m } });
      if (m !== i) {
        P({ hs: n, cls: { [i]: 'swap', [m]: 'swap' }, line: 'A[i], A[mayor] = A[mayor], A[i]', msg: `<code>mayor != i</code>: ${it[m].v} &gt; ${it[i].v}, así que los intercambiamos.`, vars: { n, i, mayor: m } });
        [it[i], it[m]] = [it[m], it[i]];
        P({ hs: n, cls: { [i]: 'ok', [m]: 'act' }, line: 'max_heapify(A, n, mayor)', msg: `El ${it[m].v} bajó a la posición ${m}. Puede seguir rompiendo la propiedad abajo: llamada recursiva <code>max_heapify(A, ${n}, ${m})</code>.`, vars: { n, i: m } });
        heapify(n, m);
      } else {
        P({ hs: n, cls: { [i]: 'ok' }, line: 'if mayor != i', msg: `<code>mayor == i</code>: el padre ${it[i].v} ya es mayor que sus hijos. No hay nada que arreglar.`, vars: { n, i, mayor: m } });
      }
    }
    for (let i = Math.floor(N / 2) - 1; i >= 0; i--) {
      P({ hs: N, cls: { [i]: 'act' }, line: 'for i in range(n // 2 - 1, -1, -1)', msg: `<b>Build-Max-Heap</b>, i = ${i}. Empezamos en <code>n//2 - 1 = ${Math.floor(N / 2) - 1}</code> porque las posiciones de ahí en adelante son hojas.`, vars: { i } });
      heapify(N, i);
    }
    P({ hs: N, cls: { 0: 'act' }, line: 'for i in range(n - 1, 0, -1)', msg: `¡Max-Heap construido! La raíz <code>A[0] = ${it[0].v}</code> es el máximo. Ahora lo sacamos uno por uno.`, vars: {} });
    for (let i = N - 1; i > 0; i--) {
      P({ hs: i + 1, cls: { 0: 'swap', [i]: 'swap' }, line: 'A[0], A[i] = A[i], A[0]', msg: `Intercambiamos la raíz (máximo = <b>${it[0].v}</b>) con la última posición del heap, i = ${i}.`, vars: { i } });
      [it[0], it[i]] = [it[i], it[0]];
      P({ hs: i, cls: { 0: 'act' }, line: 'max_heapify(A, i, 0)', msg: `<b>${it[i].v}</b> ya está en su lugar final (verde). El heap ahora tiene tamaño ${i}; reparamos la raíz con <code>max_heapify(A, ${i}, 0)</code>.`, vars: { i } });
      heapify(i, 0);
    }
    P({ hs: 0, line: 'print(" ".join(map(str, A)))', msg: `Arreglo ordenado: <code>${it.map(x => x.v).join(' ')}</code>. Tiempo Θ(n lg n), memoria extra O(1).`, vars: {} });
    return fr;
  }

  /* 2. QUICKSORT */
  function quicksortFrames(A) {
    const it = A.map((v, i) => ({ id: i, v })), fr = [], done = new Set();
    const P = o => fr.push(arrFrame(it, Object.assign({ done: [...done] }, o)));
    const ptr = (p, r, i, j) => {
      const o = {};
      const add = (k, s) => { if (k >= 0 && k < it.length) o[k] = (o[k] ? o[k] + ',' : '') + s; };
      add(p, 'p'); add(r, 'r'); if (i != null) add(i, 'i'); if (j != null) add(j, 'j');
      return o;
    };
    const low = (p, i, extra) => { const c = {}; for (let k = p; k <= i; k++) c[k] = 'low'; return Object.assign(c, extra); };
    P({ line: 'quicksort(A, 0, len(A) - 1)', msg: `Llamamos <code>quicksort(A, 0, ${it.length - 1})</code> sobre todo el arreglo.`, vars: { p: 0, r: it.length - 1 } });
    function part(p, r) {
      const pv = it[r].v;
      P({ lo: p, hi: r, cls: { [r]: 'piv' }, ptr: ptr(p, r, p - 1 >= 0 ? p - 1 : null), line: 'pivote = A[r]', msg: `<code>particion(A, ${p}, ${r})</code>: el pivote es el último elemento, <b>${pv}</b>. <code>i = p - 1 = ${p - 1}</code> marca el final de la zona de los "≤ pivote" (vacía por ahora).`, vars: { p, r, pivote: pv, i: p - 1 } });
      let i = p - 1;
      for (let j = p; j < r; j++) {
        const le = it[j].v <= pv;
        P({ lo: p, hi: r, cls: low(p, i, { [r]: 'piv', [j]: 'cmp' }), ptr: ptr(p, r, i, j), line: 'if A[j] <= pivote', msg: `¿<code>A[${j}] = ${it[j].v} ≤ ${pv}</code>? ${le ? '<b>Sí</b> → lo pasamos a la zona de los menores (azul).' : '<b>No</b> → se queda del lado de los mayores.'}`, vars: { p, r, pivote: pv, i, j } });
        if (le) {
          i++;
          if (i !== j) {
            P({ lo: p, hi: r, cls: low(p, i - 1, { [r]: 'piv', [i]: 'swap', [j]: 'swap' }), ptr: ptr(p, r, i, j), line: 'A[i], A[j] = A[j], A[i]', msg: `<code>i += 1</code> → i = ${i}. Intercambiamos A[${i}] = ${it[i].v} con A[${j}] = ${it[j].v}.`, vars: { p, r, pivote: pv, i, j } });
            [it[i], it[j]] = [it[j], it[i]];
          } else {
            P({ lo: p, hi: r, cls: low(p, i, { [r]: 'piv' }), ptr: ptr(p, r, i, j), line: 'i += 1', msg: `<code>i += 1</code> → i = ${i}. Como i == j, el intercambio no mueve nada.`, vars: { p, r, pivote: pv, i, j } });
          }
        }
      }
      P({ lo: p, hi: r, cls: low(p, i, { [r]: 'swap', [i + 1]: 'swap' }), ptr: ptr(p, r, i + 1), line: 'A[i + 1], A[r] = A[r], A[i + 1]', msg: `Fin del ciclo. Ponemos el pivote ${pv} en la posición <code>i + 1 = ${i + 1}</code>.`, vars: { p, r, pivote: pv, i } });
      [it[i + 1], it[r]] = [it[r], it[i + 1]];
      done.add(i + 1);
      P({ lo: p, hi: r, cls: low(p, i, { [i + 1]: 'ok' }), ptr: ptr(p, r), line: 'return i + 1', msg: `El pivote <b>${pv}</b> quedó en su posición definitiva ${i + 1}: a la izquierda todo es ≤ ${pv} y a la derecha todo es mayor.`, vars: { q: i + 1 } });
      return i + 1;
    }
    function qs(p, r) {
      if (p < r) {
        const q = part(p, r);
        P({ lo: p, hi: q - 1, line: 'quicksort(A, p, q - 1)', ptr: ptr(p, q - 1), msg: `Recursión a la izquierda: <code>quicksort(A, ${p}, ${q - 1})</code>${q - 1 < p ? ' (vacío)' : ''}.`, vars: { p, r: q - 1 } });
        qs(p, q - 1);
        P({ lo: q + 1, hi: r, line: 'quicksort(A, q + 1, r)', ptr: ptr(q + 1, r), msg: `Recursión a la derecha: <code>quicksort(A, ${q + 1}, ${r})</code>${r < q + 1 ? ' (vacío)' : ''}.`, vars: { p: q + 1, r } });
        qs(q + 1, r);
      } else if (p === r) {
        done.add(p);
        P({ lo: p, hi: r, cls: { [p]: 'ok' }, ptr: ptr(p, r), line: 'if p < r', msg: `<code>p == r = ${p}</code>: un solo elemento, ya está ordenado.`, vars: { p, r } });
      }
    }
    qs(0, it.length - 1);
    it.forEach((_, k) => done.add(k));
    P({ line: 'print(" ".join(map(str, A)))', msg: `Arreglo ordenado: <code>${it.map(x => x.v).join(' ')}</code>. Promedio Θ(n lg n); peor caso Θ(n²) si el arreglo ya venía ordenado.`, vars: {} });
    return fr;
  }

  /* 3. COUNTING SORT */
  function countingFrames(A) {
    const fr = [], n = A.length, k = Math.max(...A);
    const C = new Array(k + 1).fill(0), B = new Array(n).fill(null);
    const rows = (ca, cc, cb) => [
      { label: 'A', vals: A.slice(), cls: ca || {}, idx: true },
      { label: 'C', vals: C.slice(), cls: cc || {}, idx: true },
      { label: 'B', vals: B.map(x => (x === null ? '' : x)), cls: Object.assign(Object.fromEntries(B.map((x, i) => [i, x === null ? 'empty' : 'ok'])), cb || {}), idx: true }
    ];
    const P = (o, ca, cc, cb) => fr.push(Object.assign({ rows: rows(ca, cc, cb) }, o));
    P({ line: 'k = max(A)', msg: `El mayor valor es <code>k = ${k}</code>, así que <code>C</code> tiene posiciones 0..${k}. <code>B</code> (la salida) tiene ${n} casillas.`, vars: { k, n } });
    A.forEach((x, j) => {
      C[x]++;
      P({ line: 'C[x] += 1', msg: `Paso 1 – contar: leemos <code>x = ${x}</code> y sumamos 1 en <code>C[${x}]</code> → ${C[x]}.`, vars: { x } }, { [j]: 'act' }, { [x]: 'cmp' });
    });
    for (let i = 1; i <= k; i++) {
      const before = C[i];
      C[i] += C[i - 1];
      P({ line: 'C[i] += C[i - 1]', msg: `Paso 2 – acumular: <code>C[${i}] = ${before} + C[${i - 1}] = ${C[i]}</code>. Ahora C[${i}] dice cuántos elementos son ≤ ${i}.`, vars: { i } }, {}, { [i]: 'act', [i - 1]: 'cmp' });
    }
    for (let j = n - 1; j >= 0; j--) {
      const val = A[j], pos = C[val] - 1;
      B[pos] = val;
      P({ line: 'B[C[val] - 1] = val', msg: `Paso 3 – de atrás hacia adelante: <code>A[${j}] = ${val}</code> va a <code>B[C[${val}] - 1] = B[${pos}]</code>.`, vars: { j, val } }, { [j]: 'act' }, { [val]: 'cmp' }, { [pos]: 'act' });
      C[val]--;
      P({ line: 'C[val] -= 1', msg: `Restamos 1 a <code>C[${val}]</code> → ${C[val]}, para que el próximo ${val} quede justo antes (así el orden es <b>estable</b>).`, vars: { j, val } }, { [j]: 'dim' }, { [val]: 'cmp' });
    }
    P({ line: 'return B', msg: `Resultado: <code>${B.join(' ')}</code>. Tiempo Θ(n + k), sin comparar elementos entre sí.`, vars: {} });
    return fr;
  }

  /* ---------------------------------------------------------------- */
  /*  Grafos                                                            */
  /* ---------------------------------------------------------------- */
  const ekey = (u, v, directed) => (directed || u < v ? u + '-' + v : v + '-' + u);
  function gFrame(G, o) {
    return { line: o.line, msg: o.msg, vars: o.vars, graph: { ns: Object.assign({}, o.ns), es: Object.assign({}, o.es), nl: Object.assign({}, o.nl) } };
  }

  const G_BFS = {
    directed: false,
    pos: [[70, 165], [215, 60], [215, 270], [385, 60], [385, 270], [530, 165]],
    edges: [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 5]]
  };
  const G_DAG = {
    directed: true,
    pos: [[260, 275], [440, 235], [260, 55], [440, 95], [80, 235], [80, 95]],
    edges: [[5, 2], [5, 0], [4, 0], [4, 1], [2, 3], [3, 1]]
  };
  const G_DIJ = {
    directed: true,
    pos: [[70, 165], [250, 60], [250, 270], [470, 60], [470, 270]],
    edges: [[0, 1, 10], [0, 2, 3], [2, 1, 1], [1, 3, 2], [2, 3, 8], [2, 4, 2], [4, 3, 9]]
  };
  const G_MST = {
    directed: false,
    pos: [[60, 165], [215, 55], [215, 275], [395, 55], [395, 275], [545, 165]],
    edges: [[0, 1, 4], [0, 2, 3], [1, 2, 1], [1, 3, 2], [2, 3, 4], [3, 4, 2], [2, 4, 5], [4, 5, 3], [3, 5, 6]]
  };
  const G_FW = {
    directed: true,
    pos: [[110, 70], [470, 70], [470, 265], [110, 265]],
    edges: [[0, 1, 5], [0, 3, 10], [1, 2, 3], [2, 3, 1], [3, 0, 2]]
  };

  /* 4. BFS */
  function bfsFrames() {
    const G = G_BFS, n = G.pos.length, adj = Array.from({ length: n }, () => []);
    G.edges.forEach(([u, v]) => { adj[u].push(v); adj[v].push(u); });
    const fr = [], vis = new Array(n).fill(false), dist = new Array(n).fill(-1), orden = [], es = {};
    let cola = [];
    const ns = (cur, extra) => {
      const o = {};
      for (let i = 0; i < n; i++) { if (orden.includes(i)) o[i] = 'vis'; else if (vis[i]) o[i] = 'front'; }
      if (cur != null) o[cur] = 'act';
      return Object.assign(o, extra);
    };
    const nl = () => Object.fromEntries(dist.map((d, i) => [i, d < 0 ? '−1' : 'd=' + d]));
    const P = o => fr.push(gFrame(G, Object.assign({ nl: nl(), vars: { cola: cola.slice(), orden: orden.slice() } }, o)));
    const s = 0;
    cola = [s]; vis[s] = true; dist[s] = 0;
    P({ ns: ns(), es, line: 'cola = [inicio]', msg: `Empezamos en el vértice <b>${s}</b>: lo marcamos visitado, <code>dist[${s}] = 0</code> y lo metemos a la cola.` });
    while (cola.length) {
      const u = cola.shift();
      P({ ns: ns(u), es, line: 'u = cola.pop(0)', msg: `<code>cola.pop(0)</code> saca el <b>primero</b> de la cola (FIFO): u = <b>${u}</b>. Lo agregamos al orden de visita.` });
      orden.push(u);
      for (const v of adj[u]) {
        const k = ekey(u, v);
        const was = es[k];
        if (!vis[v]) {
          vis[v] = true; dist[v] = dist[u] + 1; cola.push(v); es[k] = 'tree';
          P({ ns: ns(u, { [v]: 'cmp' }), es: Object.assign({}, es), line: 'cola.append(v)', msg: `Vecino <b>${v}</b> no visitado → <code>dist[${v}] = dist[${u}] + 1 = ${dist[v]}</code> y lo ponemos al final de la cola.` });
        } else {
          P({ ns: ns(u, { [v]: 'cmp' }), es: Object.assign({}, es, { [k]: was || 'cmp' }), line: 'if not visitado[v]', msg: `Vecino <b>${v}</b> ya fue visitado: lo ignoramos.` });
        }
      }
    }
    P({ ns: ns(), es, line: 'return orden, dist', msg: `Cola vacía: terminamos. Orden BFS: <code>${orden.join(' ')}</code>. Las aristas verdes forman el <b>árbol BFS</b> (caminos más cortos en número de aristas).` });
    return fr;
  }

  /* 5. DFS + ORDEN TOPOLÓGICO */
  function dfsFrames() {
    const G = G_DAG, n = G.pos.length, adj = Array.from({ length: n }, () => []);
    G.edges.forEach(([u, v]) => adj[u].push(v));
    const fr = [], vis = new Array(n).fill(false), pila = [], stack = [], es = {}, fin = {};
    const ns = (extra) => {
      const o = {};
      for (let i = 0; i < n; i++) { if (pila.includes(i)) o[i] = 'ok'; else if (vis[i]) o[i] = 'vis'; }
      return Object.assign(o, extra);
    };
    const P = o => fr.push(gFrame(G, Object.assign({ es: Object.assign({}, es), nl: Object.assign({}, fin), vars: { pila: pila.slice(), llamadas: stack.length ? stack.map(x => 'dfs(' + x + ')').join(' → ') : '—' } }, o)));
    function dfs(u) {
      vis[u] = true; stack.push(u);
      P({ ns: ns({ [u]: 'act' }), line: 'visitado[u] = True', msg: `Entramos a <code>dfs(${u})</code> y marcamos ${u} como visitado (gris = "en proceso").` });
      for (const v of adj[u]) {
        const k = ekey(u, v, true);
        if (!vis[v]) {
          es[k] = 'tree';
          P({ ns: ns({ [u]: 'act', [v]: 'cmp' }), line: 'if not visitado[v]', msg: `Arista ${u} → ${v}: ${v} no está visitado, bajamos en profundidad.` });
          dfs(v);
          P({ ns: ns({ [u]: 'act' }), line: 'dfs(v, grafo, visitado, pila)', msg: `Volvemos (backtracking) a <code>dfs(${u})</code>.` });
        } else {
          P({ ns: ns({ [u]: 'act', [v]: 'cmp' }), es: Object.assign({}, es, { [k]: es[k] || 'cmp' }), line: 'if not visitado[v]', msg: `Arista ${u} → ${v}: ${v} ya fue visitado, no hacemos nada.` });
        }
      }
      pila.push(u); stack.pop(); fin[u] = 'f' + pila.length;
      P({ ns: ns({ [u]: 'ok' }), line: 'pila.append(u)', msg: `${u} ya no tiene vecinos por explorar: <b>termina</b> y lo apilamos (es el ${pila.length}º en terminar).` });
    }
    for (let i = 0; i < n; i++) {
      P({ ns: ns({ [i]: vis[i] ? undefined : 'cmp' }), line: 'if not visitado[i]', msg: vis[i] ? `Vértice ${i} ya visitado; seguimos.` : `Vértice ${i} sin visitar → lanzamos <code>dfs(${i})</code>.` });
      if (!vis[i]) dfs(i);
    }
    const topo = pila.slice().reverse();
    P({ ns: ns(), line: 'return pila[::-1]', msg: `Invertimos la pila (el que terminó <b>último</b> va primero): <code>${topo.join(' ')}</code>. Toda arista u → v cumple que u aparece antes que v.` });
    return fr;
  }

  /* 6. DIJKSTRA */
  function dijkstraFrames() {
    const G = G_DIJ, n = G.pos.length, adj = Array.from({ length: n }, () => []);
    G.edges.forEach(([u, v, w]) => adj[u].push([v, w]));
    const fr = [], dist = new Array(n).fill(INF), vis = new Array(n).fill(false), par = new Array(n).fill(-1);
    const es = () => { const o = {}; par.forEach((p, v) => { if (p >= 0) o[ekey(p, v, true)] = 'tree'; }); return o; };
    const ns = extra => { const o = {}; vis.forEach((x, i) => { if (x) o[i] = 'ok'; }); return Object.assign(o, extra); };
    const P = o => fr.push(gFrame(G, Object.assign({ nl: Object.fromEntries(dist.map((d, i) => [i, fmt(d)])), vars: { dist: dist.slice() } }, o)));
    dist[0] = 0;
    P({ ns: ns({ 0: 'act' }), es: es(), line: 'dist[origen] = 0', msg: `Todas las distancias empiezan en ∞, excepto el origen <b>0</b> que vale 0.` });
    for (let t = 0; t < n; t++) {
      let u = -1;
      for (let i = 0; i < n; i++) if (!vis[i] && (u === -1 || dist[i] < dist[u])) u = i;
      if (u === -1 || dist[u] === INF) {
        P({ ns: ns(), es: es(), line: 'if u == -1 or dist[u] == INF', msg: `No quedan vértices alcanzables sin visitar: <code>break</code>.` });
        break;
      }
      P({ ns: ns({ [u]: 'act' }), es: es(), line: 'if not visitado[i] and (u == -1 or dist[i] < dist[u])', msg: `Buscamos (sin heapq, con un for) el no visitado con menor distancia: <b>u = ${u}</b> con dist = ${dist[u]}.` });
      vis[u] = true;
      P({ ns: ns({ [u]: 'act' }), es: es(), line: 'visitado[u] = True', msg: `Marcamos ${u} como visitado: su distancia ${dist[u]} ya es <b>definitiva</b>.` });
      for (const [v, w] of adj[u]) {
        const k = ekey(u, v, true), nd = dist[u] + w, better = nd < dist[v];
        P({ ns: ns({ [u]: 'act', [v]: 'cmp' }), es: Object.assign(es(), { [k]: 'cmp' }), line: 'if dist[u] + peso < dist[v]', msg: `Relajamos ${u} → ${v}: ¿<code>${dist[u]} + ${w} = ${nd} &lt; ${fmt(dist[v])}</code>? ${better ? '<b>Sí</b>, mejoramos.' : 'No, se queda igual.'}` });
        if (better) {
          dist[v] = nd; par[v] = u;
          P({ ns: ns({ [u]: 'act', [v]: 'cmp' }), es: es(), line: 'dist[v] = dist[u] + peso', msg: `<code>dist[${v}] = ${nd}</code>. La arista verde indica por dónde llegamos a ${v}.` });
        }
      }
    }
    P({ ns: ns(), es: es(), line: 'return dist', msg: `Distancias finales: <code>${dist.map(fmt).join(' ')}</code>. Las aristas verdes forman el árbol de caminos más cortos. (Sin heapq: O(V²).)` });
    return fr;
  }

  /* 7. PRIM */
  function primFrames() {
    const G = G_MST, n = G.pos.length, adj = Array.from({ length: n }, () => []);
    G.edges.forEach(([u, v, w]) => { adj[u].push([v, w]); adj[v].push([u, w]); });
    const fr = [], clave = new Array(n).fill(INF), en = new Array(n).fill(false), par = new Array(n).fill(-1);
    let costo = 0;
    const es = () => { const o = {}; par.forEach((p, v) => { if (p >= 0) o[ekey(p, v)] = en[v] ? 'tree' : 'cand'; }); return o; };
    const ns = extra => { const o = {}; en.forEach((x, i) => { if (x) o[i] = 'ok'; }); return Object.assign(o, extra); };
    const P = o => fr.push(gFrame(G, Object.assign({ nl: Object.fromEntries(clave.map((d, i) => [i, fmt(d)])), vars: { clave: clave.slice(), costo_total: costo } }, o)));
    clave[0] = 0;
    P({ ns: ns({ 0: 'act' }), es: es(), line: 'clave[0] = 0', msg: `<code>clave[v]</code> = peso de la arista más barata que conecta v con el árbol. Empezamos en 0 con clave 0.` });
    for (let t = 0; t < n; t++) {
      let u = -1;
      for (let i = 0; i < n; i++) if (!en[i] && (u === -1 || clave[i] < clave[u])) u = i;
      P({ ns: ns({ [u]: 'act' }), es: es(), line: 'if not en_mst[i] and (u == -1 or clave[i] < clave[u])', msg: `El vértice fuera del árbol con menor clave es <b>u = ${u}</b> (clave ${clave[u]}).` });
      en[u] = true; costo += clave[u];
      P({ ns: ns({ [u]: 'act' }), es: es(), line: 'costo_total += clave[u]', msg: `Agregamos ${u} al árbol${par[u] >= 0 ? ' con la arista ' + par[u] + '–' + u : ''}. <code>costo_total = ${costo}</code>.` });
      for (const [v, w] of adj[u]) {
        if (en[v]) continue;
        const k = ekey(u, v), better = w < clave[v];
        P({ ns: ns({ [u]: 'act', [v]: 'cmp' }), es: Object.assign(es(), { [k]: 'cmp' }), line: 'if not en_mst[v] and peso < clave[v]', msg: `Arista ${u}–${v} (peso ${w}): ¿<code>${w} &lt; clave[${v}] = ${fmt(clave[v])}</code>? ${better ? '<b>Sí</b>, es mejor candidata.' : 'No.'} <i>(Ojo: Prim compara solo el peso, Dijkstra compara la distancia acumulada.)</i>` });
        if (better) {
          clave[v] = w; par[v] = u;
          P({ ns: ns({ [u]: 'act', [v]: 'cmp' }), es: es(), line: 'clave[v] = peso', msg: `<code>clave[${v}] = ${w}</code>. La línea punteada es la mejor candidata actual para conectar ${v}.` });
        }
      }
    }
    P({ ns: ns(), es: es(), line: 'return costo_total', msg: `Árbol de expansión mínima con ${n - 1} aristas. <b>Costo total = ${costo}</b>.` });
    return fr;
  }

  /* 8. KRUSKAL */
  function kruskalFrames() {
    const G = G_MST, n = G.pos.length;
    const ar = G.edges.map(([u, v, w]) => [w, u, v]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
    const fr = [], padre = Array.from({ length: n }, (_, i) => i), es = {}, st = {};
    let costo = 0;
    const find = x => { while (padre[x] !== x) x = padre[x]; return x; };
    const row = cur => [{ label: '', vals: ar.map(([w, u, v]) => `${w}:${u}–${v}`), cls: Object.assign({}, st, cur != null ? { [cur]: 'act' } : {}) }];
    const P = o => fr.push(Object.assign(gFrame(G, Object.assign({ nl: Object.fromEntries(padre.map((_, i) => [i, 'r' + find(i)])), vars: { padre: padre.slice(), costo } }, o)), { rows: row(o.cur) }));
    P({ ns: {}, es, line: 'aristas.sort()', msg: `Ordenamos las aristas por peso (la tupla empieza con w). Cada vértice empieza siendo su propio conjunto: <code>padre[i] = i</code>. La etiqueta <code>r</code> es la raíz de su conjunto.` });
    ar.forEach(([w, u, v], idx) => {
      const ru = find(u), rv = find(v), k = ekey(u, v);
      P({ cur: idx, ns: { [u]: 'cmp', [v]: 'cmp' }, es: Object.assign({}, es, { [k]: 'cmp' }), line: 'ru = encontrar(padre, u)', msg: `Arista ${u}–${v} (peso ${w}). Raíces: <code>encontrar(${u}) = ${ru}</code>, <code>encontrar(${v}) = ${rv}</code>.` });
      if (ru !== rv) {
        padre[ru] = rv; costo += w; es[k] = 'tree'; st[idx] = 'ok';
        P({ cur: idx, ns: { [u]: 'ok', [v]: 'ok' }, es, line: 'costo += w', msg: `Raíces distintas → no forma ciclo. La tomamos: <code>padre[${ru}] = ${rv}</code>, <code>costo = ${costo}</code>.` });
      } else {
        es[k] = 'bad'; st[idx] = 'bad';
        P({ cur: idx, ns: { [u]: 'cmp', [v]: 'cmp' }, es, line: 'if ru != rv', msg: `Misma raíz (${ru}) → ${u} y ${v} ya están conectados. Tomarla formaría un <b>ciclo</b>: se descarta.` });
      }
    });
    P({ ns: {}, es, line: 'return costo', msg: `Terminamos. <b>Costo del MST = ${costo}</b> (igual que con Prim). Complejidad O(E lg E) por el ordenamiento.` });
    return fr;
  }

  /* 9. MOCHILA FRACCIONADA */
  function fracFrames() {
    const obj = [[60, 10], [100, 20], [120, 30]];
    let W = 50;
    const fr = [], segs = [];
    let total = 0;
    const items = obj.map(([v, p]) => [v / p, p, v]);
    const tab = (order, cls) => ({
      rh: order.map((_, i) => 'obj ' + (i + 1)), ch: ['valor', 'peso', 'v / p', 'tomado'],
      cells: order.map(([r, p, v, t]) => [v, p, fmt(r), t == null ? '' : t]), cls: cls || {}
    });
    const cap = 50;
    const meter = () => ({ cap, segs: segs.slice() });
    const P = o => fr.push(Object.assign({ meter: meter(), vars: { W, total } }, o));
    let order = items.map(x => x.concat([null]));
    P({ table: tab(order), line: 'items.append((v / p, p, v))', msg: `Mochila de capacidad <b>${cap}</b>. Para cada objeto calculamos su <b>valor por unidad de peso</b> v/p.` });
    order.sort((a, b) => b[0] - a[0]);
    P({ table: tab(order), line: 'items.sort(reverse=True)', msg: `Criterio voraz: ordenamos de <b>mayor a menor v/p</b>.` });
    const colors = ['#7FD1AE', '#8CB8E8', '#C7A6F0'];
    for (let i = 0; i < order.length; i++) {
      const [r, p, v] = order[i];
      const c = {}; for (let j = 0; j < 4; j++) c[i + ',' + j] = 'act';
      P({ table: tab(order, c), line: 'if p <= W', msg: `Objeto con v/p = ${fmt(r)}: ¿cabe entero? <code>${p} ≤ ${W}</code> → ${p <= W ? '<b>sí</b>' : '<b>no</b>'}.` });
      if (p <= W) {
        total += v; W -= p; order[i][3] = '100%';
        segs.push({ w: p, label: `${v}`, color: colors[i % 3] });
        const c2 = {}; for (let j = 0; j < 4; j++) c2[i + ',' + j] = 'ok';
        P({ table: tab(order, c2), line: 'total += v', msg: `Lo tomamos completo: <code>total = ${total}</code>, quedan <code>W = ${W}</code>.` });
      } else {
        const frac = W / p, add = v * frac;
        total += add; order[i][3] = fmt(frac * 100) + '%';
        segs.push({ w: W, label: `${fmt(add)}`, color: colors[i % 3] });
        const c2 = {}; for (let j = 0; j < 4; j++) c2[i + ',' + j] = 'ok';
        W = 0;
        P({ table: tab(order, c2), line: 'total += v * (W / p)', msg: `No cabe entero: tomamos la fracción <code>${fmt(frac * p)}/${p}</code> → sumamos <code>${v} · ${fmt(frac)} = ${fmt(add)}</code>. Mochila llena: <code>break</code>.` });
        break;
      }
    }
    P({ table: tab(order), line: 'return total', msg: `Valor máximo = <b>${fmt(total)}</b>. Con objetos fraccionables el voraz es óptimo; en la Mochila 0-1 este mismo criterio <b>falla</b> (daría 160 en vez de 220).` });
    return fr;
  }

  /* 10. MOCHILA 0-1 */
  function knapFrames() {
    const val = [3, 4, 5, 6], pes = [2, 3, 4, 5], W = 5, n = val.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(W + 1).fill(0));
    const filled = Array.from({ length: n + 1 }, (_, i) => new Array(W + 1).fill(i === 0));
    for (let i = 0; i <= n; i++) filled[i][0] = true;
    const fr = [];
    const rh = ['i=0 (nada)'].concat(val.map((v, i) => `i=${i + 1} (v=${v}, p=${pes[i]})`));
    const ch = Array.from({ length: W + 1 }, (_, w) => 'w=' + w);
    const tab = cls => {
      const base = {};
      for (let i = 0; i <= n; i++) for (let w = 0; w <= W; w++) if (!filled[i][w]) base[i + ',' + w] = 'empty'; else if (i === 0 || w === 0) base[i + ',' + w] = 'base';
      return { rh, ch, cells: dp.map((r, i) => r.map((x, w) => (filled[i][w] ? x : '·'))), cls: Object.assign(base, cls) };
    };
    const P = o => fr.push(Object.assign({ table: tab(o.cls || {}) }, o));
    P({ line: 'dp = [[0] * (W + 1) for _ in range(n + 1)]', msg: `Tabla de <code>(n+1) × (W+1)</code>. <code>dp[i][w]</code> = mejor valor usando los primeros i objetos con capacidad w. Fila 0 y columna 0 valen 0.`, vars: { n, W } });
    for (let i = 1; i <= n; i++) for (let w = 1; w <= W; w++) {
      const p = pes[i - 1], v = val[i - 1];
      if (p <= w) {
        const no = dp[i - 1][w], si = v + dp[i - 1][w - p];
        dp[i][w] = Math.max(no, si); filled[i][w] = true;
        P({ cls: { [(i - 1) + ',' + w]: 'cmp', [(i - 1) + ',' + (w - p)]: 'cmp2', [i + ',' + w]: 'act' }, line: 'dp[i][w] = max(no_tomar, tomar)', msg: `Objeto ${i} (p=${p}) cabe en w=${w}. <span style="color:#8CB8E8">No tomar</span> = dp[${i - 1}][${w}] = ${no}; <span style="color:#C7A6F0">tomar</span> = ${v} + dp[${i - 1}][${w - p}] = ${si}. → <b>${dp[i][w]}</b>`, vars: { i, w, no_tomar: no, tomar: si } });
      } else {
        dp[i][w] = dp[i - 1][w]; filled[i][w] = true;
        P({ cls: { [(i - 1) + ',' + w]: 'cmp', [i + ',' + w]: 'act' }, line: 'dp[i][w] = dp[i - 1][w]', msg: `Objeto ${i} pesa ${p} &gt; w=${w}: no cabe, copiamos el valor de arriba (<b>${dp[i][w]}</b>).`, vars: { i, w } });
      }
    }
    // Reconstrucción (extra para entender la tabla)
    let w = W; const path = {}, taken = [];
    for (let i = n; i >= 1; i--) {
      path[i + ',' + w] = 'ok';
      if (dp[i][w] !== dp[i - 1][w]) { taken.push(i); w -= pes[i - 1]; }
    }
    path['0,' + w] = 'ok';
    P({ cls: path, line: 'return dp[n][W]', msg: `Respuesta: <code>dp[${n}][${W}] = <b>${dp[n][W]}</b></code>. <b>Extra:</b> para saber qué objetos se tomaron, se sube desde la esquina: si dp[i][w] ≠ dp[i-1][w], el objeto i se tomó. Aquí: objetos <b>${taken.reverse().join(' y ')}</b>.`, vars: {} });
    return fr;
  }

  /* 11. LCS */
  function lcsFrames(X, Y) {
    const n = X.length, m = Y.length, fr = [];
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    const filled = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => i === 0 || j === 0));
    const rh = ['∅'].concat(X.split('').map((c, i) => `${i + 1}·${c}`));
    const ch = ['∅'].concat(Y.split('').map((c, j) => `${c}`));
    const tab = cls => {
      const base = {};
      for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) if (!filled[i][j]) base[i + ',' + j] = 'empty'; else if (i === 0 || j === 0) base[i + ',' + j] = 'base';
      return { rh, ch, cells: dp.map((r, i) => r.map((x, j) => (filled[i][j] ? x : '·'))), cls: Object.assign(base, cls) };
    };
    const P = o => fr.push(Object.assign({ table: tab(o.cls || {}) }, o));
    P({ line: 'dp = [[0] * (m + 1) for _ in range(n + 1)]', msg: `X = <code>${X}</code> (filas), Y = <code>${Y}</code> (columnas). <code>dp[i][j]</code> = longitud de la LCS entre los primeros i caracteres de X y los primeros j de Y.`, vars: { n, m } });
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      if (X[i - 1] === Y[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1; filled[i][j] = true;
        P({ cls: { [(i - 1) + ',' + (j - 1)]: 'cmp2', [i + ',' + j]: 'act' }, line: 'dp[i][j] = dp[i - 1][j - 1] + 1', msg: `<code>X[${i - 1}] = Y[${j - 1}] = '${X[i - 1]}'</code> ¡coinciden! Diagonal + 1 → <b>${dp[i][j]}</b>.`, vars: { i, j } });
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); filled[i][j] = true;
        P({ cls: { [(i - 1) + ',' + j]: 'cmp', [i + ',' + (j - 1)]: 'cmp', [i + ',' + j]: 'act' }, line: 'dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])', msg: `'${X[i - 1]}' ≠ '${Y[j - 1]}': tomamos el máximo entre arriba (${dp[i - 1][j]}) e izquierda (${dp[i][j - 1]}) → <b>${dp[i][j]}</b>.`, vars: { i, j } });
      }
    }
    let i = n, j = m; const path = {}, s = [];
    while (i > 0 && j > 0) {
      path[i + ',' + j] = 'ok';
      if (X[i - 1] === Y[j - 1]) { s.push(X[i - 1]); i--; j--; }
      else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--;
    }
    P({ cls: path, line: 'return dp[n][m]', msg: `Longitud de la LCS = <b>${dp[n][m]}</b>. <b>Extra:</b> recorriendo desde la esquina (diagonal cuando coinciden) se obtiene una LCS: <code>${s.reverse().join('') || '(vacía)'}</code>.`, vars: {} });
    return fr;
  }

  /* 12. FLOYD-WARSHALL */
  function floydFrames() {
    const G = G_FW, n = G.pos.length, fr = [];
    const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : INF)));
    G.edges.forEach(([u, v, w]) => { d[u][v] = w; });
    const rh = Array.from({ length: n }, (_, i) => 'i=' + i), ch = Array.from({ length: n }, (_, j) => 'j=' + j);
    const tab = cls => ({ rh, ch, cells: d.map(r => r.map(fmt)), cls });
    const P = o => fr.push(Object.assign(gFrame(G, { ns: o.ns || {}, es: o.es || {}, nl: {} }), { table: tab(o.cls || {}), line: o.line, msg: o.msg, vars: o.vars }));
    P({ line: 'dist[u][v] = w', msg: `Matriz inicial: 0 en la diagonal, el peso si hay arista directa y ∞ si no.`, vars: {} });
    for (let k = 0; k < n; k++) {
      const hk = {}; for (let t = 0; t < n; t++) { hk[k + ',' + t] = 'hl'; hk[t + ',' + k] = 'hl'; }
      P({ cls: hk, ns: { [k]: 'cmp2' }, line: 'for k in range(n)', msg: `<b>k = ${k}</b>: ahora permitimos pasar por el vértice ${k} como intermedio. Solo se usan la fila ${k} y la columna ${k}.`, vars: { k } });
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        if (i === k || j === k || i === j) continue;
        const via = d[i][k] + d[k][j], better = via < d[i][j];
        P({ cls: Object.assign({}, hk, { [i + ',' + k]: 'cmp', [k + ',' + j]: 'cmp', [i + ',' + j]: 'act' }), ns: { [i]: 'act', [k]: 'cmp2', [j]: 'act' }, line: 'if dist[i][k] + dist[k][j] < dist[i][j]', msg: `¿${i} → ${k} → ${j} es mejor? <code>${fmt(d[i][k])} + ${fmt(d[k][j])} = ${fmt(via)}</code> vs <code>${fmt(d[i][j])}</code> → ${better ? '<b>sí</b>, actualizamos.' : 'no.'}`, vars: { k, i, j } });
        if (better) {
          d[i][j] = via;
          P({ cls: Object.assign({}, hk, { [i + ',' + j]: 'ok' }), ns: { [i]: 'act', [k]: 'cmp2', [j]: 'act' }, line: 'dist[i][j] = dist[i][k] + dist[k][j]', msg: `<code>dist[${i}][${j}] = ${fmt(via)}</code>.`, vars: { k, i, j } });
        }
      }
    }
    P({ line: 'return dist', msg: `Matriz final de caminos más cortos entre <b>todas</b> las parejas. Θ(V³), y el bucle de <b>k</b> tiene que ir afuera.`, vars: {} });
    return fr;
  }

  /* ---------------------------------------------------------------- */
  /*  Registro de algoritmos                                            */
  /* ---------------------------------------------------------------- */
  const L_ARR = [['act', 'Actual'], ['cmp', 'Comparando'], ['swap', 'Intercambio'], ['ok', 'En su lugar final']];
  const L_GRAPH = [['act', 'Vértice actual'], ['cmp', 'Revisando'], ['ok', 'Terminado'], ['tree', 'Arista elegida']];
  const REG = {
    heapsort: { kind: 'array', def: '4 10 3 5 1 8 7', build: heapsortFrames, legend: L_ARR },
    quicksort: { kind: 'array', def: '10 7 8 9 1 5', build: quicksortFrames, legend: [['piv', 'Pivote'], ['cmp', 'A[j] comparando'], ['low', 'Zona ≤ pivote'], ['swap', 'Intercambio'], ['ok', 'Posición final']] },
    counting: { kind: 'array', def: '2 5 3 0 2 3 0 3', build: countingFrames, max: 15, min: 0, legend: [['act', 'Leyendo / escribiendo'], ['cmp', 'Celda de C usada'], ['ok', 'Ya en B']] },
    bfs: { build: bfsFrames, graph: G_BFS, legend: [['act', 'u (sacado de la cola)'], ['front', 'En la cola'], ['vis', 'Ya procesado'], ['tree', 'Arista del árbol BFS']] },
    dfs_topo: { build: dfsFrames, graph: G_DAG, legend: [['act', 'En dfs(u)'], ['vis', 'Visitado, sin terminar'], ['ok', 'Terminado (en la pila)'], ['tree', 'Arista del árbol DFS']] },
    dijkstra: { build: dijkstraFrames, graph: G_DIJ, legend: [['act', 'u actual'], ['cmp', 'Relajando'], ['ok', 'Distancia definitiva'], ['tree', 'Camino más corto']] },
    prim: { build: primFrames, graph: G_MST, legend: [['act', 'u actual'], ['ok', 'En el árbol'], ['cand', 'Mejor candidata'], ['tree', 'Arista del MST']] },
    kruskal: { build: kruskalFrames, graph: G_MST, legend: [['cmp', 'Arista evaluada'], ['tree', 'Aceptada'], ['bad', 'Rechazada (ciclo)']] },
    mochila_frac: { build: fracFrames, legend: [['act', 'Objeto evaluado'], ['ok', 'Tomado']] },
    mochila_01: { build: knapFrames, legend: [['act', 'Celda que llenamos'], ['cmp', 'No tomar (arriba)'], ['cmp2', 'Tomar (arriba − peso)'], ['ok', 'Camino de reconstrucción']] },
    lcs: { kind: 'strings', def: ['ABCBDAB', 'BDCABA'], build: lcsFrames, legend: [['act', 'Celda que llenamos'], ['cmp2', 'Diagonal (coinciden)'], ['cmp', 'Arriba / izquierda'], ['ok', 'Reconstrucción']] },
    floyd: { build: floydFrames, graph: G_FW, legend: [['act', 'i, j (celda)'], ['cmp2', 'k intermedio'], ['cmp', 'dist[i][k], dist[k][j]'], ['ok', 'Mejorado']] }
  };

  const LEGEND_COLOR = { act: '#F3D5B5', cmp: '#8CB8E8', cmp2: '#C7A6F0', swap: '#E8A87C', ok: '#7FD1AE', bad: '#E88C8C', piv: '#C7A6F0', low: '#4E6A8C', front: '#1D2C3D;border:2px dashed #8CB8E8', vis: '#4A3E33;border:1px solid #D9B08C', tree: '#7FD1AE', cand: 'transparent;border:2px dashed #D9B08C' };

  /* ---------------------------------------------------------------- */
  /*  Renderizado                                                       */
  /* ---------------------------------------------------------------- */
  const SVGNS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs) => { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  function buildGraph(G) {
    const R = 22, W = 600, H = 330;
    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'viz-svg', role: 'img', 'aria-label': 'Grafo' });
    const defs = svgEl('defs', {});
    const MK = { def: '#3A4656', cmp: '#8CB8E8', tree: '#7FD1AE', cand: '#D9B08C', bad: '#E88C8C' };
    for (const k in MK) {
      const m = svgEl('marker', { id: 'arw-' + k, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
      m.appendChild(svgEl('path', { d: 'M0,0 L10,5 L0,10 z', fill: MK[k] }));
      defs.appendChild(m);
    }
    svg.appendChild(defs);
    const gE = svgEl('g', {}), gN = svgEl('g', {});
    svg.appendChild(gE); svg.appendChild(gN);
    const edgeEls = {}, nodeEls = [];
    const has = (u, v) => G.edges.some(e => e[0] === u && e[1] === v);
    G.edges.forEach(e => {
      const [u, v, w] = e;
      const [x1, y1] = G.pos[u], [x2, y2] = G.pos[v];
      const recip = G.directed && has(v, u);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
      const off = recip ? 30 : 0, cx = mx - dy / L * off, cy = my + dx / L * off;
      const s1 = Math.hypot(cx - x1, cy - y1) || 1, s2 = Math.hypot(cx - x2, cy - y2) || 1;
      const sx = x1 + (cx - x1) / s1 * R, sy = y1 + (cy - y1) / s1 * R;
      const ex = x2 + (cx - x2) / s2 * (R + (G.directed ? 3 : 0)), ey = y2 + (cy - y2) / s2 * (R + (G.directed ? 3 : 0));
      const g = svgEl('g', { class: 'e' });
      const path = svgEl('path', { d: `M${sx},${sy} Q${cx},${cy} ${ex},${ey}` });
      if (G.directed) path.setAttribute('marker-end', 'url(#arw-def)');
      g.appendChild(path);
      if (w != null) {
        const lx = 0.25 * sx + 0.5 * cx + 0.25 * ex, ly = 0.25 * sy + 0.5 * cy + 0.25 * ey;
        g.appendChild(svgEl('rect', { x: lx - 11, y: ly - 9, width: 22, height: 18, rx: 5 }));
        const t = svgEl('text', { x: lx, y: ly }); t.textContent = w; g.appendChild(t);
      }
      gE.appendChild(g);
      edgeEls[ekey(u, v, G.directed)] = { g, path };
    });
    G.pos.forEach(([x, y], i) => {
      const g = svgEl('g', { class: 'n' });
      g.appendChild(svgEl('circle', { cx: x, cy: y, r: R }));
      const t = svgEl('text', { x, y, class: 'v' }); t.textContent = i; g.appendChild(t);
      const above = y > 200 ? 1 : -1;
      const ly = y + above * (R + 15);
      const bg = svgEl('rect', { class: 'lbl-bg', x: x - 22, y: ly - 10, width: 44, height: 20, rx: 6 });
      const lt = svgEl('text', { x, y: ly, class: 'lbl' });
      g.appendChild(bg); g.appendChild(lt);
      gN.appendChild(g);
      nodeEls.push({ g, lt, bg });
    });
    return {
      el: svg,
      update(st) {
        nodeEls.forEach((nd, i) => {
          nd.g.setAttribute('class', 'n' + (st.ns && st.ns[i] ? ' v-' + st.ns[i] : ''));
          const lab = st.nl && st.nl[i] != null ? String(st.nl[i]) : '';
          nd.lt.textContent = lab;
          nd.bg.style.display = lab ? '' : 'none';
          if (lab) { let tl = 0; try { tl = nd.lt.getComputedTextLength(); } catch (e) { /* no renderizado */ } const w = Math.max(28, (tl || lab.length * 8) + 14); nd.bg.setAttribute('width', w); nd.bg.setAttribute('x', +nd.lt.getAttribute('x') - w / 2); }
        });
        for (const k in edgeEls) {
          const c = st.es && st.es[k];
          edgeEls[k].g.setAttribute('class', 'e' + (c ? ' v-' + c : ''));
          if (G.directed) edgeEls[k].path.setAttribute('marker-end', 'url(#arw-' + (c && MK[c] ? c : 'def') + ')');
        }
      }
    };
  }

  function buildTree(n) {
    const W = 600, levels = Math.max(1, Math.floor(Math.log2(n)) + 1), H = 40 + levels * 62;
    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'viz-svg', role: 'img', 'aria-label': 'Árbol del heap' });
    const pos = i => { const d = Math.floor(Math.log2(i + 1)), k = i - (2 ** d - 1); return [(k + 0.5) / 2 ** d * W, 28 + d * 62]; };
    const gE = svgEl('g', {}), gN = svgEl('g', {});
    svg.appendChild(gE); svg.appendChild(gN);
    const lines = [], nodes = [];
    for (let i = 1; i < n; i++) {
      const [x1, y1] = pos(Math.floor((i - 1) / 2)), [x2, y2] = pos(i);
      const g = svgEl('g', { class: 'e' });
      g.appendChild(svgEl('line', { x1, y1, x2, y2 }));
      gE.appendChild(g); lines[i] = g;
    }
    for (let i = 0; i < n; i++) {
      const [x, y] = pos(i);
      const g = svgEl('g', { class: 'n' });
      g.appendChild(svgEl('circle', { cx: x, cy: y, r: 19 }));
      const t = svgEl('text', { x, y, class: 'v' }); g.appendChild(t);
      const ix = svgEl('text', { x: x + 24, y: y - 14, class: 'lbl', style: 'font-size:9px;fill:#4A5666' }); ix.textContent = i; g.appendChild(ix);
      gN.appendChild(g); nodes.push({ g, t });
    }
    return {
      el: svg,
      update(st) {
        nodes.forEach((nd, i) => {
          const out = st.n != null && i >= st.n;
          const c = out ? 'out' : st.cls[i];
          nd.g.setAttribute('class', 'n' + (c ? ' v-' + c : ''));
          nd.t.textContent = st.vals[i];
        });
        lines.forEach((g, i) => { if (g) g.setAttribute('class', 'e' + (st.n != null && i >= st.n ? ' v-out' : '')); });
      }
    };
  }

  function buildBars(items) {
    const wrap = document.createElement('div');
    const bars = document.createElement('div'); bars.className = 'viz-bars';
    const ptrs = document.createElement('div'); ptrs.className = 'viz-ptrs';
    const idx = document.createElement('div'); idx.className = 'viz-idx';
    wrap.appendChild(bars); wrap.appendChild(idx); wrap.appendChild(ptrs);
    const n = items.length, slot = 100 / n;
    const vals = items.map(x => x.v), lo = Math.min(0, ...vals), hi = Math.max(...vals);
    const els = {};
    items.forEach(x => {
      const b = document.createElement('div'); b.className = 'viz-bar';
      b.style.width = slot + '%';
      b.innerHTML = '<i></i><b></b>';
      bars.appendChild(b); els[x.id] = b;
    });
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span'); s.style.left = (i * slot) + '%'; s.style.width = slot + '%'; s.textContent = i; idx.appendChild(s);
    }
    return {
      el: wrap,
      update(st) {
        st.items.forEach((x, i) => {
          const b = els[x.id];
          b.style.left = (i * slot) + '%';
          const h = hi === lo ? 1 : (x.v - lo) / (hi - lo);
          b.style.height = 'calc(' + (14 + h * 72) + '% )';
          b.querySelector('b').textContent = x.v;
          b.className = 'viz-bar' + (st.cls[i] ? ' v-' + st.cls[i] : '');
        });
        ptrs.innerHTML = '';
        for (const k in st.ptr) {
          const p = document.createElement('span'); p.className = 'viz-ptr';
          p.style.left = (k * slot) + '%'; p.style.width = slot + '%';
          p.textContent = '↑' + st.ptr[k];
          ptrs.appendChild(p);
        }
      }
    };
  }

  function buildRows() {
    const wrap = document.createElement('div');
    wrap.style.display = 'flex'; wrap.style.flexDirection = 'column'; wrap.style.gap = '12px';
    return {
      el: wrap,
      update(rows) {
        if (wrap.children.length !== rows.length) {
          wrap.innerHTML = '';
          rows.forEach(r => {
            const row = document.createElement('div'); row.className = 'viz-row';
            row.innerHTML = '<span class="viz-row-l"></span><div class="viz-cells' + (r.idx ? ' has-idx' : '') + '"></div>';
            if (!r.label) row.firstChild.style.display = 'none';
            wrap.appendChild(row);
          });
        }
        rows.forEach((r, ri) => {
          const row = wrap.children[ri];
          row.firstChild.textContent = r.label;
          const cells = row.lastChild;
          while (cells.children.length < r.vals.length) { const c = document.createElement('div'); c.className = 'viz-cell'; cells.appendChild(c); }
          while (cells.children.length > r.vals.length) cells.lastChild.remove();
          r.vals.forEach((v, i) => {
            const c = cells.children[i];
            c.innerHTML = EOS.esc(String(v)) + (r.idx ? '<sub>' + i + '</sub>' : '');
            c.className = 'viz-cell' + (r.cls[i] ? ' v-' + r.cls[i] : '');
          });
        });
      }
    };
  }

  function buildTable() {
    const wrap = document.createElement('div'); wrap.className = 'viz-table-wrap';
    let sig = '';
    return {
      el: wrap,
      update(t) {
        const s = t.rh.join('|') + '#' + t.ch.join('|');
        if (s !== sig) {
          sig = s;
          let h = '<table class="viz-table"><thead><tr><th></th>' + t.ch.map(c => '<th>' + EOS.esc(c) + '</th>').join('') + '</tr></thead><tbody>';
          t.rh.forEach((r, i) => { h += '<tr><th class="rh">' + EOS.esc(r) + '</th>' + t.ch.map(() => '<td></td>').join('') + '</tr>'; });
          wrap.innerHTML = h + '</tbody></table>';
        }
        const trs = wrap.querySelectorAll('tbody tr');
        t.cells.forEach((row, i) => row.forEach((v, j) => {
          const td = trs[i].children[j + 1];
          td.textContent = v;
          const c = t.cls[i + ',' + j];
          td.className = c ? 'v-' + c : '';
        }));
      }
    };
  }

  function buildMeter() {
    const wrap = document.createElement('div');
    wrap.innerHTML = '<div class="viz-cap">Mochila</div><div class="viz-meter"></div>';
    const m = wrap.lastChild;
    return {
      el: wrap,
      update(st) {
        wrap.firstChild.textContent = 'Mochila (capacidad ' + st.cap + ')';
        while (m.children.length < st.segs.length) { const d = document.createElement('div'); d.style.width = '0%'; m.appendChild(d); }
        while (m.children.length > st.segs.length) m.lastChild.remove();
        st.segs.forEach((s, i) => {
          const d = m.children[i];
          d.style.background = s.color;
          d.textContent = s.w + 'kg → ' + s.label;
          requestAnimationFrame(() => { d.style.width = (s.w / st.cap * 100) + '%'; });
        });
      }
    };
  }

  /* ---------------------------------------------------------------- */
  /*  Controlador                                                        */
  /* ---------------------------------------------------------------- */
  let root, stage, msgEl, varsEl, countEl, rangeEl, playBtn, inputWrap, legendEl;
  let comps = {}, frames = [], idx = 0, timer = null, speed = 1, key = null, lastVars = {};
  let codeLines = [], codeText = '';

  function lineOf(sub) {
    if (!sub) return -1;
    const ls = codeText.split('\n');
    for (let i = 0; i < ls.length; i++) if (ls[i].includes(sub)) return i;
    return -1;
  }

  function mountStage(f, reg) {
    stage.innerHTML = '';
    comps = {};
    const cap = t => { const c = document.createElement('div'); c.className = 'viz-cap'; c.textContent = t; return c; };
    if (f.tree) { const t = buildTree(f.tree.vals.length); comps.tree = t; const w = document.createElement('div'); w.appendChild(cap('Vista de árbol (Max-Heap)')); w.appendChild(t.el); stage.appendChild(w); }
    if (f.bars) { const b = buildBars(f.bars.items); comps.bars = b; const w = document.createElement('div'); w.appendChild(cap(f.tree ? 'Vista de arreglo A' : 'Arreglo A')); w.appendChild(b.el); stage.appendChild(w); }
    if (f.graph) { const g = buildGraph(reg.graph); comps.graph = g; stage.appendChild(g.el); }
    if (f.rows) { const r = buildRows(); comps.rows = r; stage.appendChild(r.el); }
    if (f.table) { const t = buildTable(); comps.table = t; stage.appendChild(t.el); }
    if (f.meter) { const m = buildMeter(); comps.meter = m; stage.appendChild(m.el); }
    stage.classList.remove('viz-fade'); void stage.offsetWidth; stage.classList.add('viz-fade');
  }

  function render() {
    const f = frames[idx];
    if (!f) return;
    if (comps.tree && f.tree) comps.tree.update(f.tree);
    if (comps.bars && f.bars) comps.bars.update(f.bars);
    if (comps.graph && f.graph) comps.graph.update(f.graph);
    if (comps.rows && f.rows) comps.rows.update(f.rows);
    if (comps.table && f.table) comps.table.update(f.table);
    if (comps.meter && f.meter) comps.meter.update(f.meter);
    msgEl.innerHTML = f.msg || '';
    msgEl.classList.remove('flash'); void msgEl.offsetWidth; msgEl.classList.add('flash');
    const vars = f.vars || {};
    varsEl.innerHTML = Object.keys(vars).map(k => {
      const v = fmt(vars[k]);
      const ch = lastVars[k] !== undefined && lastVars[k] !== v;
      return '<span class="viz-var' + (ch ? ' changed' : '') + '">' + EOS.esc(k) + ' = <b>' + EOS.esc(v) + '</b></span>';
    }).join('');
    lastVars = Object.fromEntries(Object.keys(vars).map(k => [k, fmt(vars[k])]));
    countEl.textContent = 'Paso ' + (idx + 1) + ' / ' + frames.length;
    rangeEl.max = frames.length - 1; rangeEl.value = idx;
    root.querySelector('[data-act="prev"]').disabled = idx === 0;
    root.querySelector('[data-act="first"]').disabled = idx === 0;
    root.querySelector('[data-act="next"]').disabled = idx === frames.length - 1;
    root.querySelector('[data-act="last"]').disabled = idx === frames.length - 1;
    // resaltar línea de código
    codeLines.forEach(l => l.classList.remove('is-active'));
    const ln = lineOf(f.line);
    const el = codeLines[ln];
    const cur = root.querySelector('.viz-curline');
    if (cur) cur.innerHTML = ln >= 0 ? '<span>línea ' + (ln + 1) + '</span><code>' + EOS.highlightPython(codeText.split('\n')[ln].trim()) + '</code>' : '';
    if (el) {
      el.classList.add('is-active');
      const pre = el.closest('pre');
      if (pre) {
        const top = el.offsetTop, h = pre.clientHeight;
        if (top < pre.scrollTop + 24 || top > pre.scrollTop + h - 48) pre.scrollTo({ top: Math.max(0, top - h / 2), behavior: 'smooth' });
      }
    }
  }

  function go(i) { idx = Math.max(0, Math.min(frames.length - 1, i)); render(); }
  function stop() { clearInterval(timer); timer = null; setPlayIcon(false); }
  function play() {
    if (idx >= frames.length - 1) go(0);
    stop();
    setPlayIcon(true);
    timer = setInterval(() => { if (idx >= frames.length - 1) { stop(); return; } go(idx + 1); }, 1100 / speed);
  }
  function setPlayIcon(on) {
    playBtn.innerHTML = on ? '<i data-lucide="pause" class="w-4 h-4"></i> Pausa' : '<i data-lucide="play" class="w-4 h-4"></i> Reproducir';
    EOS.refreshIcons();
  }

  function parseArr(s, reg) {
    const parts = s.trim().split(/[\s,]+/).filter(Boolean);
    if (parts.length < 2 || parts.length > 12) return null;
    const a = parts.map(Number);
    if (a.some(x => !Number.isInteger(x))) return null;
    const mn = reg.min != null ? reg.min : -99, mx = reg.max != null ? reg.max : 999;
    if (a.some(x => x < mn || x > mx)) return null;
    return a;
  }

  function buildInputs(reg) {
    inputWrap.innerHTML = '';
    if (reg.kind === 'array') {
      inputWrap.innerHTML =
        '<label class="text-[10px] font-mono uppercase tracking-wider text-[#9BA6B5]">Tu arreglo</label>' +
        '<input class="viz-input flex-1" style="min-width:150px" data-in="a" value="' + reg.def + '" aria-label="Arreglo de entrada">' +
        '<button class="viz-btn" data-act="rand" title="Arreglo aleatorio" aria-label="Arreglo aleatorio"><i data-lucide="shuffle" class="w-4 h-4"></i></button>' +
        '<button class="viz-btn primary" data-act="apply">Aplicar</button>';
      const hint = document.createElement('span');
      hint.className = 'w-full text-[10px] text-[#6B7787] font-mono';
      hint.textContent = reg.max === 15 ? '2 a 12 enteros entre 0 y 15' : '2 a 12 enteros separados por espacio';
      inputWrap.appendChild(hint);
    } else if (reg.kind === 'strings') {
      inputWrap.innerHTML =
        '<label class="text-[10px] font-mono uppercase tracking-wider text-[#9BA6B5]">X</label><input class="viz-input" style="width:120px" data-in="x" maxlength="9" value="' + reg.def[0] + '" aria-label="Cadena X">' +
        '<label class="text-[10px] font-mono uppercase tracking-wider text-[#9BA6B5]">Y</label><input class="viz-input" style="width:120px" data-in="y" maxlength="9" value="' + reg.def[1] + '" aria-label="Cadena Y">' +
        '<button class="viz-btn primary" data-act="apply">Aplicar</button>';
    }
    inputWrap.style.display = reg.kind ? '' : 'none';
    inputWrap.querySelectorAll('input').forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') applyInput(); }));
    EOS.refreshIcons();
  }

  function currentInput(reg) {
    if (reg.kind === 'array') {
      const inp = inputWrap.querySelector('[data-in="a"]');
      const a = parseArr(inp.value, reg);
      inp.classList.toggle('err', !a);
      return a ? [a] : null;
    }
    if (reg.kind === 'strings') {
      const x = inputWrap.querySelector('[data-in="x"]'), y = inputWrap.querySelector('[data-in="y"]');
      const ok = s => /^[A-Za-z0-9]{1,9}$/.test(s.trim());
      x.classList.toggle('err', !ok(x.value)); y.classList.toggle('err', !ok(y.value));
      return ok(x.value) && ok(y.value) ? [x.value.trim().toUpperCase(), y.value.trim().toUpperCase()] : null;
    }
    return [];
  }

  function applyInput() {
    const reg = REG[key];
    const args = currentInput(reg);
    if (!args) return;
    stop();
    frames = reg.build.apply(null, args);
    idx = 0; lastVars = {};
    mountStage(frames[0], reg);
    render();
  }

  function load(k, code, codeEl) {
    if (!REG[k]) return;
    stop();
    key = k;
    codeText = code;
    codeLines = codeEl ? Array.from(codeEl.querySelectorAll('.code-line')) : [];
    const reg = REG[k];
    legendEl.innerHTML = reg.legend.map(([c, t]) => '<span><i style="background:' + LEGEND_COLOR[c] + '"></i>' + t + '</span>').join('');
    buildInputs(reg);
    applyInput();
  }

  function init() {
    root = document.getElementById('visualizador');
    if (!root) return;
    stage = root.querySelector('.viz-stage');
    msgEl = root.querySelector('.viz-msg');
    varsEl = root.querySelector('.viz-vars');
    countEl = root.querySelector('.viz-count');
    rangeEl = root.querySelector('.viz-range');
    playBtn = root.querySelector('[data-act="play"]');
    inputWrap = root.querySelector('.viz-inputs');
    legendEl = root.querySelector('.viz-legend');
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const a = b.dataset.act;
      if (a === 'play') { timer ? stop() : play(); }
      else if (a === 'next') { stop(); go(idx + 1); }
      else if (a === 'prev') { stop(); go(idx - 1); }
      else if (a === 'first') { stop(); go(0); }
      else if (a === 'last') { stop(); go(frames.length - 1); }
      else if (a === 'apply') applyInput();
      else if (a === 'rand') {
        const reg = REG[key], n = 6 + Math.floor(Math.random() * 4);
        const hiR = reg.max === 15 ? 9 : 40, loR = reg.min != null ? reg.min : 1;
        inputWrap.querySelector('[data-in="a"]').value = Array.from({ length: n }, () => loR + Math.floor(Math.random() * (hiR - loR + 1))).join(' ');
        applyInput();
      }
    });
    rangeEl.addEventListener('input', () => { stop(); go(+rangeEl.value); });
    root.querySelector('.viz-speed').addEventListener('change', e => { speed = +e.target.value; if (timer) play(); });
    root.addEventListener('keydown', e => {
      if (e.target.matches('input, select')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); stop(); go(idx + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); go(idx - 1); }
      else if (e.key === ' ') { e.preventDefault(); timer ? stop() : play(); }
    });
  }

  window.VIZ = { init, load, stop };
})();

// Base de datos local de Mis finanzas. Todo se guarda en este teléfono (IndexedDB); nada sale a internet.
// Cada documento tiene una ruta: "movs/<id>" es un movimiento, "cfg/main" los ajustes, "cfg/widget" lo ya traído del widget.
async function abrirDatos() {
  const idb = await new Promise((ok, no) => {
    const r = indexedDB.open("mis-finanzas", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("docs");
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error("bloqueada"));
  });
  const docs = new Map(), oyentes = new Set();
  await new Promise((ok, no) => { const r = idb.transaction("docs").objectStore("docs").openCursor(); r.onsuccess = () => { const c = r.result; if (!c) return ok(); docs.set(c.key, c.value); c.continue(); }; r.onerror = () => no(r.error); });
  // Se confirma recién cuando la transacción terminó de escribirse.
  const escribir = cambios => new Promise((ok, no) => {
    const tx = idb.transaction("docs", "readwrite", { durability: "strict" }), s = tx.objectStore("docs");
    for (const [ruta, v] of cambios) v ? s.put(v, ruta) : s.delete(ruta);
    tx.oncomplete = () => { for (const [ruta, v] of cambios) v ? docs.set(ruta, v) : docs.delete(ruta); for (const f of oyentes) f(); ok(); };
    tx.onabort = tx.onerror = () => no(tx.error?.name === "QuotaExceededError" ? { code: "quota_exceeded" } : tx.error);
  });
  const foto = ruta => ({ id: ruta.slice(ruta.lastIndexOf("/") + 1), exists: docs.has(ruta), data: () => docs.get(ruta), metadata: { fromCache: false } });
  const escuchar = (leer, f) => { const g = () => f(leer()); oyentes.add(g); g(); return () => oyentes.delete(g); };
  const consulta = (col, filtros = []) => {
    const leer = () => { const l = [...docs.keys()].filter(k => k.startsWith(col + "/") && filtros.every(([c, op, v]) => op === ">=" ? docs.get(k)[c] >= v : docs.get(k)[c] <= v)).map(foto); return { docs: l, size: l.length, metadata: { fromCache: false } }; };
    return { where: (...f) => consulta(col, [...filtros, f]), get: async () => leer(), onSnapshot: f => escuchar(leer, f) };
  };
  return {
    doc: ruta => ({ get: async () => foto(ruta), set: v => escribir([[ruta, structuredClone(v)]]), delete: () => escribir([[ruta, null]]), onSnapshot: f => escuchar(() => foto(ruta), f) }),
    collection: consulta,
    varios: escribir, // muchos cambios de una vez: entran todos o ninguno
  };
}

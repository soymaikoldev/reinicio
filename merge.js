/* Reinicio — junta la copia del dispositivo con la de GitHub sin perder días.
   Cada día, la configuración y la compra llevan `u` (última edición, ms).
   Regla: por cada día gana la edición más reciente; empate → GitHub. */
function newer(a, b) { if (!a) return b; if (!b) return a; return (a.u || 0) > (b.u || 0) ? a : b; }
function mergeData(local, remote) {
  if (!remote) return local;
  if (!local) return remote;
  const dias = {};
  for (const k of new Set([...Object.keys(remote.dias || {}), ...Object.keys(local.dias || {})])) {
    dias[k] = JSON.parse(JSON.stringify(newer(local.dias && local.dias[k], remote.dias && remote.dias[k])));
  }
  return {
    v: 1,
    cfg: JSON.parse(JSON.stringify(newer(local.cfg, remote.cfg) || {})),
    shop: JSON.parse(JSON.stringify(newer(local.shop, remote.shop) || {})),
    dias
  };
}
if (typeof module !== "undefined") module.exports = { mergeData };

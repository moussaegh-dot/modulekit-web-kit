// Utilitaires purs des fonctionnalités (sans dépendance) : testables seuls.

const seg = (value) => encodeURIComponent(String(value));

/** "/api/{module}/{id}/…" avec chaque segment encodé. */
export function featureUrl(moduleKey, ...segments) {
  return ["/api", moduleKey, ...segments].map((s, i) => (i === 0 ? s : seg(s))).join("/");
}

/** Nom de fichier d'un en-tête Content-Disposition (filename*= ou filename=). */
export function filenameFromDisposition(header, fallback = "export") {
  if (!header) return fallback;
  const star = /filename\*=(?:UTF-8'')?([^;]+)/i.exec(header);
  if (star) return decodeURIComponent(star[1].trim().replace(/^"|"$/g, ""));
  const plain = /filename="?([^";]+)"?/i.exec(header);
  return plain ? plain[1].trim() : fallback;
}


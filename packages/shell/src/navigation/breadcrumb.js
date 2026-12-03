/**
 * Fil d'Ariane : transforme la trace de pages (engine/router/trail.js) en éléments affichables.
 * Fonctions pures, sans React.
 *
 * Libellé d'une page, par priorité :
 *   1. celui déclaré par la page elle-même (useBreadcrumbLabel) : « RES-2026-0012 », « Toyota Corolla » ;
 *   2. l'entrée du menu qui pointe vers cette page : « Mes voitures » ;
 *   3. à défaut : « Détail » pour une page à paramètre, sinon le dernier segment de l'URL en clair.
 */

/** « mes-reservations » → « Mes reservations » (dernier recours : l'application devrait fournir un libellé). */
export function humanize(segment) {
  const texte = String(segment ?? "").replace(/[-_]+/g, " ").trim();
  return texte ? texte.charAt(0).toUpperCase() + texte.slice(1) : "";
}

/** Libellé de l'entrée du menu (hors groupes) dont la route est exactement `route`. */
export function findMenuLabel(menu, route) {
  if (!Array.isArray(menu)) return null;

  for (const noeud of menu) {
    if (noeud?.type !== "group" && noeud?.route === route && noeud.label) return noeud.label;

    const enfant = findMenuLabel(noeud?.children, route);
    if (enfant) return enfant;
  }

  return null;
}

export function fallbackLabel(entree) {
  if (entree.dynamic) return "Détail";

  const dernier = String(entree.path).split("/").filter(Boolean).pop();
  return humanize(decodeURIComponentSafe(dernier)) || "Page";
}

function decodeURIComponentSafe(valeur) {
  try {
    return decodeURIComponent(valeur);
  } catch {
    return valeur;
  }
}

/**
 * @param {{ trail: Array, menu?: Array, labels?: Record<string,string>, base?: string }} options
 * @returns {Array<{ path: string, to: string, label: string, current: boolean }>}
 */
export function buildCrumbs({ trail = [], menu = [], labels = {}, base = "/app" }) {
  return trail.map((entree, index) => ({
    path: entree.path,
    to: `${base}${entree.path}`,
    label: labels[entree.path] ?? findMenuLabel(menu, `${base}${entree.path}`) ?? fallbackLabel(entree),
    current: index === trail.length - 1,
  }));
}

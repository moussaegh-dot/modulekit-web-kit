/**
 * Fil d'Ariane : pages « ancêtres » d'une URL, calculées à partir des routes du manifeste.
 *
 * Fonctions pures (aucun React, aucun navigateur) pour pouvoir les tester. Mêmes règles de résolution que
 * RouteEngine.resolveManifestRoute : préfixe /app retiré, routes les plus longues d'abord, à égalité les
 * moins dynamiques d'abord (/flotte/nouvelle passe avant /flotte/{id}). Si l'une change, changer l'autre.
 *
 *   /app/voitures/12/reserver  →  [ /voitures, /voitures/12, /voitures/12/reserver ]
 *   (seuls les préfixes qui correspondent à une page du manifeste sont gardés ; « /admin » seul est ignoré)
 */

const segmentsOf = (pathname) =>
  (pathname || "").replace(/^\/+|\/+$/g, "").split("/").filter(Boolean);

export const isDynamicSegment = (segment) =>
  typeof segment === "string" && /^\{[^}]+\}$/.test(segment);

/** /app/flotte/3 → /flotte/3 ; /app → / (même règle que RouteEngine.normalizePath). */
export function normalizeAppPath(pathname) {
  if (!pathname) return "/";

  let path = pathname.trim();
  if (!path.startsWith("/")) path = `/${path}`;
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);

  if (path === "/app") return "/";
  if (path.startsWith("/app/")) path = path.slice("/app".length);

  return path || "/";
}

const decode = (valeur) => {
  try {
    return decodeURIComponent(valeur);
  } catch {
    return valeur;
  }
};

/** Paramètres si `pathname` correspond au gabarit `route` (« /flotte/{id} »), sinon null. */
export function matchRoute(pathname, route) {
  const routeSegments = segmentsOf(route);
  const pathSegments = segmentsOf(pathname);

  if (routeSegments.length !== pathSegments.length) return null;

  const params = {};

  for (let i = 0; i < routeSegments.length; i++) {
    const parametre = routeSegments[i].match(/^\{([^}]+)\}$/);

    if (parametre) {
      params[parametre[1]] = decode(pathSegments[i]);
    } else if (routeSegments[i] !== pathSegments[i]) {
      return null;
    }
  }

  return params;
}

/** Pages du manifeste ayant une route, triées par priorité de résolution. */
export function collectRoutes(modules = {}) {
  const routes = [];

  for (const [moduleKey, module] of Object.entries(modules || {})) {
    for (const [pageKey, page] of Object.entries(module?.ui?.pages || {})) {
      if (!page?.route) continue;
      routes.push({ moduleKey, pageKey, page, segments: segmentsOf(page.route) });
    }
  }

  return routes.sort((a, b) => {
    if (a.segments.length !== b.segments.length) return b.segments.length - a.segments.length;

    return a.segments.filter(isDynamicSegment).length - b.segments.filter(isDynamicSegment).length;
  });
}

/**
 * Pages du manifeste traversées pour atteindre `pathname`, de la plus haute à la page courante.
 * Chaque entrée : { path, moduleKey, pageKey, params, dynamic } ; `path` est sans /app et sert aussi de
 * clé pour les libellés ; `dynamic` vaut true quand le dernier segment est un paramètre (page de détail).
 */
export function buildTrail(pathname, modules = {}) {
  const parts = segmentsOf(normalizeAppPath(pathname));
  if (!parts.length) return [];

  const routes = collectRoutes(modules);
  const trail = [];

  for (let k = 1; k <= parts.length; k++) {
    const prefix = `/${parts.slice(0, k).join("/")}`;

    for (const route of routes) {
      const params = matchRoute(prefix, route.page.route);
      if (!params) continue;

      trail.push({
        path: prefix,
        moduleKey: route.moduleKey,
        pageKey: route.pageKey,
        params,
        dynamic: isDynamicSegment(route.segments[route.segments.length - 1]),
      });
      break;
    }
  }

  return trail;
}

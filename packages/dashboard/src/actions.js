// Résolution des raccourcis (actions rapides) d'un widget « QuickActions ». Fonctions pures, testées.
//
// Une action déclarée côté noyau :
//   { label, icon?, tone?, permission?, module?, page?, route? }
//   - module + page (défaut « index ») : la page doit exister dans le manifeste ; l'URL vient de
//     sa `route` (une route à paramètres, ex. /voitures/{id}, ne peut pas être un raccourci) ;
//   - route : une route système du kit (kitConfig.routes), ex. « profile », « notifications » ;
//   - permission : « module.action » ; l'action est masquée si l'utilisateur ne l'a pas.
// Une action qu'on ne sait pas résoudre est simplement masquée (module pas encore livré, etc.).

const TONES = ["primary", "secondary", "success", "danger", "warning", "info"];

const hasParams = (route) => /\{[^}]+\}/.test(route);

// Les routes du manifeste sont sans préfixe : l'espace connecté est monté sous /app.
export function appPath(route) {
  if (route === "/app" || route.startsWith("/app/")) {
    return route;
  }

  return `/app${route.startsWith("/") ? route : `/${route}`}`;
}

export function buttonClass(tone) {
  return `btn btn-sm btn-outline-${TONES.includes(tone) ? tone : "primary"}`;
}

export function resolveQuickAction(action, { modules = {}, routes = {}, can = () => true } = {}) {
  if (!action?.label) {
    return null;
  }

  if (action.permission && !can(action.permission)) {
    return null;
  }

  let to = null;

  if (action.route) {
    to = routes[action.route] ?? null;
  } else if (action.module) {
    const route = modules?.[action.module]?.ui?.pages?.[action.page ?? "index"]?.route;

    if (typeof route === "string" && route !== "" && !hasParams(route)) {
      to = appPath(route);
    }
  }

  if (!to) {
    return null;
  }

  return {
    label: action.label,
    icon: action.icon ?? null,
    tone: TONES.includes(action.tone) ? action.tone : "primary",
    to,
  };
}

export function resolveQuickActions(actions, context) {
  return (Array.isArray(actions) ? actions : [])
    .map((action) => resolveQuickAction(action, context))
    .filter(Boolean);
}

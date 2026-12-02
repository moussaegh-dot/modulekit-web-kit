import { useMemo } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "@moussaegh-dot/modulekit-auth/AuthProvider.jsx";
import { useModules } from "@moussaegh-dot/modulekit-engine/pages/ModuleProvider.jsx";
import { getKitConfig } from "@moussaegh-dot/modulekit-engine/config/kitConfig.js";

import { buttonClass, resolveQuickActions } from "../actions.js";

/**
 * Carte de raccourcis. Widget statique : aucune donnée à charger, les actions
 * viennent de `widget.props.actions` (voir actions.js pour leur forme).
 * Une action dont le module n'est pas disponible, ou que l'utilisateur n'a pas
 * le droit d'utiliser, n'est pas affichée.
 */
export default function QuickActions({ widget }) {
  const { modules } = useModules();
  const { can } = useAuth();
  const { routes } = getKitConfig();

  const actions = useMemo(
    () => resolveQuickActions(widget?.props?.actions, { modules, routes, can }),
    [widget?.props?.actions, modules, routes, can]
  );

  return (
    <div className="card h-100 shadow-0 border mk-widget">
      <div className="card-body">
        <div className="d-flex align-items-center gap-3 mb-3">
          {widget.icon && (
            <span className="mk-stat-icon" aria-hidden="true">
              <i className={`fas fa-${widget.icon}`} />
            </span>
          )}
          <div className="fw-semibold" title={widget.description ?? undefined}>
            {widget.label}
          </div>
        </div>

        {actions.length === 0 ? (
          <p className="text-muted small mb-0">Aucun raccourci disponible pour le moment.</p>
        ) : (
          <div className="d-flex flex-wrap gap-2">
            {actions.map((action) => (
              <Link key={`${action.label}-${action.to}`} to={action.to} className={buttonClass(action.tone)}>
                {action.icon && <i className={`fas fa-${action.icon} me-2`} aria-hidden="true" />}
                {action.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

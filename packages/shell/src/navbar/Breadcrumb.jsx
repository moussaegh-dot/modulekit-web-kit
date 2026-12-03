import { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { MDBIcon } from "mdb-react-ui-kit";

import { useAuth } from "@moussaegh-dot/modulekit-auth/AuthProvider.jsx";
import { useModules } from "@moussaegh-dot/modulekit-engine/pages/ModuleProvider.jsx";
import { buildTrail } from "@moussaegh-dot/modulekit-engine/router/trail.js";

import { useBreadcrumbLabels } from "../context/BreadcrumbContext.jsx";
import { buildCrumbs } from "../navigation/breadcrumb.js";

import "./breadcrumb.css";

/**
 * Fil d'Ariane de la coque (MainLayout breadcrumb) : « Mes voitures › Toyota Corolla ».
 * Calculé à partir de l'URL et des pages du manifeste, sans rien déclarer par page ; les pages de détail
 * nomment leur élément avec useBreadcrumbLabel. Sur petit écran, il se réduit à un lien de retour vers le parent.
 * N'apparaît que s'il y a une page parente (donc jamais sur une page de premier niveau).
 */
export default function Breadcrumb() {
  const { pathname } = useLocation();
  const { modules } = useModules();
  const { userMenu } = useAuth();
  const labels = useBreadcrumbLabels();

  const crumbs = useMemo(
    () => buildCrumbs({ trail: buildTrail(pathname, modules), menu: userMenu, labels }),
    [pathname, modules, userMenu, labels]
  );

  if (crumbs.length < 2) return null;

  const parent = crumbs[crumbs.length - 2];

  return (
    <nav className="eg-breadcrumb" aria-label="Fil d'Ariane">
      <Link className="eg-breadcrumb-back" to={parent.to}>
        <MDBIcon icon="arrow-left" aria-hidden="true" />
        <span>{parent.label}</span>
      </Link>

      <ol className="breadcrumb eg-breadcrumb-trail">
        {crumbs.map((crumb) =>
          crumb.current ? (
            <li key={crumb.path} className="breadcrumb-item active" aria-current="page">
              {crumb.label}
            </li>
          ) : (
            <li key={crumb.path} className="breadcrumb-item">
              <Link to={crumb.to}>{crumb.label}</Link>
            </li>
          )
        )}
      </ol>
    </nav>
  );
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";

import { normalizeAppPath } from "@moussaegh-dot/modulekit-engine/router/trail.js";

/**
 * Libellés du fil d'Ariane déclarés par les pages (« RES-2026-0012 », « Toyota Corolla »…).
 * Le fournisseur est monté par MainLayout ; sans lui (page hors coque), les hooks ne font rien.
 */
const BreadcrumbContext = createContext(null);

export function BreadcrumbProvider({ enabled = false, children }) {
  const [labels, setLabels] = useState({});

  const setLabel = useCallback((path, label) => {
    setLabels((precedents) => (precedents[path] === label ? precedents : { ...precedents, [path]: label }));
  }, []);

  const value = useMemo(() => ({ enabled, labels, setLabel }), [enabled, labels, setLabel]);

  return <BreadcrumbContext.Provider value={value}>{children}</BreadcrumbContext.Provider>;
}

/**
 * À appeler depuis une page pour nommer son élément du fil d'Ariane.
 *   useBreadcrumbLabel(reservation?.reference);                       // la page courante
 *   useBreadcrumbLabel("Toyota Corolla", `/voitures/${id}`);          // une page ancêtre que celle-ci connaît
 * `path` s'écrit comme dans le manifeste, sans /app. Un libellé vide est ignoré (page en cours de chargement).
 */
export function useBreadcrumbLabel(label, path) {
  const contexte = useContext(BreadcrumbContext);
  const { pathname } = useLocation();

  const setLabel = contexte?.setLabel;
  const cible = normalizeAppPath(path ?? pathname);

  useEffect(() => {
    if (setLabel && label) setLabel(cible, label);
  }, [setLabel, cible, label]);
}

/** Libellés connus : { "/voitures/12": "Toyota Corolla" }. */
export function useBreadcrumbLabels() {
  return useContext(BreadcrumbContext)?.labels ?? {};
}

/** true si la coque affiche déjà un fil d'Ariane : la page doit alors omettre le sien. */
export function useHasShellBreadcrumb() {
  return Boolean(useContext(BreadcrumbContext)?.enabled);
}

// Logique pure des fonctionnalités de module (sans React) : testable seule.
// `features` = manifest.features renvoyé par modulekit-core 0.4.

/** La fonctionnalité est-elle activée pour ce module ? */
export const hasFeature = (features, name) =>
  Boolean(features && Object.prototype.hasOwnProperty.call(features, name));

/**
 * Transitions possibles pour une ligne : état courant dans `from` (ou `from`
 * vide) ET permission "{module}.{transition}".
 */
export function availableTransitions(moduleKey, workflow, row, can = () => true) {
  if (!workflow?.transitions || !row) return [];

  const current = row[workflow.column];

  return Object.entries(workflow.transitions)
    .filter(([, t]) => !t.from?.length || t.from.includes(current))
    .filter(([name]) => can(`${moduleKey}.${name}`))
    .map(([name, t]) => ({
      name,
      label: t.label ?? name,
      color: t.color ?? null,
      to: t.to,
      toLabel: workflow.states?.[t.to] ?? t.to,
    }));
}

/** Libellé de l'état d'une ligne. */
export const stateLabel = (workflow, row) =>
  workflow ? workflow.states?.[row?.[workflow.column]] ?? row?.[workflow.column] ?? "" : "";

/**
 * Actions de ligne ajoutées par les fonctionnalités.
 * - corbeille affichée : restaurer, supprimer définitivement (remplacent les actions normales) ;
 * - sinon : transitions, pièces jointes, historique.
 */
export function buildFeatureRowActions({ moduleKey, features, row, trashed = false, can = () => true, open = {} }) {
  const call = (name, ...args) => () => open[name]?.(row, ...args);

  if (trashed) {
    const actions = [];
    if (can(`${moduleKey}.restore`) || can(`${moduleKey}.delete`)) {
      actions.push({ key: "restore", label: "Restaurer", icon: "trash-restore", color: "success", onClick: call("restore") });
    }
    if (can(`${moduleKey}.forceDelete`)) {
      actions.push({ key: "forceDelete", label: "Supprimer définitivement", icon: "times-circle", color: "danger", onClick: call("forceDelete") });
    }
    return actions;
  }

  const actions = availableTransitions(moduleKey, features?.workflow, row, can).map((t) => ({
    key: `transition-${t.name}`,
    label: t.label,
    tooltip: `${t.label} → ${t.toLabel}`,
    icon: null,
    color: t.color,
    onClick: call("transition", t),
  }));

  if (hasFeature(features, "payments") && can(`${moduleKey}.pay`) && (features.payments.providers ?? []).length > 0) {
    actions.push({ key: "pay", label: features.payments.label ?? "Payer", icon: "credit-card", color: "success", onClick: call("pay") });
  }

  if (hasFeature(features, "media") && can(`${moduleKey}.view`)) {
    actions.push({ key: "media", label: "Pièces jointes", icon: "paperclip", onClick: call("media") });
  }

  if (can(`${moduleKey}.view`) && open.history) {
    actions.push({ key: "history", label: "Historique", icon: "history", onClick: call("history") });
  }

  return actions;
}

/** Boutons de la barre d'outils selon les fonctionnalités et les droits. */
export function buildToolbarFeatures({ moduleKey, features, can = () => true }) {
  return {
    trash: hasFeature(features, "trash") && (can(`${moduleKey}.restore`) || can(`${moduleKey}.delete`)),
    exportFormats: hasFeature(features, "export") && can(`${moduleKey}.export`) ? features.export.formats ?? ["csv"] : [],
    import: hasFeature(features, "import") && can(`${moduleKey}.import`),
    importColumns: features?.import?.columns ?? {},
  };
}

/** Lignes d'erreur d'import lisibles : "Ligne 3 : client — Le champ client est obligatoire." */
export function formatImportErrors(response) {
  return (response?.erreurs ?? []).flatMap(({ ligne, erreurs }) =>
    Object.entries(erreurs ?? {}).map(([field, messages]) => `Ligne ${ligne} : ${field} — ${[].concat(messages).join(" ")}`)
  );
}

const AUDIT_LABELS = {
  creation: "Création",
  modification: "Modification",
  suppression: "Suppression",
  restauration: "Restauration",
  suppression_definitive: "Suppression définitive",
  transition: "Changement d'état",
  export: "Export",
  import: "Import",
  connexion: "Connexion",
  deconnexion: "Déconnexion",
  securite: "Sécurité",
  paiement: "Paiement",
  impersonation: "Impersonation",
  validation: "Validation",
  suspension: "Suspension",
};

export const auditActionLabel = (action) => AUDIT_LABELS[action] ?? action;

/** Champs modifiés entre old_values et new_values (pour l'historique). */
export function auditChanges(entry, ignore = ["updated_at", "created_at"]) {
  const before = entry?.old_values ?? {};
  const after = entry?.new_values ?? {};
  const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter((k) => !ignore.includes(k));

  return keys
    .filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k]))
    .map((k) => ({ field: k, before: before[k] ?? null, after: after[k] ?? null }));
}

/** Moyens de paiement proposés : [{ key, label, needsPhone }]. */
export function paymentProviders(payments) {
  const labels = payments?.labels ?? {};
  return (payments?.providers ?? []).map((key) => ({
    key,
    label: labels[key] ?? key,
    // Wave peut restreindre le paiement au numéro saisi (format international).
    needsPhone: key === "wave",
  }));
}

/** Numéro au format E.164 (+223...) ou null ; accepte espaces et points. */
export function normalizePhone(value, defaultPrefix = "+223") {
  const raw = String(value ?? "").replace(/[\s.\-()]/g, "");
  if (!raw) return null;
  const phone = raw.startsWith("+") ? raw : raw.startsWith("00") ? `+${raw.slice(2)}` : `${defaultPrefix}${raw}`;
  return /^\+[1-9][0-9]{7,14}$/.test(phone) ? phone : null;
}

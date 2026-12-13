// Utilitaires purs pour les paiements mobiles (testables sans navigateur).

const LABELS = {
  pending: "En attente",
  succeeded: "Payé",
  failed: "Échoué",
  cancelled: "Annulé",
  expired: "Expiré",
};

export const paymentStatusLabel = (status) => LABELS[status] ?? status ?? "—";

export const isFinalPayment = (status) => Boolean(status) && status !== "pending";

/**
 * Lit les paramètres de la page de retour (?payment=uuid&result=success|cancel).
 * L'uuid est validé : la page n'appelle jamais l'API avec une valeur arbitraire.
 */
export function paymentReturnParams(search = "") {
  const params = new URLSearchParams(search);
  const uuid = params.get("payment") ?? "";
  const valid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(uuid);
  const result = params.get("result");
  return {
    uuid: valid ? uuid.toLowerCase() : null,
    result: result === "success" || result === "cancel" ? result : null,
  };
}

import { useEffect, useState } from "react";

import { featureApi } from "@moussaegh-dot/modulekit-http/services/featureApi.js";
import { isFinalPayment, paymentReturnParams, paymentStatusLabel } from "@moussaegh-dot/modulekit-http/utils/payments.js";

/**
 * Page de retour après paiement (config modulekit.payments.return_path,
 * "/paiement/retour" par défaut). Composant : "System/PaymentReturn".
 *
 * Le résultat affiché vient TOUJOURS du serveur (webhook de l'opérateur),
 * jamais du paramètre "result" de l'URL, que n'importe qui peut modifier.
 */
export default function PaymentReturnPage({ search = typeof window !== "undefined" ? window.location.search : "", api = featureApi, interval = 3000, maxTries = 20, backHref = "/" }) {
  const { uuid, result } = paymentReturnParams(search);
  const [payment, setPayment] = useState(null);
  const [error, setError] = useState(null);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (!uuid) return undefined;
    let stop = false;
    let timer = null;

    const poll = async (n) => {
      try {
        const data = await api.paymentStatus(uuid);
        if (stop) return;
        setPayment(data);
        setTries(n);
        if (!isFinalPayment(data?.status) && n < maxTries) timer = setTimeout(() => poll(n + 1), interval);
      } catch (e) {
        if (!stop) setError(e?.response?.status === 404 ? "Paiement introuvable." : "Impossible de vérifier le paiement.");
      }
    };

    poll(1);
    return () => { stop = true; clearTimeout(timer); };
  }, [api, uuid, interval, maxTries]);

  if (!uuid) return <div className="crud-page"><p>Lien de retour invalide.</p></div>;

  const status = payment?.status;

  return (
    <div className="crud-page mk-payment-return">
      <h2>Paiement</h2>
      {error && <p className="mk-error">{error}</p>}
      {!error && !payment && <p>Vérification du paiement...</p>}
      {payment && (
        <>
          <p className={`mk-payment-status mk-payment-status--${status}`}>
            <strong>{paymentStatusLabel(status)}</strong> : {payment.amount} {payment.currency}
          </p>
          {status === "pending" && (
            <p>
              {result === "cancel" ? "Vous avez quitté la page de paiement. " : ""}
              {tries < maxTries ? "En attente de la confirmation de l'opérateur..." : "Confirmation non reçue pour l'instant. Le statut sera mis à jour automatiquement."}
            </p>
          )}
          {status === "pending" && payment.redirect_url && result === "cancel" && (
            <p><a className="mk-btn mk-btn--primary" href={payment.redirect_url}>Reprendre le paiement</a></p>
          )}
          {payment.failure_reason && status !== "succeeded" && <p className="mk-muted">{payment.failure_reason}</p>}
        </>
      )}
      <p><a href={backHref}>Retour</a></p>
    </div>
  );
}

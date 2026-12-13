import { useState } from "react";

import { useAuth } from "./AuthProvider.jsx";

/**
 * Deuxième étape de connexion (code d'application, SMS ou code de secours).
 * À afficher quand `useAuth().twoFactorPending` n'est pas null.
 * `onSuccess(user)` est appelé une fois la session ouverte.
 */
export default function TwoFactorChallenge({ onSuccess, className = "mk-auth-form" }) {
  const { twoFactorPending, completeTwoFactor, cancelTwoFactor } = useAuth();
  const [recovery, setRecovery] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (!twoFactorPending) return null;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const user = await completeTwoFactor(recovery ? { recovery_code: value.trim() } : { code: value.replace(/\s+/g, "") });
      onSuccess?.(user);
    } catch (err) {
      const data = err?.response?.data;
      setError(data?.errors ? Object.values(data.errors).flat().join(" ") : data?.message ?? "Code invalide.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className={className}>
      <p>
        {recovery
          ? "Saisissez un de vos codes de secours."
          : twoFactorPending.method === "sms"
            ? "Saisissez le code reçu par SMS."
            : "Saisissez le code à 6 chiffres de votre application d'authentification."}
      </p>
      <input
        className="mk-auth-input"
        inputMode={recovery ? "text" : "numeric"}
        autoComplete="one-time-code"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        autoFocus
        required
      />
      {error && <div className="mk-auth-error" role="alert">{error}</div>}
      <button className="btn btn-primary mk-auth-submit" disabled={busy}>{busy ? "Vérification…" : "Valider"}</button>
      <button type="button" className="mk-auth-link" onClick={() => { setRecovery((r) => !r); setValue(""); }}>
        {recovery ? "Utiliser un code d'application" : "Utiliser un code de secours"}
      </button>
      <button type="button" className="mk-auth-link" onClick={cancelTwoFactor}>Retour</button>
    </form>
  );
}

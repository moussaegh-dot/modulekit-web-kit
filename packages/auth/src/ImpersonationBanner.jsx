import { useState } from "react";

import { featureApi } from "@moussaegh-dot/modulekit-http/services/featureApi.js";

import { useAuth } from "./AuthProvider.jsx";

/**
 * Bandeau affiché pendant une impersonation (à placer en haut du MainLayout).
 * "Revenir à mon compte" met fin à l'impersonation et recharge l'utilisateur.
 */
export default function ImpersonationBanner({ api = featureApi, onStopped }) {
  const { user, refreshUser } = useAuth() ?? {};
  const [busy, setBusy] = useState(false);

  if (!user?.impersonatedBy) return null;

  const stop = async () => {
    setBusy(true);
    try {
      await api.stopImpersonation();
      await refreshUser?.();
      onStopped?.();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mk-impersonation-banner" role="status">
      Vous êtes connecté en tant que <strong>{user.fullName || user.email}</strong>.
      {" "}
      <button type="button" className="mk-btn mk-btn--secondary" onClick={stop} disabled={busy}>
        {busy ? "Retour..." : "Revenir à mon compte"}
      </button>
    </div>
  );
}

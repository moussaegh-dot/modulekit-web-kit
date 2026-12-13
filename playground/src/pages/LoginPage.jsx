import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "@moussaegh-dot/modulekit-auth/AuthProvider.jsx";
import TwoFactorChallenge from "@moussaegh-dot/modulekit-auth/TwoFactorChallenge.jsx";
import { extractErrors } from "@moussaegh-dot/modulekit-http/utils/extractErrors.js";

// Connexion minimale (Sanctum : CSRF + cookie de session gérés par le client HTTP du kit).
export default function LoginPage() {
  const { login, isAuthenticated, user, twoFactorPending } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={user?.dashboardRoute || "/app/dashboard"} replace />;
  }

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const loaded = await login(form);
      // null + twoFactorPending : un code est attendu (formulaire ci-dessous).
      if (loaded) navigate(loaded.dashboardRoute || "/app/dashboard", { replace: true });
    } catch (err) {
      setError(extractErrors(err).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mk-auth">
      <div className="mk-auth-card">
        <div className="mk-auth-brand">
          <span className="mk-auth-logo" aria-hidden="true">M</span>
          <span className="mk-auth-brand-text">ModuleKit</span>
        </div>

        <h1 className="mk-auth-title">Connexion</h1>
        <p className="mk-auth-sub">Playground du kit : connectez-vous à votre API.</p>

        {twoFactorPending ? (
          <TwoFactorChallenge onSuccess={(u) => navigate(u?.dashboardRoute || "/app/dashboard", { replace: true })} />
        ) : (
        <form onSubmit={submit} className="mk-auth-form">
          <div className="mk-auth-field">
            <label htmlFor="login-email">E-mail</label>
            <input id="login-email" className="mk-auth-input" name="email" type="email" placeholder="E-mail" value={form.email} onChange={change} required autoFocus />
          </div>
          <div className="mk-auth-field">
            <label htmlFor="login-password">Mot de passe</label>
            <input id="login-password" className="mk-auth-input" name="password" type="password" placeholder="Mot de passe" value={form.password} onChange={change} required />
          </div>
          {error && <div className="mk-auth-error" role="alert">{error}</div>}
          <button className="btn btn-primary mk-auth-submit" disabled={busy}>{busy ? "Connexion…" : "Se connecter"}</button>
          <a className="mk-auth-link" href="/__kit">Inspecteur de contrat</a>
        </form>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";

import { useAuth } from "@moussaegh-dot/modulekit-auth/AuthProvider.jsx";
import {
  changePassword,
  confirmTwoFactor,
  disableTwoFactor,
  enableTwoFactor,
  fetchSessions,
  logoutAll,
  regenerateRecoveryCodes,
} from "@moussaegh-dot/modulekit-auth/authService.js";
import { useToast } from "@moussaegh-dot/modulekit-shell/ui/toast/useToast.js";

const errorText = (e, fallback) => {
  const errors = e?.response?.data?.errors;
  return errors ? Object.values(errors).flat().join(" ") : e?.response?.data?.message ?? fallback;
};

/**
 * Sécurité du compte : mot de passe, double authentification, appareils
 * connectés. Composant : "System/Security".
 *
 * QR code : afficher `otpauth_url` avec la bibliothèque de votre choix
 * (ex. qrcode.react) via la prop `renderQr={(url) => <QRCodeSVG value={url} />}`.
 */
export default function SecurityPage({ renderQr = null }) {
  const { user, refreshUser } = useAuth() ?? {};
  const toast = useToast();
  const [pwd, setPwd] = useState({ current_password: "", password: "", password_confirmation: "" });
  const [setup, setSetup] = useState(null);
  const [code, setCode] = useState("");
  const [codes, setCodes] = useState(null);
  const [sessions, setSessions] = useState(null);

  useEffect(() => { fetchSessions().then(setSessions, () => setSessions([])); }, []);

  const twoFactorOn = Boolean(user?.twoFactor ?? user?.two_factor);

  const submitPassword = async (e) => {
    e.preventDefault();
    try {
      await changePassword(pwd);
      setPwd({ current_password: "", password: "", password_confirmation: "" });
      toast.success("Mot de passe modifié. Les autres appareils sont déconnectés.");
    } catch (err) {
      toast.error(errorText(err, "Modification impossible."));
    }
  };

  const ask = (label) => window.prompt(`${label} : saisissez votre mot de passe`);

  const startTwoFactor = async (method) => {
    const password = ask("Activer la double authentification");
    if (!password) return;
    try {
      setSetup(await enableTwoFactor(password, method));
    } catch (err) {
      toast.error(errorText(err, "Activation impossible."));
    }
  };

  const confirm = async (e) => {
    e.preventDefault();
    try {
      const data = await confirmTwoFactor(code);
      setCodes(data.recovery_codes);
      setSetup(null);
      setCode("");
      refreshUser?.(false);
      toast.success("Double authentification activée.");
    } catch (err) {
      toast.error(errorText(err, "Code invalide."));
    }
  };

  const disable = async () => {
    const password = ask("Désactiver la double authentification");
    if (!password) return;
    try {
      await disableTwoFactor(password);
      refreshUser?.(false);
      toast.success("Double authentification désactivée.");
    } catch (err) {
      toast.error(errorText(err, "Désactivation impossible."));
    }
  };

  const newCodes = async () => {
    const password = ask("Nouveaux codes de secours");
    if (!password) return;
    try {
      setCodes((await regenerateRecoveryCodes(password)).recovery_codes);
    } catch (err) {
      toast.error(errorText(err, "Opération impossible."));
    }
  };

  const disconnectOthers = async () => {
    const password = ask("Déconnecter les autres appareils");
    if (!password) return;
    try {
      await logoutAll({ password });
      setSessions(await fetchSessions());
      toast.success("Autres appareils déconnectés.");
    } catch (err) {
      toast.error(errorText(err, "Opération impossible."));
    }
  };

  const field = (key, label) => (
    <label className="mk-field"><span>{label}</span>
      <input type="password" autoComplete={key === "current_password" ? "current-password" : "new-password"} value={pwd[key]} onChange={(e) => setPwd((p) => ({ ...p, [key]: e.target.value }))} required />
    </label>
  );

  return (
    <div className="crud-page mk-form-grid">
      <h2>Sécurité du compte</h2>

      <form onSubmit={submitPassword} className="mk-form-grid">
        <h3>Mot de passe</h3>
        {field("current_password", "Mot de passe actuel")}
        {field("password", "Nouveau mot de passe (8 caractères, lettres et chiffres)")}
        {field("password_confirmation", "Confirmation")}
        <div><button className="mk-btn mk-btn--primary" type="submit">Modifier</button></div>
      </form>

      <section>
        <h3>Double authentification {twoFactorOn ? "✔ activée" : "(désactivée)"}</h3>
        {!twoFactorOn && !setup && (
          <div className="mk-feature-bar">
            <button type="button" className="mk-btn mk-btn--primary" onClick={() => startTwoFactor("totp")}>Avec une application</button>
            <button type="button" className="mk-btn mk-btn--secondary" onClick={() => startTwoFactor("sms")}>Par SMS</button>
          </div>
        )}
        {setup && (
          <form onSubmit={confirm} className="mk-form-grid">
            {setup.method === "totp" ? (
              <>
                <p>Scannez ce code dans Google Authenticator, Microsoft Authenticator ou Authy, ou saisissez la clé :</p>
                {renderQr ? renderQr(setup.otpauth_url) : <a href={setup.otpauth_url}>Ouvrir dans l'application</a>}
                <p className="mk-qr-secret">{setup.secret}</p>
              </>
            ) : <p>Un code vient d'être envoyé par SMS.</p>}
            <label className="mk-field"><span>Code à 6 chiffres</span>
              <input inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} required />
            </label>
            <div><button className="mk-btn mk-btn--primary" type="submit">Confirmer</button></div>
          </form>
        )}
        {twoFactorOn && (
          <div className="mk-feature-bar">
            <button type="button" className="mk-btn mk-btn--secondary" onClick={newCodes}>Nouveaux codes de secours</button>
            <button type="button" className="mk-btn mk-btn--danger" onClick={disable}>Désactiver</button>
          </div>
        )}
        {codes && (
          <div className="crud-page-alert crud-page-alert--warning">
            <strong>Codes de secours : notez-les maintenant, ils ne seront plus affichés.</strong>
            <ul className="mk-qr-secret">{codes.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
        )}
      </section>

      <section>
        <h3>Appareils connectés</h3>
        {sessions?.length === 0 && <p>Liste indisponible (sessions en base requises).</p>}
        <ul className="mk-list">
          {sessions?.map((s) => (
            <li key={s.id}>{s.current ? "Cet appareil — " : ""}{s.user_agent} · {s.ip_address} · {new Date(s.last_activity).toLocaleString()}</li>
          ))}
        </ul>
        <button type="button" className="mk-btn mk-btn--secondary" onClick={disconnectOthers}>Déconnecter les autres appareils</button>
      </section>
    </div>
  );
}

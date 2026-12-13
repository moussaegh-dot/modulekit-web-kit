import { useEffect, useRef, useState } from "react";

import ModalShell from "../form/modal/ModalShell.jsx";
import { featureApi } from "@moussaegh-dot/modulekit-http/services/featureApi.js";
import { auditActionLabel, auditChanges, formatImportErrors, normalizePhone, paymentProviders } from "./featureActions.js";
import { paymentStatusLabel } from "@moussaegh-dot/modulekit-http/utils/payments.js";

const Btn = ({ variant = "secondary", ...props }) => (
  <button type="button" className={`mk-btn mk-btn--${variant}`} {...props} />
);

const display = (value) =>
  value === null || value === undefined || value === "" ? "—" : typeof value === "object" ? JSON.stringify(value) : String(value);

/* ------------------------------------------------------------------ */
/* Transition : confirmation + commentaire facultatif                  */
/* ------------------------------------------------------------------ */

export function TransitionModal({ transition, onConfirm, onClose }) {
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      await onConfirm(comment.trim() || null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell
      title={transition.label}
      size="sm"
      onClose={onClose}
      footer={<>
        <Btn onClick={onClose} disabled={busy}>Annuler</Btn>
        <Btn variant={transition.color ?? "primary"} onClick={submit} disabled={busy}>{transition.label}</Btn>
      </>}
    >
      <p>Nouvel état : <strong>{transition.toLabel}</strong></p>
      <label className="mk-field">
        <span>Commentaire (facultatif)</span>
        <textarea rows={3} maxLength={2000} value={comment} onChange={(e) => setComment(e.target.value)} />
      </label>
    </ModalShell>
  );
}

/* ------------------------------------------------------------------ */
/* Historique d'un enregistrement                                      */
/* ------------------------------------------------------------------ */

export function HistoryModal({ moduleKey, row, onClose, api = featureApi }) {
  const [entries, setEntries] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.history(moduleKey, row.id).then((page) => setEntries(page?.data ?? []), () => setError("Historique indisponible."));
  }, [api, moduleKey, row.id]);

  return (
    <ModalShell title="Historique" size="lg" onClose={onClose} footer={<Btn onClick={onClose}>Fermer</Btn>}>
      {error && <div className="crud-page-alert crud-page-alert--danger">{error}</div>}
      {!entries && !error && <div className="crud-page-loading">Chargement...</div>}
      {entries?.length === 0 && <p>Aucune activité enregistrée.</p>}
      <ul className="mk-timeline">
        {entries?.map((entry) => (
          <li key={entry.id}>
            <div className="mk-timeline__head">
              <strong>{auditActionLabel(entry.action)}</strong>
              <span>{new Date(entry.created_at).toLocaleString()}</span>
              <span>{entry.user?.name ?? entry.user?.email ?? "Système"}</span>
            </div>
            {entry.metadata?.transition && <div>Transition : {entry.metadata.transition}{entry.metadata.commentaire ? ` — « ${entry.metadata.commentaire} »` : ""}</div>}
            {auditChanges(entry).length > 0 && (
              <table className="mk-changes">
                <tbody>
                  {auditChanges(entry).map((c) => (
                    <tr key={c.field}><th>{c.field}</th><td>{display(c.before)}</td><td>→</td><td>{display(c.after)}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </li>
        ))}
      </ul>
    </ModalShell>
  );
}

/* ------------------------------------------------------------------ */
/* Pièces jointes                                                      */
/* ------------------------------------------------------------------ */

export function MediaModal({ moduleKey, row, options = {}, canEdit = false, onClose, notify, api = featureApi }) {
  const collections = options.collections ?? ["default"];
  const [collection, setCollection] = useState(collections[0]);
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const input = useRef(null);

  const load = () => api.media(moduleKey, row.id, collection).then(setItems, () => notify?.error("Pièces jointes indisponibles."));

  useEffect(() => { load(); }, [collection]); // eslint-disable-line react-hooks/exhaustive-deps

  const upload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (options.max_kb && file.size > options.max_kb * 1024) {
      notify?.error(`Fichier trop lourd (maximum ${Math.round(options.max_kb / 1024)} Mo).`);
      return;
    }
    setBusy(true);
    try {
      await api.uploadMedia(moduleKey, row.id, file, collection);
      notify?.success("Fichier ajouté.");
      await load();
    } catch (e) {
      notify?.error(e?.response?.data?.message ?? "Envoi impossible.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (media) => {
    if (!window.confirm(`Supprimer « ${media.name} » ?`)) return;
    await api.removeMedia(moduleKey, row.id, media.uuid);
    await load();
  };

  return (
    <ModalShell title="Pièces jointes" size="lg" onClose={onClose} footer={<Btn onClick={onClose}>Fermer</Btn>}>
      <div className="mk-media-bar">
        {collections.length > 1 && (
          <select value={collection} onChange={(e) => setCollection(e.target.value)}>
            {collections.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        )}
        {canEdit && (
          <>
            <input ref={input} type="file" hidden onChange={upload}
              accept={(options.mimes ?? []).map((m) => `.${m}`).join(",") || undefined} />
            <Btn variant="primary" disabled={busy} onClick={() => input.current?.click()}>{busy ? "Envoi..." : "Ajouter un fichier"}</Btn>
          </>
        )}
      </div>
      {items.length === 0 && <p>Aucun fichier.</p>}
      <ul className="mk-media-grid">
        {items.map((m) => (
          <li key={m.uuid}>
            <a href={m.url} target="_blank" rel="noopener noreferrer">
              {m.thumbnail_url ? <img src={m.thumbnail_url} alt={m.name} /> : <span className="mk-media-file">{(m.name.split(".").pop() || "").toUpperCase()}</span>}
              <span className="mk-media-name">{m.name}</span>
            </a>
            <small>{Math.ceil((m.size ?? 0) / 1024)} Ko</small>
            {canEdit && <Btn variant="danger" onClick={() => remove(m)}>Supprimer</Btn>}
          </li>
        ))}
      </ul>
    </ModalShell>
  );
}

/* ------------------------------------------------------------------ */
/* Import CSV / Excel : aperçu (validation) puis import                */
/* ------------------------------------------------------------------ */

export function ImportModal({ moduleKey, columns = {}, onClose, onImported, notify, api = featureApi }) {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const run = async (dryRun) => {
    if (!file) return;
    setBusy(true);
    setResult(null);
    try {
      const data = await api.importFile(moduleKey, file, { dryRun });
      setResult({ ok: true, dryRun, data });
      if (!dryRun) {
        notify?.success(`${data.importes} ligne(s) importée(s).`);
        onImported?.();
        onClose();
      }
    } catch (e) {
      setResult({ ok: false, data: e?.response?.data ?? { message: "Import impossible." } });
    } finally {
      setBusy(false);
    }
  };

  const errors = result && !result.ok ? formatImportErrors(result.data) : [];

  return (
    <ModalShell
      title="Importer"
      size="lg"
      onClose={onClose}
      footer={<>
        <Btn onClick={onClose} disabled={busy}>Fermer</Btn>
        <Btn onClick={() => run(true)} disabled={!file || busy}>Vérifier</Btn>
        <Btn variant="primary" onClick={() => run(false)} disabled={!file || busy}>Importer</Btn>
      </>}
    >
      <p>Colonnes attendues : <strong>{Object.values(columns).join(", ")}</strong>.{" "}
        <a href="#modele" onClick={(e) => { e.preventDefault(); api.importTemplate(moduleKey); }}>Télécharger le modèle</a>
      </p>
      <input type="file" accept=".csv,.xlsx,.txt" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setResult(null); }} />
      <p className="mk-hint">Tout ou rien : si une ligne contient une erreur, aucune ligne n'est importée.</p>
      {result?.ok && result.dryRun && <div className="crud-page-alert crud-page-alert--success">{result.data.valides} ligne(s) valide(s), prêtes à importer.</div>}
      {result && !result.ok && (
        <div className="crud-page-alert crud-page-alert--danger">
          <strong>{result.data.message}</strong>
          {errors.length > 0 && <ul>{errors.slice(0, 50).map((line) => <li key={line}>{line}</li>)}</ul>}
        </div>
      )}
    </ModalShell>
  );
}

/* ------------------------------------------------------------------ */
/* Paiement mobile : choix de l'opérateur puis redirection             */
/* ------------------------------------------------------------------ */

export function PaymentModal({ moduleKey, row, options = {}, onClose, notify, api = featureApi }) {
  const providers = paymentProviders(options);
  const [provider, setProvider] = useState(providers[0]?.key ?? "");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    api.payments(moduleKey, row.id).then((data) => setHistory(Array.isArray(data) ? data : [])).catch(() => {});
  }, [api, moduleKey, row.id]);

  const current = providers.find((p) => p.key === provider);

  const submit = async () => {
    const normalized = phone ? normalizePhone(phone) : null;
    if (phone && !normalized) {
      notify?.error?.("Numéro invalide (ex. +223 76 00 00 00).");
      return;
    }
    setBusy(true);
    try {
      const payment = await api.pay(moduleKey, row.id, provider, normalized);
      if (payment?.redirect_url) {
        // Page de l'opérateur (Wave exige le navigateur, pas une webview).
        window.location.assign(payment.redirect_url);
      } else {
        notify?.success?.("Paiement créé.");
        onClose();
      }
    } catch (e) {
      notify?.error?.(e?.response?.data?.message ?? "Paiement impossible.");
      setBusy(false);
    }
  };

  return (
    <ModalShell
      title={options.label ?? "Payer"}
      size="sm"
      onClose={onClose}
      footer={<>
        <Btn onClick={onClose} disabled={busy}>Annuler</Btn>
        <Btn variant="success" onClick={submit} disabled={busy || !provider}>{busy ? "Redirection..." : "Continuer"}</Btn>
      </>}
    >
      <p className="mk-muted">Le montant est calculé par le serveur ({options.currency ?? "XOF"}).</p>
      <div className="mk-payment-providers">
        {providers.map((p) => (
          <label key={p.key} className="mk-radio">
            <input type="radio" name="provider" value={p.key} checked={provider === p.key} onChange={() => setProvider(p.key)} /> {p.label}
          </label>
        ))}
      </div>
      {current?.needsPhone && (
        <label className="mk-field">
          Numéro {current.label} (facultatif)
          <input type="tel" value={phone} placeholder="+223 76 00 00 00" onChange={(e) => setPhone(e.target.value)} />
        </label>
      )}
      {history.length > 0 && (
        <table className="mk-table mk-table--compact">
          <thead><tr><th>Date</th><th>Moyen</th><th>Montant</th><th>Statut</th></tr></thead>
          <tbody>
            {history.map((p) => (
              <tr key={p.uuid}>
                <td>{p.created_at ? new Date(p.created_at).toLocaleString() : "—"}</td>
                <td>{providers.find((x) => x.key === p.provider)?.label ?? p.provider}</td>
                <td>{p.amount} {p.currency}</td>
                <td>{paymentStatusLabel(p.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </ModalShell>
  );
}

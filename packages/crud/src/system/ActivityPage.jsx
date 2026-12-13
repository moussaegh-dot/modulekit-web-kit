import { useEffect, useState } from "react";

import { featureApi } from "@moussaegh-dot/modulekit-http/services/featureApi.js";
import { auditActionLabel, auditChanges } from "../features/featureActions.js";

/**
 * Journal d'activité (permission activity.viewAny). Composant : "System/Activity".
 */
export default function ActivityPage({ api = featureApi }) {
  const [filters, setFilters] = useState({ module: "", action: "", from: "", to: "", page: 1 });
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ""));
    api.activity(params).then(setResult, (e) => setError(e?.response?.status === 403 ? "Accès refusé." : "Journal indisponible."));
  }, [filters, api]);

  const set = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value, page: 1 }));

  return (
    <div className="crud-page">
      <h2>Journal d'activité</h2>
      <div className="mk-feature-bar">
        <input placeholder="Module" value={filters.module} onChange={set("module")} />
        <select value={filters.action} onChange={set("action")}>
          <option value="">Toutes les actions</option>
          {["creation", "modification", "suppression", "restauration", "suppression_definitive", "transition", "export", "import", "connexion", "securite"]
            .map((a) => <option key={a} value={a}>{auditActionLabel(a)}</option>)}
        </select>
        <input type="date" value={filters.from} onChange={set("from")} />
        <input type="date" value={filters.to} onChange={set("to")} />
      </div>
      {error && <div className="crud-page-alert crud-page-alert--danger">{error}</div>}
      <div className="crud-table-wrapper"><table className="crud-table">
        <thead><tr><th>Date</th><th>Utilisateur</th><th>Action</th><th>Module</th><th>Élément</th><th>Détail</th></tr></thead>
        <tbody>
          {result?.data?.map((e) => (
            <tr key={e.id}>
              <td>{new Date(e.created_at).toLocaleString()}</td>
              <td>{e.user?.name ?? e.user?.email ?? "—"}</td>
              <td>{auditActionLabel(e.action)}</td>
              <td>{e.metadata?.module ?? "—"}</td>
              <td>{e.auditable_id ?? "—"}</td>
              <td>{e.metadata?.transition ?? auditChanges(e).map((c) => c.field).join(", ")}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      {result?.last_page > 1 && (
        <div className="mk-feature-bar">
          <button type="button" className="mk-btn mk-btn--secondary" disabled={result.current_page <= 1} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>Précédent</button>
          <span>Page {result.current_page} / {result.last_page}</span>
          <button type="button" className="mk-btn mk-btn--secondary" disabled={result.current_page >= result.last_page} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>Suivant</button>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from "react";

import { featureApi } from "@moussaegh-dot/modulekit-http/services/featureApi.js";
import { useToast } from "@moussaegh-dot/modulekit-shell/ui/toast/useToast.js";

/**
 * Paramètres de l'application et du tenant (modulekit.settings.schema).
 * Seuls les paramètres que l'utilisateur peut modifier sont renvoyés par
 * l'API. Composant : "System/Settings".
 */
export default function SettingsPage({ tenant = null, api = featureApi }) {
  const toast = useToast();
  const [schema, setSchema] = useState(null);
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);

  const load = (data) => {
    setSchema(data);
    setValues(Object.fromEntries(Object.entries(data ?? {}).map(([k, d]) => [k, d.value])));
  };

  useEffect(() => { api.settings(tenant).then(load, () => toast.error("Paramètres indisponibles.")); }, [tenant]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const changed = Object.fromEntries(Object.entries(values).filter(([k, v]) => v !== schema[k].value));
      load(await api.updateSettings(changed, tenant));
      toast.success("Paramètres enregistrés.");
    } catch (e) {
      const errors = e?.response?.data?.errors;
      toast.error(errors ? Object.values(errors).flat().join(" ") : e?.response?.data?.message ?? "Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  };

  if (!schema) return <div className="crud-page-loading">Chargement...</div>;
  if (Object.keys(schema).length === 0) return <p>Aucun paramètre modifiable.</p>;

  const set = (key, value) => setValues((v) => ({ ...v, [key]: value }));

  return (
    <form className="crud-page mk-form-grid" onSubmit={save}>
      <h2>Paramètres</h2>
      {Object.entries(schema).map(([key, def]) => (
        <label key={key} className="mk-field">
          <span>{def.label}{def.scope === "app" ? " (application)" : ""}</span>
          {def.type === "select" ? (
            <select value={values[key] ?? ""} onChange={(e) => set(key, e.target.value)}>
              {Object.entries(def.options ?? {}).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          ) : def.type === "boolean" ? (
            <input type="checkbox" checked={Boolean(values[key])} onChange={(e) => set(key, e.target.checked)} />
          ) : def.type === "image" ? (
            <>
              {typeof values[key] === "string" && values[key] && <img src={values[key]} alt="" style={{ maxHeight: 64 }} />}
              <input type="file" accept="image/*" onChange={(e) => set(key, e.target.files?.[0] ?? values[key])} />
            </>
          ) : (
            <input type={def.type === "number" ? "number" : def.type === "color" ? "color" : "text"} value={values[key] ?? ""} onChange={(e) => set(key, e.target.value)} />
          )}
        </label>
      ))}
      <div><button type="submit" className="mk-btn mk-btn--primary" disabled={saving}>{saving ? "Enregistrement..." : "Enregistrer"}</button></div>
    </form>
  );
}

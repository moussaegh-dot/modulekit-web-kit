// Appels API des fonctionnalités modulekit-core 0.4 à 0.6 (corbeille, export, import,
// workflow, médias, historique, notifications, paramètres, journal d'activité,
// paiements mobiles, impersonation).
// createFeatureApi(client) permet de tester sans réseau.

import defaultApi from "../api/axiosClient.js";
import { unwrap } from "../utils/unwrap.js";
import { featureUrl, filenameFromDisposition } from "../utils/featureUrl.js";

export { featureUrl, filenameFromDisposition };

const seg = (value) => encodeURIComponent(String(value));

/** Déclenche le téléchargement d'un Blob dans le navigateur. */
export function saveBlob(blob, filename) {
  if (typeof document === "undefined") return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function toFormData(values = {}, extra = {}) {
  const form = new FormData();
  Object.entries(extra).forEach(([k, v]) => v !== undefined && v !== null && form.append(k, v));
  Object.entries(values).forEach(([k, v]) => {
    if (v === undefined) return;
    form.append(`values[${k}]`, v === null ? "" : typeof v === "boolean" ? (v ? "1" : "0") : v);
  });
  return form;
}

export function createFeatureApi(api = defaultApi) {
  const download = async (url, params, fallbackName) => {
    const response = await api.get(url, { params, responseType: "blob" });
    const name = filenameFromDisposition(response.headers?.["content-disposition"], fallbackName);
    saveBlob(response.data, name);
    return name;
  };

  return {
    /* Corbeille */
    restore: async (moduleKey, id) => unwrap(await api.post(featureUrl(moduleKey, id, "restore"))),
    forceDelete: async (moduleKey, id) => unwrap(await api.delete(featureUrl(moduleKey, id, "force"))),

    /* Workflow */
    transition: async (moduleKey, id, name, commentaire = null) =>
      unwrap(await api.post(featureUrl(moduleKey, id, "transitions", name), commentaire ? { commentaire } : {})),

    /* Historique d'un enregistrement */
    history: async (moduleKey, id, params = {}) => (await api.get(featureUrl(moduleKey, id, "history"), { params })).data,

    /* Export : mêmes paramètres que la liste */
    exportFile: (moduleKey, format, params = {}) =>
      download(featureUrl(moduleKey, "export"), { ...params, format, page: undefined, per_page: undefined }, `${moduleKey}.${format}`),

    /* Import */
    importTemplate: (moduleKey) => download(featureUrl(moduleKey, "import", "template"), {}, `${moduleKey}-modele.csv`),
    importFile: async (moduleKey, file, { dryRun = false } = {}) => {
      const form = new FormData();
      form.append("file", file);
      if (dryRun) form.append("dry_run", "1");
      return (await api.post(featureUrl(moduleKey, "import"), form)).data;
    },

    /* Médias */
    media: async (moduleKey, id, collection = null) =>
      unwrap(await api.get(featureUrl(moduleKey, id, "media"), { params: collection ? { collection } : {} })),
    uploadMedia: async (moduleKey, id, file, collection = null) => {
      const form = new FormData();
      form.append("file", file);
      if (collection) form.append("collection", collection);
      return unwrap(await api.post(featureUrl(moduleKey, id, "media"), form));
    },
    removeMedia: async (moduleKey, id, mediaId) => unwrap(await api.delete(featureUrl(moduleKey, id, "media", mediaId))),

    /* Notifications */
    notifications: async (params = {}) => (await api.get("/api/notifications", { params })).data,
    unreadCount: async () => unwrap(await api.get("/api/notifications/unread-count"))?.count ?? 0,
    markRead: async (id) => unwrap(await api.post(`/api/notifications/${seg(id)}/read`)),
    markAllRead: async () => unwrap(await api.post("/api/notifications/read-all")),
    removeNotification: async (id) => unwrap(await api.delete(`/api/notifications/${seg(id)}`)),

    /* Paramètres */
    publicSettings: async (tenant = null) => unwrap(await api.get("/api/settings/public", { params: tenant ? { tenant } : {} })),
    settings: async (tenant = null) => unwrap(await api.get("/api/settings", { params: tenant ? { tenant } : {} })),
    updateSettings: async (values, tenant = null) => {
      const hasFile = Object.values(values).some((v) => typeof File !== "undefined" && v instanceof File);
      return hasFile
        ? unwrap(await api.post("/api/settings", toFormData(values, { tenant })))
        : unwrap(await api.put("/api/settings", { values, ...(tenant ? { tenant } : {}) }));
    },

    /* Journal d'activité */
    activity: async (params = {}) => (await api.get("/api/activity", { params })).data,

    /* Paiements mobiles (le montant est fixé par le serveur) */
    pay: async (moduleKey, id, provider, phone = null) =>
      unwrap(await api.post(featureUrl(moduleKey, id, "pay"), phone ? { provider, phone } : { provider })),
    payments: async (moduleKey, id) => unwrap(await api.get(featureUrl(moduleKey, id, "payments"))),
    paymentStatus: async (uuid) => unwrap(await api.get(`/api/payments/${seg(uuid)}`)),

    /* Impersonation (support) */
    impersonate: async (userId) => unwrap(await api.post(`/api/impersonate/${seg(userId)}`)),
    stopImpersonation: async () => unwrap(await api.post("/api/impersonate/stop")),
  };
}

export const featureApi = createFeatureApi();
export default featureApi;

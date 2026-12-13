import { useCallback, useMemo, useState } from "react";

import { useAuth } from "@moussaegh-dot/modulekit-auth/AuthProvider.jsx";
import { useToast } from "@moussaegh-dot/modulekit-shell/ui/toast/useToast.js";
import { featureApi } from "@moussaegh-dot/modulekit-http/services/featureApi.js";

import { buildFeatureRowActions, buildToolbarFeatures } from "./featureActions.js";
import { HistoryModal, ImportModal, MediaModal, PaymentModal, TransitionModal } from "./FeatureModals.jsx";

const message = (e, fallback) => e?.response?.data?.message ?? fallback;

/**
 * Branche les fonctionnalités du manifeste (features) sur une page CRUD :
 * barre (corbeille, export, import), actions de ligne (transitions,
 * restauration, pièces jointes, historique) et modales.
 */
export function useCrudFeatures({ page, engine, refresh, api = featureApi }) {
  const moduleKey = page?.module?.identity?.key;
  const features = page?.module?.features ?? {};
  const { can = () => false } = useAuth() ?? {};
  const toast = useToast();
  const [modal, setModal] = useState(null);
  const [exporting, setExporting] = useState(null);

  const trashed = Boolean(engine.state?.trashed);
  const toolbar = useMemo(() => buildToolbarFeatures({ moduleKey, features, can }), [moduleKey, features, can]);

  const close = useCallback(() => setModal(null), []);

  const open = useMemo(() => ({
    transition: (row, transition) => setModal({ type: "transition", row, transition }),
    history: (row) => setModal({ type: "history", row }),
    media: (row) => setModal({ type: "media", row }),
    pay: (row) => setModal({ type: "pay", row }),
    restore: async (row) => {
      try {
        await api.restore(moduleKey, row.id);
        toast.success("Élément restauré.");
        refresh?.();
      } catch (e) {
        toast.error(message(e, "Restauration impossible."));
      }
    },
    forceDelete: async (row) => {
      if (!window.confirm("Supprimer définitivement ? Cette action est irréversible.")) return;
      try {
        await api.forceDelete(moduleKey, row.id);
        toast.success("Élément supprimé définitivement.");
        refresh?.();
      } catch (e) {
        toast.error(message(e, "Suppression impossible."));
      }
    },
  }), [api, moduleKey, refresh, toast]);

  /** Ajoute les actions des fonctionnalités aux lignes de la grille. */
  const decorateGrid = useCallback((grid) => {
    if (!grid || !moduleKey) return grid;

    return {
      ...grid,
      rows: grid.rows.map((row) => {
        const extra = buildFeatureRowActions({ moduleKey, features, row: row.data, trashed, can, open });
        return { ...row, actions: trashed ? extra : [...row.actions, ...extra] };
      }),
    };
  }, [moduleKey, features, trashed, can, open]);

  const onToggleTrash = useCallback(() => engine.setFilter?.("trashed", trashed ? null : "1"), [engine, trashed]);

  const onExport = useCallback(async (format) => {
    setExporting(format);
    try {
      await api.exportFile(moduleKey, format, engine.apiParams);
    } catch (e) {
      toast.error(message(e, "Export impossible."));
    } finally {
      setExporting(null);
    }
  }, [api, moduleKey, engine.apiParams, toast]);

  const confirmTransition = useCallback(async (comment) => {
    try {
      await api.transition(moduleKey, modal.row.id, modal.transition.name, comment);
      toast.success(`${modal.transition.label} : effectué.`);
      close();
      refresh?.();
    } catch (e) {
      toast.error(message(e, "Transition impossible."));
    }
  }, [api, moduleKey, modal, toast, close, refresh]);

  const modals = modal && (
    modal.type === "transition" ? <TransitionModal transition={modal.transition} onConfirm={confirmTransition} onClose={close} />
      : modal.type === "history" ? <HistoryModal moduleKey={moduleKey} row={modal.row} onClose={close} api={api} />
        : modal.type === "media" ? <MediaModal moduleKey={moduleKey} row={modal.row} options={features.media} canEdit={can(`${moduleKey}.update`)} notify={toast} onClose={close} api={api} />
          : modal.type === "pay" ? <PaymentModal moduleKey={moduleKey} row={modal.row} options={features.payments} notify={toast} onClose={close} api={api} />
          : modal.type === "import" ? <ImportModal moduleKey={moduleKey} columns={toolbar.importColumns} notify={toast} onImported={refresh} onClose={close} api={api} />
            : null
  );

  return {
    trashed,
    decorateGrid,
    bar: { toolbar, trashed, onToggleTrash, onExport, onImport: () => setModal({ type: "import" }), exporting },
    modals,
  };
}

export default useCrudFeatures;

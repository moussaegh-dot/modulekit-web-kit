/**
 * Barre des fonctionnalités d'un module CRUD : corbeille, export, import.
 * Affichée sous la barre d'outils quand le manifeste active au moins une
 * fonctionnalité et que l'utilisateur a la permission correspondante.
 */
export default function CrudFeatureBar({ toolbar, trashed, onToggleTrash, onExport, onImport, exporting = null }) {
  const { trash, exportFormats = [], import: canImport } = toolbar;

  if (!trash && exportFormats.length === 0 && !canImport) {
    return null;
  }

  return (
    <div className="mk-feature-bar">
      {trash && (
        <button type="button" className={`mk-btn ${trashed ? "mk-btn--warning" : "mk-btn--secondary"}`} onClick={onToggleTrash}>
          {trashed ? "← Retour à la liste" : "Corbeille"}
        </button>
      )}

      {exportFormats.map((format) => (
        <button key={format} type="button" className="mk-btn mk-btn--secondary" disabled={exporting !== null} onClick={() => onExport(format)}>
          {exporting === format ? "Export..." : `Exporter ${format.toUpperCase()}`}
        </button>
      ))}

      {canImport && !trashed && (
        <button type="button" className="mk-btn mk-btn--secondary" onClick={onImport}>Importer</button>
      )}
    </div>
  );
}

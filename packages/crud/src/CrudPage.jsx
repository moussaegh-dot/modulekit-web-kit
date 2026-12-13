import CrudToolbar from "./ui/toolbar/CrudToolbar";
import CrudPagination from "./ui/pagination/CrudPagination";
import TableRenderer from "./ui/table/TableRenderer";

import { useCrudController } from "./hooks";
import CrudFeatureBar from "./features/CrudFeatureBar.jsx";
import { useCrudFeatures } from "./features/useCrudFeatures.jsx";
import "./crud-page.css";
import "./features/crud-features.css"
export default function CrudPage({ page }) {

  const {
    loading,
    error,
    toolbar,
    grid,
    pagination,
    engine,
    refresh,
  } = useCrudController(page);

  const features = useCrudFeatures({ page, engine, refresh });

  if (!grid) {
    return (
      <div className="crud-page">
        <div className="crud-page-alert crud-page-alert--danger">
          La page ne référence aucune grille.
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="crud-page">
        <div className="crud-page-loading">
          Chargement...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="crud-page">
        <div className="crud-page-alert crud-page-alert--danger">
          {error.message}
        </div>
      </div>
    );
  }

  return (
    <div className="crud-page">

      <CrudToolbar
        {...toolbar}
      />

      <CrudFeatureBar
        {...features.bar}
      />

      <TableRenderer
        grid={features.decorateGrid(grid)}
      />

      {features.modals}

      <CrudPagination
        {...pagination}
      />

    </div>
  );
}
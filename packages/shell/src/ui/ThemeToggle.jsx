import { useTheme } from "../context/ThemeContext";

import "./theme-toggle.css";

/**
 * Bascule thème clair / sombre.
 *  - variant="floating" (défaut) : bouton rond fixe en bas à droite de l'écran ;
 *  - variant="topbar"            : icône de la barre du haut, au style des autres actions (cloche).
 * Le placement se choisit depuis MainLayout (prop `themeToggle`).
 */
const ThemeToggle = ({ variant = "floating" }) => {
  const { theme, toggleTheme } = useTheme();

  const libelle = theme === "light" ? "Activer le thème sombre" : "Activer le thème clair";

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className={variant === "topbar" ? "eg-topbar-action" : "mk-theme-toggle"}
      aria-label={libelle}
      title={libelle}
    >
      <i className={`fas ${theme === "light" ? "fa-moon" : "fa-sun"}`} aria-hidden="true"></i>
    </button>
  );
};

export default ThemeToggle;

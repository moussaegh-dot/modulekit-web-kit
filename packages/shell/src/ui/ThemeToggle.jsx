import { useTheme,ThemeProvider } from "../context/ThemeContext";

import "./theme-toggle.css";

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className="mk-theme-toggle"
      aria-label={theme === "light" ? "Activer le thème sombre" : "Activer le thème clair"}
    >
      <i className={`fas ${theme === "light" ? "fa-moon" : "fa-sun"}`}></i>
    </button>
  );
};

export default ThemeToggle;
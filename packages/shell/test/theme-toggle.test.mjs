import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src");
const lire = (fichier) => fs.readFileSync(path.join(SRC, fichier), "utf8");

test("MainLayout : bouton flottant par défaut (les applications existantes ne changent pas)", () => {
  const source = lire("layouts/MainLayout.jsx");

  assert.match(source, /themeToggle\s*=\s*"floating"/);
  assert.match(source, /themeToggle\s*===\s*"floating"\s*&&\s*<ThemeToggle\s*\/>/);
});

test("MainLayout : themeToggle=\"topbar\" active la bascule dans la barre du haut", () => {
  const source = lire("layouts/MainLayout.jsx");

  assert.match(source, /showThemeToggle=\{themeToggle\s*===\s*"topbar"\}/);
  assert.match(lire("navbar/Topbar.jsx"), /showThemeToggle\s*&&\s*<ThemeToggle\s+variant="topbar"\s*\/>/);
});

test("ThemeToggle : la variante topbar prend le style des actions de la barre du haut", () => {
  const source = lire("ui/ThemeToggle.jsx");

  assert.match(source, /variant\s*===\s*"topbar"\s*\?\s*"eg-topbar-action"\s*:\s*"mk-theme-toggle"/);
});

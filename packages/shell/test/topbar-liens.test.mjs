import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Garde-fou : MDBDropdownItem ne connaît ni `as` ni `to`. Ces props finissent sur le <li> et le lien rendu est
 * <a href="#"> : l'entrée de menu ne navigue pas (c'était le cas de « Mon profil » dans le Topbar).
 * Pour une entrée qui change de page, utiliser un vrai `href` + navigate() (voir DropdownNavItem dans Topbar.jsx).
 */
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src");

function fichiersJsx(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entree) => {
    const chemin = path.join(dir, entree.name);
    if (entree.isDirectory()) return fichiersJsx(chemin);
    return entree.name.endsWith(".jsx") ? [chemin] : [];
  });
}

test("aucun MDBDropdownItem n'utilise les props `as` ou `to` (elles ne sont pas gérées par MDB)", () => {
  const fautifs = [];

  for (const fichier of fichiersJsx(SRC)) {
    const source = fs.readFileSync(fichier, "utf8");
    if (/<MDBDropdownItem\b[^>]*?\s(?:as|to)=/s.test(source)) {
      fautifs.push(path.relative(SRC, fichier));
    }
  }

  assert.deepEqual(fautifs, [], `MDBDropdownItem avec as=/to= dans : ${fautifs.join(", ")}`);
});

test("le Topbar donne un vrai lien aux entrées du menu utilisateur", () => {
  const source = fs.readFileSync(path.join(SRC, "navbar/Topbar.jsx"), "utf8");

  assert.match(source, /function DropdownNavItem\b/);
  for (const route of ["profile", "dashboard", "notifications"]) {
    assert.match(source, new RegExp(`<DropdownNavItem\\s+to=\\{routes\\.${route}\\}`));
  }
});

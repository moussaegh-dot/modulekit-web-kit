import test from "node:test";
import assert from "node:assert/strict";

import { buildCrumbs, fallbackLabel, findMenuLabel, humanize } from "../src/navigation/breadcrumb.js";

const menu = [
  { type: "item", label: "Tableau de bord", route: "/app/dashboard" },
  {
    type: "group",
    label: "Opérations",
    route: "/app/admin/reservations", // un groupe n'est jamais retenu comme libellé de page
    children: [{ type: "item", label: "Réservations", route: "/app/admin/reservations" }],
  },
  { type: "item", label: "Mes voitures", route: "/app/flotte" },
];

const trail = [
  { path: "/flotte", dynamic: false },
  { path: "/flotte/12", dynamic: true },
];

test("humanize : tirets et soulignés en espaces, majuscule initiale", () => {
  assert.equal(humanize("mes-reservations"), "Mes reservations");
  assert.equal(humanize("nouvelle"), "Nouvelle");
  assert.equal(humanize(""), "");
  assert.equal(humanize(undefined), "");
});

test("findMenuLabel : cherche dans les enfants, ignore les groupes, tolère un menu absent", () => {
  assert.equal(findMenuLabel(menu, "/app/admin/reservations"), "Réservations");
  assert.equal(findMenuLabel(menu, "/app/flotte"), "Mes voitures");
  assert.equal(findMenuLabel(menu, "/app/inconnu"), null);
  assert.equal(findMenuLabel(undefined, "/app/flotte"), null);
});

test("fallbackLabel : « Détail » pour un paramètre, sinon le dernier segment", () => {
  assert.equal(fallbackLabel({ path: "/flotte/12", dynamic: true }), "Détail");
  assert.equal(fallbackLabel({ path: "/voitures/12/reserver", dynamic: false }), "Reserver");
  assert.equal(fallbackLabel({ path: "/mes-reservations", dynamic: false }), "Mes reservations");
});

test("buildCrumbs : libellé de la page > menu > repli ; seul le dernier élément est courant", () => {
  const sansLibelle = buildCrumbs({ trail, menu });
  assert.deepEqual(sansLibelle.map((c) => c.label), ["Mes voitures", "Détail"]);
  assert.deepEqual(sansLibelle.map((c) => c.current), [false, true]);
  assert.deepEqual(sansLibelle.map((c) => c.to), ["/app/flotte", "/app/flotte/12"]);

  const avecLibelle = buildCrumbs({ trail, menu, labels: { "/flotte/12": "Toyota Corolla", "/flotte": "Parc" } });
  assert.deepEqual(avecLibelle.map((c) => c.label), ["Parc", "Toyota Corolla"]);
});

test("buildCrumbs : trace vide → aucun élément ; préfixe personnalisable", () => {
  assert.deepEqual(buildCrumbs({ trail: [] }), []);
  assert.equal(buildCrumbs({ trail: [{ path: "/a", dynamic: false }], base: "/espace" })[0].to, "/espace/a");
});

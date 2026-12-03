import test from "node:test";
import assert from "node:assert/strict";

import { buildTrail, collectRoutes, matchRoute, normalizeAppPath } from "../src/router/trail.js";

const modules = {
  voitures: {
    ui: {
      pages: {
        flotte: { route: "/flotte" },
        flotte_nouvelle: { route: "/flotte/nouvelle" },
        flotte_fiche: { route: "/flotte/{id}" },
      },
    },
  },
  catalogue: {
    ui: {
      pages: {
        accueil: { route: "/" },
        index: { route: "/voitures" },
        voiture: { route: "/voitures/{id}" },
      },
    },
  },
  reservations: {
    ui: {
      pages: {
        nouvelle: { route: "/voitures/{id}/reserver" },
        admin: { route: "/admin/reservations" },
        admin_detail: { route: "/admin/reservations/{id}" },
        sans_route: { component: "X" },
      },
    },
  },
};

const chemins = (trail) => trail.map((e) => e.path);

test("normalizeAppPath : retire /app et la barre finale", () => {
  assert.equal(normalizeAppPath("/app/flotte/3"), "/flotte/3");
  assert.equal(normalizeAppPath("/app"), "/");
  assert.equal(normalizeAppPath("/app/"), "/");
  assert.equal(normalizeAppPath("/flotte/"), "/flotte");
  assert.equal(normalizeAppPath(""), "/");
});

test("matchRoute : paramètres décodés, segments statiques exacts, longueur identique", () => {
  assert.deepEqual(matchRoute("/flotte/a%20b", "/flotte/{id}"), { id: "a b" });
  assert.equal(matchRoute("/flotte", "/flotte/{id}"), null);
  assert.equal(matchRoute("/parc/3", "/flotte/{id}"), null);
  assert.deepEqual(matchRoute("/flotte", "/flotte"), {});
  assert.deepEqual(matchRoute("/flotte/%E0%A4%A", "/flotte/{id}"), { id: "%E0%A4%A" });
});

test("collectRoutes : ignore les pages sans route, plus longues d'abord, statiques avant dynamiques", () => {
  const cles = collectRoutes(modules).map((r) => r.pageKey);

  assert.ok(!cles.includes("sans_route"));
  assert.equal(cles[0], "nouvelle"); // 3 segments
  assert.ok(cles.indexOf("flotte_nouvelle") < cles.indexOf("flotte_fiche"));
});

test("buildTrail : liste → détail", () => {
  const trail = buildTrail("/app/admin/reservations/12", modules);

  assert.deepEqual(chemins(trail), ["/admin/reservations", "/admin/reservations/12"]); // « /admin » seul : pas de page
  assert.equal(trail[1].pageKey, "admin_detail");
  assert.deepEqual(trail[1].params, { id: "12" });
  assert.equal(trail[0].dynamic, false);
  assert.equal(trail[1].dynamic, true);
});

test("buildTrail : trois niveaux (liste → fiche → action)", () => {
  const trail = buildTrail("/app/voitures/12/reserver", modules);

  assert.deepEqual(chemins(trail), ["/voitures", "/voitures/12", "/voitures/12/reserver"]);
  assert.deepEqual(trail.map((e) => e.pageKey), ["index", "voiture", "nouvelle"]);
});

test("buildTrail : une page statique l'emporte sur la page dynamique de même forme", () => {
  const trail = buildTrail("/app/flotte/nouvelle", modules);

  assert.deepEqual(trail.map((e) => e.pageKey), ["flotte", "flotte_nouvelle"]);
  assert.equal(trail[1].dynamic, false);
});

test("buildTrail : fonctionne sans le préfixe /app, vide pour la racine et pour une URL inconnue", () => {
  assert.deepEqual(chemins(buildTrail("/flotte/9", modules)), ["/flotte", "/flotte/9"]);
  assert.deepEqual(buildTrail("/app", modules), []);
  assert.deepEqual(buildTrail("/app/inconnu/page", modules), []);
  assert.deepEqual(buildTrail("/app/flotte", undefined), []);
});

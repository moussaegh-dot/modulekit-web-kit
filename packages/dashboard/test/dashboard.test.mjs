import test from "node:test";
import assert from "node:assert/strict";

import { widgetColumnClass } from "../src/layout.js";
import { formatValue, toneClass, listItems } from "../src/format.js";
import { appPath, buttonClass, resolveQuickAction, resolveQuickActions } from "../src/actions.js";

test("widgetColumnClass : pleine largeur par défaut, pour 12, et pour un colSpan inférieur à 2", () => {
  assert.equal(widgetColumnClass(undefined), "col-12");
  assert.equal(widgetColumnClass({}), "col-12");
  assert.equal(widgetColumnClass({ colSpan: 1 }), "col-12");
  assert.equal(widgetColumnClass({ colSpan: 12 }), "col-12");
  assert.equal(widgetColumnClass({ colSpan: 99 }), "col-12");
});

test("widgetColumnClass : colonnes selon colSpan", () => {
  assert.equal(widgetColumnClass({ colSpan: 3 }), "col-12 col-md-6 col-lg-3");
  assert.equal(widgetColumnClass({ colSpan: 4 }), "col-12 col-md-6 col-lg-4");
  assert.equal(widgetColumnClass({ colSpan: 6 }), "col-12 col-lg-6");
});

test("widgetColumnClass : props.responsive est prioritaire, ignoré s'il est invalide", () => {
  assert.equal(
    widgetColumnClass({ colSpan: 4, props: { responsive: { mobile: 12, tablet: 6, desktop: 3 } } }),
    "col-12 col-md-6 col-lg-3"
  );
  assert.equal(
    widgetColumnClass({ colSpan: 4, props: { responsive: { mobile: 0, tablet: 6, desktop: 3 } } }),
    "col-12 col-md-6 col-lg-4"
  );
});

test("formatValue : vide, nombre localisé, texte", () => {
  assert.equal(formatValue(null), "—");
  assert.equal(formatValue(undefined), "—");
  assert.equal(formatValue(""), "—");
  assert.equal(formatValue(12000).replace(/\s/g, ""), "12000");
  assert.equal(formatValue(0), "0");
  assert.equal(formatValue("n/a"), "n/a");
});

test("toneClass : tonalités connues, inconnue → neutre", () => {
  assert.equal(toneClass("danger"), "text-bg-danger");
  assert.equal(toneClass("info"), "text-bg-info");
  assert.equal(toneClass("neutral"), "text-bg-secondary");
  assert.equal(toneClass("nimporte"), "text-bg-secondary");
  assert.equal(toneClass(undefined), "text-bg-secondary");
});

test("listItems : ignore les éléments sans titre et les données absentes", () => {
  assert.deepEqual(listItems(undefined), []);
  assert.deepEqual(listItems({ items: "x" }), []);
  assert.deepEqual(
    listItems({ items: [{ title: "A" }, { subtitle: "sans titre" }, null, { title: "B", badge: { label: "ok" } }] }),
    [{ title: "A" }, { title: "B", badge: { label: "ok" } }]
  );
});

const modules = {
  voitures: { ui: { pages: { index: { route: "/voitures" }, create: { route: "/voitures/create" }, edit: { route: "/voitures/{voiture}/edit" } } } },
};
const routes = { profile: "/app/profil" };

test("appPath : ajoute /app sans le doubler", () => {
  assert.equal(appPath("/voitures"), "/app/voitures");
  assert.equal(appPath("voitures"), "/app/voitures");
  assert.equal(appPath("/app/voitures"), "/app/voitures");
});

test("resolveQuickAction : page du manifeste, page par défaut index", () => {
  assert.deepEqual(
    resolveQuickAction({ label: "Ajouter", icon: "plus", module: "voitures", page: "create" }, { modules }),
    { label: "Ajouter", icon: "plus", tone: "primary", to: "/app/voitures/create" }
  );
  assert.equal(resolveQuickAction({ label: "Liste", module: "voitures" }, { modules }).to, "/app/voitures");
});

test("resolveQuickAction : masquée si module absent, page absente ou route à paramètres", () => {
  assert.equal(resolveQuickAction({ label: "X", module: "reservations" }, { modules }), null);
  assert.equal(resolveQuickAction({ label: "X", module: "voitures", page: "view" }, { modules }), null);
  assert.equal(resolveQuickAction({ label: "X", module: "voitures", page: "edit" }, { modules }), null);
  assert.equal(resolveQuickAction({ module: "voitures" }, { modules }), null);
});

test("resolveQuickAction : permission et route système", () => {
  const action = { label: "Ajouter", module: "voitures", page: "create", permission: "voitures.create" };
  assert.equal(resolveQuickAction(action, { modules, can: () => false }), null);
  assert.equal(resolveQuickAction(action, { modules, can: (p) => p === "voitures.create" }).to, "/app/voitures/create");
  assert.equal(resolveQuickAction({ label: "Profil", route: "profile" }, { routes }).to, "/app/profil");
  assert.equal(resolveQuickAction({ label: "Inconnue", route: "nope" }, { routes }), null);
});

test("resolveQuickActions et buttonClass", () => {
  const list = resolveQuickActions(
    [{ label: "A", module: "voitures" }, { label: "B", module: "absent" }, null],
    { modules }
  );
  assert.deepEqual(list.map((a) => a.label), ["A"]);
  assert.deepEqual(resolveQuickActions(undefined, { modules }), []);
  assert.equal(buttonClass("danger"), "btn btn-sm btn-outline-danger");
  assert.equal(buttonClass("bizarre"), "btn btn-sm btn-outline-primary");
}
);

import test from "node:test";
import assert from "node:assert/strict";

import {
  hasFeature,
  availableTransitions,
  buildFeatureRowActions,
  buildToolbarFeatures,
  formatImportErrors,
  auditChanges,
  stateLabel,
} from "../src/features/featureActions.js";

const workflow = {
  column: "statut",
  states: { brouillon: "Brouillon", valide: "Validée", annule: "Annulée" },
  transitions: {
    valider: { from: ["brouillon"], to: "valide", label: "Valider", color: "success" },
    annuler: { from: ["brouillon", "valide"], to: "annule", label: "Annuler" },
  },
};
const features = { trash: {}, export: { formats: ["csv", "xlsx"] }, import: { columns: { client: "Client" } }, workflow, media: { collections: ["docs"] } };
const all = () => true;

test("hasFeature", () => {
  assert.equal(hasFeature(features, "trash"), true);
  assert.equal(hasFeature(features, "numbering"), false);
  assert.equal(hasFeature(undefined, "trash"), false);
});

test("availableTransitions : selon l'état et la permission", () => {
  const row = { id: 1, statut: "brouillon" };
  assert.deepEqual(availableTransitions("commandes", workflow, row, all).map((t) => t.name), ["valider", "annuler"]);
  assert.deepEqual(availableTransitions("commandes", workflow, { statut: "valide" }, all).map((t) => t.name), ["annuler"]);
  assert.deepEqual(availableTransitions("commandes", workflow, row, (p) => p === "commandes.annuler").map((t) => t.name), ["annuler"]);
  assert.equal(availableTransitions("commandes", workflow, row, all)[0].toLabel, "Validée");
  assert.equal(stateLabel(workflow, row), "Brouillon");
});

test("buildFeatureRowActions : liste normale", () => {
  const calls = [];
  const actions = buildFeatureRowActions({
    moduleKey: "commandes", features, row: { id: 3, statut: "brouillon" }, can: all,
    open: { transition: (row, t) => calls.push(["t", row.id, t.name]), history: () => calls.push(["h"]), media: () => {} },
  });
  assert.deepEqual(actions.map((a) => a.key), ["transition-valider", "transition-annuler", "media", "history"]);
  actions[0].onClick();
  assert.deepEqual(calls, [["t", 3, "valider"]]);
});

test("buildFeatureRowActions : corbeille et permissions", () => {
  const actions = buildFeatureRowActions({ moduleKey: "commandes", features, row: { id: 3 }, trashed: true, can: (p) => p === "commandes.delete" });
  assert.deepEqual(actions.map((a) => a.key), ["restore"]);
  assert.deepEqual(buildFeatureRowActions({ moduleKey: "commandes", features, row: { id: 3 }, trashed: true, can: () => false }), []);
});

test("buildToolbarFeatures", () => {
  assert.deepEqual(buildToolbarFeatures({ moduleKey: "commandes", features, can: all }).exportFormats, ["csv", "xlsx"]);
  const none = buildToolbarFeatures({ moduleKey: "commandes", features, can: () => false });
  assert.equal(none.trash, false);
  assert.equal(none.import, false);
  assert.deepEqual(none.exportFormats, []);
});

test("formatImportErrors et auditChanges", () => {
  assert.deepEqual(
    formatImportErrors({ erreurs: [{ ligne: 3, erreurs: { client: ["Le champ client est obligatoire."] } }] }),
    ["Ligne 3 : client — Le champ client est obligatoire."]
  );
  assert.deepEqual(
    auditChanges({ old_values: { nom: "A", updated_at: 1, x: 1 }, new_values: { nom: "B", updated_at: 2, x: 1 } }),
    [{ field: "nom", before: "A", after: "B" }]
  );
});

import { normalizePhone, paymentProviders } from "../src/features/featureActions.js";

test("paiement : action selon permission et opérateurs", () => {
  const features = { payments: { providers: ["wave", "orange_money"], labels: { wave: "Wave", orange_money: "Orange Money" }, label: "Régler" } };
  const withPay = buildFeatureRowActions({ moduleKey: "commandes", features, row: { id: 1 }, can: (p) => p === "commandes.pay" });
  assert.equal(withPay.find((a) => a.key === "pay")?.label, "Régler");

  const noPerm = buildFeatureRowActions({ moduleKey: "commandes", features, row: { id: 1 }, can: () => false });
  assert.equal(noPerm.some((a) => a.key === "pay"), false);

  const noProvider = buildFeatureRowActions({ moduleKey: "commandes", features: { payments: { providers: [] } }, row: { id: 1 }, can: () => true });
  assert.equal(noProvider.some((a) => a.key === "pay"), false);

  assert.deepEqual(paymentProviders(features.payments).map((p) => [p.key, p.label, p.needsPhone]), [
    ["wave", "Wave", true],
    ["orange_money", "Orange Money", false],
  ]);
});

test("normalizePhone : format international", () => {
  assert.equal(normalizePhone("76 00 00 00"), "+22376000000");
  assert.equal(normalizePhone("0022376000000"), "+22376000000");
  assert.equal(normalizePhone("+221 77 123 45 67"), "+221771234567");
  assert.equal(normalizePhone("abc"), null);
  assert.equal(normalizePhone(""), null);
});

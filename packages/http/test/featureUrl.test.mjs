import test from "node:test";
import assert from "node:assert/strict";

import { featureUrl, filenameFromDisposition } from "../src/utils/featureUrl.js";

test("featureUrl : segments encodés, module tel quel", () => {
  assert.equal(featureUrl("commandes", 12, "transitions", "valider"), "/api/commandes/12/transitions/valider");
  assert.equal(featureUrl("commandes", "a/b c", "media"), "/api/commandes/a%2Fb%20c/media");
  assert.equal(featureUrl("commandes", "export"), "/api/commandes/export");
});

test("filenameFromDisposition : filename, filename*, repli", () => {
  assert.equal(filenameFromDisposition('attachment; filename="commandes-20261213.csv"'), "commandes-20261213.csv");
  assert.equal(filenameFromDisposition("attachment; filename*=UTF-8''r%C3%A9sum%C3%A9.pdf"), "résumé.pdf");
  assert.equal(filenameFromDisposition(undefined, "x.csv"), "x.csv");
});

import test from "node:test";
import assert from "node:assert/strict";

import { isFinalPayment, paymentReturnParams, paymentStatusLabel } from "../src/utils/payments.js";

test("paymentReturnParams : uuid validé, résultat borné", () => {
  const uuid = "3f2b8c1e-1a2b-4c3d-8e9f-0a1b2c3d4e5f";
  assert.deepEqual(paymentReturnParams(`?payment=${uuid}&result=success`), { uuid, result: "success" });
  assert.deepEqual(paymentReturnParams("?payment=../../admin&result=ok"), { uuid: null, result: null });
  assert.deepEqual(paymentReturnParams(""), { uuid: null, result: null });
});

test("statuts de paiement", () => {
  assert.equal(paymentStatusLabel("succeeded"), "Payé");
  assert.equal(paymentStatusLabel("inconnu"), "inconnu");
  assert.equal(isFinalPayment("pending"), false);
  assert.equal(isFinalPayment("expired"), true);
  assert.equal(isFinalPayment(undefined), false);
});

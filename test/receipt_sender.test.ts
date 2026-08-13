import assert from "node:assert/strict";
import test from "node:test";
import { shouldSendReceipt } from "../src/receipt_sender.js";

test("an acknowledged positive donation with a usable email gets a receipt", () => {
  assert.equal(shouldSendReceipt({
    donorEmail: "donor@example.org",
    donorName: "Mina",
    amountCents: 1800,
    receiptNumber: "R-18",
    acknowledged: true,
  }), true);
});

test("an unacknowledged donation does not trigger a receipt", () => {
  assert.equal(shouldSendReceipt({
    donorEmail: "donor@example.org",
    donorName: "Mina",
    amountCents: 1800,
    receiptNumber: "R-19",
    acknowledged: false,
  }), false);
});

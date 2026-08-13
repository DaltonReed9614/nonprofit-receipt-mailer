import { sendReceipt } from "./receipt_sender.js";

const donorEmail = process.env.DEMO_DONOR_EMAIL;
if (!donorEmail) throw new Error("DEMO_DONOR_EMAIL is required");

const result = await sendReceipt({
  donorEmail,
  donorName: process.env.DEMO_DONOR_NAME ?? "Community donor",
  amountCents: 2500,
  receiptNumber: `DEMO-${new Date().toISOString().slice(0, 10)}-${crypto.randomUUID()}`,
  acknowledged: true,
});

console.log(result.sent ? `Receipt sent: ${result.messageId}` : `Receipt skipped: ${result.reason}`);

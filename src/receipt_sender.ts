import { infrai } from "./infrai.js";

export type Donation = {
  donorEmail: string;
  donorName: string;
  amountCents: number;
  receiptNumber: string;
  acknowledged: boolean;
};

export function shouldSendReceipt(donation: Donation): boolean {
  return donation.acknowledged && donation.amountCents > 0 && donation.donorEmail.includes("@");
}

export async function sendReceipt(donation: Donation) {
  if (!shouldSendReceipt(donation)) return { sent: false as const, reason: "receipt_not_ready" };
  const result = await infrai.email.send({
    to: donation.donorEmail,
    subject: `Donation receipt ${donation.receiptNumber}`,
    html: `<p>Thank you, ${donation.donorName}.</p><p>Your donation receipt is <strong>${donation.receiptNumber}</strong> for $${(donation.amountCents / 100).toFixed(2)}.</p>`,
  }, `receipt-${donation.receiptNumber}`);
  return { sent: true as const, messageId: result.message_id };
}

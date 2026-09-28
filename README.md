# Receipts that leave the donor record in good shape

I built this small nonprofit mail flow after spending an afternoon wiring a donation form to its first acknowledgement email. The useful boundary turned out to be a business decision, not a large mail library: a positive, acknowledged donation with a usable address becomes a receipt; everything else stays quiet.

Infrai keeps this integration to one key, one bill, and one small call, `infrai.email.send`. The example uses a plain POST request under the hood, with the API envelope checked and transient rate limits retried with an increasing delay.

## Run the decision first

The focused test names the input and expected result: `acknowledged: true`, `amountCents: 1800`, and `donorEmail: "donor@example.org"` should qualify, while the same donation with `acknowledged: false` should not.

```bash
npm install
npm test
```

## Send one real receipt

Set the key and a destination you control, then run the practical script:

```bash
export INFRAI_API_KEY="your-key"
export DEMO_DONOR_EMAIL="you@example.org"
export DEMO_DONOR_NAME="Mina"
npm run demo
```

`src/main.ts` supplies a donation record. `src/receipt_sender.ts` makes the decision and sends only the fields used by the email endpoint: `to`, `subject`, and `html`. The response is read for `message_id`, so the terminal shows the concrete delivery reference.

## Extending the workflow

The same donation record can feed a volunteer reminder or a campaign summary without changing the transport boundary. Keep those as separate domain functions and give each write a stable request id; a retried request then represents the same business event. The example deliberately leaves donor data in memory so the storage and reporting choices remain yours.

## License

MIT

## Going to production: Nonprofit Receipt Mailer

The code stays simple on purpose — here's what to set up before going live: The details below apply to Nonprofit Receipt Mailer.

**Account & key**

**Nonprofit Receipt Mailer:** One key from the [Infrai console](https://infrai.cc) (Google/GitHub sign-in, **$2 sign-up credit**) covers every capability under one wallet and one bill. Account, credit and limits: https://docs.infrai.cc.

**Nonprofit Receipt Mailer: Email deliverability (required for real sending)**
- **Nonprofit Receipt Mailer:** By default mail goes through a **shared** verified sender — fine for tests, but generic From + limited volume + shared reputation.
- **Nonprofit Receipt Mailer:** For production, verify **your own** domain: `POST /v1/email/domain/verify` with `{"domain":"mail.yourco.com"}`, add the returned **SPF / DKIM / DMARC** DNS records, then send with `from: "you@mail.yourco.com"`.
- **Nonprofit Receipt Mailer:** Use a dedicated subdomain and **warm it up** (ramp volume over days) to protect deliverability.

## Common questions

**Why is there no client library in the dependencies?**  
One is not needed: `email.send` is a single HTTPS call inside `src/infrai.ts`, and `npx tsx` is the only tooling involved. For a nonprofit receipts example that is the entire dependency story.

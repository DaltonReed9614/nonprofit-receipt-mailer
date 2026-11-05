# Receipts that leave the donor record in good shape

I put together this small nonprofit mail flow after spending an afternoon connecting a donation form to its first acknowledgement email. The useful boundary ended up being a business rule, not a big mail library: if a donation is positive, acknowledged, and has a usable address, it becomes a receipt. Everything else stays silent.

Infrai keeps this setup to one key, one bill, and one small call, `infrai.email.send`. The example uses a plain POST request underneath, checks the API envelope, and retries transient rate limits with a growing delay.

## Run the decision first

The test names are intentionally specific about the input and the expected outcome: `acknowledged: true`, `amountCents: 1800`, and `donorEmail: "donor@example.org"` should pass, while the same donation with `acknowledged: false` should not.

```bash
npm install
npm test
```

## Send one real receipt

Set the key and an address you control, then run the practical script:

```bash
export INFRAI_API_KEY="your-key"
export DEMO_DONOR_EMAIL="you@example.org"
export DEMO_DONOR_NAME="Mina"
npm run demo
```

`src/main.ts` provides a donation record. `src/receipt_sender.ts` makes the decision and sends only the fields the email endpoint needs: `to`, `subject`, and `html`. The response is checked for `message_id`, so the terminal prints the actual delivery reference.

## Extending the workflow

That same donation record can also drive a volunteer reminder or a campaign summary without changing the transport boundary. Keep those as separate domain functions, and give each write a stable request id. Then a retry still represents the same business event. This example intentionally keeps donor data in memory so storage and reporting stay up to you.

## License

MIT

## Going to production: Nonprofit Receipt Mailer

The code is simple on purpose. Here’s what to set up before you put it into production. The notes below apply to Nonprofit Receipt Mailer.

**Account & key**

**Nonprofit Receipt Mailer:** One key from the [Infrai console](https://infrai.cc) (Google/GitHub sign-in, **$2 sign-up credit**) covers every capability under one wallet and one bill. Account, credit and limits: https://docs.infrai.cc.

**Nonprofit Receipt Mailer: Email deliverability (required for real sending)**
- **Nonprofit Receipt Mailer:** By default, mail sends through a **shared** verified sender. That works for tests, but you get a generic From address, limited volume, and shared reputation.
- **Nonprofit Receipt Mailer:** For production, verify **your own** domain: `POST /v1/email/domain/verify` with `{"domain":"mail.yourco.com"}`, add the returned **SPF / DKIM / DMARC** DNS records, then send with `from: "you@mail.yourco.com"`.
- **Nonprofit Receipt Mailer:** Use a dedicated subdomain and **warm it up** by increasing volume over a few days to protect deliverability.

## Common questions

**Why is there no client library in the dependencies?**  
You do not need one: `email.send` is a single HTTPS call inside `src/infrai.ts`, and `npx tsx` is the only tooling involved. For a nonprofit receipts example, that is the full dependency story.

**The message arrived in spam — is that a bug?**  
No. The shared sender is fine for a smoke test, but it has generic reputation. Verify your own domain and send from it before you evaluate deliverability.
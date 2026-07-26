# Bakery preorder reference fixture

Local demo uses memory adapter. It needs no Google credentials and clears orders when server restarts.

## Later Google Sheet connection

1. Create Google Sheet owned by bakery account. Add documented order columns and configuration cells.
2. Paste `google-apps-script/Code.gs` into bound Apps Script project.
3. Set shared secret in Apps Script properties and local runtime environment. Never commit secret or real Sheet ID.
4. Deploy Apps Script as web app from founder account. Founder copies deployment URL into runtime configuration.
5. Each week, founder changes box stock counts, delivery capacity, Saturday date, and Thursday cutoff in Sheet.
6. Submit one test order. Inspect exact row values in Sheet before sharing customer link.

Apps Script lock protects item count and delivery-window capacity. Live Google concurrency, quotas, permissions, and deployment remain unverified in local demo.

# WhatsApp agent setup (Cloud API, free tier)

Endpoint: `https://onestep-chat.sayidcali934.workers.dev/whatsapp`

## Cloudflare secrets (Workers → onestep-chat → Settings → Variables and Secrets)
| Name | Where it comes from |
|---|---|
| `WA_VERIFY_TOKEN` | Any random string you choose; paste the same value in Meta → WhatsApp → Configuration → Verify token |
| `WA_APP_SECRET` | Meta app → App settings → Basic → App secret |
| `WA_TOKEN` | Meta → WhatsApp → API Setup → access token (use a System User permanent token for production) |
| `WA_PHONE_NUMBER_ID` | Meta → WhatsApp → API Setup → Phone number ID |
| `TRELLO_KEY` / `TRELLO_TOKEN` | trello.com/power-ups/admin → your Power-Up → API key → generate token |
| `TRELLO_LIST_ID` | Open the Trello board, add `.json` to the URL, find the list "Cusub" → `id` |
| `TRELLO_APPROVED_LIST_ID` | Same `.json` page → list **✅ Ansixiyey** → `id` |
| `TRELLO_SENT_LIST_ID` | Same `.json` page → list **📤 La diray** → `id` (optional) |
| `TRELLO_APPROVER` | Abas's Trello username (without @). Only cards he moved to ✅ Ansixiyey are sent. Optional but recommended. |
| `PRICE_GUIDE` | Optional (Text). Abas's price list, e.g. `Website: $60 bog kasta; Online shop: +$150; Booking: +$100; Domain+hosting: $50/sano; Logo: $80`. With it the bot drafts the price on each card. |
| `WA_QUOTE_TEMPLATE` | Optional. Name of an approved Utility template used when the customer's 24h window has closed (see below). |

## Meta webhook
WhatsApp → Configuration → Callback URL = endpoint above, Verify token = `WA_VERIFY_TOKEN` → Verify and save → subscribe to **messages** (and **smb_message_echoes** when using coexistence).

## Quote approval (custom services)
Board **OneStep – Xigashooyin** with lists: **Cusub → ✅ Ansixiyey → 📤 La diray**.

1. Bot collects the brief → card in **Cusub** (with instructions at the top).
2. With `PRICE_GUIDE`, the bot already wrote a draft `QIIMAHA:` line + breakdown (🤖). Abas checks/edits it. Without it, the team writes `QIIMAHA: $450` (optional `XUSUUS: diyaar 2 toddobaad gudahood`).
3. Abas moves the card to **✅ Ansixiyey**.
4. Within 5 minutes (cron) the bot sends the price to the customer, comments on the card and moves it to **📤 La diray**.

Problems are written as a comment on the card: no `QIIMAHA` line, moved by someone other than `TRELLO_APPROVER`, or the customer's last message is older than 24h.

**24-hour rule:** WhatsApp only allows free-form messages within 24h of the customer's last message. After that the bot needs an approved template. Create one in WhatsApp Manager → Message templates → Category **Utility**, name `xigasho_diyaar`, body e.g.
`Salaan! Xigashadii {{1}} ee aad naga codsatay waa diyaar. Qiimaha: {{2}}. Nagu soo jawaab si aan u bilowno.`
then set `WA_QUOTE_TEMPLATE=xigasho_diyaar` (and `WA_QUOTE_TEMPLATE_LANG` if not `en`). Template messages outside the window are charged by Meta. Without a template the bot comments a wa.me link so the team sends it manually.

## Behaviour
- Packages: exact prices. Custom services (website, apps, logo, …): collects a brief → Trello card → team quotes.
- "Qof la hadal" / payment / complaint → Trello card, bot silent for that customer 24h.
- Team replies from the WhatsApp Business app (coexistence) → bot silent 12h for that customer.
- History kept 30 days in D1 (`wa_messages`), auto-cleaned daily.
- Logs: Observability → `wa_send_error`, `trello_error`, `wa_not_configured`, `gemini_error`.

## Tests
`node cloudflare/test.mjs && node cloudflare/test-whatsapp.mjs && node cloudflare/test-quotes.mjs`

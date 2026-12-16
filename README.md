# Easy CRM Cards

A personal project. All data inside is only an example.

One card on a HubSpot deal that answers three questions a sales rep has before a call.

![Card and the questions behind it](docs/preview.png)

## It starts with the team, not with the card

| The team asked | Data prepared for it | On the card |
|---|---|---|
| Who do I call first? | Five signals with weights agreed with sales | A score, and the reasons behind it |
| What happened before? | Calls, SMS and emails joined, automatic messages left out | Last contact, last call result, payment option, the customer's local time |
| What do I do next? | Hint texts written with the team lead | One next step and a button that creates the task |

## How it works

```
calls, SMS, emails ─> data/joinContacts.js ─> CRM fields ─> customer.ts ─> score.ts ─> hint.ts ─> CallCard.tsx
```

- **The score explains itself.** Next to 82 the rep sees what added points and what is missing.
- **One hint, not a list.** Rules are checked in order and the first one that fits wins.
- **Polite hours.** If it is 6 AM where the customer lives, the card says to wait.
- **Unknown stays unknown.** An empty field shows "Not discussed" or "Nothing recorded", never a guess.

The rules are plain functions without any interface code, so a team lead can read them and a test can check them.

## Run it

Node 24 or newer.

```bash
npm run demo     # example customers -> docs/index.html, with the same rules as the card
npm test
npm --prefix src/app/cards install && npm run typecheck
```

For HubSpot: create the `demo_*` deal fields from `customer.ts` in a developer test account, then `hs project upload`. The card passes its tests and type check; it has not been deployed to a live account.

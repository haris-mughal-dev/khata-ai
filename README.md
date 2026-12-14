# KhataAI

**Kagaz ka khata, digital hisaab.**

KhataAI turns a photo of a Pakistani shopkeeper's paper credit ledger
(udhaar khata) into a digital ledger: customer names, items, amounts,
per-person balances, and a ready-to-send WhatsApp reminder.

**Live demo:** https://haris-mughal-dev.github.io/khata-ai/

## Why I built this

Every mohalla dukaan in Pakistan still runs on a paper khata. Entries get
lost, totals are done by hand, and reminding customers feels awkward.
KhataAI keeps the same habit, writing in the khata, and removes the manual
hisaab: take a photo, get a clean digital list.

## Features

- **AI scan:** upload a photo of a paper khata and extract entries
  (name, item, amount, date) with a vision model. Reads Urdu, Roman Urdu
  and English handwriting.
- **Sample demo:** a built-in sample khata so anyone can try the full flow
  in seconds, with no API key.
- **Editable ledger:** fix any name, item or amount inline, mark entries
  as paid (Mil gaya) or pending (Baaki), delete mistakes.
- **Per-person hisaab:** automatic balance for every customer, sorted by
  who owes the most.
- **WhatsApp reminder:** one tap creates a polite Roman Urdu reminder with
  the full breakdown, ready to copy or send.
- **Manual entry and search** for days when there is no photo.
- **No key needed:** photo scanning works out of the box. The Gemini API
  key lives only on the server (Netlify Function), never in the browser.
- **Private by design:** entries stay in your own browser (localStorage).
  Only the photo you choose to scan is sent, to the scan function.

## How to run

The frontend is a single self-contained `index.html` with no build step. Photo scanning uses the Netlify Function in `netlify/functions/`.

```bash
# Option 1: just open the file
open index.html

# Option 2: serve it locally
python3 -m http.server 8000
# then visit http://localhost:8000
```

## How scanning works

The live demo scans real photos with no setup: the page sends the photo to
a small Netlify Function (`netlify/functions/scan.mjs`), which calls the
Gemini vision API with a server-side key and returns structured entries.

To run your own copy:

1. Deploy this repo to Netlify (publish directory `.`, functions are
   picked up from `netlify.toml`).
2. Set the `GEMINI_API_KEY` environment variable in Netlify to a free key
   from Google AI Studio.
3. Optionally set `GEMINI_MODEL` (default `gemini-2.5-flash`).

Visitors can also paste their own Gemini key in the app settings, in which
case the browser calls Gemini directly and the key never leaves the device.

## Tech

- HTML, CSS and vanilla JavaScript frontend
- Netlify Function (serverless) holding the Gemini API key
- Google Gemini vision API for handwriting extraction
- localStorage for persistence
- Frontend hosted free on GitHub Pages, scan function on Netlify

## Roadmap

- Urdu script interface toggle
- Customer phone numbers saved per person for direct WhatsApp send
- Monthly report: total udhaar given, collected and pending
- Multi-shop support with login

## Author

**Muhammad Haris**, AI Integration Developer, Lahore.
GitHub: [@haris-mughal-dev](https://github.com/haris-mughal-dev)

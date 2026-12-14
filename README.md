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
- **Private by design:** entries and your API key stay in your own browser
  (localStorage). Nothing is sent to a server except the photo you choose
  to scan, which goes directly to Google Gemini with your own key.

## How to run

It is a single self-contained `index.html`. No build step, no dependencies.

```bash
# Option 1: just open the file
open index.html

# Option 2: serve it locally
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Using real AI scan

1. Get a free Gemini API key from Google AI Studio.
2. Open KhataAI, expand "Asli photo par AI chalana hai?" and paste the key.
3. Upload a khata photo and press **AI se scan karo**.

The key is stored only in your browser and is sent only to Google's
Gemini API. Without a key, the sample demo and manual entry still work.

## Tech

- HTML, CSS and vanilla JavaScript in one file
- Google Gemini vision API (bring your own key) for handwriting extraction
- localStorage for persistence
- Hosted free on GitHub Pages

## Roadmap

- Urdu script interface toggle
- Customer phone numbers saved per person for direct WhatsApp send
- Monthly report: total udhaar given, collected and pending
- Multi-shop support with login

## Author

**Muhammad Haris**, AI Integration Developer, Lahore.
GitHub: [@haris-mughal-dev](https://github.com/haris-mughal-dev)

# UseFirst — Use it before it expires

**Live demo:** https://herman-234.github.io/usefirst-pantry/

A pantry tracker that shows you **what expires first — and what to cook with it** — so good food never ends up in the bin.

Built for the [Silicon Valley Buildathon](https://silicon-valley-buildathon.devpost.com/) (Dec 2026).

## The problem

The average household throws away a shocking share of the food it buys — not because people don't care, but because they **forget what's in the fridge** and **can't see what expires first**. The food that goes bad is usually the food you never noticed: the spinach at the back, the chicken bought "for tomorrow", the bananas that quietly turned.

Existing pantry apps list your food. None of them answer the only question that matters at 6pm: **"What should I cook tonight so nothing goes to waste?"**

## What UseFirst does

1. **Your pantry, sorted by expiry.** Every item shows a clear status — Fresh, Expiring soon (≤3 days), Expired — with a colour-coded card and "use by" date.
2. **"Use first" panel.** The 3 items expiring soonest, each with **dish ideas** built from what's actually in your pantry (e.g. expiring tomatoes → "Tomato & egg stir-fry"). The cook-first decision is made for you.
3. **Value at risk.** Each item can carry a price; the dashboard totals the money sitting in food that is about to expire, so waste becomes visible as money.
4. **Shopping list.** One tap adds a running-low item to the shopping list; check items off at the store.
5. **Full pantry management.** Add, edit, delete, search, filter (all / expiring soon / expired / fresh), sort (expires first / name / recently added), mark items "Used" — with a counter of items saved before expiry.
6. **Your data stays yours.** Everything is stored only in your browser (localStorage). No account, no server, no tracking. Export/import as JSON any time.

## Try it

Open the [live demo](https://herman-234.github.io/usefirst-pantry/) — it ships with a sample pantry so you can see every state at once (fresh, expiring today, expiring tomorrow, expired). Add your own item, mark one "Used", and watch the stats move. Use **Restore sample pantry** to reset.

## How it was tested

- **First test (manual, phone viewport 390px):** the "Use first" panel was buried below the stats — the most important thing on the page was not the first thing you saw. **Fix:** the panel moved directly under the stats, above the add form.
- **Second test:** adding an item with no expiry date silently saved a broken card. **Fix:** the date field is required and the form refuses to submit without it.
- **Third test:** long item names broke the card layout on narrow screens. **Fix:** cards wrap, badges never overflow, buttons wrap to a second row.
- **Fourth test:** after marking several items "Used", there was no sense of progress. **Fix:** a "used before expiry" counter in the data section.

## Tech

Plain HTML, CSS and JavaScript — no frameworks, no build step, no external dependencies, works offline. Open `index.html` in any modern browser, or serve the folder with any static host.

## Credits

- Built by Herman Maulana (Abah234) with Muse.
- Emoji in the UI are system emoji, no external assets.
- Sample pantry data is fictional and resets on demand.

## License

MIT — see [LICENSE](LICENSE).

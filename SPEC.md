# SPEC — news-image-20261205

Bounty: `news-image-20261205` — "Sum up 5 December's world news in one image".
Prize $100 (top 50). Fee $0, verified live 5 Dec 2026 ~07:10 WIB
(entryFeeUsd null, entryFeesUsd 0.00, acceptingSubmissions true).

## The day's real news (Saturday 5 December 2026, as reported that morning)

All stories below were first reported on 5 December 2026 (UTC / IST morning
editions) or on the Saturday 5 December front pages:

1. **Bitcoin crashes below $50,000** — WSJ, 5 Dec 00:22: crypto slides on
   mounting encryption-security concerns; fear at a record low. Lead story.
2. **Gaza stabilisation force to deploy within 60 days** — 500 foreign
   peacekeepers to an Israeli-controlled area; Moroccan and Ugandan troops
   named; Israel signs the status-of-forces agreement for the
   International Stabilisation Force.
3. **Kyiv mall hit, 4 killed** — third straight daytime raid on the
   Ukrainian capital; earlier strikes in the week damaged the German
   embassy and killed eight.
4. **Lebanon grenade attack wounds 3 soldiers** — amid Hezbollah protests
   (Al Jazeera, 5 Dec 00:37).
5. **Cuba condemns 'flagrant' airspace violation** — military jet flies
   over Havana (reported 5 Dec morning).
6. **John Bolton sentenced to six months in prison** — ex-Trump adviser
   (reported 5 Dec). US Supreme Court will not stop the Fort Hood
   attacker's execution, scheduled for Saturday.
7. **World Chess Championship, Game 9** — Gukesh vs Sindarov ends in a
   41-move draw; Sindarov holds a two-point lead (5 Dec 00:37).
8. **RBI hikes repo rate to 6%** — 50 basis points, to tame inflation.
9. **Kim Jong Un concludes first state visit to China.**
10. **Vance meets Qatari and Emirati officials** to coordinate Iran
    outreach; Trump defends Nvidia chief Jensen Huang after his
    Senate grilling.

## The image

A 1024x1024 newspaper front page, "THE WORLD TODAY", dated
SATURDAY, 5 DECEMBER 2026, drawn programmatically (pure Node 22,
standard library only, no network, no assets):

- Masthead + dateline bar.
- Lead story top-left with a red descending price chart (Bitcoin).
- Two-column middle row: Gaza force / Kyiv mall strike.
- Three-column lower row: Lebanon / Cuba / Bolton + Fort Hood.
- Bottom ticker: RBI rate, chess Game 9, Kim's China visit, Vance Gulf
  talks; footer names the date again.

## Determinism

`main.ts` draws every pixel from constants in the file. PNG encoding is
fixed (no timestamps, zlib level 9, filter 0). Two runs must produce
byte-identical output. Output: `$MAKEFUN_OUTPUT_DIR/entry.png`
(default `out/entry.png`).

## Files

- `main.ts` — entrypoint, draws and writes the PNG.
- `SPEC.md` — this file.
- `README.md` — entry description + live badges.
- `LICENSE` — MIT (written by `makefun init`).

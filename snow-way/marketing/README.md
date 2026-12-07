# Snow Way publicity kit

Every piece uses the final logo (the "no snow" sign, with S**NO**W **WAY**). The phone number is a stand-in, `306-XXX-XXXX`, until the real one is added.

## Print (`print/`, ready to print at a library or print shop)

| File | Size | Use |
| --- | --- | --- |
| `flyer-2-per-letter-sheet.pdf` | Letter, landscape, 2 flyers | Print on plain letter paper, cut down the middle. 50 flyers = 25 sheets |
| `flyer-half-page-5.5x8.5.pdf` | 5.5 × 8.5 in | Same flyer, one per page, for a print shop |
| `poster-letter-tear-off.pdf` | 8.5 × 11 in | Community boards, laundromats, grocery stores. Cut the 8 tabs at the bottom |
| `door-hanger-4.25x11-front-back.pdf` | 4.25 × 11 in, 2 sides | Print shop door hangers. The circle at the top is the hole |
| `business-card-3.5x2-front-back.pdf` | 3.5 × 2 in, 2 sides | Hand out after every job |
| `referral-card-3.5x2.pdf` | 3.5 × 2 in | "$10 off for every neighbour you send" |
| `we-cleared-your-walk-note-4.25x5.5.pdf` | 4.25 × 5.5 in | Leave it after a free corner-lot clear |
| `lawn-sign-24x18.pdf` | 24 × 18 in | Corrugated sign: "This walk was cleared by Snow Way" |
| `sticker-3in-round.pdf` | 3 in round | Stickers, vest patches, toolbox |

For a print shop, ask for bleed if they need it; the designs keep text away from the edges.

## Online (`social/`)

| File | Size | Use |
| --- | --- | --- |
| `post-hero.png` | 1080 × 1350 | Instagram and Facebook feed |
| `post-prices.png` | 1080 × 1350 | Price list post |
| `post-tonight.png` | 1080 × 1080 | Re-post the night before snow |
| `story.png` | 1080 × 1920 | Instagram and Facebook stories |
| `joke-ridge.png`, `joke-back.png` | 1080 × 1080 | Fun posts |
| `listing.png` | 1200 × 900 | Kijiji, Marketplace and Nextdoor listing photo |
| `fb-cover.png` | 1640 × 624 | Facebook page cover |
| `profile.png` | 1080 × 1080 | Profile picture (crops to a circle) |

## Video ads (`video/`)

Two animated vertical videos (1080 × 1920) for Instagram Reels, TikTok, Facebook Reels and YouTube Shorts, with covers, storyboards and post text ready to paste. See `video/README.md`.

- **"Wild Regina"** (49 s): a narrated nature documentary about the prairie homeowner, the shovel, the plow and the Snow Way crew.
- **"In Regina, everyone… except me"** (17.6 s): the TikTok trend, text on screen with music.

## Logo files (`../logos/final/files/`)

SVG (vector, any size, letters converted to shapes) and transparent PNG: the sign alone, the shovel sign alone, stacked and side-by-side logos in light and dark, and the app icon at 512 and 180 px.

## Changing the phone number

Open `source/kit.html`, replace `306-XXX-XXXX` everywhere, and run `node source/render.js source/kit.html` from inside `source/` (needs Playwright). Or ask Claude to do it.

# Snow Way video ads (Instagram Reels, TikTok, Facebook Reels, YouTube Shorts)

Two animated vertical videos, 1080 × 1920, 30 fps, filmed in the website's 3D street. No names appear in either video: the crew is just "the Snow Way crew".

| File | What it is | Length |
| --- | --- | --- |
| `snow-way-wild-regina.mp4` | **"Wild Regina"**, a nature documentary about the prairie homeowner, with a British narrator | 49 s |
| `snow-way-except-me.mp4` | **"In Regina, everyone… except me"**, the TikTok trend, text on screen + music | 17.6 s |
| `*-cover.jpg` | Cover frames to pick in the app | |
| `*-storyboard.jpg` | Key moments at a glance | |

## Video 1: "Wild Regina" (narrated)

| Time | Picture | Narrator |
| --- | --- | --- |
| 0–9 s | Title card WILD REGINA over the snowy street at dawn. Readout: Regina, SK · −18 °C · snow counter 4 → 14 cm | "Regina, Saskatchewan. Minus eighteen. And overnight… fourteen centimetres of fresh snow." |
| 9–15 s | The front door opens. The homeowner (buffalo-plaid robe, moustache, coffee) steps out. Species card: *The Prairie Homeowner, Homo shovelus reginae, Status: not a morning person*. Close-up of his horrified face | "Here we observe the prairie homeowner… emerging from his den… to inspect the damage." |
| 15–22 s | He shovels. Big heave… **CRACK**. His back goes, the shovel drops | "Every winter, he attempts the ancient ritual of the shovel. It rarely ends well." |
| 22–27 s | Time-lapse: he finishes, stands proud. The city plow roars past (card: *The City Plow, Plowus maximus, Diet: freshly cleared driveways*), buries the end of the driveway and knocks him flat, boots in the air | "And just as he makes progress… nature strikes back." |
| 27–34 s | Two Snow Way crew walk in against the sunrise (card: *The Snow Way Crew, Pushus rapidus, Status: thriving*). Beat drops. Time-lapse: ridge, driveway, walk, sidewalk, car brushed off. Chips: FAST · same day or next morning / EFFICIENT · driveway, walk, sidewalk, ridge / AFFORDABLE · driveways $30, pay after | "But a new species has evolved. Fast. Efficient. Remarkably affordable." |
| 34–39 s | The homeowner in his warm bay window with coffee (card: *Status: warm & dry*), crew cheering on the clean driveway, he raises his mug and gives a thumbs up | "The homeowner, now warm and dry, observes from a safe distance." |
| 39–49 s | End card: shovel logo, SNOW WAY, Driveways from $30, "Snow way you're shovelling this yourself.", Text to book 306-XXX-XXXX | "Snow Way. Driveways from $30. Snow way you're shovelling this yourself." |

Word-by-word captions (TikTok style, current word in orange) run the whole way, so it works with the sound off.

## Video 2: "In Regina, everyone… except me" (trend)

| Time | Picture | Text on screen |
| --- | --- | --- |
| 0–3.3 s | Neighbour in a green parka shovelling at dawn | In Regina, everyone shovels at 6 AM |
| 3.3–6.6 s | Neighbour in a purple parka hacking at the plow ridge | Everyone fights the plow ridge |
| 6.6–9.9 s | First neighbour, hands on his back, wincing | Everyone's back is wrecked |
| 9.9–12.1 s | Record scratch. The homeowner sipping coffee in his warm window, thumbs up | **…except me** |
| 12.1–14.3 s | Time-lapse: the Snow Way crew clears his whole lot | I just text Snow Way · Driveways from $30 · pay after |
| 14.3–17.6 s | End card | Snow Way · Driveways from $30 · Text to book 306-XXX-XXXX |

Scenes change on the beat (109 BPM). To ride the trend, you can mute the video's own music in TikTok or Instagram and pick the trending "everyone… except me" sound. The cuts still land.

## Sound

- Narration: ElevenLabs, voice "Oliver – Warm British Narrator" (model eleven_v4). The seven lines are in `source/vo/`.
- Music and sound effects (door creak, shovel scrapes, the CRACK, plow rumble and beeps, record scratch) were synthesized from scratch for these videos, so there are no music rights to worry about.
- Loudness is about −14 LUFS, the level Instagram and TikTok normalise to.

## Post text, ready to paste

**Video 1: Instagram / Facebook Reels**

> Wild Regina 🎥❄️ A nature documentary about your driveway. The Snow Way crew does the driveway, front walk, city sidewalk and the plow ridge. Driveways from $30, same day or next morning, pay after. Text 306-XXX-XXXX. #Regina #YQR #ReginaSnow #SnowRemoval #Saskatchewan #yqrlocal

**Video 1: TikTok**

> The prairie homeowner in his natural habitat 🎥 #naturedocumentary #Regina #yqr #snowremoval #saskatchewan #canadianwinter #shovel

**Video 2: TikTok / Reels**

> In Regina, everyone shovels at 6 AM… except me ☕ Driveways from $30. Text 306-XXX-XXXX #Regina #yqr #exceptme #snowday #saskatchewan #winter #snowremoval

## Re-making them (real phone number, new price)

The phone number is `306-XXX-XXXX` in `source/film1.js` and `source/film2.js`. To re-render (Node with Playwright, Python with numpy, ffmpeg):

```bash
cd source && python3 make-film-site.py
node drive.js common.js,film1.js frames1 frames 0 1470
python3 audio1.py v1.wav
ffmpeg -framerate 30 -i frames1/%05d.jpg -i v1.wav -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest ../snow-way-wild-regina.mp4
```

Video 2 is the same with `film2.js`, 528 frames and `audio2.py`. Split the frame range across several `drive.js` runs to go faster. Or ask Claude to do it.

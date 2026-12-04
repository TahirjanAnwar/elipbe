# Elipbe · ئېلىپبە

A small app that teaches children to read Uyghur (Arabic script), step by step.
It runs in the browser on phones, tablets and computers, works **offline**, and has an **update button**.

## For children

- **Letters (ھەرىپلەر)**: the 32 letters in 6 groups. The groups start with letters that make real words fast,
  so after group 1 a child can already read دادا. Every letter has a short lesson:
  1. **Listen**: the letter, a picture word, and the letter's shapes (alone, start, middle, end).
  2. **Trace**: draw the dotted letter with a finger.
  3. **Play**: a short game with the new letter.
  4. **Read**: words (or little syllables) made only of letters the child already knows.
  5. A **sticker** for the sticker book and stars.
- **Join & read (قوشۇپ ئوقۇش)**: 7 levels, from ئان and نا to short words, longer words and sentences.
  Read the card, then tap it to check (picture, Latin letters, meaning and the parent's voice).
  Tap the star on a card to add it to "My practice list".
- **Games (ئويۇنلار)**: pop the balloon, find the picture, first letter, build the word, join letters,
  and a 60-second speed round for children aged 9 and up.
- **Stickers (مۇكاپاتلار)**: one sticker for every letter learned, in alphabet order.

Children aged 9 and up get harder questions (look-alike letters, 4 choices) and can use Latin letters as a helper.
Letters and words that a child gets wrong come back more often.

## For parents

Hold the **Parents** gear button for a moment to open the parents' corner:

- **Language** of the app: English, Nederlands, Türkçe, العربية, ئۇيغۇرچە.
- **Children**: add, change, start over, delete.
- **Your voice**: the app comes with a parent's voice for the letter names, words, syllables, sentences
  and praise. You can record your own voice for any of them: on that device your recording is played instead.
  "Record the missing ones" goes through the ones that have no voice yet. Recordings stay on this device.
- **Voice file**: save all recordings to one file and load it on another phone or tablet.
- **Progress**: letters learned, stars, days in a row, and what to practise more.
- **Check for updates**: also on the start screen.

## Offline and updates

Open the app once with internet; after that it works without internet.
To put it on the home screen: on Android use **Install app** (or the browser menu → *Add to Home screen*),
on iPhone/iPad use **Share → Add to Home Screen**.

**Check for updates** asks the internet for `version.json`. When there is a newer version, the app downloads it
and restarts. Children's progress and recordings are kept.

To publish a new version:

1. Change the version number in `js/version.js`, `version.json` and `sw.js` (all three the same).
2. Run `node tools/check.mjs` (it checks the words, the texts, the version, the offline file list
   and the built-in voice).
3. Commit and push. The online copy is updated, and the apps on the phones find it with **Check for updates**.

To change the built-in voice: record in the app, save the voice file (Parents → **Save voice file**), then run
`node tools/voicepack.mjs <voice file>` (needs [ffmpeg](https://ffmpeg.org)) and publish a new version as above.
It keeps only the recordings the app uses and turns them into small MP3s in one file (about 3 MB).

## Run it on this computer

```
python tools/serve.py 8765
```

Then open http://localhost:8765.

## Files

- `index.html`, `css/app.css`: the page and its look.
- `js/data.js`: letters, teaching order, words, sentences, praise. **Please check the Uyghur words.**
- `js/i18n.js`: all texts in the 5 languages.
- `js/uy.js`: Uyghur script helpers (letter shapes, syllables, Latin letters, coloured pieces).
- `js/lesson.js`, `js/read.js`, `js/games.js`, `js/parent.js`, `js/app.js`: the screens.
- `js/update.js`, `sw.js`, `version.json`: offline use and the update button.
- `voices/`: the built-in voice: all recordings in one MP3 file, and `voices.json` (where each one is).
- `fonts/`: the Uyghur fonts. `icons/`: app icons (the white crescent and star of the Kök Bayraq).
- `tools/`: the check script, the voice pack builder, the icon maker (`make_icons.py`), the font fix
  (`fontjoiners.py`) and a small test server.

## Credits

- Reading method (join a vowel and a letter, then syllables, words and sentences) inspired by
  [Heriplerni Qoshup Oqush](https://github.com/tuprak100/Heriplerni_Qoshup_Oqush2) by tuprak100 (Apache-2.0).
  No pictures, sounds or code were copied from it.
- Fonts: UKIJ Tuz Qara, UKIJ Elipbe and UKIJ Elipbe Chekitlik by the Uyghur Computer Science Association (UKIJ),
  OFL-1.1 or LGPL-3. See `fonts/UKIJ-LICENSE.txt`. One change: an empty, zero-width glyph for the joiner
  characters, so that Safari keeps the letters of coloured words joined.
- Icons: shapes from [Tabler Icons](https://tabler.io/icons) (MIT).
- Voice: the recordings in `voices/` are the author's own voice, made for this app. Please do not reuse them
  anywhere else.

Everything stays on the device: no accounts, no tracking, no ads.

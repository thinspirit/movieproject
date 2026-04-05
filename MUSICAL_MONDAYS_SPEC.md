# Musical Mondays — Project Spec (v2)

## Overview

A single-page static website displaying a curated viewing order of 58 movie musicals with TMDB posters, synopses, IMDb links, and a watched/unwatched tracker. Personal project inspired by the Too Many Tabs podcast.

**Key change from v1:** Films are NOT ordered chronologically. They're sequenced like a DJ set — each film connects to the next by theme, style, contrast, or direct influence. Eras are deliberately mixed to maintain momentum.

---

## Curated Viewing Order

The ordering principle: every transition has a reason. Sometimes it's shared theme, sometimes it's deliberate contrast, sometimes one film directly influenced or responds to another. Connection notes explain the logic so the viewer understands *why* this one comes next.

Films are grouped into loose thematic "blocks" of 2-4 films, but the blocks flow into each other — there are no hard section breaks in the UI. The block labels below are for organizational reference only.

### The Full Sequence (58 films)

| # | Title | Year | IMDb ID | Connection to Next |
|---|-------|------|---------|--------------------|
| | **— Block: "The Other Side of Oz"** | | | |
| 1 | The Wizard of Oz | 1939 | tt0032138 | → The story you know. Now see Oz from the witches' side. |
| 2 | Wicked | 2024 | tt1262426 | → Another outsider who doesn't fit in — but punk, queer, and raw. |
| 3 | Hedwig and the Angry Inch | 2001 | tt0248845 | → Stay in the queer outsider lane. The midnight movie that started it all. |
| | **— Block: "Rebels & Misfits"** | | | |
| 4 | The Rocky Horror Picture Show | 1975 | tt0073629 | → Same era, but the mainstream teen mirror image. 50s nostalgia. |
| 5 | Grease | 1978 | tt0077631 | → Another outsider dances her way in — but with civil rights teeth. |
| 6 | Hairspray | 2007 | tt0427327 | → Stays in the Motown era. Race, fame, and the cost of the spotlight. |
| | **— Block: "The Price of Fame"** | | | |
| 7 | Dreamgirls | 2006 | tt0443706 | → Another music industry story. Prince at his peak. |
| 8 | Purple Rain | 1984 | tt0087957 | → Music industry tragedy. What fame takes from you. |
| 9 | A Star Is Born | 2018 | tt1517451 | → Dreams vs. love in showbiz — a direct love letter to classic Hollywood. |
| 10 | La La Land | 2016 | tt3783958 | → THE classic Hollywood musical that La La Land is referencing. |
| | **— Block: "Golden Age Hollywood"** | | | |
| 11 | Singin' in the Rain | 1952 | tt0045152 | → Same era, same theme — a showbiz comeback story. |
| 12 | The Band Wagon | 1953 | tt0045537 | → Gene Kelly again. Paris. Art. Romance. The 17-minute ballet. |
| 13 | An American in Paris | 1951 | tt0043278 | → Another French musical — entirely sung. Directly influenced La La Land. |
| 14 | The Umbrellas of Cherbourg | 1964 | tt0058450 | → Paris again. Love. Death. Baz Luhrmann turns it to 11. |
| | **— Block: "Love in Dangerous Times"** | | | |
| 15 | Moulin Rouge! | 2001 | tt0203009 | → Another nightclub musical — but the darkness creeping in is Nazism. |
| 16 | Cabaret | 1972 | tt0068327 | → Nazism again, but from the family fleeing it. |
| 17 | The Sound of Music | 1965 | tt0059742 | → Another community under threat of persecution. Tradition vs. change. |
| 18 | Fiddler on the Roof | 1971 | tt0067093 | → Culture clash, a strong-willed outsider arrives. |
| | **— Block: "Transformation & Class"** | | | |
| 19 | The King and I | 1956 | tt0049408 | → Another transformation/education story. Class, identity, language. |
| 20 | My Fair Lady | 1964 | tt0058385 | → Same Pygmalion DNA. Belle Époque Paris. |
| 21 | Gigi | 1958 | tt0051658 | → Victorian England, class, an orphan looking for belonging. |
| 22 | Oliver! | 1968 | tt0063385 | → Another orphan musical! Depression-era optimism. |
| | **— Block: "Orphans & Impresarios"** | | | |
| 23 | Annie | 1982 | tt0083564 | → Rags to riches, spectacle, found family. A showman sells wonder. |
| 24 | The Greatest Showman | 2017 | tt1485796 | → Another magical impresario and the children who visit his factory. |
| 25 | Willy Wonka & the Chocolate Factory | 1971 | tt0067992 | → The prequel. See how they compare. |
| 26 | Wonka | 2023 | tt6166392 | → Fairy tales deconstructed. What happens after "happily ever after." |
| | **— Block: "Into the Dark"** | | | |
| 27 | Into the Woods | 2014 | tt2180411 | → Another dark fairy tale. Genre-bending stop-motion. |
| 28 | The Nightmare Before Christmas | 1993 | tt0107688 | → Dark comedy. Motown meets B-movie horror. A plant that sings. |
| 29 | Little Shop of Horrors | 1986 | tt0091419 | → The darkest musical on the list. Murder and meat pies. Sondheim. |
| 30 | Sweeney Todd | 2007 | tt0408236 | → Another obsessive figure lurking in the dark. Gothic romance. |
| 31 | The Phantom of the Opera | 2004 | tt0293508 | → Björk. Lars von Trier. The anti-musical. Devastating. |
| 32 | Dancer in the Dark | 2000 | tt0168629 | → Another genre-defying, divisive musical thriller. Stay uncomfortable. |
| | **— Block: "Auteur Musicals"** | | | |
| 33 | Emilia Pérez | 2024 | tt20221436 | → Sparks + Leos Carax. Completely unhinged. |
| 34 | Annette | 2021 | tt6217926 | → The auteur becomes the subject. Fosse's semi-autobiographical death trip. |
| 35 | All That Jazz | 1979 | tt0078754 | → NYC performing arts, chasing stardom. Same late-70s energy. |
| 36 | Fame | 1980 | tt0080716 | → Fosse's choreographic DNA lives on. Murder, jazz, and media circus. |
| | **— Block: "Showbiz Lives"** | | | |
| 37 | Chicago | 2002 | tt0299658 | → Another showbiz biography. Streisand's debut. A star is made. |
| 38 | Funny Girl | 1968 | tt0062994 | → Another real woman's rise and fall. Sung-through. Madonna as Eva. |
| 39 | Evita | 1996 | tt0116250 | → Fantasy biography. Elton John's emotional truth told through his songs. |
| 40 | Rocketman | 2019 | tt2066051 | → Another artist autobiography — Larson before Rent. Garfield gives everything. |
| | **— Block: "The Artists"** | | | |
| 41 | tick, tick... BOOM! | 2021 | tt8721424 | → The show Larson wrote. NYC, AIDS, bohemia. See it after his story. |
| 42 | Rent | 2005 | tt0294870 | → Miranda's NYC love letter. Community, identity, the next generation. |
| 43 | In the Heights | 2021 | tt1321510 | → NYC, gangs, identity. The original that started it all. |
| | **— Block: "New York Stories"** | | | |
| 44 | West Side Story | 1961 | tt0055614 | → Back to back. See what 60 years changes. |
| 45 | West Side Story (Spielberg) | 2021 | tt3581652 | → Another NYC story. Vietnam, counterculture, the draft. |
| 46 | Hair | 1979 | tt0079261 | → Rock opera. Revolution. Same countercultural energy. |
| | **— Block: "Rock Operas"** | | | |
| 47 | Jesus Christ Superstar | 1973 | tt0070239 | → The Who's rock opera. Peak 70s psychedelia. |
| 48 | Tommy | 1975 | tt0073812 | → After all that bombast, strip everything back. Two people, guitars, Dublin. |
| 49 | Once | 2007 | tt0907657 | → Simple Americana. The musical that codified the form. |
| | **— Block: "Americana"** | | | |
| 50 | Oklahoma! | 1955 | tt0048445 | → Frontier Americana. The barn-raising. |
| 51 | Seven Brides for Seven Brothers | 1954 | tt0047472 | → Small-town Americana. A con man charms a community. |
| 52 | The Music Man | 1962 | tt0056262 | → Americana. Family. Nostalgia for a simpler time. |
| 53 | Meet Me in St. Louis | 1944 | tt0037059 | → Three sailors in NYC. Pure Golden Age energy. |
| | **— Block: "The Grand Finale"** | | | |
| 54 | On the Town | 1949 | tt0041716 | → NYC hustlers and salvation. Brando tries to sing. |
| 55 | Guys and Dolls | 1955 | tt0048356 | → A magical visitor transforms a family. Warm and wonderful. |
| 56 | Mary Poppins | 1964 | tt0058331 | → Pure joy. ABBA. Greek island. The victory lap. |
| 57 | Mamma Mia! | 2008 | tt0795421 | → The grand emotional finale. Revolution, redemption, the full power of what musicals can do. |
| 58 | Les Misérables | 2012 | tt1707386 | (End of marathon) |

### New Films Added (not in v1)

| Title | Year | IMDb ID | Synopsis |
|-------|------|---------|----------|
| Rent | 2005 | tt0294870 | Struggling artists in NYC's East Village navigate love, loss, and the AIDS crisis — the film of Larson's landmark rock musical, warts and all. |
| Fiddler on the Roof | 1971 | tt0067093 | A Jewish milkman in Tsarist Russia tries to hold onto tradition as his daughters choose love over arrangement and pogroms loom. One of the great adaptations. |
| Guys and Dolls | 1955 | tt0048356 | Times Square gamblers, Salvation Army missionaries, and Marlon Brando attempting to sing — a classic screwball musical romance. |
| The Umbrellas of Cherbourg | 1964 | tt0058450 | A young couple in a French port town are separated by the Algerian War — every word is sung, every frame is candy-colored, and the ending is quietly devastating. Jacques Demy's masterpiece. |
| Hedwig and the Angry Inch | 2001 | tt0248845 | A genderqueer East German punk rocker tells her life story through a concert in a chain of failing restaurants. John Cameron Mitchell's indie triumph. |
| Dancer in the Dark | 2000 | tt0168629 | A Czech immigrant going blind in small-town Washington escapes into musical fantasies while the real world closes in. Björk + Lars von Trier = emotional annihilation. |
| Once | 2007 | tt0907657 | An Irish busker and a Czech immigrant connect through music over a few days in Dublin. Micro-budget, intimate, and completely disarming. Won the Oscar for Best Song. |
| Annette | 2021 | tt6217926 | A provocative comedian and an opera singer have a child with a remarkable gift — Leos Carax directs a Sparks-written rock opera that is completely, gloriously unhinged. |
| Tommy | 1975 | tt0073812 | The Who's deaf, dumb, and blind pinball wizard brought to screen by Ken Russell with Tina Turner, Elton John, and pure psychedelic chaos. |
| Purple Rain | 1984 | tt0087957 | Prince plays a version of himself — a Minneapolis musician battling his demons, his band, and a rival for the spotlight. The music transcends everything else. |

---

## Viewing Order Philosophy

**Why this order works:**

1. **Hooks early** — Wizard of Oz → Wicked is an immediate "oh, that's cool" pairing everyone can access
2. **Mixes eras constantly** — you never watch more than 2-3 films from the same era in a row
3. **Thematic throughlines** — each pair/cluster has a conversation (outsiders, showbiz cost, dark fairy tales, rock revolution, etc.)
4. **Contrast creates energy** — Cabaret → Sound of Music, Rocky Horror → Grease, Sweeney Todd → Dancer in the Dark
5. **Saves the Golden Age deep cuts** — Oklahoma, Meet Me in St. Louis, On the Town come late when you've built appreciation for the form
6. **Ends on a high** — Mamma Mia (pure joy) → Les Mis (emotional devastation). Mic drop.

**58 films = ~58 weeks = just over a year of Musical Mondays.**

---

## UI Changes from v1

### Replace Era Sections with Connection Flow

Instead of era headers ("The Golden Age", "The New Wave", etc.), the page should show:

- **Numbered sequence** — each film shows its position (#1, #2, etc.)
- **Connection notes** — between each film, a small italicized line explains why this film follows the previous one (pulled from the "Connection to Next" column above)
- **Optional: block labels** — the thematic block names ("The Other Side of Oz", "Rebels & Misfits", etc.) can appear as subtle section markers, but they're soft dividers not hard breaks

### "Up Next" Indicator

Based on the watched tracker state, highlight the next unwatched film in the sequence with a subtle gold border or "UP NEXT" badge. This gives the viewer a clear sense of where they are in the marathon.

### Progress feels different now

With thematic ordering, the progress bar isn't just "how far through history am I" — it's "how far through the journey am I." More satisfying.

---

## Data

### Complete Film List (58 films, curated order)

Each movie entry has these fields:

```json
{
  "position": 1,
  "title": "The Wizard of Oz",
  "year": 1939,
  "imdb_id": "tt0032138",
  "synopsis": "A Kansas girl swept to a magical land follows a yellow brick road...",
  "connection": "The story you know. Now see Oz from the witches' side."
}
```

The `connection` field is displayed between films as a transition note. The first film has no incoming connection. The last film has no outgoing connection.

### Synopses

All original 48 synopses from v1 are preserved (written in an editorial/opinionated voice — not dry plot summaries). The 10 new films have synopses listed in the "New Films Added" table above.

---

## TMDB Integration

Unchanged from v1. Build-time poster fetching.

**TMDB API Key:** store in `.env` — `TMDB_API_KEY=b183693ef436ef2ea94f3261084af635`

### Build Script

1. Reads movie data (all 58 films with IMDb IDs)
2. Calls TMDB Find endpoint per film: `GET https://api.themoviedb.org/3/find/{imdb_id}?api_key={KEY}&external_source=imdb_id`
3. Extracts `movie_results[0].poster_path`
4. Full poster URL: `https://image.tmdb.org/t/p/w342{poster_path}`
5. Caches to `posters.json`, bakes URLs into final HTML
6. Rate limit: batch 4 at a time, 200ms between batches

### Attribution

Include: *"This product uses the TMDB API but is not endorsed or certified by TMDB."*

---

## Design

Unchanged from v1 except for the section structure noted in "UI Changes."

### Aesthetic Direction

Dark cinematic theme — black/near-black background with gold accents.

### Typography

- **Display/Titles:** Playfair Display (serif, 900/700)
- **Body/Synopsis:** Source Sans 3 (300)
- **Monospace/Meta:** JetBrains Mono (300)

### Color Palette

```css
--gold: #d4a843;
--gold-dim: #b8922e;
--gold-bright: #f0d060;
--bg: #0a0a0f;
--bg-card: #12121a;
--text: #e8e4dc;
--text-dim: #8a8578;
--text-synopsis: #b5b0a5;
```

### Layout

- **Movie rows:** CSS grid — `[poster 100px] [content 1fr] [check button 32px]`
- **Connection notes:** Between rows, italicized, small text, gold-dim color, with a subtle connecting line or arrow
- **"Up Next" badge:** Gold border or label on the next unwatched film
- **Film grain overlay, progress bar, watched dimming** — all preserved from v1

---

## Watched Tracker

Unchanged from v1. localStorage, circle buttons, progress bar.

- Key: `musicals-watched`
- Value: JSON object mapping IMDb IDs to `true`

---

## File Structure

```
musical-mondays/
├── .env                    # TMDB_API_KEY=b183693ef436ef2ea94f3261084af635
├── build.js                # Fetches poster URLs, generates site
├── movies.json             # The 58 films with all metadata (source of truth)
├── posters.json            # Cached poster paths (build output)
├── index.html              # Final single-page output
├── package.json
└── README.md
```

### CLI

```bash
node build.js              # Build (uses poster cache if available)
node build.js --cached     # Force use cache only
node build.js --fresh      # Re-fetch all posters from TMDB
```

---

## IMPORTANT: File Handling Rule

**NEVER DELETE FILES ANYWHERE. ONLY EVER MOVE FILES INTO A FOLDER TITLED `CLAUDE_TRASH`. User will delete manually.**

---

## Out of Scope (for now)

- User accounts or cloud sync
- Ratings or review notes per film
- Sorting/filtering (the curated order IS the point)
- Adding new films via UI (edit movies.json)
- Any backend or database
- Shuffle mode (defeats the purpose of the curated order)

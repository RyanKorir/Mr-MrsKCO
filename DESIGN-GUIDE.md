# Design guide – fonts and themes (Mr & Miss Kericho 2027)

## Fonts in use
| Role | Font | Why |
|---|---|---|
| Headings, buttons, logo text | **Cinzel** | Classical capitals, close to the poster lettering |
| Taglines and quotes | **Cormorant Garamond Italic** | Refined, narrow, reads elegantly on one line on a phone |
| Body text and forms | **Montserrat** | Clean and readable at small sizes |

## Rules
- Use at most 3 font families. Script fonts are for rare accents only (never body text or forms).
- Scale text with `clamp()` so one line stays on one line on phones (example: tagline uses `clamp(0.85rem, 4.3vw, 1.6rem)`).
- Keep body text at 16px or larger on forms. Check contrast (gold on black passes; gold on emerald needs a check).

## Alternatives that suit fashion and luxury
- Headings: Playfair Display, Bodoni Moda, Libre Bodoni (sharp, magazine style).
- Taglines: Cormorant (non-Garamond), Instrument Serif.
- Body: Jost, Lato, Inter, DM Sans.
- Script accents (sparingly): Great Vibes, Petit Formal Script.
- Pairings often used for fashion and luxury: Playfair Display + Montserrat or Inter; Cormorant + Montserrat; Bodoni Moda + Jost; Cinzel + Josefin Sans.

## Themes by situation
| Situation | Look |
|---|---|
| **Registration (now)** | Emerald, black and gold. One strong gold button. Calm, lots of space, contact details on every page. |
| **Voting** | Same base, higher contrast. Big clear Vote buttons, visible countdown per category, clear "you voted" state. |
| **Results and Grand Finale** | Black with gold spotlight accents. Large type for winners, simple rank bars. |
| **Fashion Week** | Editorial: black and white with an emerald accent, Bodoni or Playfair headings, Jost body. |
| **Print, PDF and exports** | White background, dark text, emerald accents (charts already use this). |
| **Festive or seasonal touches** | Keep emerald/gold. Add a small banner or accent only. Do not change the whole palette. |

Sources: general web design guidance on fashion and luxury font pairings; adapt with judgement.

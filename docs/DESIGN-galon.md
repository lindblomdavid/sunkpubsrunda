# Alternativ design: Galon

Gjord med Impeccable-riktlinjerna (läge: Operate, mobil först).

## Världen

Galonsoffan, de nikotingula väggarna och prislappen i fönstret. Ytan är vinröd galon med gles kapitonnering. Allt man läser eller fyller i ligger på nikotingult papper, som en meny i plastficka. Den gula stjärnformade prislappen är signaturen och bär bara siffror: hur många som valt, och stoppnumret i rundan.

Scenen som avgör mörkt: sju personer med mobilen i handen, sista gången i en skum lokal när rundan avslöjas.

## Färg (OKLCH, se `styles/sunk.css`)

| Roll | Variabel | Används till |
|---|---|---|
| Galon | `--galon`, `--galon-ljus`, `--galon-djup`, `--galon-kant` | Bakgrund, linjer |
| Nikotin | `--nikotin`, `--nikotin-dov` | Text på galon, pappersytor |
| Skylt | `--skylt` | Primär knapp, prislapp, länkar, fokusring |
| Bläck | `--black`, `--black-dov` | Text på papper |
| Filt | `--filt`, `--filt-djup` | Klart och inlåst |
| Fel | `--fel` | Fel, bara på pappersytor |

## Typografi

- Rubriker och haknamn: Caprasimo (pizzeriaskyltens feta 70-talsantikva).
- Allt annat: Familjen Grotesk, 17 px bas.
- Båda ligger i `public/fonts/` (SIL OFL) och laddas från `styles/sunk.css`.

## Rörelse

En enda regisserad stund: avslöjandet, där stoppen landar i tur och ordning och prislappen stämplas på. Fel ruskar till en gång. Allt stängs av vid `prefers-reduced-motion`.

## Så kopplas det in

1. Importera `styles/sunk.css` en gång i rotlayouten och sätt `<html lang="sv">`.
2. Använd komponenterna från `components/ui`. De har ingen logik, hämtar inget och tar bara props och callbacks.

| Skärm | Komponent | Viktiga props |
|---|---|---|
| Ram | `Skal` | `datum?`, `fot?` |
| Välj namn | `NamnValjare` | `deltagare: {namn, klar?}[]`, `onValj(namn)` |
| Ange eller byt hak | `HakFormular` | `namn`, `start?`, `fel?: "upptaget" \| "utanfor" \| "okant"`, `skickar?`, `onSkicka({hak, adress})`, `onBytNamn?` |
| Inlåst, väntar | `MittHak` | `namn`, `hak`, `adress`, `antalKlara`, `antalTotalt`, `onAndra?`, `onBytNamn?` |
| Avslöja (den som håller i rundan) | `Avsloja` | `antalKlara`, `antalTotalt`, `skickar?`, `onAvsloja()` |
| Rundan | `Runda` | `stopp: {hak, adress, vem, kartUrl?}[]`, `rundUrl?` |

`fel="upptaget"` visar bara "Upptaget, välj ett annat." och säger aldrig vem. `Runda` bygger Google Maps-länkar själv om `kartUrl` och `rundUrl` saknas.

## Regler

- Inga emojier som ikoner. Ikonerna finns i `components/ui/ikoner.tsx`.
- Prislappen bär siffror, inget annat.
- Fält och löptext ligger alltid på papper, aldrig direkt på galon.

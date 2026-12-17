# Sunkpubsrundan

En liten webbapp för aktieklubbens sunkpubsrunda i Västerås fredag 18 december 2026. Alla sju tecknar varsitt sunkhak i hemlighet. Ingen ser vad de andra har valt förrän listan avslöjas, och två personer kan inte välja samma ställe.

Next.js (App Router, TypeScript), Upstash Redis, redo för Vercel.

## Så funkar det

1. **Teckna** (`/teckna`): välj ditt namn ur listan, hitta på en fyrsiffrig kod, skriv hakets namn och adress.
2. Servern slår upp adressen (Nominatim/OpenStreetMap) och kontrollerar att den ligger i **Västerås kommun** (Skultuna, Tillberga, Barkarö, Dingtuna, Irsta, Hökåsen, Önsta-Gryta med flera räknas).
3. Servern kollar om haket redan är taget. Är det det får du bara svaret **"Upptaget – välj ett annat hak"**. Aldrig vem, aldrig vilket.
4. **Listan** (`/`) visar vilka som har tecknat (bock), men inte vad.
5. Du kan byta hak med samma kod ända fram till avslöjandet.
6. **Styrelserummet** (`/admin`): med PIN-koden trycker någon på **Avslöja listan**. Då låses alla teckningar och alla ser haken, vem som valde vad, Google Maps-länkar och en föreslagen gångordning.

I styrelserummet kan man också öppna handeln igen, stryka en enskild teckning (till exempel om någon glömt sin kod) och nollställa allt. Styrelserummet visar aldrig haken före avslöjandet, så den som har PIN-koden kan vara med och leka.

### När räknas två hak som samma?

Allt avgörs på servern. Ett nytt hak nekas om något av följande stämmer mot ett redan tecknat:

- samma objekt i OpenStreetMap
- samma gata och gatunummer
- mindre än cirka 40 meter ifrån
- samma namn efter tvätt (gemener, utan å/ä/ö-prickar och skiljetecken, utan ord som "pub", "bar", "krog", "the"; ett enstaka stavfel förlåts)
- valfritt: Claude bedömer att det är samma ställe (bara om `ANTHROPIC_API_KEY` är satt)

Kontrollen och sparandet sker under ett lås i Redis (`SET NX` med utgångstid), så två som skickar in samma hak i exakt samma ögonblick kan inte båda vinna.

Om karttjänsten inte svarar sparas ingenting, och användaren får ett tydligt felmeddelande.

### Gångordning

Rundan börjar på haket längst från Stora Torget och går sedan alltid till närmaste kvarvarande hak. Avstånden är fågelvägen gånger 1,3 och ska läsas som ungefärliga.

## Driftsätt på Vercel

1. Lägg upp koden i ett GitHub-repo.
2. Gå till [vercel.com/new](https://vercel.com/new) och **importera repot**. Standardinställningarna för Next.js duger.
3. Öppna projektet i Vercel, gå till **Storage** (eller Marketplace) och lägg till **Upstash Redis**. Koppla databasen till projektet. Då sätts `KV_REST_API_URL` och `KV_REST_API_TOKEN` (eller `UPSTASH_REDIS_REST_URL` och `UPSTASH_REDIS_REST_TOKEN`) automatiskt. Appen förstår båda paren.
4. Under **Settings → Environment Variables**, lägg till:
   - `ADMIN_PIN`: PIN-koden till styrelserummet. Obligatorisk.
   - `ANTHROPIC_API_KEY`: valfri. Slår på AI-kontrollen av dubbletter.
5. Gör en ny deploy (**Deployments → Redeploy**) så att variablerna börjar gälla.
6. Skicka länken till klubben.

Utan Redis startar appen ändå, men lagrar då bara i minnet. Det fungerar inte på Vercel: datan försvinner och låset gäller inte mellan instanser. Servern loggar en tydlig varning om det.

## Miljövariabler

| Variabel | Behövs | Vad den gör |
| --- | --- | --- |
| `ADMIN_PIN` | Ja | PIN till `/admin` |
| `KV_REST_API_URL` + `KV_REST_API_TOKEN` | Ja, i drift | Upstash Redis (sätts av Vercel) |
| `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` | Alternativ till ovan | Samma sak, andra namn |
| `ANTHROPIC_API_KEY` | Nej | AI-kontroll av dubbletter (modell `claude-sonnet-5-5`) |
| `GEOCODER=mock` | Nej, bara lokalt | Inbyggd liten adresstabell i stället för Nominatim |

## Köra lokalt

```bash
npm install
cp .env.example .env.local   # sätt minst ADMIN_PIN
npm run dev
```

Utan Redis-variabler sparas allt i `.data/sunkhak-store.json`.

Vill du testa utan nät, sätt `GEOCODER=mock`. Då finns bara de här adresserna: Stora Gatan 1, 3 och 40, Vasagatan 12, Kopparbergsvägen 10, Sigurdsgatan 9, Pilgatan 33, Kungsgatan 2, Bruksgatan 8 (Skultuna), Tillbergavägen 2 (Tillberga) samt Götgatan 10 och Drottninggatan 5 i Stockholm (utanför kommunen). En adress som innehåller ordet "nätverksfel" låtsas att karttjänsten ligger nere.

## Bra att veta

- **Koden är ett lätt skydd, inget banklås.** Fyra siffror, hashade på servern. Efter åtta felaktiga försök spärras personen i tio minuter.
- **Den som gissar kan lista ut vilka hak som är tagna** genom att pröva att teckna dem. Det följer av regeln att dubbletter ska nekas. Appen avslöjar ändå aldrig vem som tog haket.
- **Skriv gatunummer.** Hittar karttjänsten bara gatan jämförs haket på namn och på den adress du skrev, inte på avstånd.
- Telefonen minns ditt eget val (lokalt i webbläsaren) så att du kan se det på listan. Det skickas ingenstans.
- Nominatim tillåter ungefär en förfrågan per sekund. För sju personer är det ingen fara.

## Struktur

```
app/            sidor (/, /teckna, /admin) och API (/api/state, /api/register, /api/admin)
components/     Board, RegisterForm, AdminPanel, Masthead, Icons
lib/            state (regler), store (Redis/minne + lås), geocode, duplicates, ai, route
PRODUCT.md      vad appen är till för
DESIGN.md       formspråket
```

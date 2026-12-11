# MB.it BI · Full cycle

Dashboard BI statica (un solo `index.html`) collegabile a **Firebase Firestore**.
Viste: Overview, Depositi, VIP, Retention, Trend & Proiezioni, Player. Ogni vista ha un indirizzo diretto (`#overview`, `#depositi`, `#vip`, `#retention`, `#trend`, `#player-VIP-09934`).

- Senza configurazione Firebase mostra i **dati fittizi** di esempio (badge giallo "Dati fittizi").
- Con Firebase configurato legge i dati da Firestore **in tempo reale**: ogni modifica a un documento aggiorna la pagina senza ricaricarla (badge verde "Firebase").

## Collegare Firebase (progetto già creato)

**Modo rapido, senza installare niente:** apri `setup.html` sul sito (es. `https://alecos79.github.io/mbit-bi-dashboard/setup.html`) e segui i 4 passaggi. In alternativa, la procedura manuale qui sotto.

### 1. Attiva Firestore
Console Firebase → **Build → Firestore Database → Crea database** (modalità produzione, regione `eur3` o `europe-west`).

### 2. Pubblica le regole
Firestore → **Regole** → incolla il contenuto di [`firestore.rules`](firestore.rules) → **Pubblica**.
La pagina può solo leggere `bi/*` e `players/*`; nessuno può scrivere dal browser.

### 3. Registra l'app web e copia la configurazione
Impostazioni progetto (ingranaggio) → **Le tue app → Aggiungi app → Web** → copia l'oggetto `firebaseConfig` dentro [`firebase-config.js`](firebase-config.js).
Questi valori non sono segreti (identificano il progetto); la protezione è nelle regole.

### 4. Carica i dati di esempio
Impostazioni progetto → **Account di servizio → Genera nuova chiave privata** → salva il file come `seed/service-account.json` (**non va mai caricato su GitHub**, è già escluso da `.gitignore`).

```bash
cd seed
npm install
node seed.mjs                       # carica sample-data.json
node seed.mjs ./service-account.json ./miei-dati.json   # oppure un file tuo
```

Apri il sito: il badge diventa **Firebase** e i numeri arrivano da Firestore. Prova a cambiare un valore dalla console di Firestore: la dashboard si aggiorna da sola.

## Struttura dei dati

| Documento | Contenuto |
|---|---|
| `bi/overview` | `kpi[]`, `ora.{ggr,dep,ftd}` (24 valori orari `oggi`, `settScorsa`, `forecast`, `budget`), `funnel[]`, `canali[]`, `alert[]` |
| `bi/depositi` | `kpi[]`, `metodi[]`, `ftdVsRicorrenti[]`, `heatmap.{Lun..Dom}` (12 fasce di 2 ore), `notaHeatmap` |
| `bi/vip` | `kpi[]`, `lorenz[{x,y}]`, `settimane[{sett,attivi,rischio,persi}]`, `player[]`, `contattare[]` |
| `bi/retention` | `kpi[]`, `coorti[{sett,ftd,valori[D1,D7,D14,D30,D60]}]`, `curve[{canale,punti[{d,v}]}]`, `ltv[]` |
| `bi/trend` | `kpi[]`, `storico[{data,v}]`, `forecast[{data,mediana,min,max}]`, `budgetGiornaliero`, `stagionalita[]`, `simulatore`, `eventi[]` |
| `players/{id}` | `badge[]`, `rischio`, `kpi[]`, `settimane[{sett,depositi,prelievi}]`, `profilo[]`, `timeline[{data,tipo,testo}]`, `prodotti[]` |

Ogni KPI: `{label, valore, delta, nota, tono?, valoreTono?}` — `tono`/`valoreTono` = `pos` | `neg` | `warn`.
Ogni documento ha `aggiornato` (data ISO), mostrato nel badge "Live · aggiornato".
L'esempio completo è in [`seed/sample-data.json`](seed/sample-data.json). Firestore non accetta array dentro array, per questo le righe sono oggetti.

Per i dati reali un processo lato server (ETL da Kafka/Exalogic, postback Affilka, costi media) deve scrivere questi documenti con l'Admin SDK, come fa `seed/seed.mjs`.

## Accesso

La dashboard chiede il login (Firebase Authentication, Email/password).
Dalla schermata iniziale si può **accedere** o **creare un account**; c'è anche "Password dimenticata?".
Le regole di Firestore ([`firestore.rules`](firestore.rules)) fanno leggere i dati solo alle email autorizzate:
chi crea un account con un'altra email entra ma vede solo i dati di esempio.
Per autorizzare una persona: aggiungi la sua email nella lista di `firestore.rules` e ripubblica le regole in Console Firebase → Firestore → Regole.

Se Firestore è vuoto, dopo il login nella barra laterale compare **"Carica dati di esempio in Firestore"**.

## Pubblicazione

GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root.

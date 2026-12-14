# HYROX TV · Active
(AI sloppato)

Schermo delle rotazioni per le lezioni HYROX: NestJS (server e timer), Angular
(TV, telecomando, rubrica), nginx, tutto con Docker Compose.

## Avvio

```bash
cp .env.example .env      # cambia il PIN
docker compose up -d --build
```

| Dispositivo | Indirizzo |
|---|---|
| TV (mini PC) | `http://<IP-del-mini-PC>:8080/tv` |
| Telefono dell'istruttore | `http://<IP-del-mini-PC>:8080/telecomando` |
| Rubrica | `http://<IP-del-mini-PC>:8080/rubrica` |

Usa l'indirizzo IP anche sul mini PC: così la TV in attesa mostra l'indirizzo da
aprire sul telefono. Telefono e mini PC devono stare sulla stessa rete Wi-Fi.
Conviene assegnare al mini PC un IP fisso dal router.

PIN predefinito: **1234** (variabile `REMOTE_PIN`).

## Prima lezione

1. Rubrica: inserisci gli allievi, oppure "Carica nomi di prova" (poi eliminabili tutti insieme).
2. Telecomando: preset → Segna i presenti → Prepara gruppi → **AVVIA**.
3. Le volte successive: "Come l'ultima volta" → Prepara gruppi → AVVIA.

I gruppi seguono l'ordine in cui tocchi i nomi (c'è "Mescola gruppi" prima dell'avvio).

## Mini PC in sala

Browser a tutto schermo, con i bip attivi senza dover cliccare:

```bash
chromium --kiosk --autoplay-policy=no-user-gesture-required http://<IP>:8080/tv
```

Senza quell'opzione basta un clic su "Attiva i bip". Disattiva sospensione e
salvaschermo nel sistema operativo. Docker deve partire all'accensione
(i container ripartono da soli).

## Come si comporta

- Il timer sta sul server: se il telefono si blocca o perde rete, non cambia nulla.
- La TV calcola il conto alla rovescia in proprio: se perde il collegamento continua,
  e si riallinea quando torna. I comandi dati nel frattempo arrivano alla riconnessione.
- Se il server si riavvia, la lezione riprende dal tempo reale trascorso.
- Negli ultimi 30 secondi di lavoro ogni stazione mostra la prossima destinazione.
- Bip: fine lavoro (tre bassi), 10 secondi alla fine del cambio (due), conto 3-2-1, ripartenza (lungo acuto).
- Nomi in TV: nome o nome breve; l'iniziale del cognome solo tra omonimi presenti.
- Gruppi: con un numero dispari a coppie si fa un terzetto; "da 4" usa gruppi da 4 e da 3.
- Stazioni e rotazioni: di norma una per gruppo, modificabili con "Stazioni e giri"
  (con molti gruppi la lezione si allunga: 26 a coppie fanno 13 rotazioni, 78 minuti).

## Dati e sicurezza

Rubrica e lezione sono in `state.json` nel volume `hyrox-tv_hyrox-data`.

```bash
docker compose cp backend:/data/state.json ./backup.json
```

Pensata per la rete locale: viaggia in HTTP, **non esporla su internet**.
La pagina della TV è leggibile da chiunque sia sulla rete e mostra solo i nomi brevi;
rubrica e comandi richiedono il PIN.

## Sviluppo senza Docker

Serve Node 22.22.3 o successivo.

```bash
cd backend && npm ci && npm run build && npm run start:prod   # :3000
cd frontend && npm ci && npm start                            # :4200, /api inoltrate a :3000
cd backend && npm test && npm run test:e2e
```

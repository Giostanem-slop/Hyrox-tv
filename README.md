# HYROX TV · Active

Schermo delle rotazioni per le lezioni HYROX: NestJS (server e timer), Angular
(TV, telecomando, rubrica, esercizi), PostgreSQL, nginx, tutto con Docker Compose.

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
| Esercizi | `http://<IP-del-mini-PC>:8080/esercizi` |
| Adminer (database) | `http://<IP-del-mini-PC>:8082` |

Usa l'indirizzo IP anche sul mini PC: così la TV in attesa mostra l'indirizzo da
aprire sul telefono. Telefono e mini PC devono stare sulla stessa rete Wi-Fi.
Conviene assegnare al mini PC un IP fisso dal router.

PIN predefinito: **1234** (variabile `REMOTE_PIN`).

## Prima lezione

1. Rubrica: inserisci gli allievi, oppure "Carica nomi di prova" (poi eliminabili tutti insieme).
   Per ciascuno puoi spuntare "Presente di default": verrà preselezionato alla
   preparazione della lezione.
2. Esercizi: modifica, aggiungi o riordina gli esercizi predefiniti (tabella HYROX).
3. Telecomando: preset → Segna i presenti → Prepara gruppi → **AVVIA**.
4. Le volte successive: "Come l'ultima volta" → Prepara gruppi → AVVIA.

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

Tutto è in PostgreSQL nel volume `hyrox-tv_hyrox-db`: allievi, esercizi, lezione
corrente e ultimo setup. Il backend non usa più file JSON.

Lo schema e gli esercizi predefiniti stanno in `backend/sql/init.sql`: il backend
lo esegue automaticamente all'avvio (è idempotente, quindi non sovrascrive le
modifiche fatte dall'interfaccia).

```bash
# backup completo
docker compose exec -T db pg_dump -U hyrox hyrox > backup.sql
# ripristino
docker compose exec -T db psql -U hyrox hyrox < backup.sql
```

Credenziali predefinite (da `.env`): `hyrox` / `hyrox` / database `hyrox`.
Cambiale in `.env` prima dell'uso se il dispositivo è condiviso.

Per gestire il database dal browser c'è **Adminer** su `http://<IP>:8082`
(variabile `ADMINER_PORT`). È l'equivalente di phpMyAdmin per PostgreSQL, che
invece supporta solo MySQL/MariaDB.

Link utile con driver, server, utente e database già compilati (se non hai
cambiato i valori di default):

```text
http://<IP>:8082/?pgsql=1&username=hyrox&db=hyrox
```

Manca solo la password, presa da `.env`. Anche Adminer può modificare o
cancellare i dati: tienilo sulla rete locale.

Pensata per la rete locale: viaggia in HTTP, **non esporla su internet**.
La pagina della TV è leggibile da chiunque sia sulla rete e mostra solo i nomi brevi;
rubrica e comandi richiedono il PIN.

## Sviluppo senza Docker

Serve Node 22.22.3 o successivo.

Servono anche PostgreSQL locale (o `DATABASE_URL` che punta a un'istanza raggiungibile).
Senza `DATABASE_URL` il backend usa una modalità in-memory solo per test rapidi.

```bash
cd backend && npm ci && npm run build && npm run start:prod   # :3000
cd frontend && npm ci && npm start                            # :4200, /api inoltrate a :3000
cd backend && npm test && npm run test:e2e
```

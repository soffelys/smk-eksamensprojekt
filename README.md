# SMK Eksamensprojekt

Semesterprojekt, Webudvikling PBA 1. semester. Wayfinding-app til Statens Museum for Kunst.

- **frontend/** – Vue 3, Vue Router, Pinia og Leaflet (kort)
- **backend/** – Node.js + Express
- **backend/database/** – MySQL-database

## Kør projektet

### 1. Database (kun første gang)
1. Åbn MySQL Workbench og kør `backend/database/smk-guide.sql`.
2. Kør derefter `backend/database/procedure-og-trigger.sql`.
3. Kopiér `backend/.env.example` og kald kopien `.env`. Skriv dit eget MySQL-kodeord i den.

### 2. Backend (i en terminal)
```
cd backend
npm install
npm run dev
```
Serveren kører på http://localhost:3000

### 3. Frontend (i en ny terminal)
```
cd frontend
npm install
npm run dev
```
Åbn http://localhost:5173

## Sider
- `/` – forside
- `/kort` – kort over museet udenfor
- `/kort/museum` – kort over rummene. Tryk på et rum for at se værkerne
- `/kort/museum/101` – samme kort, hvor rum 101 er vist som "Du er her" (bruges af QR-koderne)
- `/scan` – QR-scanner
- `/admin` – tilføj, ret og slet værker og kunstnere

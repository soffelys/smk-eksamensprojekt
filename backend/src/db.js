// Forbindelsen til MySQL-databasen.
// Kodeordet står i .env-filen (som ikke kommer på GitHub), så hver i gruppen kan bruge sit eget.
import mysql from 'mysql2/promise'
import 'dotenv/config'

// En "pool" holder et par forbindelser åbne, så vi ikke skal forbinde på ny ved hver forespørgsel
const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // Nye MySQL-versioner kræver det her for at logge ind. Det er kun okay, fordi databasen kører på vores egen computer
  allowPublicKeyRetrieval: true,
})

export default db

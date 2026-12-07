// Kodeordet står i .env, som ikke kommer på GitHub
import mysql from 'mysql2/promise'
import 'dotenv/config'

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // Kræves af nyere MySQL-versioner for at logge ind lokalt
  allowPublicKeyRetrieval: true,
})

export default db

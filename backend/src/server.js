import express from 'express'
import cors from 'cors'
import db from './db.js'

const app = express()
const PORT = 3000

app.use(cors())
app.use(express.json())

// Værker
// JOIN henter kunstnerens navn og rummets nummer
app.get('/api/artworks', async (req, res) => {
  const [artworks] = await db.query(`
    SELECT artworks.id, artworks.title, artworks.artwork_year,
           artworks.artist_id, artists.name AS artist,
           artworks.room_id, rooms.room_number AS room
    FROM artworks
    JOIN artists ON artworks.artist_id = artists.id
    JOIN rooms ON artworks.room_id = rooms.id
    ORDER BY rooms.room_number, artworks.title
  `)
  res.json(artworks)
})

// "?" sendes separat til MySQL, så man ikke kan sende SQL ind via formularen (SQL injection)
app.post('/api/artworks', async (req, res) => {
  const { title, artwork_year, artist_id, room_id } = req.body
  await db.query(
    'INSERT INTO artworks (title, artwork_year, artist_id, room_id) VALUES (?, ?, ?, ?)',
    [title, artwork_year, artist_id, room_id],
  )
  res.json({ message: 'Værket er oprettet' })
})

app.put('/api/artworks/:id', async (req, res) => {
  const { title, artwork_year, artist_id, room_id } = req.body
  await db.query(
    'UPDATE artworks SET title = ?, artwork_year = ?, artist_id = ?, room_id = ? WHERE id = ?',
    [title, artwork_year, artist_id, room_id, req.params.id],
  )
  res.json({ message: 'Værket er rettet' })
})

app.delete('/api/artworks/:id', async (req, res) => {
  await db.query('DELETE FROM artworks WHERE id = ?', [req.params.id])
  res.json({ message: 'Værket er slettet' })
})

// Kunstnere
app.get('/api/artists', async (req, res) => {
  const [artists] = await db.query('SELECT * FROM artists ORDER BY name')
  res.json(artists)
})

app.post('/api/artists', async (req, res) => {
  const { name } = req.body
  await db.query('INSERT INTO artists (name) VALUES (?)', [name])
  res.json({ message: 'Kunstneren er oprettet' })
})

app.put('/api/artists/:id', async (req, res) => {
  const { name } = req.body
  await db.query('UPDATE artists SET name = ? WHERE id = ?', [name, req.params.id])
  res.json({ message: 'Kunstneren er rettet' })
})

// En kunstner med værker må ikke slettes, ellers peger værkerne på en kunstner, der ikke findes
app.delete('/api/artists/:id', async (req, res) => {
  const [artworks] = await db.query('SELECT * FROM artworks WHERE artist_id = ?', [req.params.id])
  if (artworks.length > 0) {
    res.status(400).json({ message: 'Kunstneren har værker. Slet eller ret værkerne først.' })
    return
  }
  await db.query('DELETE FROM artists WHERE id = ?', [req.params.id])
  res.json({ message: 'Kunstneren er slettet' })
})

// Rum
app.get('/api/rooms', async (req, res) => {
  const [rooms] = await db.query('SELECT * FROM rooms ORDER BY room_number')
  res.json(rooms)
})

app.listen(PORT, () => {
  console.log(`Serveren kører på http://localhost:${PORT}`)
})

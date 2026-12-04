<template>
  <section class="admin-page">
    <h1>Admin</h1>

    <p v-if="error" class="error">{{ error }}</p>

    <!-- Formular: opret nyt værk, eller ret det værk, man har trykket "Ret" på -->
    <form ref="artworkForm" class="admin-form" @submit.prevent="saveArtwork">
      <h2>{{ editingArtworkId ? 'Ret værk' : 'Nyt værk' }}</h2>
      <label>
        Titel
        <input v-model="artworkForm.title" required />
      </label>
      <label>
        Kunstner
        <select v-model="artworkForm.artist_id" required>
          <option value="" disabled>Vælg kunstner</option>
          <option v-for="artist in artists" :key="artist.id" :value="artist.id">{{ artist.name }}</option>
        </select>
      </label>
      <label>
        År
        <input v-model="artworkForm.artwork_year" type="number" required />
      </label>
      <label>
        Rum
        <select v-model="artworkForm.room_id" required>
          <option value="" disabled>Vælg rum</option>
          <option v-for="room in rooms" :key="room.id" :value="room.id">
            {{ room.room_number }} (etage {{ room.level }})
          </option>
        </select>
      </label>
      <div class="buttons">
        <button type="submit" class="save-button">{{ editingArtworkId ? 'Gem ændringer' : 'Opret værk' }}</button>
        <button v-if="editingArtworkId" type="button" @click="resetArtworkForm">Annullér</button>
      </div>
    </form>

    <!-- Liste over alle værker -->
    <h2>Alle værker ({{ artworks.length }})</h2>
    <ul class="admin-list">
      <li v-for="artwork in artworks" :key="artwork.id">
        <div>
          <strong>{{ artwork.title }}</strong>
          <span>{{ artwork.artist }}, {{ artwork.artwork_year }}</span>
          <span class="room">Rum {{ artwork.room }}</span>
        </div>
        <div class="buttons">
          <button @click="editArtwork(artwork)">Ret</button>
          <button class="delete-button" @click="removeArtwork(artwork)">Slet</button>
        </div>
      </li>
    </ul>

    <!-- Formular: opret ny kunstner, eller ret den kunstner, man har trykket "Ret" på -->
    <form ref="artistForm" class="admin-form" @submit.prevent="saveArtist">
      <h2>{{ editingArtistId ? 'Ret kunstner' : 'Ny kunstner' }}</h2>
      <label>
        Navn
        <input v-model="artistName" required />
      </label>
      <div class="buttons">
        <button type="submit" class="save-button">{{ editingArtistId ? 'Gem ændringer' : 'Opret kunstner' }}</button>
        <button v-if="editingArtistId" type="button" @click="resetArtistForm">Annullér</button>
      </div>
    </form>

    <!-- Liste over alle kunstnere -->
    <h2>Alle kunstnere ({{ artists.length }})</h2>
    <ul class="admin-list">
      <li v-for="artist in artists" :key="artist.id">
        <strong>{{ artist.name }}</strong>
        <div class="buttons">
          <button @click="editArtist(artist)">Ret</button>
          <button class="delete-button" @click="removeArtist(artist)">Slet</button>
        </div>
      </li>
    </ul>
  </section>
</template>

<script>
import { mapState, mapActions } from 'pinia'
import { useMuseumStore } from '../stores/museum.js'

export default {
  name: 'AdminView',
  data() {
    return {
      artworkForm: { title: '', artwork_year: '', artist_id: '', room_id: '' },
      editingArtworkId: null, // id på det værk, der rettes – null betyder "nyt værk"
      artistName: '',
      editingArtistId: null,  // id på den kunstner, der rettes – null betyder "ny kunstner"
      error: '',
    }
  },
  computed: {
    // Henter listerne fra Pinia-storen, så de kan bruges i template som this.artworks osv.
    ...mapState(useMuseumStore, ['artworks', 'artists', 'rooms']),
  },
  async mounted() {
    try {
      await this.loadArtworks()
      await this.loadArtists()
      await this.loadRooms()
    } catch {
      this.error = 'Kunne ikke hente data. Kører serveren? (npm run dev i backend-mappen)'
    }
  },
  methods: {
    // Henter funktionerne fra Pinia-storen, så de kan kaldes som this.addArtwork() osv.
    ...mapActions(useMuseumStore, [
      'loadArtworks', 'addArtwork', 'updateArtwork', 'deleteArtwork',
      'loadArtists', 'addArtist', 'updateArtist', 'deleteArtist',
      'loadRooms',
    ]),

    // ===== Værker =====
    async saveArtwork() {
      if (this.editingArtworkId) {
        await this.updateArtwork(this.editingArtworkId, this.artworkForm)
      } else {
        await this.addArtwork(this.artworkForm)
      }
      this.resetArtworkForm()
    },
    // Fyld formularen med værket, så det kan rettes
    editArtwork(artwork) {
      this.editingArtworkId = artwork.id
      this.artworkForm = {
        title: artwork.title,
        artwork_year: artwork.artwork_year,
        artist_id: artwork.artist_id,
        room_id: artwork.room_id,
      }
      this.$refs.artworkForm.scrollIntoView({ behavior: 'smooth' })
    },
    removeArtwork(artwork) {
      if (confirm('Vil du slette "' + artwork.title + '"?')) {
        this.deleteArtwork(artwork.id)
      }
    },
    resetArtworkForm() {
      this.artworkForm = { title: '', artwork_year: '', artist_id: '', room_id: '' }
      this.editingArtworkId = null
    },

    // ===== Kunstnere =====
    async saveArtist() {
      if (this.editingArtistId) {
        await this.updateArtist(this.editingArtistId, this.artistName)
      } else {
        await this.addArtist(this.artistName)
      }
      this.resetArtistForm()
    },
    editArtist(artist) {
      this.editingArtistId = artist.id
      this.artistName = artist.name
      this.$refs.artistForm.scrollIntoView({ behavior: 'smooth' })
    },
    async removeArtist(artist) {
      if (!confirm('Vil du slette "' + artist.name + '"?')) return
      const message = await this.deleteArtist(artist.id)
      if (message) alert(message) // fx "Kunstneren har værker ..."
    },
    resetArtistForm() {
      this.artistName = ''
      this.editingArtistId = null
    },
  },
}
</script>

<style scoped>
.admin-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-top: 16px;
}

.admin-page h1,
.admin-page h2,
.admin-page p {
  margin: 0;
}

.admin-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: #f7f5f0;
}

label {
  display: flex;
  flex-direction: column;
  font-weight: 700;
}

input,
select,
button {
  padding: 10px;
  border: 2px solid var(--color-text);
  background: #fff;
  font: inherit;
}

input,
select {
  font-weight: 400;
}

.buttons {
  display: flex;
  gap: 8px;
}

.save-button {
  background: var(--color-text);
  color: #fff;
}

.delete-button {
  background: var(--color-red);
  border-color: var(--color-red);
  color: #fff;
}

.error {
  color: var(--color-red);
  font-weight: 700;
}

.admin-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.admin-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #ccc;
}

.admin-list span {
  display: block;
}

.room {
  font-size: 15px;
  font-weight: 700;
}
</style>

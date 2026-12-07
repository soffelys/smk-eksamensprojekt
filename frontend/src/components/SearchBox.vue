<template>
  <div class="search-box">
    <input v-model="text" type="search" class="search" placeholder="Søg efter værk eller rum" />

    <ul v-if="text" class="results">
      <li v-for="room in foundRooms" :key="'room' + room.id">
        <router-link :to="'/kort/museum?rum=' + room.room_number">
          <strong>Rum {{ room.room_number }}</strong>
          <span>Etage {{ room.level }}</span>
        </router-link>
      </li>
      <li v-for="artwork in foundArtworks" :key="artwork.id">
        <router-link :to="'/kort/museum?rum=' + artwork.room">
          <strong>{{ artwork.title }}</strong>
          <span>{{ artwork.artist }} · Rum {{ artwork.room }}</span>
        </router-link>
      </li>
      <li v-if="foundRooms.length === 0 && foundArtworks.length === 0" class="no-results">
        Ingen resultater
      </li>
    </ul>
  </div>
</template>

<script>
import { mapState, mapActions } from 'pinia'
import { useMuseumStore } from '../stores/museum.js'

export default {
  name: 'SearchBox',
  data() {
    return {
      text: '',
    }
  },
  computed: {
    ...mapState(useMuseumStore, ['artworks', 'rooms']),

    searchText() {
      return this.text.toLowerCase().trim()
    },
    foundArtworks() {
      return this.artworks.filter((artwork) => {
        return artwork.title.toLowerCase().includes(this.searchText) ||
          artwork.artist.toLowerCase().includes(this.searchText)
      })
    },
    // "10" finder 101, 102 ...
    foundRooms() {
      return this.rooms.filter((room) => room.room_number.toLowerCase().startsWith(this.searchText))
    },
  },
  // Søgningen virker bare ikke, hvis serveren ikke kører
  async mounted() {
    try {
      await this.loadArtworks()
      await this.loadRooms()
    } catch {
      console.log('Kunne ikke hente data til søgningen – kører serveren?')
    }
  },
  methods: {
    ...mapActions(useMuseumStore, ['loadArtworks', 'loadRooms']),
  },
}
</script>

<style scoped>
.search-box {
  display: flex;
  flex-direction: column;
}

.results {
  max-height: 40vh;
  overflow-y: auto;
  margin: 0;
  padding: 0;
  border: 3px solid var(--color-text);
  border-top: none;
  list-style: none;
  background: #fff;
}

.results a,
.no-results {
  display: flex;
  flex-direction: column;
  padding: 12px 16px;
  border-bottom: 1px solid #ddd;
  color: var(--color-text);
  text-decoration: none;
}

.results span {
  font-size: 16px;
  color: #555;
}
</style>

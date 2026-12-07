// Al kommunikation med backenden ligger her, så kortet og admin-siden deler de samme data
import { defineStore } from 'pinia'

const apiUrl = 'http://localhost:3000/api'

function sendJson(url, method, data) {
  return fetch(url, {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

export const useMuseumStore = defineStore('museum', {
  state() {
    return {
      artworks: [],
      artists: [],
      rooms: [],
    }
  },

  actions: {
    // Værker
    async loadArtworks() {
      const response = await fetch(apiUrl + '/artworks')
      this.artworks = await response.json()
    },
    async addArtwork(artwork) {
      await sendJson(apiUrl + '/artworks', 'POST', artwork)
      await this.loadArtworks()
    },
    async updateArtwork(id, artwork) {
      await sendJson(apiUrl + '/artworks/' + id, 'PUT', artwork)
      await this.loadArtworks()
    },
    async deleteArtwork(id) {
      await fetch(apiUrl + '/artworks/' + id, { method: 'DELETE' })
      await this.loadArtworks()
    },

    // Kunstnere
    async loadArtists() {
      const response = await fetch(apiUrl + '/artists')
      this.artists = await response.json()
    },
    async addArtist(name) {
      await sendJson(apiUrl + '/artists', 'POST', { name: name })
      await this.loadArtists()
    },
    async updateArtist(id, name) {
      await sendJson(apiUrl + '/artists/' + id, 'PUT', { name: name })
      await this.loadArtists()
      await this.loadArtworks()
    },
    // Returnerer serverens fejlbesked, hvis kunstneren har værker
    async deleteArtist(id) {
      const response = await fetch(apiUrl + '/artists/' + id, { method: 'DELETE' })
      const data = await response.json()
      if (!response.ok) return data.message
      await this.loadArtists()
    },

    // Rum
    async loadRooms() {
      const response = await fetch(apiUrl + '/rooms')
      this.rooms = await response.json()
    },
  },
})

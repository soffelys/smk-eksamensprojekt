<template>
  <section class="museum-map-page">
    <div class="map-wrapper">
      <div ref="map" class="map"></div>

      <router-link to="/kort" class="back" aria-label="Tilbage">
        <img :src="backIcon" alt="" />
      </router-link>

      <div class="levels">
        <span class="levels-title">Etage</span>
        <button
          v-for="l in levels"
          :key="l"
          class="level-button"
          :class="{ active: l === level }"
          @click="changeLevel(l)"
        >
          {{ l }}
        </button>
      </div>

      <Transition name="fade">
        <div v-if="!selectedRoom" class="quick-buttons">
          <button v-for="name in quickButtons" :key="name" class="quick-button" @click="findFacility(name)">
            <img :src="icons[name].image" alt="" />
            <span>{{ icons[name].label }}</span>
          </button>
        </div>
      </Transition>

      <Transition name="slide">
        <RoomCard
          v-if="selectedRoom"
          :room="selectedRoom"
          :title="roomTitle"
          :artworks="roomArtworks"
          :route="route"
          :has-route="roomRoute !== undefined"
          :current-level="level"
          :is-here="hereRoom !== null && selectedRoom.id === hereRoom.id"
          @close="closeRoom"
          @start-route="startRoute"
          @show-step="showStep"
        />
      </Transition>
    </div>
  </section>
</template>

<script>
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { mapState, mapActions } from 'pinia'
import { useMuseumStore } from '../stores/museum.js'
import sections from '../data/sections.js'
import routes from '../data/routes.js'
import toiletIcon from '../assets/icons/toilet-icon.svg'
import cafeIcon from '../assets/icons/cafe-icon.svg'
import cloakroomIcon from '../assets/icons/cloakroom-icon.svg'
import elevatorIcon from '../assets/icons/elevator-icon.svg'
import shopIcon from '../assets/icons/shop-icon.svg'
import stairsIcon from '../assets/icons/stairs-icon.svg'
import backIcon from '../assets/icons/back-icon.svg'
import RoomCard from '../components/RoomCard.vue'

// Farver til de forskellige slags ting på kortet
const styles = {
  building: { color: '#3d3862', weight: 1.5, fillColor: '#fff', fillOpacity: 1 },
  level: { color: '#bbb', weight: 1, fillColor: '#fff', fillOpacity: 1 },
  corridor: { color: '#ddd', weight: 1, fillColor: '#f7f5f0', fillOpacity: 1 },
  area: { color: '#ccc', weight: 1, fillColor: '#f3f3f3', fillOpacity: 1 },
  room: { color: '#bbb', weight: 1, fillColor: '#e8e8e8', fillOpacity: 1 },
  yes: { color: '#bbb', weight: 1, fill: false }, // store sale – kun kant
  wall: { color: '#3d3862', weight: 2 },
}
const selectedStyle = { color: '#3d3862', weight: 3, fillColor: '#ffee00', fillOpacity: 1 }

const routeStyle = { color: '#b3121f', weight: 6, interactive: false }
const routeStartStyle = { radius: 8, color: '#fff', weight: 3, fillColor: '#b3121f', fillOpacity: 1, interactive: false }

// Rumnumre, trapper og elevatorer vises først ved denne zoom
const detailZoom = 19

export default {
  name: 'MuseumMapView',
  components: { RoomCard },
  data() {
    return {
      levels: [0, 1, 2, 3],
      level: 1,
      selectedRoom: null,
      hereRoom: null, // rummet fra QR-koden
      route: null,
      backIcon,
      // Navnet (fx "toilet") står i rumfilen under "icon"
      icons: {
        toilet: { label: 'Toilet', image: toiletIcon },
        cafe: { label: 'Café', image: cafeIcon },
        cloakroom: { label: 'Garderobe', image: cloakroomIcon },
        elevator: { label: 'Elevator', image: elevatorIcon },
        shop: { label: 'Butik', image: shopIcon },
        stairs: { label: 'Trappe', image: stairsIcon },
      },
      quickButtons: ['toilet', 'cafe', 'cloakroom', 'elevator', 'stairs', 'shop'],
      activeIcon: null, // fx "elevator", når man har trykket på en genvejsknap – så vises kun de ikoner
    }
  },
  computed: {
    ...mapState(useMuseumStore, ['artworks']),

    roomTitle() {
      const room = this.selectedRoom
      if (room.name && room.ref) return room.name + ' (' + room.ref + ')'
      if (room.name) return room.name
      if (room.ref) return 'Rum ' + room.ref
      return this.icons[room.icon].label
    },
    roomArtworks() {
      return this.artworks.filter((artwork) => artwork.room === this.selectedRoom.ref)
    },
    roomRoute() {
      return routes.find((route) => route.to === this.selectedRoom.ref)
    },
  },

  // this.map, this.roomLayer og this.rooms er ikke i data(), så Vue ikke skal holde øje med store Leaflet-objekter
  async mounted() {
    // zoomControl: false – på en telefon zoomer man med fingrene
    this.map = L.map(this.$refs.map, { maxZoom: 21, zoomControl: false }).setView([55.68875, 12.57837], 18)

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxNativeZoom: 19, // OSM har billeder op til zoom 19 – derefter forstørres de bare
      maxZoom: 21,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-bidragydere',
    }).addTo(this.map)

    this.roomLayer = L.layerGroup().addTo(this.map)

    // Kortet virker også uden server – så vises der bare ingen værker
    try {
      await this.loadArtworks()
    } catch {
      console.log('Kunne ikke hente værker – kører serveren?')
    }

    // Rumnumre og trapper vises først, når man er zoomet ind
    this.map.on('zoomend', () => this.drawLevel())

    // Til nye ruter: fjern // og klik på kortet – punktet skrives i konsollen
    // this.map.on('click', (e) => console.log([e.latlng.lat, e.latlng.lng]))

    // Lavet ud fra OpenStreetMap med scripts/lav-rum-fil.mjs
    const response = await fetch('/data/smk-rum.json')
    this.rooms = await response.json()

    // Rumnummeret kan stå i adressen på to måder:
    //   /kort/museum/101      – fra en QR-kode i rummet (params) → vis "Du er her"
    //   /kort/museum?rum=101  – fra søgefeltet (query) → vis bare rummet
    const roomNumber = this.$route.params.room || this.$route.query.rum
    if (roomNumber) {
      const found = this.rooms.features.find((feature) => feature.properties.ref === roomNumber)
      if (found) {
        if (this.$route.params.room) this.hereRoom = found.properties
        this.level = found.properties.levels[0]
        this.selectRoom(found)
        return // selectRoom tegner selv kortet
      }
    }
    this.drawLevel()
  },

  beforeUnmount() {
    this.map.remove()
  },

  methods: {
    ...mapActions(useMuseumStore, ['loadArtworks']),

    drawLevel() {
      if (!this.rooms) return
      this.roomLayer.clearLayers()
      const zoomedIn = this.map.getZoom() >= detailZoom

      L.geoJSON(this.rooms, {
        filter: (feature) => {
          return feature.properties.kind === 'building' || feature.properties.levels.includes(this.level)
        },
        style: (feature) => {
          if (this.selectedRoom && feature.properties.id === this.selectedRoom.id) return selectedStyle
          const room = feature.properties
          const section = this.sectionFor(room)
          if (section) return { color: section.border, weight: 1, fillColor: section.color, fillOpacity: 1 }
          // Store sale uden nummer ligger oven på 217A, 217B ... og får kun en kant, så farverne under kan ses
          if (room.kind === 'room' && !room.ref && !room.name && !room.icon) return styles.yes
          return styles[room.kind]
        },
        onEachFeature: (feature, layer) => {
          const room = feature.properties
          if (room.kind === 'building') return

          if (room.ref || room.name || room.icon) {
            layer.on('click', () => this.selectRoom(feature))
          }

          if (room.ref && zoomedIn) {
            layer.bindTooltip(room.ref, { permanent: true, direction: 'center', className: 'room-label' })
          }

          // Trapper og elevatorer vises kun, når man er zoomet ind.
          // Har man trykket på en genvejsknap, vises kun den slags ikon – men så altid
          const isDetail = room.icon === 'stairs' || room.icon === 'elevator'
          let showIcon = room.icon && (zoomedIn || !isDetail)
          if (this.activeIcon) showIcon = room.icon === this.activeIcon

          if (showIcon) {
            // Trapper rykkes lidt til højre, så de ikke dækker elevatoren ved siden af
            let anchor = [15, 15]
            if (room.icon === 'stairs') anchor = [-3, 15]

            const marker = L.marker(layer.getBounds().getCenter(), {
              icon: L.divIcon({
                className: 'facility-icon',
                html: '<img src="' + this.icons[room.icon].image + '" alt="">',
                iconSize: [30, 30],
                iconAnchor: anchor,
              }),
              title: this.icons[room.icon].label,
            })
            marker.on('click', () => this.selectRoom(feature))
            marker.addTo(this.roomLayer)
          }

          if (this.hereRoom && room.id === this.hereRoom.id) {
            L.circleMarker(layer.getBounds().getCenter(), routeStartStyle)
              .bindTooltip('Du er her', { permanent: true, direction: 'top', className: 'here-label' })
              .addTo(this.roomLayer)
          }
        },
      }).addTo(this.roomLayer)

      if (this.route) {
        const index = this.route.steps.findIndex((s) => s.level === this.level)
        const step = this.route.steps[index]
        const nextStep = this.route.steps[index + 1]
        if (step) {
          L.polyline(step.points, routeStyle).addTo(this.roomLayer)
          const start = L.circleMarker(step.points[0], routeStartStyle)
          if (index === 0) {
            start.bindTooltip('Start', { permanent: true, direction: 'top', className: 'here-label' })
          }
          start.addTo(this.roomLayer)
        }
        // Sidste etage: vis "Slut" for enden af stregen
        if (step && !nextStep) {
          L.circleMarker(step.points[step.points.length - 1], routeStartStyle)
            .bindTooltip('Slut', { permanent: true, direction: 'top', className: 'here-label' })
            .addTo(this.roomLayer)
        }
        // Skilt for enden af stregen, fx "↑ Etage 2". Tryk på det for at se næste etage
        if (step && nextStep) {
          const arrow = nextStep.level > step.level ? '↑' : '↓'
          const sign = L.marker(step.points[step.points.length - 1], {
            icon: L.divIcon({
              className: 'route-sign',
              html: '<span>' + arrow + ' Etage ' + nextStep.level + '</span>',
              iconSize: [100, 36],
              iconAnchor: [50, 46],
            }),
          })
          sign.on('click', () => this.showStep(nextStep))
          sign.addTo(this.roomLayer)
        }
      }
    },

    // parseInt('208B') giver 208
    sectionFor(room) {
      if (!room.ref) return undefined
      const number = parseInt(room.ref)
      return sections.find((section) => number >= section.from && number <= section.to)
    },

    selectRoom(feature) {
      // Trykker man på noget andet end det valgte ikon, vises alle ikoner igen
      if (feature.properties.icon !== this.activeIcon) this.activeIcon = null
      this.selectedRoom = feature.properties
      this.route = null
      this.drawLevel()
      this.flyTo(L.geoJSON(feature).getBounds())
    },

    // Flyver hen til området, men holder det over info-boksen
    flyTo(bounds) {
      const mapHeight = this.map.getSize().y
      this.map.flyToBounds(bounds, {
        maxZoom: 20,
        paddingTopLeft: [40, 40],
        paddingBottomRight: [40, mapHeight * 0.55],
      })
    },

    startRoute() {
      this.route = this.roomRoute
      this.showStep(this.route.steps[0])
    },

    showStep(step) {
      this.level = step.level
      this.drawLevel()
      this.flyTo(L.latLngBounds(step.points))
    },

    // Finder helst toilet, café osv. på den etage, man kigger på
    findFacility(name) {
      const matches = this.rooms.features.filter((feature) => feature.properties.icon === name)
      const found = matches.find((feature) => feature.properties.levels.includes(this.level)) || matches[0]
      if (!found) return

      if (!found.properties.levels.includes(this.level)) {
        this.level = found.properties.levels[0]
      }
      this.activeIcon = name
      this.selectRoom(found)
    },

    changeLevel(l) {
      this.level = l
      if (this.route) {
        this.drawLevel() // under en rute: bliv på ruten og vis bare den anden etage
      } else if (this.activeIcon) {
        // Har man valgt fx elevator, vises elevatoren på den nye etage
        const found = this.rooms.features.find((feature) => {
          return feature.properties.icon === this.activeIcon && feature.properties.levels.includes(l)
        })
        if (found) this.selectRoom(found)
        else this.closeRoom()
      } else {
        this.closeRoom()
      }
    },

    closeRoom() {
      this.selectedRoom = null
      this.route = null
      this.activeIcon = null
      this.drawLevel()
    },
  },
}
</script>

<style scoped>
.back {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 1000;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);
}

.back img {
  width: 26px;
  height: 26px;
}

.map-wrapper {
  position: relative;
  z-index: 0;       /* holder Leaflets ting under bundmenuen */
  overflow: hidden; /* info-boksen er skjult under kanten, før den glider op */
  margin: 0 -20px;
}

.map {
  height: calc(100vh - 142px);
  background: #fff;
}

.map :deep(.leaflet-tile-pane) {
  filter: grayscale(100%);
  opacity: 0.5;
}

/* Leaflets egne elementer skal styles med :deep() */
.map :deep(.room-label) {
  padding: 0;
  background: none;
  border: none;
  box-shadow: none;
  font-family: var(--font);
  font-size: 12px;
  font-weight: 700;
  color: var(--color-text);
}

/* Skilt for enden af ruten, fx "↑ Etage 2" */
.map :deep(.route-sign) {
  display: flex;
  align-items: center;
  justify-content: center;
}

.map :deep(.route-sign span) {
  padding: 4px 10px;
  background: var(--color-red);
  border: 2px solid #fff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
  color: #fff;
  font-family: var(--font);
  font-size: 16px;
  font-weight: 700;
  white-space: nowrap;
}

.map :deep(.here-label) {
  padding: 4px 10px;
  background: var(--color-red);
  border: 2px solid #fff;
  border-radius: 0;
  color: #fff;
  font-family: var(--font);
  font-size: 16px;
  font-weight: 700;
}

.map :deep(.facility-icon) {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-navy);
  border: 2px solid #fff;
  border-radius: 50%;
}

.map :deep(.facility-icon img) {
  width: 16px;
  height: 16px;
  filter: invert(1);
}

.levels,
.quick-button {
  background: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);
}

/* Etage-knapper */
.levels {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  padding: 4px;
  text-align: center;
}

.levels-title {
  padding: 4px 0;
  font-size: 14px;
  font-weight: 700;
}

.level-button {
  width: 44px;
  height: 44px; /* stor nok til at ramme med fingeren */
  border: none;
  background: none;
  color: var(--color-text);
  font-family: inherit;
  font-size: 20px;
  font-weight: 700;
}

.level-button.active {
  background: var(--color-yellow);
}

/* Genvejsknapper */
.quick-buttons {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 28px; /* over Leaflets tekst i bunden */
  z-index: 1000;
  display: flex;
  flex-wrap: wrap; /* 6 knapper kan ikke være på én linje på en telefon – så bliver det 2 rækker med 3 */
  gap: 6px;
}

.quick-button {
  flex: 1 1 30%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 2px;
  border: none;
  color: var(--color-text);
  font-family: inherit;
  font-size: 15px;
  font-weight: 400;       /* i fed skrift flyder prikken over "i" sammen med stregen ved små størrelser */
  letter-spacing: 0.02em; /* lidt luft mellem bogstaverne gør ordet lettere at læse */
}

.quick-button img {
  width: 24px;
  height: 24px;
}

/* Overgange */

/* slide: info-boksen */
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateY(100%);
}

/* fade: genvejsknapperne */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

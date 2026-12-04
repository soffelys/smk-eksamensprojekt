<template>
  <section class="museum-map-page">
    <div class="map-wrapper">
      <!-- Leaflet tegner kortet inde i denne div. ref="map" gør, at vi kan finde den i mounted() -->
      <div ref="map" class="map"></div>

      <!-- Tilbage-knap oppe i venstre hjørne af kortet -->
      <router-link to="/kort" class="back" aria-label="Tilbage">
        <img :src="backIcon" alt="" />
      </router-link>

      <!-- Etage-knapper i højre side af kortet -->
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

      <!-- <Transition> giver en blød overgang, når noget vises eller skjules med v-if.
           name="fade" og name="slide" passer til CSS-klasserne nederst i filen -->

      <!-- Genvejsknapper nederst: ikon + ét ord. Skjules, når info-boksen er åben -->
      <Transition name="fade">
        <div v-if="!selectedRoom" class="quick-buttons">
          <button v-for="name in quickButtons" :key="name" class="quick-button" @click="findFacility(name)">
            <img :src="icons[name].image" alt="" />
            <span>{{ icons[name].label }}</span>
          </button>
        </div>
      </Transition>

      <!-- Info-boks i bunden: glider op, når man har klikket på et rum -->
      <Transition name="slide">
        <div v-if="selectedRoom" class="room-card">
          <button class="close-button" aria-label="Luk" @click="closeRoom">×</button>
          <p class="room-level">Etage {{ selectedRoom.levels[0] }}</p>
          <h2>{{ roomTitle }}</h2>

          <!-- Knapperne står øverst, så man kan lytte i stedet for at læse listen -->
          <div class="card-buttons">
            <button class="read-button" @click="readAloud">
              <img :src="speakerIcon" alt="" />
              Læs højt
            </button>
            <!-- Kun hvis der findes en rute til rummet -->
            <button v-if="roomRoute && !route" class="route-button" @click="startRoute">Vis vej hertil</button>
          </div>

          <!-- Vejen: ét trin pr. etage. Tryk på et trin for at se det på kortet -->
          <ol v-if="route" class="route-steps">
            <li
              v-for="(step, index) in route.steps"
              :key="index"
              :class="{ active: step.level === level }"
              @click="showStep(step)"
            >
              <span class="step-level">Etage {{ step.level }}</span>
              {{ step.text }}
            </li>
          </ol>

          <!-- Listen kan scrolles, hvis der er mange værker -->
          <ul v-else-if="roomArtworks.length > 0" class="artwork-list">
            <li v-for="artwork in roomArtworks" :key="artwork.id">
              <strong>{{ artwork.title }}</strong>
              <span>{{ artwork.artist }}, {{ artwork.artwork_year }}</span>
            </li>
          </ul>
          <!-- Kun ved udstillingssale – ikke ved toilet, café osv. -->
          <p v-else-if="!selectedRoom.icon" class="no-artworks">Der er ingen værker i rummet.</p>
        </div>
      </Transition>
    </div>
  </section>
</template>

<script>
import L from 'leaflet'
import 'leaflet/dist/leaflet.css' // Leaflets egen CSS – uden den ser kortet forkert ud
import { mapState, mapActions } from 'pinia'
import { useMuseumStore } from '../stores/museum.js' // værkerne fra databasen
import sections from '../data/sections.js' // museets samlinger og deres rum
import routes from '../data/routes.js' // dummy-ruter fra indgangen til et rum
import toiletIcon from '../assets/icons/toilet-icon.svg'
import cafeIcon from '../assets/icons/cafe-icon.svg'
import cloakroomIcon from '../assets/icons/cloakroom-icon.svg'
import elevatorIcon from '../assets/icons/elevator-icon.svg'
import shopIcon from '../assets/icons/shop-icon.svg'
import stairsIcon from '../assets/icons/stairs-icon.svg'
import speakerIcon from '../assets/icons/speaker-icon.svg'
import backIcon from '../assets/icons/back-icon.svg'

// Farver til de forskellige slags ting på kortet
const styles = {
  building: { color: '#3d3862', weight: 1.5, fillColor: '#fff', fillOpacity: 1 }, // bygningen
  level: { color: '#bbb', weight: 1, fillColor: '#fff', fillOpacity: 1 },         // etagens omrids
  corridor: { color: '#ddd', weight: 1, fillColor: '#f7f5f0', fillOpacity: 1 },   // gange
  area: { color: '#ccc', weight: 1, fillColor: '#f3f3f3', fillOpacity: 1 },       // åbne områder
  room: { color: '#bbb', weight: 1, fillColor: '#e8e8e8', fillOpacity: 1 },       // rum uden samling (grå)
  yes: { color: '#bbb', weight: 1, fill: false },                                 // store sale – kun kant
  wall: { color: '#3d3862', weight: 2 },                                          // vægge
}
// Det valgte rum bliver gult med natblå kant – samme farver som kort-boksen på forsiden
const selectedStyle = { color: '#3d3862', weight: 3, fillColor: '#ffee00', fillOpacity: 1 }

// Ruten tegnes med SMK's røde farve
const routeStyle = { color: '#b3121f', weight: 6, interactive: false }
const routeStartStyle = { radius: 8, color: '#fff', weight: 3, fillColor: '#b3121f', fillOpacity: 1, interactive: false }

// Først ved denne zoom vises rumnumre, trapper og elevatorer – ellers bliver kortet rodet
const detailZoom = 19

export default {
  name: 'MuseumMapView',
  data() {
    return {
      levels: [0, 1, 2, 3], // SMK's etager
      level: 1,             // den etage, der vises nu
      selectedRoom: null,   // det rum, man har klikket på
      route: null,          // den rute, der vises lige nu
      speakerIcon,          // ikon på "Læs højt"-knappen
      backIcon,             // pil på tilbage-knappen
      // Ikonerne og deres navn. Navnet (fx "toilet") står i rumfilen under "icon"
      icons: {
        toilet: { label: 'Toilet', image: toiletIcon },
        cafe: { label: 'Café', image: cafeIcon },
        cloakroom: { label: 'Garderobe', image: cloakroomIcon },
        elevator: { label: 'Elevator', image: elevatorIcon },
        shop: { label: 'Butik', image: shopIcon },
        stairs: { label: 'Trappe', image: stairsIcon },
      },
      quickButtons: ['toilet', 'cafe', 'cloakroom', 'elevator', 'shop'], // genvejsknapperne nederst
    }
  },
  computed: {
    // Værkerne fra Pinia-storen – kan bruges som this.artworks
    ...mapState(useMuseumStore, ['artworks']),

    // Rummets navn, fx "Rum 101", "Skulpturgaden (113)" eller "Toilet"
    roomTitle() {
      const room = this.selectedRoom
      if (room.name && room.ref) return room.name + ' (' + room.ref + ')'
      if (room.name) return room.name
      if (room.ref) return 'Rum ' + room.ref
      return this.icons[room.icon].label
    },
    // De værker, der hænger i det valgte rum
    roomArtworks() {
      return this.artworks.filter((artwork) => artwork.room === this.selectedRoom.ref)
    },
    // Ruten til det valgte rum (eller undefined, hvis vi ikke har lavet en)
    roomRoute() {
      return routes.find((route) => route.to === this.selectedRoom.ref)
    },
  },

  // mounted() kører, når siden er vist på skærmen. Først der findes div'en, som kortet skal ligge i.
  // this.map, this.roomLayer og this.rooms står med vilje ikke i data(): det er Leaflet-objekter og en
  // stor fil, som Vue ikke skal holde øje med – det ville gøre kortet langsomt
  async mounted() {
    // Lav kortet og centrer det på midten af SMK-bygningen (breddegrad, længdegrad) med zoom 18.
    // zoomControl: false fjerner +/− knapperne – på en telefon zoomer man med fingrene
    this.map = L.map(this.$refs.map, { maxZoom: 21, zoomControl: false }).setView([55.68875, 12.57837], 18)

    // Baggrundskortet fra OpenStreetMap
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxNativeZoom: 19, // OSM har billeder op til zoom 19 – derefter forstørres de bare
      maxZoom: 21,       // så man kan zoome helt ind på rummene
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-bidragydere',
    }).addTo(this.map)

    // Et lag til rummene, så vi kan tømme det og tegne en ny etage
    this.roomLayer = L.layerGroup().addTo(this.map)

    // Hent værkerne fra databasen via Pinia-storen. Kortet virker også, hvis serveren ikke kører
    try {
      await this.loadArtworks()
    } catch {
      console.log('Kunne ikke hente værker – kører serveren?')
    }

    // Tegn igen, når man zoomer – så rumnumre og trapper kommer frem, når man er tæt nok på
    this.map.on('zoomend', () => this.drawLevel())

    // Til at lave nye ruter: fjern // og klik på kortet. Så skrives punktet i konsollen (F12)
    // this.map.on('click', (e) => console.log([e.latlng.lat, e.latlng.lng]))

    // Hent filen med SMK's rum (lavet ud fra OpenStreetMap med scripts/lav-rum-fil.mjs)
    const response = await fetch('/data/smk-rum.json')
    this.rooms = await response.json()
    this.drawLevel()
  },

  // Fjern kortet og stop oplæsning, når man forlader siden
  beforeUnmount() {
    this.map.remove()
    speechSynthesis.cancel()
  },

  methods: {
    ...mapActions(useMuseumStore, ['loadArtworks']),

    // Tegner bygningen og alle rum på den valgte etage
    drawLevel() {
      if (!this.rooms) return // rumfilen er ikke hentet endnu
      this.roomLayer.clearLayers()
      const zoomedIn = this.map.getZoom() >= detailZoom

      L.geoJSON(this.rooms, {
        // Vis kun bygningen og det, der ligger på den valgte etage
        filter: (feature) => {
          return feature.properties.kind === 'building' || feature.properties.levels.includes(this.level)
        },
        // Giv hver ting sin farve – rum i en samling får samlingens farve, det valgte rum bliver gult
        style: (feature) => {
          if (this.selectedRoom && feature.properties.id === this.selectedRoom.id) return selectedStyle
          const room = feature.properties
          const section = this.sectionFor(room)
          if (section) return { color: section.border, weight: 1, fillColor: section.color, fillOpacity: 1 }
          // Store sale uden nummer (fx sal 217) ligger oven på de små områder 217A, 217B ...
          // De får kun en kant, så farverne under dem kan ses
          if (room.kind === 'room' && !room.ref && !room.name && !room.icon) return styles.yes
          return styles[room.kind]
        },
        onEachFeature: (feature, layer) => {
          const room = feature.properties
          if (room.kind === 'building') return

          // Rum med nummer, navn eller ikon kan man klikke på
          if (room.ref || room.name || room.icon) {
            layer.on('click', () => this.selectRoom(feature))
          }

          // Rumnummeret skrives midt i rummet, når man er zoomet ind
          if (room.ref && zoomedIn) {
            layer.bindTooltip(room.ref, { permanent: true, direction: 'center', className: 'room-label' })
          }

          // Ikon midt i rummet (toilet, café ...). Trapper og elevatorer kun, når man er zoomet ind
          const isDetail = room.icon === 'stairs' || room.icon === 'elevator'
          if (room.icon && (zoomedIn || !isDetail)) {
            const marker = L.marker(layer.getBounds().getCenter(), {
              icon: L.divIcon({
                className: 'facility-icon',
                html: '<img src="' + this.icons[room.icon].image + '" alt="">',
                iconSize: [30, 30],
              }),
              title: this.icons[room.icon].label, // vises, når man holder musen over
            })
            marker.on('click', () => this.selectRoom(feature))
            marker.addTo(this.roomLayer)
          }
        },
      }).addTo(this.roomLayer)

      // Tegn rutens streg for den etage, man kigger på – med en prik, hvor man starter
      if (this.route) {
        const index = this.route.steps.findIndex((s) => s.level === this.level)
        const step = this.route.steps[index]
        const nextStep = this.route.steps[index + 1]
        if (step) {
          L.polyline(step.points, routeStyle).addTo(this.roomLayer)
          L.circleMarker(step.points[0], routeStartStyle).addTo(this.roomLayer)
        }
        // Skal man videre til en anden etage, står der et skilt for enden af stregen, fx "↑ Etage 2".
        // Tryk på skiltet for at se næste del af ruten
        if (step && nextStep) {
          const arrow = nextStep.level > step.level ? '↑' : '↓'
          const sign = L.marker(step.points[step.points.length - 1], {
            icon: L.divIcon({
              className: 'route-sign',
              html: '<span>' + arrow + ' Etage ' + nextStep.level + '</span>',
              iconSize: [100, 36],
              iconAnchor: [50, 46], // skiltet står lige over enden af stregen
            }),
          })
          sign.on('click', () => this.showStep(nextStep))
          sign.addTo(this.roomLayer)
        }
      }
    },

    // Finder den samling, et rum hører til, ud fra rumnummeret. parseInt('208B') giver 208
    sectionFor(room) {
      if (!room.ref) return undefined
      const number = parseInt(room.ref)
      return sections.find((section) => number >= section.from && number <= section.to)
    },

    selectRoom(feature) {
      this.selectedRoom = feature.properties
      this.route = null // vis ikke en gammel rute til et andet rum
      this.drawLevel() // tegn igen, så rummet bliver gult
      this.flyTo(L.geoJSON(feature).getBounds())
    },

    // Flyv hen til et område, så det ligger i den øverste del af kortet – over info-boksen
    flyTo(bounds) {
      const mapHeight = this.map.getSize().y
      this.map.flyToBounds(bounds, {
        maxZoom: 20,
        paddingTopLeft: [40, 40],
        paddingBottomRight: [40, mapHeight * 0.55], // lad den nederste halvdel være fri til boksen
      })
    },

    // "Vis vej hertil": start ruten og vis det første trin
    startRoute() {
      this.route = this.roomRoute
      this.showStep(this.route.steps[0])
    },

    // Vis ét trin af ruten: skift til trinnets etage og flyv hen til stregen
    showStep(step) {
      this.level = step.level
      this.drawLevel()
      this.flyTo(L.latLngBounds(step.points))
    },

    // Genvejsknap: find fx toilettet. Helst på den etage, man kigger på
    findFacility(name) {
      const matches = this.rooms.features.filter((feature) => feature.properties.icon === name)
      const found = matches.find((feature) => feature.properties.levels.includes(this.level)) || matches[0]
      if (!found) return

      // Skift til den etage, hvor det er
      if (!found.properties.levels.includes(this.level)) {
        this.level = found.properties.levels[0]
      }
      this.selectRoom(found)
    },

    changeLevel(l) {
      this.level = l
      if (this.route) {
        this.drawLevel() // under en rute: bliv på ruten og vis bare den anden etage
      } else {
        this.closeRoom()
      }
    },

    closeRoom() {
      this.selectedRoom = null
      this.route = null
      speechSynthesis.cancel()
      this.drawLevel()
    },

    // Læser rummets navn og værker (eller vejen) højt med browserens indbyggede stemme
    readAloud() {
      let text = this.roomTitle + '. '
      if (this.route) {
        text += 'Vejen herhen: '
        this.route.steps.forEach((step) => {
          text += step.text + ' '
        })
      } else if (this.roomArtworks.length === 0) {
        text += 'Der er ingen værker i rummet.'
      } else {
        text += 'Værker i rummet: '
        this.roomArtworks.forEach((artwork) => {
          text += artwork.title + ', af ' + artwork.artist + '. '
        })
      }

      const speech = new SpeechSynthesisUtterance(text)
      speech.lang = 'da-DK' // dansk stemme
      speechSynthesis.cancel() // stop det, der evt. læses op i forvejen
      speechSynthesis.speak(speech)
    },
  },
}
</script>

<style scoped>
.museum-map-page h2,
.museum-map-page p {
  margin: 0;
}

/* Hvid firkantet tilbage-knap oven på kortet – samme stil som etage-vælgeren */
.back {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 1000; /* over kortet */
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center; /* pilen i midten af firkanten */
  background: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);
}

.back img {
  width: 26px;
  height: 26px;
}

/* Rammen om kortet. Etage-knapper, genveje og info-boks placeres oven på kortet i forhold til den */
.map-wrapper {
  position: relative;
  z-index: 0;       /* holder Leaflets ting under bundmenuen */
  overflow: hidden; /* info-boksen er skjult under kanten, før den glider op */
  margin: 0 -20px;  /* kortet går helt ud til skærmens kanter */
}

.map {
  height: calc(100vh - 142px); /* hele skærmens højde minus plads til header og bundmenu */
  background: #fff;
}

/* Baggrundskortet bliver lysegråt, så museet er det, man lægger mærke til */
.map :deep(.leaflet-tile-pane) {
  filter: grayscale(100%);
  opacity: 0.5;
}

/* Ting, som Leaflet selv laver (rumnumre og ikoner), skal styles med :deep(),
   fordi de ikke er en del af vores template */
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

/* Rødt skilt for enden af ruten, når man skal op eller ned, fx "↑ Etage 2" */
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

/* Natblåt, rundt ikon med hvid kant */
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
  filter: invert(1); /* vender det sorte ikon til hvidt */
}

/* Fælles for etage-vælger og genvejsknapper: hvide med en let skygge */
.levels,
.quick-button {
  background: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);
}

/* ===== Etage-knapper ===== */
.levels {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 1000; /* over kortet */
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
  font-family: inherit; /* knapper bruger ellers computerens standard-skrift */
  font-size: 20px;
  font-weight: 700;
}

/* Den valgte etage er gul – det eneste med farve */
.level-button.active {
  background: var(--color-yellow);
}

/* ===== Genvejsknapper ===== */
.quick-buttons {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 28px; /* over Leaflets tekst i bunden */
  z-index: 1000; /* over kortet */
  display: flex;
  gap: 6px;
}

.quick-button {
  flex: 1; /* alle knapper er lige brede */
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

/* ===== Info-boks: et hvidt "ark" i bunden af kortet ===== */
.room-card {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000; /* over kortet */
  padding: 20px;
  background: #fff;
  border-top: 8px solid var(--color-yellow); /* gul SMK-streg i toppen */
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.15);
}

.close-button {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 44px;
  height: 44px;
  border: none;
  background: none;
  color: var(--color-text);
  font-size: 30px;
}

.room-level {
  font-size: 16px;
}

.artwork-list {
  max-height: 25vh; /* kun listen kan scrolles – så resten af boksen altid kan ses */
  overflow-y: auto;
  margin: 16px 0 0;
  padding: 16px 0 0;
  border-top: 1px solid #ddd; /* tynd streg mellem knappen og listen */
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 14px; /* god luft mellem værkerne gør listen lettere at læse */
}

.artwork-list li {
  display: flex;
  flex-direction: column;
}

.artwork-list span {
  font-size: 16px;
  color: #555;
}

.room-card .no-artworks {
  margin-top: 16px;
}

/* "Læs højt" og "Vis vej hertil" ved siden af hinanden */
.card-buttons {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

/* Natblå knap med hvid tekst */
.read-button,
.route-button {
  display: flex;
  align-items: center;
  gap: 8px; /* afstand mellem højttaler-ikon og tekst */
  padding: 10px 16px;
  border: none;
  background: var(--color-navy);
  color: #fff;
  font-family: inherit;
  font-size: 16px;
  font-weight: 700;
}

/* Vejen har samme røde farve som stregen på kortet */
.route-button {
  background: var(--color-red);
}

.read-button img {
  width: 22px;
  height: 22px;
  filter: invert(1); /* hvidt ikon */
}

/* ===== Vejens trin ===== */
.route-steps {
  margin: 16px 0 0;
  padding: 16px 0 0;
  border-top: 1px solid #ddd;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.route-steps li {
  padding: 10px 12px;
  border-left: 6px solid #ddd;
  cursor: pointer;
}

/* Det trin, der vises på kortet nu, får en rød streg i siden – ligesom ruten */
.route-steps li.active {
  border-left-color: var(--color-red);
  background: #f7f5f0;
}

.step-level {
  display: block;
  font-size: 14px;
  font-weight: 700;
}

/* ===== Overgange ===== */
/* Vue sætter selv disse klasser på, mens noget vises eller skjules */

/* "slide": info-boksen glider op nedefra og ned igen */
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateY(100%); /* starter/slutter helt nede under kanten */
}

/* "fade": genvejsknapperne toner ind og ud */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

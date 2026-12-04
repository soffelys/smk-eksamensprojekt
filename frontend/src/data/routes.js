// Dummy-ruter fra indgangen (Forhal) til et rum. Kan senere flyttes til databasen.
//
// En rute har et trin pr. etage. Hvert trin har:
//   level  – etagen
//   text   – en kort tekst, der vises og læses højt
//   points – de punkter, stregen går igennem: [breddegrad, længdegrad]
//
// Find nye punkter ved at klikke på kortet – se kommentaren i mounted() i MuseumMapView.vue
export default [
  {
    to: '101',
    steps: [
      {
        level: 1,
        text: 'Gå ligeud og til højre ind i rum 101.',
        points: [[55.68861, 12.57833], [55.68870, 12.57840], [55.68872, 12.57870], [55.68874, 12.57898]],
      },
    ],
  },
  {
    to: '217A',
    steps: [
      {
        level: 1,
        text: 'Gå til trappen til højre. Gå op til etage 2.',
        points: [[55.68861, 12.57833], [55.68862, 12.57851]],
      },
      {
        level: 2,
        text: 'Gå til venstre ind i rum 217A.',
        points: [[55.68862, 12.57851], [55.68858, 12.57840], [55.68860, 12.57820], [55.68866, 12.57804]],
      },
    ],
  },
  {
    to: '301',
    steps: [
      {
        level: 1,
        text: 'Gå ligeud gennem Skulpturgaden til trappen. Gå op til etage 3.',
        points: [[55.68861, 12.57833], [55.68878, 12.57834], [55.68895, 12.57850], [55.68902, 12.57863]],
      },
      {
        level: 3,
        text: 'Gå til venstre ind i rum 301.',
        points: [[55.68902, 12.57863], [55.68898, 12.57850], [55.68895, 12.57829]],
      },
    ],
  },
]

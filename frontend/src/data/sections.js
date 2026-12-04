// Museets samlinger, og hvilke rum de ligger i – farvet som på SMK's eget papirkort.
// "from" og "to" er rumnumrene. Fx betyder 201–211, at rum 201, 202 ... 211 hører til (også 201A, 210B osv.).
// Rumnumrets første tal er etagen, så 1xx ligger på etage 1, 2xx på etage 2 osv.
//
// Vi kender ikke samlingernes navne endnu, så kortet viser kun farverne.
// Farverne er lidt lysere end på papirkortet, så rumnumrene kan læses ovenpå.
export default [
  // Etage 1 – lilla (Skulpturgaden 112–113 er ikke med, den er ikke farvet på papirkortet)
  { from: 101, to: 111, color: '#b3abd6', border: '#4b4170' },
  { from: 114, to: 115, color: '#b3abd6', border: '#4b4170' },
  // Etage 2 – vinrød, turkis og blå
  { from: 201, to: 211, color: '#d79aae', border: '#7a2a45' },
  { from: 212, to: 216, color: '#9fd8c9', border: '#4c9a86' },
  { from: 217, to: 229, color: '#9dbcd3', border: '#2e5f80' },
  // Tilbygningen på etage 2 og 3 – grå
  { from: 260, to: 302, color: '#c9cbc7', border: '#8d8f8b' },
]

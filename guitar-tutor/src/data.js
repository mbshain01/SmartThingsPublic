export const INSTRUMENTS = [
  {
    id: 'acoustic',
    name: 'Acoustic guitar',
    blurb: 'Six strings, no amp required. Learn open chords, clean fretting, and steady strumming.',
  },
  {
    id: 'electric',
    name: 'Electric guitar',
    blurb: 'Same notes and chords as acoustic, with a lighter touch, pickups, and a quieter starting volume.',
  },
  {
    id: 'bass',
    name: 'Bass guitar',
    blurb: 'Four strings, one finger per fret, and the pulse that holds a song together.',
  },
]

export const GUITAR_CHORDS = [
  {
    id: 'em',
    name: 'E minor',
    short: 'Em',
    frets: [0, 2, 2, 0, 0, 0],
    fingers: [0, 2, 3, 0, 0, 0],
    tip: 'Place the middle finger on the A string and the ring finger on the D string, both at the 2nd fret. Strum all six strings.',
  },
  {
    id: 'e',
    name: 'E major',
    short: 'E',
    frets: [0, 2, 2, 1, 0, 0],
    fingers: [0, 2, 3, 1, 0, 0],
    tip: 'Keep the Em shape, then add the index finger on the G string at the 1st fret.',
  },
  {
    id: 'am',
    name: 'A minor',
    short: 'Am',
    frets: [-1, 0, 2, 2, 1, 0],
    fingers: [0, 0, 2, 3, 1, 0],
    tip: 'Skip the low E string. Index on B string, 1st fret. Middle on D and ring on G, both at the 2nd fret.',
  },
  {
    id: 'a',
    name: 'A major',
    short: 'A',
    frets: [-1, 0, 2, 2, 2, 0],
    fingers: [0, 0, 1, 2, 3, 0],
    tip: 'Three fingers sit side by side on the 2nd fret of the D, G, and B strings. Leave the high E open.',
  },
  {
    id: 'd',
    name: 'D major',
    short: 'D',
    frets: [-1, -1, 0, 2, 3, 2],
    fingers: [0, 0, 0, 1, 3, 2],
    tip: 'Make a small triangle: index on G, ring on B, middle on high E. Strum only the top four strings.',
  },
  {
    id: 'g',
    name: 'G major',
    short: 'G',
    frets: [3, 2, 0, 0, 0, 3],
    fingers: [2, 1, 0, 0, 0, 3],
    tip: 'Middle finger on low E, 3rd fret. Index on A, 2nd fret. Ring finger on high E, 3rd fret.',
  },
  {
    id: 'c',
    name: 'C major',
    short: 'C',
    frets: [-1, 3, 2, 0, 1, 0],
    fingers: [0, 3, 2, 0, 1, 0],
    tip: 'Ring finger on A, 3rd fret. Middle on D, 2nd fret. Index on B, 1st fret. Start the strum on the A string.',
  },
  {
    id: 'dm',
    name: 'D minor',
    short: 'Dm',
    frets: [-1, -1, 0, 2, 3, 1],
    fingers: [0, 0, 0, 2, 3, 1],
    tip: 'Like D major, but the index finger moves to the high E string at the 1st fret.',
  },
]

export const READING_NOTES = {
  guitar: [
    { letter: 'E', octave: 3, label: 'Low E, written' },
    { letter: 'A', octave: 3, label: 'A string, written' },
    { letter: 'D', octave: 4, label: 'D string, written' },
    { letter: 'G', octave: 4, label: 'G string, written' },
    { letter: 'B', octave: 4, label: 'B string, written' },
    { letter: 'E', octave: 5, label: 'High E, written' },
    { letter: 'F', octave: 4, label: 'F' },
    { letter: 'C', octave: 5, label: 'C' },
    { letter: 'A', octave: 4, label: 'A' },
    { letter: 'D', octave: 5, label: 'D' },
  ],
  bass: [
    { letter: 'E', octave: 2, label: 'Open E' },
    { letter: 'A', octave: 2, label: 'Open A' },
    { letter: 'D', octave: 3, label: 'Open D' },
    { letter: 'G', octave: 2, label: 'Open G' },
    { letter: 'F', octave: 2, label: 'F' },
    { letter: 'B', octave: 2, label: 'B' },
    { letter: 'C', octave: 3, label: 'C' },
    { letter: 'E', octave: 3, label: 'E' },
    { letter: 'G', octave: 3, label: 'G, top of the staff' },
    { letter: 'A', octave: 3, label: 'A' },
  ],
}

export const RHYTHMS = [
  { id: 'whole', name: 'Whole note', beats: 4, hint: 'An open note head with no stem. Hold it for four beats.' },
  { id: 'half', name: 'Half note', beats: 2, hint: 'An open note head with a stem. Hold it for two beats.' },
  { id: 'quarter', name: 'Quarter note', beats: 1, hint: 'A filled note head with a stem. One click of the metronome.' },
  { id: 'eighth', name: 'Eighth note', beats: 0.5, hint: 'A filled note with a flag. Two eighth notes fit in one beat.' },
]

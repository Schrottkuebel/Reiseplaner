export type Trip = {
  id: string
  title: string
  region: string
  /** Datum im Format JJJJ-MM-TT */
  startDate: string
  endDate: string
  description: string
  cover: 'berge' | 'kueste'
}

// Frei erfundene Beispiele. Das Repository ist öffentlich:
// hier niemals echte Reisedaten eintragen.
export const exampleTrips: Trip[] = [
  {
    id: 'wandern-in-suedtirol',
    title: 'Wandern in Südtirol',
    region: 'Dolomiten, Italien',
    startDate: '2027-06-12',
    endDate: '2027-06-19',
    description: 'Eine Woche von Hütte zu Hütte, mit einem Ruhetag am See.',
    cover: 'berge',
  },
  {
    id: 'inselzeit-in-daenemark',
    title: 'Inselzeit in Dänemark',
    region: 'Bornholm, Dänemark',
    startDate: '2027-08-28',
    endDate: '2027-09-05',
    description: 'Mit dem Fahrrad die Küste entlang, dazwischen viel Strand.',
    cover: 'kueste',
  },
]

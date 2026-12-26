export const trips = [
  { id: 't1', slug: 'chile-2027', title: 'Chile 2027', country: 'Chile',
    startDate: '2027-08-12', endDate: '2027-09-25' },
  { id: 't2', slug: 'niederlande-2027-1', title: 'Niederlande 2027 I', country: 'Niederlande',
    startDate: '2027-04-03', endDate: '2027-04-10' },
]

export const entries = [
  { id: 'e1', tripId: 't1', place: 'Santiago', date: '2027-08-12', color: '#2563eb',
    title: 'Anreise & Kofferchaos', text: 'Heute habe ich ...',
    highlights: [], recommendations: [], gallery: [], links: [] },
  { id: 'e2', tripId: 't1', place: 'Santiago', date: '2027-08-15', color: '#2f7d4f',
    title: 'Atacamawüste & Himbeerglace', text: 'Heute habe ich ...',
    highlights: ['Himbeerglace', 'Schlafende Flamingos'],
    recommendations: [
      { text: 'Himbeerglace', url: 'https://www.blablabla.ch' },
      { text: 'Lamazoo', url: 'https://www.blablabla.ch' },
      { text: 'Sonnencreme nicht vergessen' },   // ohne Link
    ], gallery: [],},
  { id: 'e3', tripId: 't2', place: 'Amsterdam', date: '2027-04-04', color: '#16a34a',
    title: 'Velos überall', text: 'Heute habe ich ...',
    highlights: ['Grachtenfahrt'], recommendations: [], gallery: [], links: [] },
]
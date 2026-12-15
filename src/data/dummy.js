export const trips = [
  { id: 't1', slug: 'chile-2027', title: 'Chile 2027', country: 'Chile',
    startDate: '2027-08-12', endDate: '2027-09-25' },
  { id: 't2', slug: 'niederlande-2027-1', title: 'Niederlande 2027 I', country: 'Niederlande',
    startDate: '2027-04-03', endDate: '2027-04-10' },
]

export const entries = [
  { id: 'e1', tripId: 't1', place: 'Santiago', date: '2027-08-12',
    title: 'Anreise & Kofferchaos', text: 'Heute habe ich ...',
    highlights: [], recommendations: [], gallery: [], links: [] },
  { id: 'e2', tripId: 't1', place: 'Santiago', date: '2027-08-15',
    title: 'Atacamawüste & Himbeerglace', text: 'Heute habe ich ...',
    highlights: ['Himbeerglace', 'Schlafende Flamingos'],
    recommendations: ['Glacestand am Plaza de Armas'],
    gallery: [], links: [{ label: 'Glacestand', url: 'https://example.com' }] },
  { id: 'e3', tripId: 't2', place: 'Amsterdam', date: '2027-04-04',
    title: 'Velos überall', text: 'Heute habe ich ...',
    highlights: ['Grachtenfahrt'], recommendations: [], gallery: [], links: [] },
]
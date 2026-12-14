// "Backstage": real photos from the road. Files live in public/backstage/ (resized; ID numbers blurred).
// Listed in date order: the Backstage page plays them as a reel, grouped by `chapter`.
// `track` links a photo to a track, so it also shows in Now Playing while that track plays.
export const backstage = [
  {
    id: 'sih', chapter: '2023 · The hackathon',
    src: 'backstage/sih-team.jpg', w: 768, h: 1024,
    title: 'Smart India Hackathon 2023',
    when: '12 September 2023', where: 'SRM Institute of Science and Technology',
    caption: 'Team PixelBytes, Software Edition: six team badges on one laptop. We went on to the national finals.',
    track: 'sih'
  },
  {
    id: 'hyperverge', chapter: '2024 · HyperVerge',
    src: 'backstage/hyperverge.jpg', w: 457, h: 533,
    title: 'HyperVerge certificate of achievement',
    when: 'February – June 2024', where: 'HyperVerge',
    caption: 'The certificate and welcome kit from my time building lip-sync liveness detection.',
    track: 'liveness'
  },
  {
    id: 'ibm-think', chapter: '2024 · IBM',
    src: 'backstage/ibm-think.jpg', w: 745, h: 732,
    title: 'IBM',
    when: 'Internship', where: 'IBM office',
    caption: 'Under the THINK wall, during the eight weeks building an auditable Q&A service over 400+ SOPs.',
    track: 'ibm-qa'
  },
  {
    id: 'ibm-neon', chapter: '2024 · IBM',
    src: 'backstage/ibm-neon.jpg', w: 477, h: 732,
    title: 'Eye, Bee, M',
    when: 'Internship', where: 'IBM office',
    caption: 'Paul Rand’s Eye-Bee-M rebus, in neon at the office.',
    track: 'ibm-qa'
  },
  {
    id: 'ibm-office', chapter: '2024 · IBM',
    src: 'backstage/ibm-office.jpg', w: 735, h: 490,
    title: 'Between builds',
    when: 'Internship', where: 'IBM office',
    caption: 'The office, foosball table included.',
    track: 'ibm-qa'
  },
  {
    id: 'ibm-badge', chapter: '2024 · IBM',
    src: 'backstage/ibm-badge.jpg', w: 487, h: 490,
    title: 'The IBM kit',
    when: 'Internship', where: 'IBM',
    caption: 'Badge, notebook and the bamboo bottle.',
    track: 'ibm-qa'
  },
  {
    id: 'convocation', chapter: '2025 · Graduation',
    src: 'backstage/convocation.jpg', w: 800, h: 1066,
    title: 'Graduation day',
    when: 'August 2025', where: 'SRM Institute of Science and Technology, Chennai',
    caption: 'Convocation, degree in hand, outside SRM Tech Park.'
  },
  {
    id: 'degree', chapter: '2025 · Graduation',
    src: 'backstage/degree.jpg', w: 800, h: 1066,
    title: 'B.Tech, first class with distinction',
    when: 'August 2025', where: 'SRM convocation hall',
    caption: 'Computer Science and Engineering, specialising in AI and ML. Registration numbers blurred.'
  },
  {
    id: 'iiit-id', chapter: '2026 · IIIT Dharwad',
    src: 'backstage/iiit-id.jpg', w: 800, h: 1271,
    title: 'Back to school: M.Tech at IIIT Dharwad',
    when: 'January 2026', where: 'IIIT Dharwad',
    caption: 'My student ID for the M.Tech in Data Science and Artificial Intelligence, class of 2028. Roll number, QR code and signature blurred.',
    track: 'polyglot'
  },
  {
    id: 'star', chapter: '2026 · ValueLabs',
    src: 'backstage/star-of-the-month.jpg', w: 800, h: 800,
    title: 'Star of the Month',
    when: '17 March 2026', where: 'ValueLabs',
    caption: '“For always going the extra mile.”',
    track: 'eotm'
  }
]

export const photosForTrack = id => backstage.filter(p => p.track === id)

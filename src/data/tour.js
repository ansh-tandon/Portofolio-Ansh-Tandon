// The 30-second tour: three projects, ten seconds each. Facts come from each track in portfolio.js;
// `lines` are the three captions shown while its scene plays, so keep them short enough to read in 3 seconds.
export const SCENE_MS = 10_000

export const tour = [
  {
    track: 'voice-agent', hue: 18,
    lines: [
      'Someone calls. It answers in about half a second.',
      'Cut in mid-sentence, and it stops to listen.',
      '42% of tier-one calls handled without a human.'
    ]
  },
  {
    track: 'hybrid-rag', hue: 152,
    lines: [
      'A deal coach that has to show its evidence.',
      'Agreement with human reviewers: from 33% to 87.5%.',
      '98.4% of its claims are grounded.'
    ]
  },
  {
    track: 'crm-migration', hue: 268,
    lines: [
      '31 Salesforce objects, moved to PostgreSQL.',
      '5.03 million rows in about five minutes.',
      'Three cutover switches, all of them reversible.'
    ]
  }
]

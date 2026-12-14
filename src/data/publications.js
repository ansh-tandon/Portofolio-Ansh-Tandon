// Published papers, shown as "singles". Details and abstracts are from the publishers' pages:
// Springer (LionSense) and IJACEN (Illuminating the Black Box).
// `track` is the B-Sides track that plays when the record is played.

export const publications = [
  {
    id: 'lionsense',
    track: 'lionsense',
    title: 'LionSense: Redefining Wildlife Monitoring and AI-Powered YOLOv5 Lion Detection and Classification',
    short: 'LionSense',
    kind: 'Conference paper',
    authors: ['Ansh Tandon', 'A. Saranya', 'Rohan Shah', 'Chahat Tandon'],
    venue: 'International Conference on Advanced Engineering Optimization Through Intelligent Techniques (AEOTIT)',
    book: 'Advanced Engineering Optimization Through Intelligent Techniques',
    series: 'Lecture Notes in Electrical Engineering',
    publisher: 'Springer, Singapore',
    year: 2024,
    pages: '55–67',
    doi: '10.1007/978-981-97-4654-5_6',
    url: 'https://link.springer.com/chapter/10.1007/978-981-97-4654-5_6',
    label: 'Springer',
    hue: 32,
    numbers: [
      { value: '86.8%', label: 'lion classification accuracy' },
      { value: '75.44%', label: 'lion detection accuracy' },
      { value: '5', label: 'feature models: eyes, ears, nose, whiskers, full face' }
    ],
    topics: ['Computer vision', 'YOLOv5', 'EfficientNet-B3', 'Object detection', 'Wildlife conservation'],
    summary: 'Detecting and classifying individual lions with YOLOv5. Separate models for each facial feature are combined into one pipeline; the full-face and whisker models together give the best accuracy.',
    abstract: 'The use of artificial intelligence (AI) in wildlife conservation has become increasingly significant during the past few years. This has lead the way for responsible actions and creative strategies in a number of disciplines relating to wildlife, including species discovery, habitat monitoring, and conservation initiatives. This study mainly focuses on the classification and detection of lions using the YOLOv5 algorithm and bounding boxes. The research leverages computer vision, image classification, and deep convolutional neural networks to achieve accurate results. The EfficientNet_b3 pre-trained model weights are utilized to overwrite the default weights in YOLOv5. The researchers manually labeled and annotated the lion images for training the models. They built individual classification models for various lion features such as eyes, ears, nose, whiskers, and the full face. The accuracy of the classification models varied, with the full face and whiskers models achieving the highest accuracy. The models were loaded and integrated into a pipeline that considers both the full face and whiskers models to improve overall accuracy. The lion classification model achieved an accuracy of 86.8%, while the lion detection model achieved 75.44% accuracy. Overall, this research demonstrates the effectiveness of using YOLOv5 and deep learning techniques for unique lion classification. The study highlights the importance of considering specific lion features and building individual models to achieve the highest accuracy. The proposed pipeline integrating the full face and whiskers models provides promising results for lion classification and detection tasks.'
  },
  {
    id: 'xai',
    track: 'xai',
    title: 'Illuminating The Black Box: Explainable AI (XAI)',
    short: 'Illuminating the Black Box',
    kind: 'Journal article · survey',
    authors: ['Ansh Tandon', 'Rajeel Ansari', 'Chahat Tandon', 'Rohan Shah', 'Ashok Saranya'],
    venue: 'International Journal of Advance Computational Engineering and Networking (IJACEN)',
    volume: '12',
    issue: '3',
    publisher: 'Institute of Research and Journals',
    year: 2024,
    date: '2024-06-26',
    pages: '21–27',
    doi: null,
    url: 'https://ijacen.iraj.in/paperdetails/20639',
    label: 'IJACEN',
    hue: 268,
    numbers: [
      { value: 'Vol. 12', label: 'issue 3, June 2024' },
      { value: '3', label: 'application areas: healthcare, finance, law' }
    ],
    topics: ['Explainable AI', 'Feature attribution', 'Model visualisation', 'AI transparency', 'Interpretability'],
    summary: 'A survey of explainable AI: how feature attribution, model visualisation and local and global explanations make black-box models understandable, where XAI is used, and where it is heading.',
    abstract: 'In recent years, the field of artificial intelligence (AI) has witnessed unprecedented growth, leading to significant advancements in various sectors such as healthcare, finance, and autonomous systems. However, this growth has also brought to light the complexities and opacities of AI models, especially deep learning algorithms, which often function as \'black boxes.\' Explainable Artificial Intelligence (XAI) has emerged as a crucial subfield, aiming to make AI decisions transparent, understandable, and trustworthy for human users. This paper presents a comprehensive survey of the current state of XAI. It begins by exploring the fundamental concepts and methodologies underpinning XAI, including feature attribution, model visualization, and local–global explanations. The paper then delves into domain-specific applications of XAI, highlighting how explainability is being integrated in areas such as healthcare diagnostics, financial decision-making, and legal systems. Furthermore, the survey addresses the ethical implications and challenges in implementing XAI, such as balancing transparency with model complexity and maintaining privacy and security. In the latter part, the paper forecasts future trends and potential avenues in XAI research. These include the development of standardized evaluation metrics for explanations, the integration of causal inference for more insightful explanations, the rise of user-centric explanation interfaces, and the potential regulatory landscape shaping the adoption of XAI. By providing a holistic view of the current achievements and potential future directions, this paper aims to guide researchers, practitioners, and policymakers in the evolving landscape of explainable AI.'
  }
]

const surname = a => a.split(' ').slice(-1)[0]
const initials = a => a.split(' ').slice(0, -1).map(p => p[0] + '.').join(' ')

// APA 7 and BibTeX, built only from the fields above (missing fields are left out, never guessed)
export function apa (p) {
  const who = p.authors ? p.authors.map(a => `${surname(a)}, ${initials(a)}`).join(', ').replace(/, ([^,]+)$/, ', & $1') : 'Tandon, A.'
  const year = p.year ? ` (${p.year}).` : ' (n.d.).'
  const link = p.doi ? ` https://doi.org/${p.doi}` : p.url ? ` ${p.url}` : ''
  if (p.series) {
    // chapter in an edited book (conference proceedings)
    return `${who}${year} ${p.title}. In ${p.book}${p.pages ? ` (pp. ${p.pages})` : ''}. ${p.publisher}.${link}`
  }
  const vol = p.volume ? `, ${p.volume}${p.issue ? `(${p.issue})` : ''}` : ''
  return `${who}${year} ${p.title}. ${p.venue}${vol}${p.pages ? `, ${p.pages}` : ''}.${link}`
}
export function bibtex (p) {
  const key = `tandon${p.year || ''}${p.short.split(' ')[0].toLowerCase()}`
  const fields = [
    ['title', `{${p.title}}`],
    ['author', p.authors ? p.authors.join(' and ') : 'Tandon, Ansh'],
    [p.series ? 'booktitle' : 'journal', p.book || p.venue],
    ['volume', p.volume],
    ['number', p.issue],
    ['series', p.series],
    ['publisher', p.publisher],
    ['year', p.year],
    ['pages', p.pages && p.pages.replace('–', '--')],
    ['doi', p.doi],
    ['url', p.doi ? null : p.url]
  ].filter(([, v]) => v)
  return `@${p.series ? 'inproceedings' : 'article'}{${key},\n${fields.map(([k, v]) => `  ${k} = {${v}}`).join(',\n')}\n}`
}

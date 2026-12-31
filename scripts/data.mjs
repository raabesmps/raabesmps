// Single source for what the components say. The README alt texts and text versions must match it.
export const metrics = [
  { id: 'payments', icon: 'card', value: '70%', text: 'of new purchases via PIX and boleto.' },
  { id: 'scheduling', icon: 'calendar', value: '−60%', text: 'in scheduling errors due to disconnected accounts.' },
  { id: 'customers', icon: 'people', value: '5K', text: 'paying customers.' },
]

export const projects = [
  { id: 'mes-certo', name: 'Mês Certo',
    links: [['Live demo', 'https://mes-certo.aquifunciona.dev.br'], ['Showcase repository', 'https://github.com/raabesmps/mes-certo']],
    cover: 'Book cover with a travel photo, pink flowers and a compass',
    screenshot: 'Mês Certo showing the best months for hiking in Paraty', identity: 'travel', text: 'A data-driven travel planning plugin: best month to go, attractions, map and itinerary.', tech: ['PHP', 'WordPress', 'React', 'PHPUnit'] },
  { id: 'howler', name: 'Howler',
    links: [['Live demo', 'https://howler.aquifunciona.dev.br'], ['Source code', 'https://github.com/raabesmps/howler']],
    cover: 'Book cover with an envelope closed by a paw wax seal',
    screenshot: 'Six Howler screens, from writing the message to the envelope burning', identity: 'letter', text: 'Ephemeral voice messages through single-use links, handling concurrency, tokens and AI integrations.', tech: ['Laravel', 'Vue.js', 'TypeScript', 'PostgreSQL'] },
  { id: 'erilea', name: 'Erilea Map',
    links: [['Live demo', 'https://demo-erilea.aquifunciona.dev.br'], ['Source code', 'https://github.com/raabesmps/erilea-map'], ['Devlog', 'https://erilea.aquifunciona.dev.br']],
    cover: 'Book cover with a fantasy map scroll and a compass',
    screenshot: 'Erilea Map on desktop, with the book selector and journey routes', identity: 'atlas', text: 'An interactive fantasy map with navigation designed to avoid spoilers, cartography, rendering and automated tests.', tech: ['Vue.js', 'TypeScript', 'Leaflet'] },
  { id: 'divino', name: 'Divino',
    links: [],
    cover: 'Book cover with a monitor showing connected robots, a cup and books', identity: 'agents', note: 'Personal, private project', text: 'A personal multi-agent orchestrator with scheduled runs, history, cost monitoring, fallback and human approval.', tech: ['HTML', 'JavaScript'] },
]

export const core = [
  { id: 'php', name: 'PHP' },
  { id: 'laravel', name: 'Laravel' },
  { id: 'vue', name: 'Vue.js' },
  { id: 'typescript', name: 'TypeScript' },
]

export const shelves = [
  { icon: 'data', name: 'Backend & Data', tech: ['Python', 'REST', 'GraphQL', 'PostgreSQL', 'MySQL', 'SQL Server', 'Redis'] },
  { icon: 'frontend', name: 'Frontend Engineering', tech: ['JavaScript', 'Nuxt', 'React', 'Tailwind CSS'] },
  { icon: 'architecture', name: 'Architecture & Messaging', tech: ['DDD', 'SOLID', 'RabbitMQ', 'Amazon SQS'] },
  { icon: 'delivery', name: 'Infrastructure & Delivery', tech: ['AWS', 'Docker', 'GitHub Actions', 'GitLab CI/CD', 'Azure DevOps'] },
  { icon: 'testing', name: 'Testing & Observability', tech: ['PHPUnit', 'Vitest', 'Playwright', 'Grafana', 'Sentry'] },
]

/** The Technical Library of the editorial edition, as approved in G7.7.2-D. */
export const technicalLibrary = {
  volumes: ['PHP', 'Laravel', 'Vue.js', 'TypeScript'],
  notes: [
    { title: 'Backend & Data', tech: ['Python', 'REST', 'GraphQL', 'PostgreSQL', 'MySQL', 'SQL Server', 'Redis'] },
    { title: 'Frontend', tech: ['JavaScript', 'Nuxt', 'React', 'Tailwind CSS'] },
    { title: 'Architecture & Messaging', tech: ['DDD', 'SOLID', 'RabbitMQ', 'Amazon SQS'] },
    { title: 'Infrastructure & Delivery', tech: ['AWS', 'Docker', 'GitLab CI/CD', 'GitHub Actions', 'Azure DevOps'] },
    { title: 'Testing & Observability', tech: ['PHPUnit', 'Vitest', 'Playwright', 'Grafana', 'Sentry'] },
  ],
}

/** Section titles of the editorial edition. `anchor` is set by hand: GitHub derives none from an image. */
export const titles = [
  { id: 'hello', anchor: 'hello', text: 'Hello, curious human.' },
  { id: 'impact', anchor: 'professional-impact', text: 'Professional impact' },
  { id: 'bookshelf', anchor: 'bookshelf', text: 'The Developer’s Bookshelf' },
  { id: 'library', anchor: 'technical-library', text: 'The Technical Library' },
  { id: 'code', anchor: 'behind-the-code', text: 'Behind the code' },
  { id: 'note', anchor: 'note-from-my-cat', text: 'A note from my cat' },
  { id: 'contact', anchor: 'contact', text: 'Let’s build something interesting.' },
]

/** The colophon, as approved in G7.7.2-E. The cat is never named here. */
export const closing = {
  practices: [
    ['Decisions and trade-offs', ' are written down.'],
    ['Critical flows', ' are covered by automated tests.'],
    ['CI/CD', ' is reproducible.'],
    ['Accessibility, performance and maintainability', ' are part of the work.'],
    ['I use AI agents,', ' and I remain responsible for what gets delivered.'],
  ],
  links: [['Portfolio', 'https://aquifunciona.dev.br'], ['LinkedIn', 'https://www.linkedin.com/in/ssampaior'], ['raabesmps@gmail.com', 'mailto:raabesmps@gmail.com']],
  inspection: 'OFFICIAL INSPECTION',
  note: 'All projects have been personally supervised. Mostly from a comfortable sleeping position.',
  signature: '— Chief Sleeping Officer',
  approval: 'Approved by the cat.',
  cat: 'An orange cat sitting contentedly',
}

/** The opening of the editorial edition. Approved wording: change only with approval. */
export const opening = {
  identity: 'Raabe Sampaio, Full Stack Developer. Backend systems, software architecture and integrations. PHP, Laravel, Vue.js and TypeScript.',
  links: [['Portfolio', 'https://aquifunciona.dev.br'], ['LinkedIn', 'https://www.linkedin.com/in/ssampaior'], ['Email', 'mailto:raabesmps@gmail.com'], ['Português', '#versão-em-português']],
  paragraphs: [
    'I\'ve been developing software for nearly 10 years, working across payments, travel, social media and artificial intelligence.',
    'In my spare time, I read fantasy, write, build side projects and turn fictional maps into interactive experiences.',
  ],
  note: 'I have a cat, an inconvenient sense of curiosity and a hard time keeping my hobbies code-free.',
  signature: '— Raabe',
  availability: 'Available for remote roles',
  languages: ['Portuguese — Native', 'English — C2', 'Spanish — Intermediate'],
  cat: 'A curious orange cat peeking over a pile of books',
}

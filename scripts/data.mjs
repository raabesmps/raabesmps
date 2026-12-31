// Single source for what the components say. The README alt texts and text versions must match it.
export const metrics = [
  { id: 'payments', icon: 'card', value: '70%', text: 'of new purchases via PIX and boleto.' },
  { id: 'scheduling', icon: 'calendar', value: '−60%', text: 'in scheduling errors due to disconnected accounts.' },
  { id: 'customers', icon: 'people', value: '5K', text: 'paying customers.' },
]

export const projects = [
  { id: 'mes-certo', name: 'Mês Certo', identity: 'travel', text: 'A data-driven travel planning plugin: best month to go, attractions, map and itinerary.', tech: ['PHP', 'WordPress', 'React', 'PHPUnit'] },
  { id: 'howler', name: 'Howler', identity: 'letter', text: 'Ephemeral voice messages through single-use links, handling concurrency, tokens and AI integrations.', tech: ['Laravel', 'Vue.js', 'TypeScript', 'PostgreSQL'] },
  { id: 'erilea', name: 'Erilea Map', identity: 'atlas', text: 'An interactive fantasy map with navigation designed to avoid spoilers, cartography, rendering and automated tests.', tech: ['Vue.js', 'TypeScript', 'Leaflet'] },
  { id: 'divino', name: 'Divino', identity: 'agents', note: 'Personal, private project', text: 'A personal multi-agent orchestrator with scheduled runs, history, cost monitoring, fallback and human approval.', tech: ['HTML', 'JavaScript'] },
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

/** Section titles of the editorial edition. `anchor` is set by hand: GitHub derives none from an image. */
export const titles = [
  { id: 'hello', anchor: 'hello', text: 'Hello, curious human.' },
  { id: 'impact', anchor: 'professional-impact', text: 'Professional impact' },
  { id: 'bookshelf', anchor: 'bookshelf', text: 'The Developer’s Bookshelf' },
  { id: 'library', anchor: 'technical-library', text: 'The Technical Library' },
  { id: 'code', anchor: 'behind-the-code', text: 'Behind the code' },
  { id: 'note', anchor: 'note-from-my-cat', text: 'A note from my cat' },
]

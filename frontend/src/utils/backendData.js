import { getHistoryPage, getVideoResults } from '../lib/api.js'

export async function getAllHistory() {
  const items = []
  const pageSize = 100
  for (let offset = 0; ; offset += pageSize) {
    const page = await getHistoryPage(pageSize, offset)
    items.push(...page.items)
    if (page.items.length < pageSize) return items
  }
}

export async function getEventsForHistory(history, category) {
  const jobs = history.filter((video) => Number(video[`${category.slice(0, -1)}_count`] || 0) > 0)
  const events = []
  const batchSize = 4
  for (let index = 0; index < jobs.length; index += batchSize) {
    const batch = await Promise.all(
      jobs.slice(index, index + batchSize).map(async (video) => {
        const jobEvents = []
        const pageSize = 500
        const total = Number(video[`${category.slice(0, -1)}_count`] || 0)
        for (let offset = 0; offset < total; offset += pageSize) {
          const page = await getVideoResults(video.id, pageSize, offset)
          jobEvents.push(...page[category].items)
        }
        return jobEvents
      }),
    )
    for (const pageEvents of batch) events.push(...pageEvents)
  }
  return events
}

export async function loadHistoryAndEvents(category) {
  const history = await getAllHistory()
  const events = await getEventsForHistory(history, category)
  return { history, events }
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

function normalizeVideoUrls(video) {
  if (!API_BASE || !video) return video
  const normalize = (url) => (url ? new URL(url, `${API_BASE}/`).toString() : url)
  return {
    ...video,
    annotated_video_url: normalize(video.annotated_video_url),
    status_url: normalize(video.status_url),
    results_url: normalize(video.results_url),
  }
}

async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_BASE}${path}`, options)
  } catch {
    throw new Error(
      'RoadGuard backend is unreachable. Check VITE_API_BASE_URL and confirm the Flask service is running.',
    )
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try {
      const body = await response.json()
      if (body.error) message = body.error
    } catch {
      if (response.statusText) message = response.statusText
    }
    throw new Error(message)
  }
  return response
}

export async function getApiHealth() {
  const response = await request('/api/health')
  return response.json()
}

export async function getHistoryPage(limit = 100, offset = 0) {
  const response = await request(`/api/history?limit=${limit}&offset=${offset}`)
  const page = await response.json()
  return { ...page, items: page.items.map(normalizeVideoUrls) }
}

export async function getVideoStatus(videoId) {
  const response = await request(`/api/videos/${encodeURIComponent(videoId)}/status`)
  return normalizeVideoUrls(await response.json())
}

export async function getVideoResults(videoId, limit = 100, offset = 0) {
  const response = await request(
    `/api/videos/${encodeURIComponent(videoId)}/results?limit=${limit}&offset=${offset}`,
  )
  return normalizeVideoUrls(await response.json())
}

export async function getAllVideoEvents(videoId) {
  const pageSize = 500
  const firstPage = await getVideoResults(videoId, pageSize, 0)
  const events = {
    detections: [...firstPage.detections.items],
    risks: [...firstPage.risks.items],
    hazards: [...firstPage.hazards.items],
    totals: {
      detections: firstPage.detections.total,
      risks: firstPage.risks.total,
      hazards: firstPage.hazards.total,
    },
  }
  const largestTotal = Math.max(...Object.values(events.totals), 0)
  for (let offset = pageSize; offset < largestTotal; offset += pageSize) {
    const page = await getVideoResults(videoId, pageSize, offset)
    events.detections.push(...page.detections.items)
    events.risks.push(...page.risks.items)
    events.hazards.push(...page.hazards.items)
  }
  return events
}

export async function uploadVideo(file) {
  const formData = new FormData()
  formData.append('video', file)
  const response = await request('/api/videos', {
    method: 'POST',
    body: formData,
  })
  return normalizeVideoUrls(await response.json())
}

export async function getAnnotatedVideo(videoId) {
  const response = await request(
    `/api/videos/${encodeURIComponent(videoId)}/output`,
  )
  return response.blob()
}

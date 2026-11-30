// @vitest-environment jsdom
/*============================================================================*\
  journeyEndedLive.test.ts — โหมด live: ทริปที่จบตอนปิดแอป (backend เป็นตัวปิดทริปตอน GET)
  GET /journeys/active?includeEnded=true คืนทริปที่จบ → ต้องจำไว้รอกดรับรางวัล แม้เรียกครั้งถัดไปได้ null
\*============================================================================*/
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const USER = { id: 'u1', username: 'mint', email: 'm@x.io', level: 1, exp: 0, coins: 0, streak: 0, bmi: 21 }
const ENDED = {
  id: 'j1', userId: 'u1', destinationMapId: 'lotus-pond', routeMapIds: ['lotus-pond'], progressOnCurrentMapSteps: 100,
  startedAt: '2026-11-29T01:00:00.000Z', deadlineAt: '2026-11-29T16:59:59.999Z', status: 'TIME_UP',
}
let activeResponses: unknown[] = []
const urls: string[] = []

beforeEach(() => {
  vi.resetModules()
  vi.stubEnv('VITE_API_MODE', 'live')
  vi.stubEnv('VITE_API_BASE_URL', '/api')
  urls.length = 0
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    urls.push(url)
    if (url === '/api/users/me') return new Response(JSON.stringify(USER), { status: 200 })
    if (url.startsWith('/api/journeys/active')) return new Response(JSON.stringify(activeResponses.shift() ?? null), { status: 200 })
    return new Response('{}', { status: 200 })
  }))
  window.localStorage.setItem('bloom:auth-token', 'tkn')
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  window.localStorage.clear()
})

describe('getActiveJourney (live) — ทริปที่ backend ปิดให้ตอนเปิดแอป', () => {
  it('ส่ง includeEnded=true, คืนทริปที่จบ และยังเห็นหน้าสรุปจนกว่าจะกดรับ', async () => {
    activeResponses = [ENDED, null, null]
    const api = await import('../journey.api')
    expect((await api.getActiveJourney())?.status).toBe('TIME_UP')
    expect(urls).toContain('/api/journeys/active?includeEnded=true')
    // backend ตอบ null แล้ว แต่ยังไม่ได้กดรับ → ต้องยังได้ทริปที่จบ
    expect((await api.getActiveJourney())?.id).toBe('j1')
    api.clearPendingJourneyClaim()
    expect(await api.getActiveJourney()).toBeNull()
  })
})

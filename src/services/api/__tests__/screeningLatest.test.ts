// @vitest-environment jsdom
/*============================================================================*\
  screeningLatest.test.ts — GET /screening/me/latest: ผู้ใช้ที่ยังไม่เคยทำแบบคัดกรอง backend ตอบ 404
  ต้องได้ null (ไม่ใช่ error) ส่วน error อื่นยังต้องโยนต่อ
\*============================================================================*/
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

let status = 200
let body: unknown = null

beforeEach(() => {
  vi.resetModules()
  vi.stubEnv('VITE_API_MODE', 'live')
  vi.stubEnv('VITE_API_BASE_URL', '/api')
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(body), { status })))
  window.localStorage.setItem('bloom:auth-token', 'tkn')
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  window.localStorage.clear()
})

describe('getLatestScreening (live)', () => {
  it('404 (ยังไม่เคยทำ) → null', async () => {
    status = 404
    body = { error: { code: 'NOT_FOUND', message: 'No screening found' } }
    const mental = await import('../mental.api')
    await expect(mental.getLatestScreening()).resolves.toBeNull()
  })

  it('200 → คืนผลล่าสุด', async () => {
    status = 200
    body = { id: 's1', riskLevel: 'LOW' }
    const mental = await import('../mental.api')
    await expect(mental.getLatestScreening()).resolves.toMatchObject({ id: 's1' })
  })

  it('500 → ยังโยน error', async () => {
    status = 500
    body = { error: { code: 'INTERNAL', message: 'boom' } }
    const mental = await import('../mental.api')
    await expect(mental.getLatestScreening()).rejects.toBeTruthy()
  })
})

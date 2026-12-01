// @vitest-environment jsdom
/*============================================================================*\
  accountSwitch.test.ts — สลับบัญชีในแท็บเดียวกัน (audit #7, โหมด live)
  - getCachedMe ต้องไม่คืนโปรไฟล์ของบัญชีก่อนหน้า
  - logout ต้องยิง POST /auth/logout พร้อม token (ให้ backend เพิกถอน session) แล้วค่อยล้าง token
\*============================================================================*/
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type Call = { method: string; url: string; auth: string | null }
let calls: Call[] = []
let meByToken: Record<string, { id: string; username: string }> = {}

beforeEach(() => {
  vi.resetModules()
  vi.stubEnv('VITE_API_MODE', 'live')
  vi.stubEnv('VITE_API_BASE_URL', '/api')
  calls = []
  meByToken = { tokA: { id: 'uA', username: 'alice' }, tokB: { id: 'uB', username: 'bob' } }
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit = {}) => {
    const headers = (init.headers ?? {}) as Record<string, string>
    const auth = headers.Authorization ?? null
    calls.push({ method: init.method ?? 'GET', url, auth })
    if (url === '/api/auth/login') {
      const body = JSON.parse(init.body as string) as { username: string }
      const token = body.username === 'alice' ? 'tokA' : 'tokB'
      return new Response(JSON.stringify({ token, user: meByToken[token] }), { status: 200 })
    }
    if (url === '/api/users/me') {
      const token = auth?.replace('Bearer ', '') ?? ''
      const me = meByToken[token]
      return me ? new Response(JSON.stringify(me), { status: 200 }) : new Response('{}', { status: 401 })
    }
    if (url === '/api/auth/logout') {
      return auth ? new Response(JSON.stringify({ success: true }), { status: 200 }) : new Response('{}', { status: 401 })
    }
    return new Response('{}', { status: 200 })
  }))
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  window.localStorage.clear()
})

describe('สลับบัญชีในแท็บเดียวกัน', () => {
  it('getCachedMe หลังสลับบัญชีได้โปรไฟล์ของบัญชีใหม่', async () => {
    const user = await import('../user.api')
    await user.login({ username: 'alice', password: 'x' })
    expect((await user.getCachedMe()).username).toBe('alice')

    await user.logout()
    await user.login({ username: 'bob', password: 'x' })
    expect((await user.getCachedMe()).username).toBe('bob')
  })

  it('แคชยังใช้ซ้ำได้ถ้า token เดิม (ไม่ยิง /users/me ซ้ำ)', async () => {
    const user = await import('../user.api')
    await user.login({ username: 'alice', password: 'x' })
    await user.getCachedMe()
    await user.getCachedMe()
    expect(calls.filter((c) => c.url === '/api/users/me')).toHaveLength(1)
  })

  it('logout ล้าง token ในเครื่องทันที และส่ง token เดิมไปให้ backend เพิกถอน session', async () => {
    const user = await import('../user.api')
    await user.login({ username: 'alice', password: 'x' })
    await user.logout()
    const logoutCall = calls.find((c) => c.url === '/api/auth/logout')
    expect(logoutCall?.auth).toBe('Bearer tokA')
    expect(window.localStorage.getItem('bloom:auth-token')).toBeNull()
  })

  it('logout ที่ยังค้าง (เน็ตช้า) ไม่ลบ token ของบัญชีใหม่ที่ล็อกอินซ้อนเข้ามา', async () => {
    const user = await import('../user.api')
    await user.login({ username: 'alice', password: 'x' })
    const realFetch = fetch
    let releaseLogout: (r: Response) => void = () => {}
    vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit = {}) => {
      if (url === '/api/auth/logout') return new Promise<Response>((resolve) => { releaseLogout = resolve })
      return realFetch(url, init)
    }))
    const pending = user.logout() // UserContext ไม่ await
    expect(window.localStorage.getItem('bloom:auth-token')).toBeNull() // ออกจากระบบในเครื่องทันที
    await user.login({ username: 'bob', password: 'x' })
    releaseLogout(new Response('{}', { status: 401 })) // ตอบช้า และเป็น 401
    await pending
    expect(window.localStorage.getItem('bloom:auth-token')).toBe('tokB')
    expect((await user.getCachedMe()).username).toBe('bob')
  })

  it('logout ยังล้าง token ในเครื่องแม้ backend ล้ม', async () => {
    const user = await import('../user.api')
    await user.login({ username: 'alice', password: 'x' })
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('offline') }))
    await expect(user.logout()).resolves.toBeUndefined()
    expect(window.localStorage.getItem('bloom:auth-token')).toBeNull()
  })
})

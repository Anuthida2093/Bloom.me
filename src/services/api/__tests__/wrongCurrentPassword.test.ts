// @vitest-environment jsdom
/*============================================================================*\
  wrongCurrentPassword.test.ts — รหัสผ่านปัจจุบันผิดตอนเปลี่ยนรหัส/ลบบัญชี (audit #6)
  backend ตอบ 400 INVALID_CURRENT_PASSWORD → ต้องได้ข้อความ "รหัสผ่านปัจจุบันไม่ถูกต้อง" และ token ต้องไม่ถูกลบ
  ส่วน 401 จริง (เซสชันหมดอายุ) ยังลบ token เหมือนเดิม
\*============================================================================*/
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

let status = 400
let body: unknown = { error: { code: 'INVALID_CURRENT_PASSWORD', message: 'Incorrect current password' } }

beforeEach(() => {
  vi.resetModules()
  vi.stubEnv('VITE_API_MODE', 'live')
  vi.stubEnv('VITE_API_BASE_URL', '/api')
  status = 400
  body = { error: { code: 'INVALID_CURRENT_PASSWORD', message: 'Incorrect current password' } }
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(body), { status })))
  window.localStorage.setItem('bloom:auth-token', 'tkn')
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  window.localStorage.clear()
})

describe('รหัสผ่านปัจจุบันผิด (live)', () => {
  it('เปลี่ยนรหัสผ่าน: ได้ข้อความรหัสผ่านผิด และยังล็อกอินอยู่', async () => {
    const user = await import('../user.api')
    await expect(user.changePassword({ currentPassword: 'x', newPassword: 'NewPassword1' })).rejects.toMatchObject({
      status: 400, userMessage: 'รหัสผ่านปัจจุบันไม่ถูกต้อง', code: 'INVALID_CURRENT_PASSWORD',
    })
    expect(window.localStorage.getItem('bloom:auth-token')).toBe('tkn')
  })

  it('ลบบัญชี: ได้ code INVALID_CURRENT_PASSWORD และ token ไม่ถูกลบ', async () => {
    const user = await import('../user.api')
    await expect(user.deleteAccount('wrong')).rejects.toMatchObject({ code: 'INVALID_CURRENT_PASSWORD' })
    expect(window.localStorage.getItem('bloom:auth-token')).toBe('tkn')
  })

  it('401 จริง (เซสชันหมดอายุ) ยังลบ token', async () => {
    status = 401
    body = { error: { code: 'UNAUTHORIZED', message: 'Session expired' } }
    const user = await import('../user.api')
    await expect(user.changePassword({ currentPassword: 'x', newPassword: 'NewPassword1' })).rejects.toMatchObject({ status: 401 })
    expect(window.localStorage.getItem('bloom:auth-token')).toBeNull()
  })
})

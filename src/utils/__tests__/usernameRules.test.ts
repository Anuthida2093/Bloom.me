import { describe, expect, it } from 'vitest'
import { validateUsername } from '../usernameRules'

describe('validateUsername (ตรงกับ backend usernameSchema)', () => {
  it('ผ่านเมื่อยาว 3–30 ตัวหลัง trim และไม่มี @', () => {
    expect(validateUsername('abc')).toBeNull()
    expect(validateUsername('  mint_99  ')).toBeNull()
    expect(validateUsername('a'.repeat(30))).toBeNull()
  })

  it('สั้น/ยาวเกิน/มี @ → บอกสาเหตุ', () => {
    expect(validateUsername('ab')).toBe('tooShort')
    expect(validateUsername('   ab   ')).toBe('tooShort')
    expect(validateUsername('a'.repeat(31))).toBe('tooLong')
    expect(validateUsername('me@example.com')).toBe('hasAt')
  })
})

// @vitest-environment jsdom
/*============================================================================*\
  adaptersMbti.test.ts — toUserData: mbtiType null จาก backend = ยังไม่ได้เลือก (audit #8)
  ต้องคง null ไว้ (หน้าเลือก MBTI ขึ้น) ไม่ใช่กลายเป็นค่าเริ่มต้น INFP
\*============================================================================*/
import { describe, expect, it } from 'vitest'
import { toUserData } from '../adapters'
import { DEFAULT_USER_DATA } from '../../../types'

describe('toUserData mbtiType', () => {
  it('null จาก backend → null (ผู้ใช้ใหม่ต้องเห็นหน้าเลือก MBTI)', () => {
    expect(toUserData({ id: 'u1', mbtiType: null }).mbtiType).toBeNull()
  })

  it('มีค่า → ใช้ค่านั้น', () => {
    expect(toUserData({ id: 'u1', mbtiType: 'ENTP' }).mbtiType).toBe('ENTP')
  })

  it('response ไม่มี field (เช่น select ย่อยตอนให้รางวัล) → ใช้ค่าเดิมในแคช', () => {
    const prev = { ...DEFAULT_USER_DATA, id: 'u1', mbtiType: 'ISTJ' as const }
    expect(toUserData({ id: 'u1', coins: 5 }, prev).mbtiType).toBe('ISTJ')
    const prevUnset = { ...DEFAULT_USER_DATA, id: 'u1', mbtiType: null }
    expect(toUserData({ id: 'u1', coins: 5 }, prevUnset).mbtiType).toBeNull()
  })
})

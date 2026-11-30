/*============================================================================*\
  oncePerDay.test.ts — ค่าตัดสิน A: phys-soil-restoration / ment-reframer-journal / ment-gratitude-shield
  ทำได้วันละครั้ง (ตรงกับ backend isDaily false + maxPerDay 1) — ทำแล้ววันนี้ = done, พรุ่งนี้ทำใหม่ได้
\*============================================================================*/
import { describe, expect, it } from 'vitest'
import { isQuestDoneNow } from '../questCompletion'
import { findQuestByCode } from '../../config/questCatalog'
import type { QuestLogEntry } from '../../types'

const CODES = ['phys-soil-restoration', 'ment-reframer-journal', 'ment-gratitude-shield'] as const
const log = (code: string, completedAt: string): QuestLogEntry => ({
  id: `${code}-${completedAt}`, status: 'COMPLETED', userId: 'u1', questId: 'q', quest: { code }, logDate: null, completedAt,
})

describe('ค่าตัดสิน A: เควสเสริมวันละครั้ง', () => {
  it.each(CODES)('%s: ติดธง oncePerDay และไม่ใช่ daily', (code) => {
    expect(findQuestByCode(code)).toMatchObject({ isDaily: false, oncePerDay: true })
  })

  it.each(CODES)('%s: ทำแล้ววันนี้ = done, วันถัดไป (เวลาไทย) ทำใหม่ได้', (code) => {
    const logs = [log(code, '2026-11-30T05:00:00.000Z')] // 12:00 ไทย
    expect(isQuestDoneNow(logs, code, new Date('2026-11-30T10:00:00.000Z'))).toBe(true)
    expect(isQuestDoneNow(logs, code, new Date('2026-11-30T17:30:00.000Z'))).toBe(false) // 00:30 ไทยวันถัดไป
  })

  it('know-content-review เป็น daily อยู่แล้ว (วันละครั้ง)', () => {
    expect(findQuestByCode('know-content-review')?.isDaily).toBe(true)
  })
})

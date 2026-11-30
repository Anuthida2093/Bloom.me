/*============================================================================*\
  bangkokDay.test.ts — "วันนี้" ต้องตัดตามเวลาไทยเหมือน backend ไม่ใช่โซนเวลาเครื่อง (audit #14)
\*============================================================================*/
import { describe, expect, it } from 'vitest'
import { isSameBangkokDay } from '../progression'
import { isQuestDoneNow } from '../questCompletion'
import type { QuestLogEntry } from '../../types'

describe('isSameBangkokDay', () => {
  // 2026-11-30 23:30 ไทย = 16:30Z · 2026-12-01 00:30 ไทย = 17:30Z (ข้ามเที่ยงคืนไทย แต่ UTC ยังวันเดียวกัน)
  const beforeMidnightBkk = new Date('2026-11-30T16:30:00.000Z')
  const afterMidnightBkk = new Date('2026-11-30T17:30:00.000Z')

  it('ข้ามเที่ยงคืนไทย = คนละวัน แม้วันที่ UTC เดียวกัน', () => {
    expect(isSameBangkokDay(beforeMidnightBkk.toISOString(), afterMidnightBkk)).toBe(false)
  })

  it('ช่วงที่ UTC ข้ามวันแต่ไทยยังวันเดียวกัน = วันเดียวกัน', () => {
    // 2026-12-01 06:00 ไทย (23:00Z ของ 30) กับ 2026-12-01 08:00 ไทย (01:00Z ของ 1)
    expect(isSameBangkokDay('2026-11-30T23:00:00.000Z', new Date('2026-12-01T01:00:00.000Z'))).toBe(true)
  })

  it('ค่าว่าง/ไม่ใช่วันที่ → false', () => {
    expect(isSameBangkokDay(null, afterMidnightBkk)).toBe(false)
    expect(isSameBangkokDay('not-a-date', afterMidnightBkk)).toBe(false)
  })
})

describe('isQuestDoneNow ตัดวันตามเวลาไทย', () => {
  const log = (completedAt: string): QuestLogEntry => ({
    id: 'l1', status: 'COMPLETED', userId: 'u1', questId: 'q1', quest: { code: 'phys-green-vision' }, logDate: null, completedAt,
  })

  it('ทำตอน 23:30 ไทย → หลังเที่ยงคืนไทยเควสรายวันต้องรีเซ็ต', () => {
    const logs = [log('2026-11-30T16:30:00.000Z')]
    expect(isQuestDoneNow(logs, 'phys-green-vision', new Date('2026-11-30T16:45:00.000Z'))).toBe(true)
    expect(isQuestDoneNow(logs, 'phys-green-vision', new Date('2026-11-30T17:30:00.000Z'))).toBe(false)
  })
})

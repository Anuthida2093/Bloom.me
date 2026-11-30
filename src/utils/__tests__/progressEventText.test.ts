import { describe, expect, it } from 'vitest'
import { describeProgressEventView } from '../progressEventText'
import { th, type TranslationKey } from '../../i18n/th'
import type { ProgressEvent } from '../../services/api/activity.api'

const tv = (key: TranslationKey, vars: Record<string, string | number>) =>
  th[key].replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m))

describe('describeProgressEventView — ข้อมูลไม่ครบต้องไม่พัง', () => {
  it('ไม่มี event.user → ใช้ชื่อสำรอง', () => {
    const event = { id: 'e1', type: 'LEVEL_UP', payload: { level: 5 }, createdAt: 'x' } as unknown as ProgressEvent
    expect(describeProgressEventView(event, tv, 'th').text).toBe('เพื่อนของคุณ เลื่อนเป็นเลเวล 5 แล้ว')
  })

  it('user เป็น null + ไม่มี payload → ไม่ throw', () => {
    const event = { id: 'e2', type: 'QUEST_COMPLETED', user: null, createdAt: 'x' } as unknown as ProgressEvent
    expect(() => describeProgressEventView(event, tv, 'th')).not.toThrow()
    expect(describeProgressEventView(event, tv, 'th').text).toContain('เพื่อนของคุณ')
  })

  it('ชนิดเหตุการณ์ที่ไม่รู้จัก → ข้อความกลาง', () => {
    const event = { id: 'e3', type: 'SOMETHING_NEW', payload: {}, user: { id: 'u', username: 'ploy', avatarUrl: null }, createdAt: 'x' } as unknown as ProgressEvent
    expect(describeProgressEventView(event, tv, 'th').text).toBe('ploy มีความคืบหน้าใหม่')
  })
})

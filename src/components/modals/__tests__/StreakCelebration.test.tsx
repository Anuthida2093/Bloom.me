// @vitest-environment jsdom
/*============================================================================*\
  StreakCelebration.test.tsx — [รอบ 2 ข้อ 4] โหมด live ซ่อนปุ่ม "รับไอเทม" ของรางวัล streak 7/30 วัน
  (golden-crown / glowing-butterfly ยังไม่มีใน backend) · mock mode แสดงและกดรับได้เหมือนเดิม
\*============================================================================*/
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'

vi.mock('../../../context/AudioContext', () => ({ useAudio: () => ({ playGameSound: vi.fn() }) }))

import StreakCelebration from '../StreakCelebration'

async function renderOpened(props: Parameters<typeof StreakCelebration>[0]) {
  vi.useFakeTimers()
  render(<StreakCelebration {...props} />)
  // หีบเปิดหลัง 600ms ถึงจะเห็นข้อมูลรางวัลและปุ่ม
  await act(async () => { vi.advanceTimersByTime(700) })
  vi.useRealTimers()
}

afterEach(() => { cleanup(); vi.useRealTimers() })

describe('StreakCelebration', () => {
  it('mock mode (canClaim ค่าเริ่มต้น): มีปุ่มรับไอเทม และกดแล้วเรียก onClaim ด้วย golden-crown', async () => {
    const onClaim = vi.fn()
    await renderOpened({ days: 7, onClaim })
    fireEvent.click(screen.getByRole('button', { name: /รับไอเทม/ }))
    expect(onClaim).toHaveBeenCalledWith('golden-crown')
  })

  it('live mode (canClaim=false): ไม่มีปุ่มรับไอเทม แต่ยังปิดป๊อปอัปได้', async () => {
    const onClaim = vi.fn()
    const onClose = vi.fn()
    await renderOpened({ days: 30, canClaim: false, onClaim, onClose })
    expect(screen.queryByRole('button', { name: /รับไอเทม/ })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'ปิด' }))
    expect(onClose).toHaveBeenCalled()
    expect(onClaim).not.toHaveBeenCalled()
  })
})

/*============================================================================*\
  leaderboardRank.test.ts — [รอบ 2 ข้อ 3] backend ต่อท้ายแถวของผู้ใช้เองพร้อม rank จริงถ้าอยู่นอก top 50
  → แถวนั้นแสดงอันดับจริง (ไม่ใช่ลำดับในอาร์เรย์) และ "อันดับของฉัน" ใช้ค่านั้น
\*============================================================================*/
import { describe, expect, it } from 'vitest'
import type { LeaderboardPlayer } from '../../config/leaderboardData'
import { displayRank, myRankFrom } from '../leaderboardRank'

const player = (id: string, level: number, rank?: number): LeaderboardPlayer => ({
  id, username: id, mbtiType: 'INFP', level, knowledgeStack: 0, healthStack: 0, emotionStack: 0, rank,
})

describe('displayRank', () => {
  it('แถวปกติใช้ลำดับในรายการ · แถวที่ backend ต่อท้าย (rank เกินจำนวนแถว) ใช้ rank จริง', () => {
    const list = [player('a', 9, 1), player('b', 8, 2), player('me', 1, 132)]
    expect(list.map((p, i) => displayRank(p, i, list.length))).toEqual([1, 2, 132])
  })

  it('mock (ไม่มี rank) ใช้ลำดับในรายการ', () => {
    expect(displayRank(player('a', 1), 4, 10)).toBe(5)
  })
})

describe('myRankFrom', () => {
  it('อยู่นอก top 50 → ใช้ rank จริงจากแถวที่ต่อท้าย', () => {
    const list = [player('a', 9, 1), player('b', 8, 2), player('me', 1, 132)]
    expect(myRankFrom(list, 'me', 1, (p) => p.level)).toBe(132)
  })

  it('อยู่ใน top 50 → นับคนที่สูงกว่า + 1 (ไม่นับแถวของตัวเอง)', () => {
    const list = [player('a', 9, 1), player('me', 5, 2), player('b', 3, 3)]
    expect(myRankFrom(list, 'me', 5, (p) => p.level)).toBe(2)
  })

  it('ไม่มีแถวของเรา (mock / ไม่รู้ id) → นับแบบเดิม', () => {
    const list = [player('a', 9), player('b', 3)]
    expect(myRankFrom(list, undefined, 5, (p) => p.level)).toBe(2)
  })
})

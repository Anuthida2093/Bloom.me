// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'

let mockMode = false
vi.mock('../../services/http', () => ({ isMockMode: () => mockMode }))
vi.mock('../useLeaderboard', () => ({
  useLeaderboard: () => (mockMode ? [] : [
    { id: 'u1', username: 'ploy', mbtiType: 'INFP', level: 3, knowledgeStack: 1, healthStack: 2, emotionStack: 3, avatarUrl: 'https://cdn/ploy.png' },
  ]),
}))
vi.mock('../../context/PostContext', () => ({
  usePosts: () => ({
    posts: [
      { id: 'p1', userId: 'u2', authorName: 'mint', authorAvatarUrl: 'https://cdn/mint.png', isAnonymous: false, comments: [], likedBy: [] },
      { id: 'p2', userId: 'u4', authorName: 'secret', authorAvatarUrl: null, isAnonymous: true, comments: [], likedBy: [] },
    ],
  }),
}))
vi.mock('../../context/SocialContext', () => ({
  useSocial: () => ({ activity: [{ id: 'a1', actorId: 'u3', actorName: 'fah', actorAvatarUrl: null }], searchResults: [], recentSearches: [] }),
}))
vi.mock('../../context/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => (k === 'friends.unknownUser' ? 'ผู้ใช้' : k) }) }))

import { useSocialProfiles } from '../useSocialProfiles'
import { MOCK_LEADERBOARD_PLAYERS } from '../../config/leaderboardData'

describe('useSocialProfiles', () => {
  beforeEach(() => { mockMode = false })

  it('live: ใช้ข้อมูลจริงจากกระดานจัดอันดับ/โพสต์/กิจกรรม — ไม่รู้จัก = ไม่มีชื่อ ไม่แต่งข้อมูล', () => {
    const { result } = renderHook(() => useSocialProfiles())
    const [a, b, c, d, e] = result.current.resolveMany(['u1', 'u2', 'u3', 'u4', 'u9'])
    expect(a).toMatchObject({ username: 'ploy', avatarUrl: 'https://cdn/ploy.png' })
    expect(a.player?.level).toBe(3)
    expect(b).toEqual({ id: 'u2', username: 'mint', avatarUrl: 'https://cdn/mint.png', player: null })
    expect(c).toEqual({ id: 'u3', username: 'fah', avatarUrl: null, player: null })
    // โพสต์ไม่ระบุตัวตนต้องไม่เปิดเผยชื่อผู้โพสต์
    expect(d).toEqual({ id: 'u4', username: null, avatarUrl: null, player: null })
    expect(e).toEqual({ id: 'u9', username: null, avatarUrl: null, player: null })
    expect(result.current.nameOf(e)).toBe('ผู้ใช้')
  })

  it('mock: คงรายชื่อจำลองเดิม (ตัดคนที่ไม่อยู่ในรายชื่อ ตามลำดับเดิม)', () => {
    mockMode = true
    const { result } = renderHook(() => useSocialProfiles())
    const ids = [MOCK_LEADERBOARD_PLAYERS[1].id, 'not-a-mock-id', MOCK_LEADERBOARD_PLAYERS[0].id]
    expect(result.current.resolveMany(ids).map((p) => p.id)).toEqual([MOCK_LEADERBOARD_PLAYERS[0].id, MOCK_LEADERBOARD_PLAYERS[1].id])
    expect(result.current.resolve(MOCK_LEADERBOARD_PLAYERS[0].id).player).toBe(MOCK_LEADERBOARD_PLAYERS[0])
  })
})

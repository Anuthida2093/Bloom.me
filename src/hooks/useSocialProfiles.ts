import { useCallback, useMemo } from 'react'
import { isMockMode } from '../services/http'
import { useLeaderboard } from './useLeaderboard'
import { usePosts } from '../context/PostContext'
import { useSocial } from '../context/SocialContext'
import { MOCK_LEADERBOARD_PLAYERS, type LeaderboardPlayer } from '../config/leaderboardData'
import { useLanguage } from '../context/LanguageContext'

/*============================================================================*\
  useSocialProfiles — แปลง userId (จาก GET /social/following · /social/followers ที่ตอบแค่ string[])
  เป็นข้อมูลที่หน้าเพื่อน/สตอรี่ต้องแสดง (ชื่อ · รูปโปรไฟล์ · ข้อมูลต้นไม้)
  ────────────────────────────────────────────────────────────────────────────
  โหมด mock: MOCK_LEADERBOARD_PLAYERS เหมือนเดิมทุกประการ
  โหมด live: ประกอบจากข้อมูลจริงที่ backend ส่งมาแล้วเท่านั้น — ไม่แต่งข้อมูลเอง
    1) GET /users/leaderboard?type=exp → ชื่อ/รูป/เลเวล/stack/MBTI (เฉพาะคนที่เปิด showOnLeaderboard)
    2) ผู้เขียนโพสต์/คอมเมนต์ คนกดไลก์ ผู้กระทำในกิจกรรม ผลค้นหา → ชื่อ/รูปเท่านั้น
  คนที่ไม่อยู่ในแหล่งไหนเลย → username = null (หน้าจอแสดงชื่อสำรอง) และ player = null (ดูต้นไม้ไม่ได้)
  [backend ยังขาด] endpoint ที่คืนโปรไฟล์สาธารณะของผู้ใช้ตาม id — ดูรายงานใน docs/DB_CHANGES.md ข้อ 12
\*============================================================================*/

export interface SocialProfile {
  id: string
  /** null = backend ยังไม่มีข้อมูลชื่อของคนนี้ให้ (live) */
  username: string | null
  avatarUrl: string | null
  /** ข้อมูลต้นไม้ (ดูต้นไม้เพื่อนได้) — มีเฉพาะคนที่อยู่ในกระดานจัดอันดับ */
  player: LeaderboardPlayer | null
}

export function useSocialProfiles() {
  const mock = isMockMode()
  const leaderboard = useLeaderboard('level')
  const { posts } = usePosts()
  const { activity, searchResults, recentSearches } = useSocial()
  const { t } = useLanguage()

  const directory = useMemo(() => {
    const map = new Map<string, SocialProfile>()
    if (mock) {
      for (const p of MOCK_LEADERBOARD_PLAYERS) map.set(p.id, { id: p.id, username: p.username, avatarUrl: p.avatarUrl ?? null, player: p })
      return map
    }
    /** ชื่อ/รูปจากแหล่งรอง — ไม่ทับข้อมูลที่มีแล้ว (กระดานจัดอันดับมาก่อน) */
    const note = (id: string | null | undefined, username: string | null | undefined, avatarUrl?: string | null) => {
      if (!id) return
      const prev = map.get(id)
      map.set(id, {
        id,
        username: prev?.username ?? (username?.trim() ? username : null),
        avatarUrl: prev?.avatarUrl ?? avatarUrl ?? null,
        player: prev?.player ?? null,
      })
    }
    for (const p of leaderboard) map.set(p.id, { id: p.id, username: p.username, avatarUrl: p.avatarUrl ?? null, player: p })
    for (const post of posts) {
      if (!post.isAnonymous) note(post.userId, post.authorName, post.authorAvatarUrl)
      for (const c of post.comments ?? []) note(c.userId, c.authorName, c.authorAvatarUrl)
      for (const l of post.likedBy ?? []) note(l.userId, l.username, l.avatarUrl)
    }
    for (const a of activity) note(a.actorId, a.actorName, a.actorAvatarUrl)
    for (const r of [...searchResults, ...recentSearches]) note(r.id, r.username, r.avatarUrl)
    return map
  }, [mock, leaderboard, posts, activity, searchResults, recentSearches])

  const resolve = useCallback(
    (id: string): SocialProfile => directory.get(id) ?? { id, username: null, avatarUrl: null, player: null },
    [directory],
  )

  /** แปลงรายการ id → โปรไฟล์ — โหมด mock ตัดคนที่ไม่มีในรายชื่อจำลองทิ้ง (เหมือนพฤติกรรมเดิม) */
  const resolveMany = useCallback(
    (ids: string[]): SocialProfile[] => (mock
      ? MOCK_LEADERBOARD_PLAYERS.filter((p) => ids.includes(p.id)).map((p) => resolve(p.id))
      : ids.map(resolve)),
    [mock, resolve],
  )

  /** ชื่อที่แสดง — ไม่มีข้อมูลชื่อจาก backend = ชื่อสำรอง "ผู้ใช้" */
  const nameOf = useCallback((profile: SocialProfile) => profile.username ?? t('friends.unknownUser'), [t])

  return { resolve, resolveMany, nameOf, isMock: mock }
}

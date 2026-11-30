import { useEffect, useMemo, useRef, useState } from 'react'
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll'
import { useEscapeKey } from '../../hooks/useEscapeKey'
import { useSocial } from '../../context/SocialContext'
import type { LeaderboardPlayer } from '../../config/leaderboardData'
import { useSocialProfiles, type SocialProfile } from '../../hooks/useSocialProfiles'
import { WaterStreakChip } from './FriendWater'
import './FriendsPage.css'
import { BADGE_ICONS } from '../../config/iconAssets'
import PageTour from '../tour/PageTour'
import { useLanguage } from '../../context/LanguageContext'
import UserAvatar from '../ui/UserAvatar'

/*============================================================================*\
  FriendsPage — [ไฟล์ใหม่ — ข้อ B] หน้า "เพื่อน" เปิดจากปุ่มมุมขวาล่างของ Dashboard (👥)
  ────────────────────────────────────────────────────────────────────────────
  ตั้งใจให้เรียบง่ายที่สุดตามที่ระบุ: ปุ่มกลับ + หัวข้อ + ตัวกรองเรียง + ช่องค้นหา + list
  รายชื่อ — ไม่มีเมนูลัด ไม่มีกริดฟีเจอร์แบบหน้าสตอรี่ (นี่คือคนละหน้ากับ FriendsListPanel.tsx
  ที่อยู่ใน sidebar ของ StoryOverlay — อันนั้นเป็นเมนูย่อยของสตอรี่ ส่วนอันนี้คือปุ่มลัดตรงจาก
  Dashboard เอง)

  คลิกที่แถวจะเปิด "ต้นไม้" ของคนนั้น — reuse viewingPlayer pattern เดิมของ Dashboard.tsx
  (เหมือนที่ Leaderboard/Story ใช้อยู่แล้ว) ผ่าน onViewPlayer prop

  [TODO ต่อของจริงทีหลัง] ระบบ follow จริงตอนนี้ (SocialContext.following) เป็นแค่ string[]
  ทางเดียว (เราติดตามใคร) — ยังไม่มี endpoint ที่ให้ "createdAt" ของความสัมพันธ์ หรือบอกว่า
  "ใครติดตามเรากลับ" (mutual/reverse follow) เลย ฟังก์ชัน mockRelationshipMeta() ด้านล่างจึง
  จำลองสอง field นี้ชั่วคราว (deterministic hash จาก player.id ไม่ใช่ข้อมูลจริง) แค่ให้พอมี
  อะไรโชว์ในตัวกรอง "ใหม่สุด/เก่าสุด" และสถานะ "เพื่อน/กำลังติดตาม" ได้ — พอ backend มี endpoint
  follow relationship จริง (มี createdAt + follower/following ทั้งสองทาง) ให้ตัดฟังก์ชันนี้ทิ้ง
  แล้วอ่านค่าจริงจาก response แทน
\*============================================================================*/

type SortOrder = 'newest' | 'oldest'

const SORT_LABEL_KEY = { newest: 'friends.sortNewest', oldest: 'friends.sortOldest' } as const

function mockRelationshipMeta(playerId: string) {
  let hash = 0
  for (let i = 0; i < playerId.length; i++) hash = (hash * 31 + playerId.charCodeAt(i)) >>> 0
  const daysAgo = hash % 60
  const createdAt = Date.now() - daysAgo * 24 * 60 * 60 * 1000
  const isMutual = hash % 2 === 0
  return { createdAt, isMutual }
}

interface FriendsPageProps {
  onBack: () => void
  onViewPlayer: (player: LeaderboardPlayer) => void
}

export default function FriendsPage({ onBack, onViewPlayer }: FriendsPageProps) {
  useLockBodyScroll()
  useEscapeKey(onBack)

  const { following, followers } = useSocial()
  const { resolveMany, nameOf, isMock } = useSocialProfiles()
  const { t } = useLanguage()
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest')
  const [query, setQuery] = useState('')
  const [sortMenuOpen, setSortMenuOpen] = useState(false)
  const sortMenuRef = useRef<HTMLDivElement>(null)

  // ปิดเมนูดรอปดาวน์เมื่อคลิกนอกกล่อง
  useEffect(() => {
    if (!sortMenuOpen) return
    const onPointerDown = (e: PointerEvent) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(e.target as Node)) setSortMenuOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [sortMenuOpen])

  const rows = useMemo<{ profile: SocialProfile; isMutual: boolean }[]>(() => {
    const q = query.trim().toLowerCase()
    const matches = (profile: SocialProfile) => (profile.username ?? '').toLowerCase().includes(q)
    if (isMock) {
      // โหมด mock: พฤติกรรมเดิมทุกประการ (สถานะ/วันที่ติดตามจำลองจาก mockRelationshipMeta)
      const list = resolveMany(following)
        .map((profile) => ({ profile, ...mockRelationshipMeta(profile.id) }))
        .filter((r) => matches(r.profile))
      list.sort((a, b) => (sortOrder === 'newest' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt))
      return list
    }
    // โหมด live: รายชื่อจาก GET /social/following · เพื่อน = อยู่ใน GET /social/followers ด้วย
    // backend ไม่ส่งวันที่เริ่มติดตาม จึงไม่เรียงใหม่ (คงลำดับที่เซิร์ฟเวอร์ส่งมา) และซ่อนตัวเลือกเรียง
    return resolveMany(following)
      .map((profile) => ({ profile, isMutual: followers.includes(profile.id) }))
      .filter((r) => !q || matches(r.profile))
  }, [following, followers, query, sortOrder, isMock, resolveMany])

  return (
    <div className="friends-page">
      <PageTour tourId="friends" />
      <div className="friends-page__head">
        <button className="friends-page__back" onClick={onBack} aria-label={t('common.back')}><img src={BADGE_ICONS.back} className="icon-img" alt="" /></button>
        <h1 className="friends-page__title">{t('home.friends')}</h1>

        {isMock && (
        <div className="friends-page__sort" ref={sortMenuRef}>
          <button
            type="button"
            className="friends-page__sort-toggle"
            aria-haspopup="listbox"
            aria-expanded={sortMenuOpen}
            onClick={() => setSortMenuOpen((v) => !v)}
          >
            {t(SORT_LABEL_KEY[sortOrder])} <span className="friends-page__sort-caret" aria-hidden="true">▾</span>
          </button>
          {sortMenuOpen && (
            <div className="friends-page__sort-menu" role="listbox">
              {(Object.keys(SORT_LABEL_KEY) as SortOrder[]).map((order) => (
                <button
                  key={order}
                  type="button"
                  role="option"
                  aria-selected={sortOrder === order}
                  className={`friends-page__sort-option${sortOrder === order ? ' friends-page__sort-option--active' : ''}`}
                  onClick={() => { setSortOrder(order); setSortMenuOpen(false) }}
                >
                  {t(SORT_LABEL_KEY[order])}
                </button>
              ))}
            </div>
          )}
        </div>
        )}
      </div>

      <div className="friends-page__controls" data-tour="friends-search">
        <input
          className="friends-page__search"
          type="text"
          placeholder={t('friends.search')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="friends-page__list">
        {rows.length === 0 ? (
          <div className="friends-page__empty">
            {following.length === 0 ? t('friends.empty') : t('friends.noMatch')}
          </div>
        ) : (
          rows.map(({ profile, isMutual }) => {
            const name = nameOf(profile)
            const player = profile.player
            return (
              <button
                key={profile.id}
                type="button"
                className="friends-page__row"
                // ดูต้นไม้ได้เฉพาะคนที่มีข้อมูลต้นไม้จริงจาก backend (อยู่ในกระดานจัดอันดับ)
                disabled={!player}
                title={player ? undefined : t('friends.noTreeData')}
                onClick={player ? () => onViewPlayer(player) : undefined}
              >
                <div className="friends-page__avatar"><UserAvatar avatarUrl={profile.avatarUrl} fallback={name.trim().charAt(0).toUpperCase() || '?'} /></div>
                <div className="friends-page__row-info">
                  <span className="friends-page__row-name">{name}</span>
                  <span className={`friends-page__row-status${isMutual ? ' friends-page__row-status--mutual' : ''}`}>
                    {isMutual ? t('friends.mutual') : t('friends.following')}
                  </span>
                </div>
                {/* โหมด live: สถานะรดน้ำจริงจาก GET /friends/:id/water (เฉพาะเพื่อนที่ติดตามกันทั้งคู่) */}
                {!isMock && isMutual && <WaterStreakChip friendId={profile.id} />}
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}

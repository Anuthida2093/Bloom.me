import { useState, type CSSProperties, type ReactNode } from 'react'

/*============================================================================*\
  UserAvatar — รูปตัวแทนผู้ใช้ที่ใช้ร่วมกันทั้งแอป
  ────────────────────────────────────────────────────────────────────────────
  มี avatarUrl (รูปโปรไฟล์ที่อัปโหลดไว้) → แสดงรูปนั้นเป็นวงกลม
  ไม่มี / โหลดรูปไม่ขึ้น → แสดง `fallback` (รูปเดิมของจุดนั้น เช่น ต้นไม้จิ๋ว/ตัวอักษรแรกของชื่อ)
\*============================================================================*/

interface UserAvatarProps {
  avatarUrl?: string | null
  /** สิ่งที่แสดงเดิมเมื่อไม่มีรูปโปรไฟล์ */
  fallback: ReactNode
  /** ขนาดเป็น px — ไม่ใส่ = เต็มกรอบของ parent (100%) */
  size?: number
  alt?: string
  className?: string
  style?: CSSProperties
}

export default function UserAvatar({ avatarUrl, fallback, size, alt = '', className = '', style }: UserAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const url = typeof avatarUrl === 'string' ? avatarUrl.trim() : ''
  if (!url || failedUrl === url) return <>{fallback}</>
  // size → ขนาดตายตัว · มี className (เช่น icon-img) → ให้ CSS ของจุดนั้นกำหนดขนาดเดิม · ไม่มีทั้งคู่ → เต็มกรอบ parent
  const sizing: CSSProperties = size !== undefined
    ? { width: size, height: size }
    : className ? {} : { width: '100%', height: '100%' }
  return (
    <img
      src={url}
      alt={alt}
      className={`user-avatar ${className}`.trim()}
      loading="lazy"
      decoding="async"
      onError={() => setFailedUrl(url)}
      style={{ ...sizing, aspectRatio: '1 / 1', borderRadius: '50%', objectFit: 'cover', flexShrink: 0, display: 'block', ...style }}
    />
  )
}

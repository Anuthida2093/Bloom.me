/*============================================================================*\
  usernameRules.ts — กติกาชื่อผู้ใช้ให้ตรงกับ backend (bloom-me-project src/validation/common.schema.ts
  usernameSchema): trim แล้วยาว 3–30 ตัว และห้ามมี "@" (สงวนไว้สำหรับล็อกอินด้วยอีเมล)
  ตรวจก่อนส่ง เพื่อให้ผู้ใช้รู้ทันทีว่าผิดตรงไหน แทนการได้ 400 จากเซิร์ฟเวอร์ (audit #15)
\*============================================================================*/

export const USERNAME_MIN_LENGTH = 3
export const USERNAME_MAX_LENGTH = 30

export type UsernameIssue = 'tooShort' | 'tooLong' | 'hasAt'

export function validateUsername(raw: string): UsernameIssue | null {
  const value = raw.trim()
  if (value.length < USERNAME_MIN_LENGTH) return 'tooShort'
  if (value.length > USERNAME_MAX_LENGTH) return 'tooLong'
  if (value.includes('@')) return 'hasAt'
  return null
}

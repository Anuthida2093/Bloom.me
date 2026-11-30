import { useProgression } from '../../hooks/useProgression'
import { useCountdown } from '../../hooks/useCountdown'
import { useLanguage } from '../../context/LanguageContext'
import { DOUBLE_CARD_ICON } from '../../config/stepChest'

/** [ใหม่ตามที่ระบุ] ป้ายเล็กใต้ HUD หน้า Home ระหว่างการ์ด ×2 ทำงาน — บอกเวลาที่เหลือ (หายเองเมื่อหมดเวลา) */
export default function DoubleRewardChip() {
  const { doubleRewardUntil } = useProgression()
  const remainingMs = useCountdown(doubleRewardUntil)
  const { t, tv } = useLanguage()
  if (remainingMs <= 0) return null
  // สูตรเดียวกับ formatRemainingTh (hooks/useCountdown.ts) แต่แปลตามภาษา
  const totalMin = Math.ceil(remainingMs / 60_000)
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  const remaining = h <= 0 ? tv('time.minutes', { m }) : m ? tv('time.hoursMinutes', { h, m }) : tv('time.hours', { h })
  return (
    <div className="hud-double" role="status" title={t('home.doubleReward.hint')}>
      <img src={DOUBLE_CARD_ICON} alt="" />
      <span>{tv('home.doubleReward.label', { time: remaining })}</span>
    </div>
  )
}

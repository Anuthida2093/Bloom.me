import { useState } from 'react'
import CameraCapture from '../../shared/CameraCapture'
import type { QuestGameProps } from '../../../../types.mental'
import { useProgress } from '../../../../context/ProgressContext'
import { findQuestByCode } from '../../../../config/questCatalog'
import './PureWaterGame.css'
import { QUEST_ICONS } from '../../../../config/iconAssets'
import { useLanguage } from '../../../../context/LanguageContext'

const QUEST_CODE = 'phys-hydration-drop'

export default function PureWaterGame({ finish, exit }: QuestGameProps) {
  const { t } = useLanguage()
  // สเตทสำหรับจัดการหน้าจอ: 'intro' (หน้าหลัก) | 'camera-before' (กล้องถ่ายก่อนดื่ม) | 'camera-after' (กล้องถ่ายหลังดื่ม)
  const [step, setStep] = useState<'intro' | 'camera-before' | 'camera-after'>('intro')
  
  // สเตทเก็บรูปภาพ
  const [photoBefore, setPhotoBefore] = useState<string | null>(null)
  const [photoAfter, setPhotoAfter] = useState<string | null>(null)
  
  // [แก้ตามที่ระบุ] วงกลมนับจำนวนแก้วที่ดื่มสำเร็จ "วันนี้" จริงจาก questLogs (เดิมค้าง 0 ตลอด)
  const { questLogs } = useProgress()
  const todayStr = new Date().toDateString()
  const roundsCompleted = questLogs.filter((l) =>
    l.quest?.code === QUEST_CODE && l.status === 'COMPLETED' &&
    !!l.completedAt && new Date(l.completedAt).toDateString() === todayStr,
  ).length
  const maxRounds = findQuestByCode(QUEST_CODE)?.maxPerDay ?? 10

  // เมื่อถ่ายรูป "ก่อนดื่ม" เสร็จ
  const handleSaveBefore = (imgSrc: string) => {
    setPhotoBefore(imgSrc)
    setStep('intro') // กลับมาหน้าหลักของเควส
  }

  // เมื่อถ่ายรูป "หลังดื่ม" เสร็จ
  const handleSaveAfter = (imgSrc: string) => {
    setPhotoAfter(imgSrc)
    setStep('intro') // กลับมาหน้าหลักของเควส
  }

  // เมื่อกดยืนยันบันทึก
  const handleSubmit = () => {
    if (photoBefore && photoAfter) {
      // เรียกฟังก์ชัน finish เพื่อจบรอบและรับรางวัล
      // photos (ก่อน/หลังดื่ม) → quest.api อัปโหลดเป็น payload.photoPaths ตอนโหมด live (mock ตัดทิ้ง)
      finish({
        status: 'COMPLETED',
        steps: 1,
        photos: [photoBefore, photoAfter],
      })
      // หากต้องการให้ผู้เล่นทำรอบต่อไปได้โดยไม่ต้องปิดป๊อปอัป ให้เปิดคอมเมนต์ด้านล่างครับ:
      // setRoundsCompleted(prev => prev + 1)
      // setPhotoBefore(null)
      // setPhotoAfter(null)
    }
  }

  // ==========================================
  // โหมดหน้าจอกล้องถ่ายรูป (ซ้อนทับด้วย Portal จาก CameraCapture)
  // ==========================================
  if (step === 'camera-before') {
    // onCancel คือหัวใจสำคัญ: เมื่อกดปุ่มกลับซ้ายบน ให้กลับไปหน้า 'intro'
    return <CameraCapture onSave={handleSaveBefore} onCancel={() => setStep('intro')} />
  }

  if (step === 'camera-after') {
    return <CameraCapture onSave={handleSaveAfter} onCancel={() => setStep('intro')} />
  }

  // ==========================================
  // โหมดหน้าหลักของเควสน้ำพุหล่อเลี้ยงราก
  // ==========================================
  const progressPct = Math.min(100, (roundsCompleted / maxRounds) * 100)
  const radius = 45
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (progressPct / 100) * circumference

  return (
    <div className="pure-water-game">
      <h2 className="pure-water-title">{t('water.title')}</h2>
      <p className="pure-water-desc">
        {t('water.desc')}
      </p>

      {/* วงกลมแสดงเปอร์เซ็นต์ */}
      <div className="pure-water-progress-container">
        <svg className="pure-water-progress-ring" viewBox="0 0 100 100">
          <circle className="pure-water-ring-bg" cx="50" cy="50" r={radius} />
          <circle
            className="pure-water-ring-fill"
            cx="50"
            cy="50"
            r={radius}
            style={{ 
              strokeDasharray: circumference, 
              strokeDashoffset: strokeDashoffset 
            }}
          />
        </svg>
        <div className="pure-water-progress-text">
          <span className="pure-water-progress-current">{roundsCompleted}</span>
          <span className="pure-water-progress-max">/{maxRounds}</span>
        </div>
      </div>

      {/* กรอบสี่เหลี่ยม 2 กรอบสำหรับถ่ายรูป */}
      <div className="pure-water-frames-row">
        {/* กรอบที่ 1: ก่อนดื่ม */}
        <div className="pure-water-frame-box" onClick={() => setStep('camera-before')}>
          {photoBefore ? (
            <img src={photoBefore} alt={t('water.beforeAlt')} className="pure-water-photo" />
          ) : (
            <div className="pure-water-frame-empty">
              {/* [แก้ตามที่ระบุ] รูปของเควสแทนอีโมจิ 💧 / 🫙 — กรอบหลังดื่มใช้รูปเดียวกันแบบจางลง */}
              <img src={QUEST_ICONS['phys-hydration-drop']} alt="" className="pure-water-frame-icon" />
              <span className="pure-water-frame-label">{t('water.before')}</span>
            </div>
          )}
        </div>

        {/* กรอบที่ 2: หลังดื่ม */}
        <div className="pure-water-frame-box" onClick={() => setStep('camera-after')}>
          {photoAfter ? (
            <img src={photoAfter} alt={t('water.afterAlt')} className="pure-water-photo" />
          ) : (
            <div className="pure-water-frame-empty">
              <img src={QUEST_ICONS['phys-hydration-drop']} alt="" className="pure-water-frame-icon pure-water-frame-icon--empty" />
              <span className="pure-water-frame-label">{t('water.after')}</span>
            </div>
          )}
        </div>
      </div>

      {/* ปุ่มบันทึก จะโชว์ก็ต่อเมื่อถ่ายครบทั้ง 2 รูปแล้ว */}
      {photoBefore && photoAfter ? (
        <button className="lb-btn pure-water-submit-btn" onClick={handleSubmit}>
          {t('common.save')}
        </button>
      ) : (
        <button className="pure-water-cancel-btn" onClick={exit}>
          {t('common.close')}
        </button>
      )}
    </div>
  )
}
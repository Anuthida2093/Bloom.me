import type { LeaderboardPlayer } from '../config/leaderboardData'

/*============================================================================*\
  leaderboardRank.ts — อันดับที่แสดงในตารางจัดอันดับ
  ────────────────────────────────────────────────────────────────────────────
  backend (GET /users/leaderboard) ส่ง top 50 แล้ว "ต่อท้าย" แถวของผู้ใช้ที่ล็อกอินอยู่ถ้าอยู่นอก top 50
  พร้อม rank จริง (เช่น 132) — แถวนั้นต้องแสดงเลข rank จริง ไม่ใช่ลำดับในอาร์เรย์ (51)
  แถวอื่นใช้ลำดับในอาร์เรย์เหมือนเดิม (หน้าเว็บเรียงใหม่เองตามหมวด เช่น level)
\*============================================================================*/

/** แถวที่ backend ต่อท้ายมา (rank เกินจำนวนแถวในรายการ) — มีได้แค่แถวของผู้ใช้เอง */
function isAppendedRow(player: LeaderboardPlayer, listLength: number): boolean {
  return typeof player.rank === 'number' && player.rank > listLength
}

/** เลขอันดับที่จะแสดงของแถวที่ index (0-based) ในรายการที่เรียงแล้ว */
export function displayRank(player: LeaderboardPlayer, index: number, listLength: number): number {
  return isAppendedRow(player, listLength) ? player.rank! : index + 1
}

/** อันดับของผู้ใช้เอง: ถ้า backend ต่อแถวของเรามา (อยู่นอก top 50) ใช้ rank จริงนั้น
 *  ไม่งั้นนับคนที่ค่าสูงกว่าเรา + 1 เหมือนเดิม */
export function myRankFrom(players: LeaderboardPlayer[], myId: string | undefined, myValue: number, valueOf: (p: LeaderboardPlayer) => number): number {
  const mine = myId ? players.find((p) => p.id === myId) : undefined
  if (mine && isAppendedRow(mine, players.length)) return mine.rank!
  return players.filter((p) => p.id !== myId && valueOf(p) > myValue).length + 1
}

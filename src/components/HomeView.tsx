import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Gift, Star, Trophy } from 'lucide-react';
import { EthicsCategory, PlayerState, ViewId } from '../types/game';
import { COLLECTIBLES, DAILY_MISSIONS, getRankInfo } from '../data/gameContent';
import { ETHICS_DATA, MISSIONS_DATA } from '../data/ethicsData';
import { soundFX } from '../utils/sound';
import { PixelSprite } from './PixelSprite';

interface HomeViewProps {
  state: PlayerState;
  onNavigate: (view: ViewId) => void;
  onJumpToDeck: (cat: EthicsCategory) => void;
  onClaimDailyMission: (missionId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  onNavigate,
  onJumpToDeck,
  onClaimDailyMission,
}) => {
  const [boyHappy, setBoyHappy] = useState(false);
  const [girlHappy, setGirlHappy] = useState(false);
  const [speech, setSpeech] = useState(
    'สวัสดีครับ! พร้อมออกผจญภัยในดินแดนมาตรฐานทางจริยธรรม 4-8-7 สะสมเหรียญหมุนกาชาปอง 28 ชิ้น และไต่แรงก์สู่ Grandmaster กันหรือยัง!'
  );

  const rankInfo = getRankInfo(state.exp);

  const pokeMascot = (who: 'boy' | 'girl') => {
    soundFX.openCard();
    if (who === 'boy') {
      setBoyHappy(true);
      const lines = [
        'น้องตรวจพร้อมลุยครับ! ไปร่วมกิจกรรมเกมสะสมคอมโบ x5 รับเหรียญคูณสองกันเลย!',
        'ใส่เสื้อกั๊ก สตง. แล้วต้องยึดมั่นความโปร่งใส ซื่อสัตย์ และเป็นกลางนะครับ!',
        'ตู้กาชาปองมีของสะสมตั้ง 28 ชิ้น รวมถึงหมวกพ่อมดและหูฟัง 8-Bit ให้ลองหมุนลุ้นกันครับ!',
      ];
      setSpeech(lines[Math.floor(Math.random() * lines.length)]);
      window.setTimeout(() => setBoyHappy(false), 1100);
    } else {
      setGirlHappy(true);
      const lines = [
        'น้องเที่ยงธรรมเป็นกำลังใจให้ค่ะ! เปิดอ่านคลัง 4-8-7 ครบ 19 ข้อ รับทั้ง EXP และเหรียญจริยธรรมเลย!',
        'ปลดล็อกหูแมว มงกุฎ หรือหมวกพ่อมดจากตู้กาชาปอง แล้วมาแต่งตัวให้พวกเราใส่ในหน้า รางวัล & แรงก์ นะคะ!',
        'ลองทำภารกิจ 5 เคสจริงเพื่อพิชิต 3 ดาวทุกด่านกันเถอะค่ะ!',
      ];
      setSpeech(lines[Math.floor(Math.random() * lines.length)]);
      window.setTimeout(() => setGirlHappy(false), 1100);
    }
  };

  const idealCount = state.learnedIds.filter((id) => id.startsWith('I')).length;
  const dutyCount = state.learnedIds.filter((id) => id.startsWith('D')).length;
  const conductCount = state.learnedIds.filter((id) => id.startsWith('C')).length;

  return (
    <div className="space-y-8">
      {/* Hero Adventure Stage */}
      <section className="toy-card p-6 sm:p-8 bg-gradient-to-br from-white via-[#FFFDF7] to-amber-50/60 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Copy & Primary CTA */}
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs sm:text-sm font-bold text-[#C81E2B]">
              สื่อการเรียนรู้แบบโต้ตอบ · สำนักบริหารทรัพยากรบุคคล (สบท.) สตง.
            </p>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-[1.15] [text-wrap:balance]">
              ผจญภัยมาตรฐานจริยธรรม
              <span className="block text-[#C81E2B] mt-1">รหัสลับ 4 - 8 - 7</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 font-body leading-relaxed max-w-2xl">
              เรียนรู้ข้อกำหนดจริยธรรมเจ้าหน้าที่และบุคลากร สตง. ครบทั้ง <strong>19 ข้อ</strong> ผ่านกิจกรรมเกมสนุก 2 โหมด
              ภารกิจนักสืบ 5 เคสจริง สะสมเหรียญหมุนกาชาปองแต่งตัวมาสคอต ทำภารกิจรายวัน และไต่แรงก์สู่ระดับตำนาน
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => onNavigate('arcade')}
                className="toy-btn bg-[#C81E2B] hover:bg-[#A61722] text-white px-6 py-3 text-sm sm:text-base font-bold inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>เริ่มกิจกรรมเกม</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('deck')}
                className="toy-btn bg-[#FACC15] hover:bg-[#EAB308] text-slate-900 px-5 py-3 text-sm sm:text-base font-bold whitespace-nowrap"
              >
                เปิดคลัง 4-8-7 ({state.learnedIds.length}/19)
              </button>
              <button
                onClick={() => onNavigate('rewards')}
                className="toy-btn bg-white hover:bg-slate-50 text-slate-900 px-5 py-3 text-sm sm:text-base font-bold inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Gift className="w-4 h-4 text-[#C81E2B]" />
                <span>หมุนกาชาปอง</span>
              </button>
            </div>
          </div>

          {/* Right Nintendo Mascot Stage */}
          <div className="lg:col-span-5">
            <div className="bg-[#EAF4FF] border-2 border-slate-900 rounded-2xl p-5 flex flex-col items-center">
              <div className="w-full flex items-center justify-between text-xs font-bold text-slate-600 mb-3">
                <span>เวทีมาสคอต สตง.</span>
                <span>คลิกที่ตัวมาสคอตเพื่อทักทาย</span>
              </div>

              <div className="flex items-end justify-center gap-3 sm:gap-5 py-2">
                <motion.button
                  type="button"
                  whileHover={{ y: -6, scale: 1.05 }}
                  whileTap={{ scale: 0.94 }}
                  animate={boyHappy ? { y: [0, -14, 0] } : { y: [0, -4, 0] }}
                  transition={boyHappy ? { duration: 0.45 } : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                  onClick={() => pokeMascot('boy')}
                  className="flex flex-col items-center cursor-pointer focus:outline-none"
                >
                  <PixelSprite
                    name={boyHappy ? 'boyCheer' : 'boyMascot'}
                    pixelSize={3.1}
                    accessory={state.equippedAccessory}
                  />
                  <span className="text-xs font-bold text-slate-700 mt-1.5">น้องตรวจ</span>
                </motion.button>

                <div className="mb-10">
                  <PixelSprite name="scaleGold" pixelSize={3.6} />
                </div>

                <motion.button
                  type="button"
                  whileHover={{ y: -6, scale: 1.05 }}
                  whileTap={{ scale: 0.94 }}
                  animate={girlHappy ? { y: [0, -14, 0] } : { y: [0, -4, 0] }}
                  transition={
                    girlHappy
                      ? { duration: 0.45 }
                      : { duration: 3.1, delay: 0.4, repeat: Infinity, ease: 'easeInOut' }
                  }
                  onClick={() => pokeMascot('girl')}
                  className="flex flex-col items-center cursor-pointer focus:outline-none"
                >
                  <PixelSprite
                    name={girlHappy ? 'girlCheer' : 'girlMascot'}
                    pixelSize={3.1}
                    accessory={state.equippedAccessory}
                  />
                  <span className="text-xs font-bold text-slate-700 mt-1.5">น้องเที่ยงธรรม</span>
                </motion.button>
              </div>

              <div className="w-full mt-3 bg-white border-2 border-slate-900 rounded-xl p-3.5 text-center">
                <p className="text-xs sm:text-sm font-medium text-slate-800 leading-relaxed font-body">
                  “{speech}”
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Player KPI Progress Strip (4 Columns Full Width) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="toy-card p-5 space-y-1">
          <div className="text-xs font-bold text-slate-500">ระดับแรงก์ปัจจุบัน</div>
          <div className={`text-xl sm:text-2xl font-extrabold ${rankInfo.current.color}`}>
            {rankInfo.current.shortTitle}
          </div>
          <div className="text-xs font-semibold text-slate-600 truncate">{rankInfo.current.name}</div>
        </div>

        <div className="toy-card p-5 space-y-1">
          <div className="text-xs font-bold text-slate-500">คลังมาตรฐาน 4-8-7</div>
          <div className="text-xl sm:text-2xl font-extrabold text-[#C81E2B] tabular-nums">
            {state.learnedIds.length} / {ETHICS_DATA.length}
          </div>
          <div className="text-xs text-slate-500">ข้อที่เรียนรู้แล้ว</div>
        </div>

        <div className="toy-card p-5 space-y-1">
          <div className="text-xs font-bold text-slate-500">สถิติกิจกรรมเกมสูงสุด</div>
          <div className="text-xl sm:text-2xl font-extrabold text-[#2563EB] tabular-nums">
            {state.arcadeBest} / 10
          </div>
          <div className="text-xs text-slate-500 tabular-nums">คอมโบสูงสุด x{state.arcadeBestCombo}</div>
        </div>

        <div className="toy-card p-5 space-y-1">
          <div className="text-xs font-bold text-slate-500">ภารกิจ 5 เคสจริง</div>
          <div className="text-xl sm:text-2xl font-extrabold text-[#0D9488] tabular-nums">
            {state.completedMissions.length} / {MISSIONS_DATA.length}
          </div>
          <div className="text-xs text-slate-500 tabular-nums">
            ของสะสม {Object.keys(state.collectedItems).length} / {COLLECTIBLES.length} ชิ้น
          </div>
        </div>
      </section>

      {/* World Map: The 3 Kingdoms of 4-8-7 */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              แผนที่ 3 ดินแดนมาตรฐานทางจริยธรรม
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-body">
              เลือกดินแดนเพื่อเข้าไปศึกษาข้อควรทำ (Dos) และข้อไม่ควรทำ (Don'ts) พร้อมสะสม EXP และเหรียญ
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Kingdom 1: 4 Ideals */}
          <motion.button
            type="button"
            whileHover={{ y: -4 }}
            whileTap={{ y: 1 }}
            onClick={() => onJumpToDeck('ideal')}
            className="toy-card p-6 text-left flex flex-col justify-between gap-4 bg-gradient-to-b from-amber-50/80 to-white cursor-pointer"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-pixel text-2xl text-[#D97706]">4</span>
                <PixelSprite name="thaiFlag" pixelSize={3} />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">จริยธรรมอันเป็นอุดมการณ์</h3>
                <p className="text-xs sm:text-sm text-slate-600 font-body mt-1 leading-relaxed">
                  สถาบันหลัก ประโยชน์ชาติเหนือส่วนตน ซื่อสัตย์สุจริต และไม่เรียกรับสินบน
                </p>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs font-bold">
              <span className="text-[#D97706] tabular-nums">คืบหน้า {idealCount} / 4 ข้อ</span>
              <span className="text-slate-900 inline-flex items-center gap-1">
                เข้าสู่ดินแดน <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </motion.button>

          {/* Kingdom 2: 8 Duties */}
          <motion.button
            type="button"
            whileHover={{ y: -4 }}
            whileTap={{ y: 1 }}
            onClick={() => onJumpToDeck('duty')}
            className="toy-card p-6 text-left flex flex-col justify-between gap-4 bg-gradient-to-b from-blue-50/80 to-white cursor-pointer"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-pixel text-2xl text-[#2563EB]">8</span>
                <PixelSprite name="magnifier" pixelSize={3} />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">จริยธรรมในการปฏิบัติหน้าที่</h3>
                <p className="text-xs sm:text-sm text-slate-600 font-body mt-1 leading-relaxed">
                  มาตรฐานตรวจเงินแผ่นดิน จรรยาบรรณ No Gift Policy รักษาความลับ และความเป็นกลาง
                </p>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs font-bold">
              <span className="text-[#2563EB] tabular-nums">คืบหน้า {dutyCount} / 8 ข้อ</span>
              <span className="text-slate-900 inline-flex items-center gap-1">
                เข้าสู่ดินแดน <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </motion.button>

          {/* Kingdom 3: 7 Conducts */}
          <motion.button
            type="button"
            whileHover={{ y: -4 }}
            whileTap={{ y: 1 }}
            onClick={() => onJumpToDeck('conduct')}
            className="toy-card p-6 text-left flex flex-col justify-between gap-4 bg-gradient-to-b from-teal-50/80 to-white cursor-pointer"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-pixel text-2xl text-[#0D9488]">7</span>
                <PixelSprite name="heartShield" pixelSize={3.2} />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">จริยธรรมในการดำรงตน</h3>
                <p className="text-xs sm:text-sm text-slate-600 font-body mt-1 leading-relaxed">
                  อุทิศเวลา ทรัพย์สินรัฐคุ้มค่า ให้เกียรติผู้อื่น ไม่แอบอ้างผลงาน และไม่คุกคามทางเพศ
                </p>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs font-bold">
              <span className="text-[#0D9488] tabular-nums">คืบหน้า {conductCount} / 7 ข้อ</span>
              <span className="text-slate-900 inline-flex items-center gap-1">
                เข้าสู่ดินแดน <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </motion.button>
        </div>
      </section>

      {/* Daily Missions Board (Full-Width 2-Column Grid) */}
      <section className="toy-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500" />
              <span>ภารกิจรายวัน (รีเซ็ตทุกวัน)</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-body">
              ทำภารกิจให้สำเร็จเพื่อรับเหรียญหมุนกาชาปอง ตั๋วสุ่มฟรี และโบนัส EXP ไต่แรงก์
            </p>
          </div>
          <span className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums">
            รับแล้ว {state.daily.claimedMissionIds.length} / {DAILY_MISSIONS.length} ภารกิจ
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DAILY_MISSIONS.map((m) => {
            const rawVal =
              m.metricKey === 'missionsSolvedToday'
                ? state.daily.missionsSolvedToday + state.daily.codeMatchPlayedToday
                : state.daily[m.metricKey];
            const progress = Math.min(m.target, rawVal);
            const done = progress >= m.target;
            const claimed = state.daily.claimedMissionIds.includes(m.id);
            const pct = Math.round((progress / m.target) * 100);

            return (
              <div
                key={m.id}
                className={`rounded-xl border-2 p-4 flex flex-col justify-between gap-3 ${
                  claimed
                    ? 'bg-emerald-50/50 border-emerald-300'
                    : done
                      ? 'bg-amber-50/70 border-amber-400'
                      : 'bg-[#FFFDF7] border-slate-200'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-slate-900">{m.title}</span>
                    <span className="text-xs font-bold text-amber-700 tabular-nums">
                      +{m.rewardCoins} เหรียญ · +{m.rewardExp} EXP
                      {m.rewardTicket ? ` · +${m.rewardTicket} ตั๋วฟรี` : ''}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-body">{m.description}</p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2 flex-1">
                    <div className="w-full max-w-[140px] h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-300">
                      <div
                        className={`h-full transition-all duration-300 ${done ? 'bg-emerald-500' : 'bg-[#2563EB]'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-bold text-slate-600 tabular-nums whitespace-nowrap">
                      {progress} / {m.target}
                    </span>
                  </div>

                  <div className="shrink-0">
                    {claimed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 whitespace-nowrap">
                        <CheckCircle2 className="w-4 h-4" />
                        รับแล้ว
                      </span>
                    ) : done ? (
                      <button
                        onClick={() => onClaimDailyMission(m.id)}
                        className="toy-btn bg-[#16A34A] hover:bg-[#15803D] text-white px-4 py-1.5 text-xs font-extrabold whitespace-nowrap"
                      >
                        รับรางวัล
                      </button>
                    ) : (
                      <button
                        onClick={() => onNavigate(m.actionView)}
                        className="toy-btn bg-white hover:bg-slate-50 text-slate-900 px-3.5 py-1.5 text-xs font-bold whitespace-nowrap"
                      >
                        ไปทำภารกิจ
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Spotlight Banner to 5 Cases & Rewards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="toy-card p-6 flex items-center justify-between gap-4 bg-gradient-to-r from-sky-50 to-white">
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-[#2563EB]">โหมดนักสืบภาคสนาม</div>
            <h3 className="text-lg font-extrabold text-slate-900">ภารกิจจำลอง 5 เคสจริงใน สตง.</h3>
            <p className="text-xs sm:text-sm text-slate-600 font-body">
              ทดสอบการตัดสินใจจากสถานการณ์จริง พิชิต 3 ดาวทุกเคสเพื่อรับโบนัสเหรียญสูงสุด
            </p>
            <div className="pt-2">
              <button
                onClick={() => onNavigate('missions')}
                className="toy-btn bg-[#2563EB] text-white px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap"
              >
                ลุยภารกิจ 5 เคส
              </button>
            </div>
          </div>
          <PixelSprite name="magnifier" pixelSize={4.2} />
        </div>

        <div className="toy-card p-6 flex items-center justify-between gap-4 bg-gradient-to-r from-amber-50 to-white">
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-[#C81E2B]">ตู้กาชาปอง & ตารางแรงก์</div>
            <h3 className="text-lg font-extrabold text-slate-900">
              สะสมของรางวัล {COLLECTIBLES.length} ชิ้น & แต่งตัวมาสคอต
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 font-body">
              สุ่มกาชาปองปลดล็อกหมวกพ่อมด หูแมว หูฟัง 8-Bit ของเล่นน่ารัก และเข็มกลัดสุดแรร์
            </p>
            <div className="pt-2">
              <button
                onClick={() => onNavigate('rewards')}
                className="toy-btn bg-[#FACC15] text-slate-900 px-4 py-2 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Trophy className="w-4 h-4" />
                <span>ไปที่หน้าตู้รางวัล</span>
              </button>
            </div>
          </div>
          <PixelSprite name="capsule" pixelSize={4.5} />
        </div>
      </section>
    </div>
  );
};

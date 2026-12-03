import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, MapPin, Star, ArrowRight } from 'lucide-react';
import { AccessoryId, ViewId } from '../types/game';
import { MISSIONS_DATA } from '../data/ethicsData';
import { soundFX } from '../utils/sound';
import { PixelSprite } from './PixelSprite';

interface MissionsViewProps {
  completedMissions: string[];
  missionStars: Record<string, number>;
  accessory: AccessoryId;
  onSolveMission: (missionId: string, starsEarned: number) => void;
  onNavigate: (view: ViewId) => void;
}

export const MissionsView: React.FC<MissionsViewProps> = ({
  completedMissions,
  missionStars,
  accessory,
  onSolveMission,
  onNavigate,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState<Record<string, number>>({});
  const [selectedOption, setSelectedOption] = useState<{
    missionId: string;
    correct: boolean;
    feedback: string;
    firstTime: boolean;
    starsEarned: number;
  } | null>(null);

  const mission = MISSIONS_DATA[activeIdx];
  const isPassed = completedMissions.includes(mission.id);
  const currentStars = missionStars[mission.id] || 0;

  const handleSelectCase = (idx: number) => {
    soundFX.click();
    setActiveIdx(idx);
    setSelectedOption(null);
  };

  const handleAnswer = (optIdx: number) => {
    const opt = mission.options[optIdx];
    if (!opt) return;

    if (opt.correct) {
      soundFX.correct(3);
      const mistakes = wrongAttempts[mission.id] || 0;
      const starsEarned = mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1;
      const firstTime = !completedMissions.includes(mission.id);
      onSolveMission(mission.id, starsEarned);
      setSelectedOption({
        missionId: mission.id,
        correct: true,
        feedback: opt.feedback,
        firstTime,
        starsEarned,
      });
    } else {
      soundFX.wrong();
      setWrongAttempts((prev) => ({ ...prev, [mission.id]: (prev[mission.id] || 0) + 1 }));
      setSelectedOption({
        missionId: mission.id,
        correct: false,
        feedback: opt.feedback,
        firstTime: false,
        starsEarned: 0,
      });
    }
  };

  const mascotSprite =
    selectedOption?.missionId === mission.id
      ? selectedOption.correct
        ? 'girlCheer'
        : 'girlOops'
      : isPassed
        ? 'girlCheer'
        : 'girlMascot';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header & Case Selector */}
      <section className="toy-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">ภารกิจนักสืบ 5 เคสจริงใน สตง.</h1>
            <p className="text-xs sm:text-sm text-slate-600 font-body mt-0.5">
              วิเคราะห์สถานการณ์จริงที่พบในการปฏิบัติหน้าที่ ตอบถูกครั้งแรกพิชิต 3 ดาว + รับ +35 EXP และ +30 เหรียญต่อเคส
            </p>
          </div>
          <div className="text-sm font-extrabold text-[#2563EB] tabular-nums whitespace-nowrap">
            ผ่านแล้ว {completedMissions.length} / {MISSIONS_DATA.length} เคส
          </div>
        </div>

        {/* 5 Case Stage Selector */}
        <div className="flex flex-wrap gap-2">
          {MISSIONS_DATA.map((m, idx) => {
            const passed = completedMissions.includes(m.id);
            const active = idx === activeIdx;
            const stars = missionStars[m.id] || 0;
            return (
              <button
                key={m.id}
                onClick={() => handleSelectCase(idx)}
                className={`toy-btn px-4 py-2 text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap ${
                  active
                    ? 'bg-[#C81E2B] text-white'
                    : passed
                      ? 'bg-emerald-50 text-emerald-900'
                      : 'bg-white text-slate-800'
                }`}
              >
                {passed && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                <span>เคส {m.number}</span>
                {stars > 0 && (
                  <span className="text-[11px] font-extrabold text-amber-500 tabular-nums">
                    {'★'.repeat(stars)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Detective Stage Card */}
      <motion.section
        key={mission.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="toy-card p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500">
              <span className="text-[#D97706]">{mission.tag}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {mission.location}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              เคสที่ {mission.number}: {mission.title}
            </h2>
          </div>

          <div className="flex items-center gap-1" aria-label={`ได้ ${currentStars} จาก 3 ดาว`}>
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`w-5 h-5 ${
                  n <= currentStars ? 'text-[#FACC15] fill-[#FACC15]' : 'text-slate-300'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Visual Novel Scenario Box */}
        <div className="bg-[#FFFDF7] border-2 border-slate-900 rounded-2xl p-5 flex flex-col sm:flex-row items-center sm:items-start gap-4">
          <div className="w-20 h-20 bg-[#EAF4FF] border-2 border-slate-900 rounded-xl flex items-center justify-center shrink-0">
            <PixelSprite name={mascotSprite} pixelSize={1.9} accessory={accessory} />
          </div>
          <div className="space-y-1.5">
            <div className="text-xs font-extrabold text-[#C81E2B]">น้องเที่ยงธรรม · รายงานสถานการณ์</div>
            <p className="text-sm sm:text-base text-slate-800 font-body leading-relaxed">
              {mission.scenario}
            </p>
          </div>
        </div>

        {/* Decision Choices */}
        <div className="space-y-3">
          {mission.options.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => handleAnswer(idx)}
              className="w-full toy-btn bg-white hover:bg-amber-50/70 text-left p-4 text-sm font-bold text-slate-900 leading-relaxed"
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Outcome Feedback Panel */}
        {selectedOption && selectedOption.missionId === mission.id && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl border-2 p-5 space-y-3 ${
              selectedOption.correct
                ? 'bg-emerald-50 border-emerald-600'
                : 'bg-red-50 border-red-600'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className={`font-extrabold text-base ${
                  selectedOption.correct ? 'text-emerald-800' : 'text-red-800'
                }`}
              >
                {selectedOption.correct
                  ? `การตัดสินใจถูกต้อง! (${'★'.repeat(selectedOption.starsEarned)})`
                  : 'ลองพิจารณาใหม่อีกครั้งนะครับ'}
              </div>
              {selectedOption.firstTime && (
                <span className="text-xs font-extrabold text-amber-800 tabular-nums">
                  ปลดล็อกเคสสำเร็จ! +35 EXP · +30 เหรียญ
                </span>
              )}
            </div>

            <p className="text-sm text-slate-700 font-body leading-relaxed">{selectedOption.feedback}</p>

            {selectedOption.correct && (
              <div className="flex justify-end pt-1">
                {activeIdx < MISSIONS_DATA.length - 1 ? (
                  <button
                    onClick={() => handleSelectCase(activeIdx + 1)}
                    className="toy-btn bg-slate-900 text-white px-5 py-2.5 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                  >
                    <span>ไปเคสถัดไป</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => onNavigate('dashboard')}
                    className="toy-btn bg-[#C81E2B] text-white px-5 py-2.5 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                  >
                    <span>ไปหน้าบันทึกผล & แดชบอร์ด</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </motion.div>
        )}
      </motion.section>
    </div>
  );
};

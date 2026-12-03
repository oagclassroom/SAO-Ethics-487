import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Ban, Flame, Shield, RotateCcw, ArrowRight, Star, Sparkles, Keyboard } from 'lucide-react';
import { AccessoryId, ArcadeQuestion, CodeMatchQuestion, EthicsCategory, ViewId } from '../types/game';
import { ARCADE_POOL, CODE_MATCH_POOL } from '../data/ethicsData';
import { soundFX } from '../utils/sound';
import { PixelSprite } from './PixelSprite';

type ArcadeMode = 'dos_donts' | 'code_match';
type PlayPhase = 'MENU' | 'PLAYING' | 'RESULT';

interface ArcadeViewProps {
  accessory: AccessoryId;
  arcadeBest: number;
  arcadeBestCombo: number;
  codeMatchBest: number;
  shieldCharges: number;
  coins: number;
  onUseShield: () => void;
  onBuyShield: () => void;
  onCorrectAnswer: (exp: number, coins: number, combo: number) => void;
  onFinishDosDonts: (score: number, maxCombo: number, totalExp: number, totalCoins: number) => void;
  onFinishCodeMatch: (score: number, totalExp: number, totalCoins: number) => void;
  onNavigate: (view: ViewId) => void;
}

export const ArcadeView: React.FC<ArcadeViewProps> = ({
  accessory,
  arcadeBest,
  arcadeBestCombo,
  codeMatchBest,
  shieldCharges,
  coins,
  onUseShield,
  onBuyShield,
  onCorrectAnswer,
  onFinishDosDonts,
  onFinishCodeMatch,
  onNavigate,
}) => {
  const [mode, setMode] = useState<ArcadeMode>('dos_donts');
  const [phase, setPhase] = useState<PlayPhase>('MENU');

  // Mode 1: Dos vs Don'ts state
  const [queue, setQueue] = useState<ArcadeQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [roundExp, setRoundExp] = useState(0);
  const [roundCoins, setRoundCoins] = useState(0);
  const [shieldActive, setShieldActive] = useState(false);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    shieldSaved?: boolean;
    expGain: number;
    coinGain: number;
    expectedLabel: string;
    refText: string;
  } | null>(null);
  const [floatingPop, setFloatingPop] = useState<{ id: number; text: string } | null>(null);

  // Mode 2: Code Match 4-8-7 state
  const [cmQueue, setCmQueue] = useState<CodeMatchQuestion[]>([]);
  const [cmIndex, setCmIndex] = useState(0);
  const [cmScore, setCmScore] = useState(0);
  const [cmStreak, setCmStreak] = useState(0);
  const [cmFeedback, setCmFeedback] = useState<{
    correct: boolean;
    expected: EthicsCategory;
    refText: string;
  } | null>(null);

  const startDosDonts = () => {
    soundFX.openCard();
    const shuffled = [...ARCADE_POOL].sort(() => Math.random() - 0.5).slice(0, 10);
    setQueue(shuffled);
    setIndex(0);
    setScore(0);
    setStreak(0);
    setMaxCombo(0);
    setRoundExp(0);
    setRoundCoins(0);
    setShieldActive(false);
    setFeedback(null);
    setPhase('PLAYING');
  };

  const startCodeMatch = () => {
    soundFX.openCard();
    const shuffled = [...CODE_MATCH_POOL].sort(() => Math.random() - 0.5).slice(0, 8);
    setCmQueue(shuffled);
    setCmIndex(0);
    setCmScore(0);
    setCmStreak(0);
    setRoundExp(0);
    setRoundCoins(0);
    setCmFeedback(null);
    setPhase('PLAYING');
  };

  const handleAnswerDosDonts = useCallback(
    (choiceIsDo: boolean) => {
      if (feedback || phase !== 'PLAYING' || mode !== 'dos_donts') return;
      const q = queue[index];
      if (!q) return;

      const isCorrect = choiceIsDo === q.isDo;
      const expectedLabel = q.isDo ? 'ควรทำ (Dos)' : "ไม่ควรทำ (Don'ts)";

      if (isCorrect) {
        const nextStreak = streak + 1;
        const feverMult = nextStreak >= 5 ? 2 : nextStreak >= 3 ? 1.5 : 1;
        const expGain = Math.round(15 * feverMult);
        const coinGain = Math.round(10 * feverMult);

        soundFX.correct(nextStreak);
        setScore((s) => s + 1);
        setStreak(nextStreak);
        setMaxCombo((m) => Math.max(m, nextStreak));
        setRoundExp((e) => e + expGain);
        setRoundCoins((c) => c + coinGain);
        onCorrectAnswer(expGain, coinGain, nextStreak);
        setFloatingPop({ id: Date.now(), text: `+${expGain} EXP · +${coinGain} เหรียญ` });
        setFeedback({
          correct: true,
          expGain,
          coinGain,
          expectedLabel,
          refText: q.ref,
        });
      } else if (shieldActive) {
        // Shield protects the combo streak!
        soundFX.openCard();
        setShieldActive(false);
        setFeedback({
          correct: false,
          shieldSaved: true,
          expGain: 0,
          coinGain: 0,
          expectedLabel,
          refText: q.ref,
        });
      } else {
        soundFX.wrong();
        setStreak(0);
        setFeedback({
          correct: false,
          expGain: 0,
          coinGain: 0,
          expectedLabel,
          refText: q.ref,
        });
      }
    },
    [feedback, phase, mode, queue, index, streak, shieldActive, onCorrectAnswer]
  );

  const handleNextDosDonts = useCallback(() => {
    soundFX.click();
    if (index + 1 >= queue.length) {
      soundFX.levelUp();
      setPhase('RESULT');
      onFinishDosDonts(score, maxCombo, roundExp, roundCoins);
    } else {
      setIndex((i) => i + 1);
      setFeedback(null);
    }
  }, [index, queue.length, score, maxCombo, roundExp, roundCoins, onFinishDosDonts]);

  const handleAnswerCodeMatch = useCallback(
    (cat: EthicsCategory) => {
      if (cmFeedback || phase !== 'PLAYING' || mode !== 'code_match') return;
      const q = cmQueue[cmIndex];
      if (!q) return;

      const isCorrect = cat === q.category;
      if (isCorrect) {
        const nextStreak = cmStreak + 1;
        const expGain = nextStreak >= 4 ? 20 : 12;
        const coinGain = nextStreak >= 4 ? 15 : 10;
        soundFX.correct(nextStreak);
        setCmScore((s) => s + 1);
        setCmStreak(nextStreak);
        setRoundExp((e) => e + expGain);
        setRoundCoins((c) => c + coinGain);
        onCorrectAnswer(expGain, coinGain, nextStreak);
        setFloatingPop({ id: Date.now(), text: `+${expGain} EXP · +${coinGain} เหรียญ` });
      } else {
        soundFX.wrong();
        setCmStreak(0);
      }

      setCmFeedback({
        correct: isCorrect,
        expected: q.category,
        refText: q.ref,
      });
    },
    [cmFeedback, phase, mode, cmQueue, cmIndex, cmStreak, onCorrectAnswer]
  );

  const handleNextCodeMatch = useCallback(() => {
    soundFX.click();
    if (cmIndex + 1 >= cmQueue.length) {
      soundFX.levelUp();
      setPhase('RESULT');
      onFinishCodeMatch(cmScore, roundExp, roundCoins);
    } else {
      setCmIndex((i) => i + 1);
      setCmFeedback(null);
    }
  }, [cmIndex, cmQueue.length, cmScore, roundExp, roundCoins, onFinishCodeMatch]);

  // Keyboard controls for snappy Nintendo feel
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'PLAYING') return;
      if (mode === 'dos_donts') {
        if (!feedback) {
          if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
            e.preventDefault();
            handleAnswerDosDonts(true);
          } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
            e.preventDefault();
            handleAnswerDosDonts(false);
          }
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleNextDosDonts();
        }
      } else if (mode === 'code_match') {
        if (!cmFeedback) {
          if (e.key === '1' || e.key === '4') handleAnswerCodeMatch('ideal');
          if (e.key === '2' || e.key === '8') handleAnswerCodeMatch('duty');
          if (e.key === '3' || e.key === '7') handleAnswerCodeMatch('conduct');
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleNextCodeMatch();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, mode, feedback, cmFeedback, handleAnswerDosDonts, handleNextDosDonts, handleAnswerCodeMatch, handleNextCodeMatch]);

  const catLabels: Record<EthicsCategory, string> = {
    ideal: '4 อุดมการณ์',
    duty: '8 การปฏิบัติหน้าที่',
    conduct: '7 วิถีดำรงตน',
  };

  const activateShield = () => {
    if (shieldActive || shieldCharges <= 0) return;
    soundFX.coin();
    onUseShield();
    setShieldActive(true);
  };

  const currentDosQ = queue[index];
  const currentCmQ = cmQueue[cmIndex];
  const feverLevel = streak >= 5 ? 'FEVER x2.0' : streak >= 3 ? 'COMBO x1.5' : null;

  const starCount =
    mode === 'dos_donts'
      ? score >= 9
        ? 3
        : score >= 7
          ? 2
          : 1
      : cmScore >= 7
        ? 3
        : cmScore >= 5
          ? 2
          : 1;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Mode Switcher Bar */}
      <div className="toy-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">กิจกรรมฝึกทักษะจริยธรรม 4-8-7</h1>
          <p className="text-xs sm:text-sm text-slate-600 font-body">
            เลือกโหมดเกมเพื่อฝึกไหวพริบ ทำคอมโบสะสมเหรียญคูณสอง และอัปแรงก์ให้ไวขึ้น
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              soundFX.click();
              setMode('dos_donts');
              setPhase('MENU');
            }}
            className={`toy-btn px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap ${
              mode === 'dos_donts' ? 'bg-[#C81E2B] text-white' : 'bg-white text-slate-800'
            }`}
          >
            เกม ใช่ หรือ ไม่?
          </button>
          <button
            onClick={() => {
              soundFX.click();
              setMode('code_match');
              setPhase('MENU');
            }}
            className={`toy-btn px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap ${
              mode === 'code_match' ? 'bg-[#2563EB] text-white' : 'bg-white text-slate-800'
            }`}
          >
            จับคู่รหัส 4-8-7
          </button>
        </div>
      </div>

      {/* Main Game Arena Card */}
      <div className="toy-card p-6 sm:p-8 relative overflow-hidden">
        {/* Floating Coin/EXP Particle Pop */}
        <AnimatePresence>
          {floatingPop && (
            <motion.div
              key={floatingPop.id}
              initial={{ opacity: 0, y: 12, scale: 0.85 }}
              animate={{ opacity: 1, y: -18, scale: 1 }}
              exit={{ opacity: 0, y: -36 }}
              transition={{ duration: 0.45 }}
              onAnimationComplete={() => setFloatingPop(null)}
              className="pointer-events-none absolute top-5 right-6 z-20 text-sm font-extrabold text-amber-600 bg-amber-50 border-2 border-amber-400 rounded-xl px-3 py-1 tabular-nums"
            >
              {floatingPop.text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ===================== MENU PHASE ===================== */}
        {phase === 'MENU' && mode === 'dos_donts' && (
          <div className="py-4 text-center space-y-6">
            <div className="flex justify-center">
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                className="bg-[#EAF4FF] border-2 border-slate-900 rounded-2xl p-5 inline-flex"
              >
                <PixelSprite name="boyMascot" pixelSize={3.2} accessory={accessory} />
              </motion.div>
            </div>

            <div className="space-y-2 max-w-lg mx-auto">
              <h2 className="text-2xl font-extrabold text-slate-900">เกม ใช่ หรือ ไม่? (Dos vs. Don'ts)</h2>
              <p className="text-sm text-slate-600 font-body leading-relaxed">
                สุ่มสถานการณ์ 10 ข้อจากมาตรฐานจริยธรรม สตง. ตัดสินใจว่าพฤติกรรมนั้น{' '}
                <strong className="text-emerald-700">ควรทำ (Dos)</strong> หรือ{' '}
                <strong className="text-red-700">ไม่ควรทำ (Don'ts)</strong> ตอบถูกติดกัน 3 ข้อขึ้นไปเปิดโหมดคอมโบรับเหรียญและ EXP สูงสุด x2!
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm font-bold text-slate-700 tabular-nums">
              <span>สถิติสูงสุด: {arcadeBest} / 10</span>
              <span className="text-slate-300">·</span>
              <span>คอมโบสูงสุด: x{arcadeBestCombo}</span>
              <span className="text-slate-300">·</span>
              <span>โล่กันพลาดคงเหลือ: {shieldCharges} ชิ้น</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                onClick={startDosDonts}
                className="toy-btn bg-[#C81E2B] hover:bg-[#A61722] text-white px-8 py-3.5 text-base font-extrabold"
              >
                เริ่มเกม 10 ข้อเลย!
              </button>
              <button
                onClick={onBuyShield}
                disabled={coins < 25}
                className="toy-btn bg-white hover:bg-slate-50 text-slate-900 px-4 py-3.5 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
              >
                <Shield className="w-4 h-4 text-[#2563EB]" />
                <span>ซื้อโล่กันพลาด (25 เหรียญ)</span>
              </button>
            </div>

            <p className="text-xs text-slate-500 inline-flex items-center gap-1.5">
              <Keyboard className="w-3.5 h-3.5" />
              <span>รองรับคีย์บอร์ด: กดลูกศรซ้าย (ควรทำ) · ลูกศรขวา (ไม่ควรทำ) · Enter (ข้อถัดไป)</span>
            </p>
          </div>
        )}

        {phase === 'MENU' && mode === 'code_match' && (
          <div className="py-4 text-center space-y-6">
            <div className="flex justify-center">
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                className="bg-amber-50 border-2 border-slate-900 rounded-2xl p-5 inline-flex"
              >
                <PixelSprite name="girlMascot" pixelSize={3.2} accessory={accessory} />
              </motion.div>
            </div>

            <div className="space-y-2 max-w-lg mx-auto">
              <h2 className="text-2xl font-extrabold text-slate-900">เกมจับคู่รหัสลับ 4 - 8 - 7</h2>
              <p className="text-sm text-slate-600 font-body leading-relaxed">
                ฝึกความแม่นยำในการจำแนกหมวดหมู่! ระบบจะสุ่มข้อความ 8 ข้อ ให้คุณเลือกว่าอยู่หมวด{' '}
                <strong className="text-[#D97706]">4 อุดมการณ์</strong>,{' '}
                <strong className="text-[#2563EB]">8 การปฏิบัติหน้าที่</strong> หรือ{' '}
                <strong className="text-[#0D9488]">7 วิถีดำรงตน</strong>
              </p>
            </div>

            <div className="text-sm font-bold text-slate-700 tabular-nums">
              คะแนนสูงสุดโหมดนี้: {codeMatchBest} / 8
            </div>

            <button
              onClick={startCodeMatch}
              className="toy-btn bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-8 py-3.5 text-base font-extrabold"
            >
              เริ่มจับคู่รหัส 8 ข้อ!
            </button>

            <p className="text-xs text-slate-500 inline-flex items-center gap-1.5">
              <Keyboard className="w-3.5 h-3.5" />
              <span>คีย์ลัด: กดเลข 4 (อุดมการณ์) · 8 (ปฏิบัติหน้าที่) · 7 (ดำรงตน)</span>
            </p>
          </div>
        )}

        {/* ===================== PLAYING: DOS VS DON'TS ===================== */}
        {phase === 'PLAYING' && mode === 'dos_donts' && currentDosQ && (
          <div className="space-y-6">
            {/* Top Status Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3 text-sm font-extrabold">
                <span className="text-slate-900 tabular-nums">
                  ข้อ {index + 1} / {queue.length}
                </span>
                <span className="text-slate-300">·</span>
                <span className="text-emerald-700 tabular-nums">คะแนน {score}</span>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold tabular-nums ${
                    streak >= 3 ? 'text-orange-600' : 'text-slate-600'
                  }`}
                >
                  <Flame className="w-4 h-4" />
                  <span>คอมโบ x{streak}</span>
                  {feverLevel && <span className="text-[#C81E2B]">({feverLevel})</span>}
                </span>

                {!feedback && (
                  <button
                    onClick={activateShield}
                    disabled={shieldActive || shieldCharges <= 0}
                    className={`px-3 py-1 rounded-lg border-2 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                      shieldActive
                        ? 'bg-sky-100 border-sky-600 text-sky-900'
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-40'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>{shieldActive ? 'โล่ทำงานอยู่' : `ใช้โล่ (${shieldCharges})`}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-300">
              <div
                className="h-full bg-[#C81E2B] transition-all duration-300"
                style={{ width: `${((index + (feedback ? 1 : 0)) / queue.length) * 100}%` }}
              />
            </div>

            {/* Mascot Reaction Dialogue */}
            <div className="bg-[#FFFDF7] border-2 border-slate-200 rounded-xl p-3.5 flex items-center gap-3.5">
              <div className="w-14 h-14 bg-white border-2 border-slate-900 rounded-xl flex items-center justify-center shrink-0">
                <PixelSprite
                  name={feedback ? (feedback.correct ? 'boyCheer' : 'boyOops') : 'boyMascot'}
                  pixelSize={1.55}
                  accessory={accessory}
                />
              </div>
              <div className="text-xs sm:text-sm">
                <div className="font-extrabold text-[#C81E2B]">น้องตรวจ</div>
                <p className="text-slate-700 font-body mt-0.5">
                  {!feedback
                    ? 'ลองพิจารณาดูนะครับ พฤติกรรมด้านล่างนี้ “ควรทำ” หรือ “ไม่ควรทำ”?'
                    : feedback.correct
                      ? streak >= 3
                        ? `สุดยอดเลยครับ! คอมโบ ${streak} ข้อติด รับโบนัสตัวคูณเพิ่มทันที!`
                        : 'เก่งมากครับ! แยกแยะข้อควรทำและข้อไม่ควรทำได้แม่นยำมาก!'
                      : feedback.shieldSaved
                        ? 'โล่กันพลาดทำงานแล้ว! คอมโบของคุณยังอยู่ครบ ลุยข้อต่อไปเลยครับ!'
                        : 'ไม่เป็นไรนะครับ เก็บไว้เป็นความรู้แล้วไปแก้มือข้อถัดไปกัน!'}
                </p>
              </div>
            </div>

            {/* Question Card */}
            <motion.div
              key={currentDosQ.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="bg-white border-2 border-slate-900 rounded-2xl p-6 sm:p-8 text-center space-y-3"
            >
              <div className="text-xs font-extrabold text-amber-700">{currentDosQ.cat}</div>
              <p className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug [text-wrap:balance]">
                “{currentDosQ.text}”
              </p>
            </motion.div>

            {/* Answer Buttons or Feedback */}
            {!feedback ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={() => handleAnswerDosDonts(true)}
                  className="toy-btn bg-[#16A34A] hover:bg-[#15803D] text-white py-4 px-5 text-base sm:text-lg font-extrabold flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5" />
                  <span>ควรทำ (Dos)</span>
                </button>
                <button
                  onClick={() => handleAnswerDosDonts(false)}
                  className="toy-btn bg-[#DC2626] hover:bg-[#B91C1C] text-white py-4 px-5 text-base sm:text-lg font-extrabold flex items-center justify-center gap-2"
                >
                  <Ban className="w-5 h-5" />
                  <span>ไม่ควรทำ (Don'ts)</span>
                </button>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl border-2 p-5 space-y-3 ${
                  feedback.correct
                    ? 'bg-emerald-50 border-emerald-600'
                    : feedback.shieldSaved
                      ? 'bg-sky-50 border-sky-600'
                      : 'bg-red-50 border-red-600'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    className={`font-extrabold text-base ${
                      feedback.correct
                        ? 'text-emerald-800'
                        : feedback.shieldSaved
                          ? 'text-sky-900'
                          : 'text-red-800'
                    }`}
                  >
                    {feedback.correct
                      ? 'ถูกต้อง! ยอดเยี่ยมมาก'
                      : feedback.shieldSaved
                        ? `โล่ปกป้องคอมโบไว้ได้! (คำตอบคือ: ${feedback.expectedLabel})`
                        : `ยังไม่ถูกนะ (คำตอบคือ: ${feedback.expectedLabel})`}
                  </div>
                  {feedback.correct && (
                    <span className="text-xs font-extrabold text-amber-800 tabular-nums">
                      +{feedback.expGain} EXP · +{feedback.coinGain} เหรียญ
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-700 font-body leading-relaxed">
                  อ้างอิง: {feedback.refText}
                </p>
                <div className="flex justify-end pt-1">
                  <button
                    onClick={handleNextDosDonts}
                    className="toy-btn bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 text-sm font-bold inline-flex items-center gap-1.5"
                  >
                    <span>{index + 1 >= queue.length ? 'ดูสรุปผลคะแนน' : 'ข้อถัดไป'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* ===================== PLAYING: CODE MATCH 4-8-7 ===================== */}
        {phase === 'PLAYING' && mode === 'code_match' && currentCmQ && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3 text-sm font-extrabold">
                <span className="text-slate-900 tabular-nums">
                  ข้อ {cmIndex + 1} / {cmQueue.length}
                </span>
                <span className="text-slate-300">·</span>
                <span className="text-[#2563EB] tabular-nums">คะแนน {cmScore}</span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-orange-600 tabular-nums">
                <Flame className="w-4 h-4" />
                คอมโบ x{cmStreak}
              </span>
            </div>

            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-300">
              <div
                className="h-full bg-[#2563EB] transition-all duration-300"
                style={{ width: `${((cmIndex + (cmFeedback ? 1 : 0)) / cmQueue.length) * 100}%` }}
              />
            </div>

            <motion.div
              key={currentCmQ.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border-2 border-slate-900 rounded-2xl p-6 sm:p-8 text-center space-y-2"
            >
              <div className="text-xs font-bold text-slate-500">ข้อความนี้จัดอยู่ในหมวดจริยธรรมข้อใด?</div>
              <p className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug [text-wrap:balance]">
                {currentCmQ.prompt}
              </p>
            </motion.div>

            {!cmFeedback ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <button
                  onClick={() => handleAnswerCodeMatch('ideal')}
                  className="toy-btn bg-[#D97706] hover:bg-[#B45309] text-white py-4 px-4 text-center space-y-1"
                >
                  <div className="font-pixel text-xl">4</div>
                  <div className="text-sm font-extrabold">อุดมการณ์</div>
                </button>
                <button
                  onClick={() => handleAnswerCodeMatch('duty')}
                  className="toy-btn bg-[#2563EB] hover:bg-[#1D4ED8] text-white py-4 px-4 text-center space-y-1"
                >
                  <div className="font-pixel text-xl">8</div>
                  <div className="text-sm font-extrabold">การปฏิบัติหน้าที่</div>
                </button>
                <button
                  onClick={() => handleAnswerCodeMatch('conduct')}
                  className="toy-btn bg-[#0D9488] hover:bg-[#0F766E] text-white py-4 px-4 text-center space-y-1"
                >
                  <div className="font-pixel text-xl">7</div>
                  <div className="text-sm font-extrabold">วิถีดำรงตน</div>
                </button>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl border-2 p-5 space-y-3 ${
                  cmFeedback.correct ? 'bg-emerald-50 border-emerald-600' : 'bg-red-50 border-red-600'
                }`}
              >
                <div className={`font-extrabold text-base ${cmFeedback.correct ? 'text-emerald-800' : 'text-red-800'}`}>
                  {cmFeedback.correct
                    ? 'แม่นยำมาก! ตอบถูกหมวดเป๊ะเลย'
                    : `คำตอบที่ถูกต้องคือ: ${catLabels[cmFeedback.expected]}`}
                </div>
                <p className="text-xs sm:text-sm text-slate-700 font-body">อ้างอิง: {cmFeedback.refText}</p>
                <div className="flex justify-end">
                  <button
                    onClick={handleNextCodeMatch}
                    className="toy-btn bg-slate-900 text-white px-5 py-2.5 text-sm font-bold inline-flex items-center gap-1.5"
                  >
                    <span>{cmIndex + 1 >= cmQueue.length ? 'ดูสรุปผลคะแนน' : 'ข้อถัดไป'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* ===================== RESULT PHASE ===================== */}
        {phase === 'RESULT' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-6 text-center space-y-5"
          >
            <div className="flex justify-center">
              <PixelSprite name="trophy" pixelSize={5.2} />
            </div>

            {/* 3-Star Nintendo Grade */}
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`w-8 h-8 ${
                    n <= starCount ? 'text-[#FACC15] fill-[#FACC15]' : 'text-slate-300'
                  }`}
                />
              ))}
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                จบเกมแล้ว! ยอดเยี่ยมมาก
              </h2>
              <div className="text-4xl font-extrabold text-[#C81E2B] tabular-nums">
                {mode === 'dos_donts' ? `${score} / ${queue.length}` : `${cmScore} / ${cmQueue.length}`}
              </div>
            </div>

            <div className="inline-flex flex-wrap items-center justify-center gap-4 bg-amber-50 border-2 border-amber-400 rounded-xl px-5 py-3 text-sm font-extrabold text-slate-900 tabular-nums">
              <span className="inline-flex items-center gap-1 text-[#C81E2B]">
                <Sparkles className="w-4 h-4" />
                ได้รับ +{roundExp} EXP
              </span>
              <span className="text-amber-400">·</span>
              <span className="text-amber-700">ได้รับ +{roundCoins} เหรียญ</span>
              {mode === 'dos_donts' && (
                <>
                  <span className="text-amber-400">·</span>
                  <span className="text-orange-600">คอมโบสูงสุด x{maxCombo}</span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={mode === 'dos_donts' ? startDosDonts : startCodeMatch}
                className="toy-btn bg-[#FACC15] hover:bg-[#EAB308] text-slate-900 px-6 py-3 text-sm font-extrabold inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>เล่นอีกรอบ (สุ่มโจทย์ใหม่)</span>
              </button>
              <button
                onClick={() => onNavigate('rewards')}
                className="toy-btn bg-[#C81E2B] hover:bg-[#A61722] text-white px-6 py-3 text-sm font-extrabold"
              >
                นำเหรียญไปหมุนกาชาปอง →
              </button>
              <button
                onClick={() => onNavigate('missions')}
                className="toy-btn bg-white text-slate-900 px-5 py-3 text-sm font-bold"
              >
                ลุยภารกิจ 5 เคสจริง
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

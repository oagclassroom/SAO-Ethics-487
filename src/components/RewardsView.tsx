import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, CheckCircle2, Coins, Crown, Gift, Lock, Sparkles, Ticket, Trophy } from 'lucide-react';
import { AccessoryId, CollectibleItem, PlayerState } from '../types/game';
import { ACHIEVEMENTS, COLLECTIBLES, getRankInfo, RANK_LADDER } from '../data/gameContent';
import { soundFX } from '../utils/sound';
import { PixelSprite } from './PixelSprite';

type RewardTab = 'gacha' | 'collection' | 'rank';
type AlbumFilter = 'all' | 'accessory' | 'toy' | 'badge';

export interface GachaPullResult {
  item: CollectibleItem;
  isDuplicate: boolean;
}

interface RewardsViewProps {
  state: PlayerState;
  onPullGacha: (mode: 'ticket' | 'single' | 'triple') => GachaPullResult[] | null;
  onEquipAccessory: (acc: AccessoryId) => void;
  onClaimAchievement: (id: string) => void;
}

export const RewardsView: React.FC<RewardsViewProps> = ({
  state,
  onPullGacha,
  onEquipAccessory,
  onClaimAchievement,
}) => {
  const [tab, setTab] = useState<RewardTab>('gacha');
  const [albumFilter, setAlbumFilter] = useState<AlbumFilter>('all');
  const [cranking, setCranking] = useState(false);
  const [revealedList, setRevealedList] = useState<GachaPullResult[]>([]);

  const rankInfo = getRankInfo(state.exp);
  const collectedCount = Object.keys(state.collectedItems).length;
  const pullCost = 50;
  const tripleCost = 135;

  const claimableAchCount = ACHIEVEMENTS.filter(
    (a) => a.check(state).unlocked && !state.claimedAchievements.includes(a.id)
  ).length;

  const handleCrank = (mode: 'ticket' | 'single' | 'triple') => {
    if (cranking) return;
    if (mode === 'ticket' && state.tickets <= 0) return;
    if (mode === 'single' && state.coins < pullCost) return;
    if (mode === 'triple' && state.coins < tripleCost) return;

    setRevealedList([]);
    setCranking(true);
    soundFX.gachaCrank();

    window.setTimeout(() => {
      const results = onPullGacha(mode);
      setCranking(false);
      if (results && results.length > 0) {
        const hasLegendary = results.some((r) => r.item.rarity === 'legendary');
        soundFX.gachaReveal(hasLegendary);
        setRevealedList(results);
      }
    }, 850);
  };

  const rarityLabel: Record<CollectibleItem['rarity'], { text: string; cls: string }> = {
    common: { text: 'ทั่วไป', cls: 'text-slate-600' },
    rare: { text: 'หายาก (Rare)', cls: 'text-[#2563EB]' },
    legendary: { text: 'ระดับตำนาน (Legendary)', cls: 'text-[#D97706]' },
  };

  const typeLabel: Record<CollectibleItem['type'], string> = {
    accessory: 'เครื่องประดับมาสคอต',
    toy: 'ของเล่น & ไอเทม',
    badge: 'เข็มกลัด & สติกเกอร์',
  };

  const accessories = COLLECTIBLES.filter((c) => c.type === 'accessory');
  const toys = COLLECTIBLES.filter((c) => c.type === 'toy');
  const badges = COLLECTIBLES.filter((c) => c.type === 'badge');

  return (
    <div className="space-y-6">
      {/* Sub-navigation Header */}
      <section className="toy-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            รางวัลกาชาปอง ตู้สะสม & ระบบแรงก์
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 font-body mt-0.5">
            นำเหรียญจริยธรรมมาหมุนตู้กาชาปอง สะสมของรางวัลสุดสนุกทั้ง {COLLECTIBLES.length} ชิ้น แต่งตัวมาสคอต และไต่แรงก์สู่ Grandmaster
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              soundFX.click();
              setTab('gacha');
            }}
            className={`toy-btn px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap ${
              tab === 'gacha' ? 'bg-[#C81E2B] text-white' : 'bg-white text-slate-800'
            }`}
          >
            ตู้กาชาปอง
          </button>
          <button
            onClick={() => {
              soundFX.click();
              setTab('collection');
            }}
            className={`toy-btn px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap ${
              tab === 'collection' ? 'bg-[#2563EB] text-white' : 'bg-white text-slate-800'
            }`}
          >
            ตู้สะสม & แต่งตัว ({collectedCount}/{COLLECTIBLES.length})
          </button>
          <button
            onClick={() => {
              soundFX.click();
              setTab('rank');
            }}
            className={`toy-btn px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap ${
              tab === 'rank' ? 'bg-[#D97706] text-white' : 'bg-white text-slate-800'
            }`}
          >
            แรงก์ & ความสำเร็จ {claimableAchCount > 0 ? `(${claimableAchCount})` : ''}
          </button>
        </div>
      </section>

      {/* ===================== TAB 1: GACHA MACHINE ===================== */}
      {tab === 'gacha' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Interactive Nintendo Capsule Machine */}
          <div className="lg:col-span-7 toy-card p-6 sm:p-8 flex flex-col items-center justify-between gap-6 bg-gradient-to-b from-amber-50/70 via-white to-sky-50/50">
            <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold">
              <span className="text-[#C81E2B]">เครื่องสุ่มกาชาปองจริยธรรม 4-8-7</span>
              <span className="text-slate-600 tabular-nums">
                สะสมแล้ว {collectedCount} / {COLLECTIBLES.length} ชิ้น
              </span>
            </div>

            {/* Tactile Capsule Machine Illustration */}
            <motion.div
              animate={
                cranking
                  ? { rotate: [-4, 4, -5, 5, -3, 3, 0], scale: [1, 1.04, 0.97, 1.04, 1] }
                  : { y: [0, -3, 0] }
              }
              transition={cranking ? { duration: 0.75 } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="w-60 sm:w-68"
            >
              {/* Glass Dome */}
              <div className="mx-auto w-52 h-44 rounded-t-[3rem] rounded-b-2xl bg-gradient-to-b from-sky-100 via-white to-sky-50 border-[3px] border-slate-900 p-4 relative overflow-hidden flex flex-wrap items-end justify-center gap-1.5">
                <div className="absolute top-3 left-5 w-10 h-3 bg-white/80 rounded-full -rotate-12" />
                {['#EF4444', '#FACC15', '#3B82F6', '#10B981', '#F97316', '#C81E2B', '#14B8A6', '#F59E0B'].map(
                  (col, idx) => (
                    <motion.div
                      key={idx}
                      animate={cranking ? { y: [-8, 4, -10, 0], rotate: [0, 40, -30, 0] } : {}}
                      transition={{ duration: 0.5, delay: idx * 0.04 }}
                      className="w-10 h-10 rounded-full border-2 border-slate-900 overflow-hidden flex flex-col"
                    >
                      <div className="h-1/2" style={{ backgroundColor: col }} />
                      <div className="h-1/2 bg-white border-t-2 border-slate-900" />
                    </motion.div>
                  )
                )}
              </div>

              {/* Red Nintendo Machine Base */}
              <div className="mx-auto w-56 bg-[#C81E2B] border-[3px] border-t-0 border-slate-900 rounded-b-3xl p-4 flex flex-col items-center gap-3 shadow-[0_6px_0_#1E293B]">
                <div className="w-full flex items-center justify-between px-2">
                  <div className="w-12 h-12 rounded-full bg-[#FACC15] border-2 border-slate-900 flex items-center justify-center">
                    <motion.div
                      animate={cranking ? { rotate: 360 } : { rotate: 0 }}
                      transition={{ duration: 0.65 }}
                      className="w-8 h-2.5 bg-slate-900 rounded-full"
                    />
                  </div>
                  <div className="w-16 h-11 rounded-xl bg-slate-900 border-2 border-slate-700 flex items-center justify-center">
                    <div className="w-8 h-2 rounded-full bg-slate-600" />
                  </div>
                </div>
                <div className="font-pixel text-[10px] text-amber-200 tracking-wider">SAO PRIZE BOX</div>
              </div>
            </motion.div>

            {/* Balance & Crank Controls */}
            <div className="w-full space-y-3 text-center">
              <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-extrabold tabular-nums">
                <span className="inline-flex items-center gap-1.5 text-amber-700">
                  <Coins className="w-4 h-4 text-amber-500" />
                  เหรียญของคุณ: {state.coins.toLocaleString()}
                </span>
                <span className="text-slate-300">·</span>
                <span className="inline-flex items-center gap-1.5 text-teal-700">
                  <Ticket className="w-4 h-4 text-teal-600" />
                  ตั๋วสุ่มฟรี: {state.tickets} ใบ
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {state.tickets > 0 && (
                  <button
                    onClick={() => handleCrank('ticket')}
                    disabled={cranking}
                    className="toy-btn bg-[#0D9488] hover:bg-[#0F766E] text-white px-5 py-3 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <Ticket className="w-4 h-4" />
                    <span>{cranking ? 'กำลังหมุน...' : 'ใช้ตั๋วสุ่มฟรี 1 ครั้ง'}</span>
                  </button>
                )}

                <button
                  onClick={() => handleCrank('single')}
                  disabled={cranking || state.coins < pullCost}
                  className="toy-btn bg-[#FACC15] hover:bg-[#EAB308] text-slate-900 px-5 py-3 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Gift className="w-4 h-4" />
                  <span>{cranking ? 'กำลังหมุน...' : `สุ่ม 1 ครั้ง (${pullCost} เหรียญ)`}</span>
                </button>

                <button
                  onClick={() => handleCrank('triple')}
                  disabled={cranking || state.coins < tripleCost}
                  className="toy-btn bg-[#C81E2B] hover:bg-[#A61722] text-white px-5 py-3 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{cranking ? 'กำลังสุ่มรัว...' : `สุ่มรัว 3 ครั้ง (${tripleCost} เหรียญ)`}</span>
                </button>
              </div>

              <p className="text-xs text-slate-500 font-body">
                สุ่มรัว 3 ครั้งประหยัด 15 เหรียญ! หากได้ชิ้นซ้ำระบบเปลี่ยนเป็นโบนัส +25 EXP และคืน 20 เหรียญต่อชิ้นทันที
              </p>
            </div>
          </div>

          {/* Right: Live Reveal Pedestal & Drop Rates */}
          <div className="lg:col-span-5 toy-card p-6 flex flex-col justify-between gap-5">
            <div className="space-y-1">
              <h2 className="text-lg font-extrabold text-slate-900">แท่นเปิดแคปซูลรางวัล</h2>
              <p className="text-xs text-slate-500 font-body">
                รวม 3 หมวดสนุก: เครื่องประดับแต่งตัว 10 ชิ้น · ของเล่นและไอเทม 8 ชิ้น · เข็มกลัด 10 ชิ้น
              </p>
            </div>

            <div className="flex-1 flex items-center justify-center bg-[#FFFDF7] border-2 border-slate-200 rounded-2xl p-5 min-h-[280px]">
              <AnimatePresence mode="wait">
                {cranking ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center space-y-3"
                  >
                    <motion.div
                      animate={{ rotate: [0, -15, 15, -15, 0] }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                      className="flex justify-center"
                    >
                      <PixelSprite name="capsule" pixelSize={6} />
                    </motion.div>
                    <p className="text-sm font-extrabold text-[#C81E2B]">กำลังเปิดแคปซูลลุ้นรางวัล...</p>
                  </motion.div>
                ) : revealedList.length === 1 ? (
                  <motion.div
                    key={revealedList[0].item.id + String(revealedList[0].isDuplicate)}
                    initial={{ opacity: 0, scale: 0.7, y: 16 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                    className="text-center space-y-3 max-w-xs"
                  >
                    <div className={`text-xs font-extrabold ${rarityLabel[revealedList[0].item.rarity].cls}`}>
                      {rarityLabel[revealedList[0].item.rarity].text} · {typeLabel[revealedList[0].item.type]}
                    </div>

                    <div className="w-24 h-24 mx-auto bg-white border-2 border-slate-900 rounded-2xl flex items-center justify-center shadow-[0_4px_0_#1E293B]">
                      {revealedList[0].item.type === 'accessory' && revealedList[0].item.accessoryId ? (
                        <PixelSprite
                          name="boyCheer"
                          pixelSize={2.1}
                          accessory={revealedList[0].item.accessoryId}
                        />
                      ) : (
                        <PixelSprite
                          name={revealedList[0].item.sprite}
                          pixelSize={revealedList[0].item.sprite.includes('Cheer') ? 2.1 : 4.8}
                        />
                      )}
                    </div>

                    <h3 className="text-lg font-extrabold text-slate-900">{revealedList[0].item.name}</h3>
                    <p className="text-xs text-slate-600 font-body leading-relaxed">
                      {revealedList[0].item.description}
                    </p>

                    {revealedList[0].isDuplicate ? (
                      <div className="text-xs font-extrabold text-amber-700">
                        มีชิ้นนี้แล้ว! แปลงเป็นโบนัส +25 EXP และคืน +20 เหรียญ
                      </div>
                    ) : (
                      <div className="text-xs font-extrabold text-emerald-700 inline-flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>ปลดล็อกของสะสมชิ้นใหม่แล้ว!</span>
                      </div>
                    )}

                    {revealedList[0].item.type === 'accessory' && revealedList[0].item.accessoryId && (
                      <div className="pt-1">
                        <button
                          onClick={() => onEquipAccessory(revealedList[0].item.accessoryId!)}
                          className="toy-btn bg-[#2563EB] text-white px-4 py-2 text-xs font-bold"
                        >
                          สวมใส่ให้มาสคอตทันที
                        </button>
                      </div>
                    )}
                  </motion.div>
                ) : revealedList.length > 1 ? (
                  <motion.div
                    key="triple-reveal"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full space-y-3"
                  >
                    <div className="text-center text-xs font-extrabold text-[#C81E2B]">
                      เปิดรวดเดียว 3 แคปซูลสำเร็จ!
                    </div>
                    <div className="space-y-2.5">
                      {revealedList.map((entry, idx) => (
                        <motion.div
                          key={`${entry.item.id}-${idx}`}
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.12 }}
                          className="bg-white border-2 border-slate-900 rounded-xl p-3 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-12 h-12 rounded-lg bg-[#FFFDF7] border border-slate-300 flex items-center justify-center shrink-0">
                              {entry.item.type === 'accessory' && entry.item.accessoryId ? (
                                <PixelSprite name="boyCheer" pixelSize={1.25} accessory={entry.item.accessoryId} />
                              ) : (
                                <PixelSprite
                                  name={entry.item.sprite}
                                  pixelSize={entry.item.sprite.includes('Cheer') ? 1.25 : 2.8}
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className={`text-[10px] font-extrabold ${rarityLabel[entry.item.rarity].cls}`}>
                                {rarityLabel[entry.item.rarity].text} · {entry.isDuplicate ? 'ซ้ำ (+20 เหรียญ)' : 'ชิ้นใหม่!'}
                              </div>
                              <div className="text-xs font-extrabold text-slate-900 truncate">{entry.item.name}</div>
                            </div>
                          </div>

                          {entry.item.type === 'accessory' && entry.item.accessoryId && (
                            <button
                              onClick={() => onEquipAccessory(entry.item.accessoryId!)}
                              className="px-2.5 py-1 rounded-lg bg-[#2563EB] text-white text-[11px] font-bold shrink-0 cursor-pointer"
                            >
                              ใส่เลย
                            </button>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                ) : (
                  <div className="text-center space-y-3">
                    <div className="flex justify-center opacity-80">
                      <PixelSprite name="capsule" pixelSize={5} />
                    </div>
                    <p className="text-sm font-bold text-slate-600">
                      กดปุ่มหมุนกาชาปองด้านซ้ายเพื่อสุ่มของรางวัล!
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </div>

            <div className="text-xs text-slate-500 flex items-center justify-between pt-1 border-t border-slate-200 tabular-nums">
              <span>โอกาสออก: ทั่วไป 55%</span>
              <span>หายาก 30%</span>
              <span className="text-[#D97706] font-bold">ตำนาน 15%</span>
            </div>
          </div>
        </div>
      )}

      {/* ===================== TAB 2: COLLECTION & WARDROBE ===================== */}
      {tab === 'collection' && (
        <div className="space-y-6">
          {/* Album Category Filter Strip */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `ทั้งหมด (${COLLECTIBLES.length})` },
                { id: 'accessory', label: `แต่งตัวมาสคอต (${accessories.length})` },
                { id: 'toy', label: `ของเล่น & ไอเทม (${toys.length})` },
                { id: 'badge', label: `เข็มกลัด & สติกเกอร์ (${badges.length})` },
              ] as Array<{ id: AlbumFilter; label: string }>
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  soundFX.click();
                  setAlbumFilter(f.id);
                }}
                className={`toy-btn px-3.5 py-1.5 text-xs font-bold whitespace-nowrap ${
                  albumFilter === f.id ? 'bg-slate-900 text-white' : 'bg-white text-slate-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* 1. Mascot Live Wardrobe Preview */}
          {(albumFilter === 'all' || albumFilter === 'accessory') && (
            <div className="toy-card p-6 bg-gradient-to-r from-[#EAF4FF] via-white to-amber-50/60">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="bg-white border-2 border-slate-900 rounded-2xl p-3 flex items-end gap-3">
                    <PixelSprite name="boyMascot" pixelSize={2.5} accessory={state.equippedAccessory} />
                    <PixelSprite name="girlMascot" pixelSize={2.5} accessory={state.equippedAccessory} />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-lg font-extrabold text-slate-900">
                      ห้องแต่งตัวน้องตรวจ & น้องเที่ยงธรรม ({accessories.filter((a) => (state.collectedItems[a.id] || 0) > 0).length}/{accessories.length})
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 font-body">
                      เลือกสวมใส่เครื่องประดับที่ปลดล็อกจากกาชาปอง มาสคอตจะสวมใส่ตลอดการผจญภัยทุกหน้า!
                    </p>
                    {state.equippedAccessory !== 'none' && (
                      <button
                        onClick={() => onEquipAccessory('none')}
                        className="text-xs font-bold text-slate-500 hover:text-slate-900 underline cursor-pointer pt-1"
                      >
                        ถอดเครื่องประดับออก
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 mt-5">
                {accessories.map((item) => {
                  const owned = (state.collectedItems[item.id] || 0) > 0;
                  const equipped = item.accessoryId && state.equippedAccessory === item.accessoryId;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border-2 p-4 flex flex-col justify-between gap-3 ${
                        equipped
                          ? 'bg-blue-50 border-[#2563EB]'
                          : owned
                            ? 'bg-white border-slate-900'
                            : 'bg-slate-50 border-slate-200 opacity-75'
                      }`}
                    >
                      <div className="space-y-2 text-center">
                        <div className={`text-[11px] font-extrabold ${rarityLabel[item.rarity].cls}`}>
                          {rarityLabel[item.rarity].text}
                        </div>
                        <div className="h-16 flex items-center justify-center">
                          {owned && item.accessoryId ? (
                            <PixelSprite name="boyMascot" pixelSize={1.7} accessory={item.accessoryId} />
                          ) : (
                            <Lock className="w-6 h-6 text-slate-400" />
                          )}
                        </div>
                        <div className="text-xs font-extrabold text-slate-900">{item.name}</div>
                      </div>

                      <button
                        disabled={!owned}
                        onClick={() => item.accessoryId && onEquipAccessory(equipped ? 'none' : item.accessoryId)}
                        className={`w-full py-1.5 px-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                          equipped
                            ? 'bg-[#2563EB] text-white'
                            : owned
                              ? 'bg-slate-900 text-white hover:bg-slate-800'
                              : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {equipped ? 'กำลังสวมใส่' : owned ? 'เลือกสวมใส่' : 'ยังไม่ปลดล็อก'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. Fun Nintendo Toys & Office Props */}
          {(albumFilter === 'all' || albumFilter === 'toy') && (
            <div className="toy-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900">ตู้โชว์ของเล่นและไอเทมสุดป่วน สตง.</h2>
                <span className="text-xs font-bold text-slate-500 tabular-nums">
                  สะสมแล้ว {toys.filter((t) => (state.collectedItems[t.id] || 0) > 0).length} / {toys.length} ชิ้น
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {toys.map((item) => {
                  const count = state.collectedItems[item.id] || 0;
                  const owned = count > 0;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border-2 p-4 flex flex-col justify-between gap-3 ${
                        owned ? 'bg-white border-slate-900' : 'bg-slate-50 border-slate-200 opacity-70'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span className={rarityLabel[item.rarity].cls}>{rarityLabel[item.rarity].text}</span>
                        {count > 1 && <span className="text-slate-500 tabular-nums">x{count}</span>}
                      </div>
                      <div className="h-16 rounded-xl bg-[#FFFDF7] border border-slate-200 flex items-center justify-center">
                        {owned ? (
                          <PixelSprite name={item.sprite} pixelSize={3.6} />
                        ) : (
                          <Lock className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                      <div className="space-y-1">
                        <div className="text-sm font-extrabold text-slate-900">
                          {owned ? item.name : '??? (สุ่มจากกาชาปอง)'}
                        </div>
                        <p className="text-xs text-slate-600 font-body line-clamp-2">
                          {owned ? item.description : 'สะสมเหรียญแล้วหมุนตู้กาชาปองเพื่อปลดล็อกของเล่นชิ้นนี้'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Collectible Badges & Stickers Album */}
          {(albumFilter === 'all' || albumFilter === 'badge') && (
            <div className="toy-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900">สมุดสะสมเข็มกลัดและสติกเกอร์จริยธรรม</h2>
                <span className="text-xs font-bold text-slate-500 tabular-nums">
                  สะสมแล้ว {badges.filter((b) => (state.collectedItems[b.id] || 0) > 0).length} / {badges.length} ชิ้น
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {badges.map((item) => {
                  const count = state.collectedItems[item.id] || 0;
                  const owned = count > 0;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border-2 p-4 flex items-center gap-3.5 ${
                        owned ? 'bg-white border-slate-900' : 'bg-slate-50 border-slate-200 opacity-70'
                      }`}
                    >
                      <div className="w-14 h-14 rounded-xl bg-[#FFFDF7] border-2 border-slate-200 flex items-center justify-center shrink-0">
                        {owned ? (
                          <PixelSprite
                            name={item.sprite}
                            pixelSize={item.sprite.includes('Cheer') ? 1.45 : 3.2}
                          />
                        ) : (
                          <Lock className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold">
                          <span className={rarityLabel[item.rarity].cls}>{rarityLabel[item.rarity].text}</span>
                          {count > 1 && <span className="text-slate-500 tabular-nums">· x{count}</span>}
                        </div>
                        <div className="text-sm font-extrabold text-slate-900 truncate">
                          {owned ? item.name : '??? (สุ่มจากกาชาปอง)'}
                        </div>
                        <p className="text-xs text-slate-600 font-body line-clamp-2">
                          {owned ? item.description : 'สะสมเหรียญแล้วหมุนตู้กาชาปองเพื่อปลดล็อกชิ้นนี้'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 3: RANK LADDER & ACHIEVEMENTS ===================== */}
      {tab === 'rank' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: 7-Tier Rank Ladder */}
          <div className="lg:col-span-5 toy-card p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-500" />
                <span>ตารางแรงก์ 7 ระดับ สตง.</span>
              </h2>
              <p className="text-xs text-slate-600 font-body">
                แรงก์ปัจจุบันของคุณ: <strong className={rankInfo.current.color}>{rankInfo.current.shortTitle}</strong> ({rankInfo.current.name}) · {state.exp} EXP
              </p>
            </div>

            <div className="space-y-2.5">
              {RANK_LADDER.map((tier) => {
                const reached = state.exp >= tier.minExp;
                const isCurrent = rankInfo.current.id === tier.id;
                return (
                  <div
                    key={tier.id}
                    className={`rounded-xl border-2 p-3.5 flex items-center justify-between gap-3 ${
                      isCurrent
                        ? 'bg-amber-50 border-slate-900'
                        : reached
                          ? 'bg-emerald-50/40 border-emerald-300'
                          : 'bg-slate-50 border-slate-200 opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-9 h-9 rounded-lg border-2 border-slate-900 flex items-center justify-center font-pixel text-xs text-white shrink-0"
                        style={{ backgroundColor: tier.accentHex }}
                      >
                        {tier.level}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-slate-900">{tier.shortTitle}</span>
                          {isCurrent && (
                            <span className="text-[11px] font-extrabold text-[#C81E2B]">แรงก์ปัจจุบัน</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-600 truncate">{tier.name}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-extrabold text-slate-800 tabular-nums">{tier.minExp} EXP</div>
                      {tier.rewardCoins > 0 && (
                        <div className="text-[11px] font-bold text-amber-700 tabular-nums">
                          +{tier.rewardCoins} เหรียญ
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Achievements / Trophies */}
          <div className="lg:col-span-7 toy-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#C81E2B]" />
                <span>ความสำเร็จเกียรติยศ (Achievements)</span>
              </h2>
              <span className="text-xs font-bold text-slate-500 tabular-nums">
                รับแล้ว {state.claimedAchievements.length} / {ACHIEVEMENTS.length}
              </span>
            </div>

            <div className="divide-y divide-slate-200">
              {ACHIEVEMENTS.map((ach) => {
                const status = ach.check(state);
                const claimed = state.claimedAchievements.includes(ach.id);
                const pct = Math.min(100, Math.round((status.current / status.target) * 100));

                return (
                  <div
                    key={ach.id}
                    className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <Award
                          className={`w-4 h-4 shrink-0 ${
                            claimed || status.unlocked ? 'text-amber-500' : 'text-slate-400'
                          }`}
                        />
                        <span className="text-sm font-extrabold text-slate-900">{ach.title}</span>
                      </div>
                      <p className="text-xs text-slate-600 font-body">{ach.description}</p>
                      <div className="flex items-center gap-2.5 pt-0.5">
                        <div className="w-36 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-300">
                          <div
                            className={`h-full transition-all duration-300 ${
                              status.unlocked ? 'bg-emerald-500' : 'bg-[#D97706]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-bold text-slate-600 tabular-nums">
                          {status.current} / {status.target}
                        </span>
                        <span className="text-[11px] font-bold text-amber-700 tabular-nums">
                          · +{ach.rewardCoins} เหรียญ / +{ach.rewardExp} EXP
                          {ach.rewardTicket ? ` / +${ach.rewardTicket} ตั๋วฟรี` : ''}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {claimed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="w-4 h-4" />
                          รับแล้ว
                        </span>
                      ) : status.unlocked ? (
                        <button
                          onClick={() => onClaimAchievement(ach.id)}
                          className="toy-btn bg-[#16A34A] hover:bg-[#15803D] text-white px-4 py-2 text-xs font-extrabold whitespace-nowrap"
                        >
                          รับรางวัล
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-slate-400">กำลังสะสม</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

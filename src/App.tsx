import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Crown, Sparkles, Star, X } from 'lucide-react';
import {
  AccessoryId,
  CollectibleItem,
  EthicsCategory,
  FontScale,
  PlayerState,
  RankTier,
  SpriteName,
  ToastItem,
  ViewId,
} from './types/game';
import {
  ACHIEVEMENTS,
  BUDDY_TIPS,
  COLLECTIBLES,
  DAILY_MISSIONS,
  getRankInfo,
} from './data/gameContent';
import { soundFX } from './utils/sound';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { DeckView } from './components/DeckView';
import { ArcadeView } from './components/ArcadeView';
import { MissionsView } from './components/MissionsView';
import { RewardsView } from './components/RewardsView';
import { DashboardView } from './components/DashboardView';
import { FloatingBuddy } from './components/FloatingBuddy';
import { PixelSprite } from './components/PixelSprite';
import { SatisfactionWidget } from './components/SatisfactionWidget';

const STORAGE_KEY = 'sao_ethics_quest_nintendo_v3';
const FONT_KEY = 'sao_ethics_font_scale';

function getTodayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createInitialState(): PlayerState {
  const today = getTodayDateKey();
  return {
    exp: 0,
    coins: 50, // Starter welcome gift so players can immediately try the Gacha!
    tickets: 1, // 1 Free starter capsule ticket!
    shieldCharges: 1, // 1 Free starter combo shield
    learnedIds: [],
    arcadeBest: 0,
    arcadeBestCombo: 0,
    arcadeCompleted: false,
    arcadeTotalPlayed: 0,
    codeMatchBest: 0,
    completedMissions: [],
    missionStars: {},
    collectedItems: {},
    equippedAccessory: 'none',
    claimedAchievements: [],
    daily: {
      dateKey: today,
      cardsReadToday: 0,
      arcadePlayedToday: 0,
      bestComboToday: 0,
      missionsSolvedToday: 0,
      codeMatchPlayedToday: 0,
      claimedMissionIds: [],
    },
    participantName: '',
    participantDept: '',
    participantPos: '',
    participantLevel: '',
    hasSubmitted: false,
  };
}

function loadSavedState(): PlayerState {
  const base = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    const merged: PlayerState = {
      ...base,
      ...parsed,
      daily: {
        ...base.daily,
        ...(parsed.daily || {}),
      },
    };

    const today = getTodayDateKey();
    if (merged.daily.dateKey !== today) {
      merged.daily = {
        dateKey: today,
        cardsReadToday: 0,
        arcadePlayedToday: 0,
        bestComboToday: 0,
        missionsSolvedToday: 0,
        codeMatchPlayedToday: 0,
        claimedMissionIds: [],
      };
    }
    return merged;
  } catch {
    return base;
  }
}

export default function App() {
  const [state, setState] = useState<PlayerState>(loadSavedState);
  const [activeView, setActiveView] = useState<ViewId>('home');
  const [deckFilter, setDeckFilter] = useState<'all' | EthicsCategory>('all');
  const [fontScale, setFontScale] = useState<FontScale>(() => {
    try {
      const saved = localStorage.getItem(FONT_KEY);
      if (saved === 'md' || saved === 'lg') return saved;
    } catch {
      // ignore
    }
    return 'sm';
  });

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [rankUpBanner, setRankUpBanner] = useState<RankTier | null>(null);
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [buddyBubble, setBuddyBubble] = useState<{ name: string; text: string } | null>(null);
  const [buddySprite, setBuddySprite] = useState<SpriteName>('boyMascot');
  const [tipIndex, setTipIndex] = useState(0);

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Apply font scale to root HTML
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('font-scale-md', 'font-scale-lg');
    if (fontScale === 'md') root.classList.add('font-scale-md');
    if (fontScale === 'lg') root.classList.add('font-scale-lg');
    try {
      localStorage.setItem(FONT_KEY, fontScale);
    } catch {
      // ignore
    }
  }, [fontScale]);

  const notify = useCallback((message: string, tone: ToastItem['tone'] = 'neutral') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const showBuddy = useCallback((name: string, text: string, sprite: SpriteName = 'boyCheer') => {
    setBuddySprite(sprite);
    setBuddyBubble({ name, text });
  }, []);

  const applyExpAndCoins = useCallback(
    (updater: (prev: PlayerState) => PlayerState) => {
      setState((prev) => {
        const prevRank = getRankInfo(prev.exp).current;
        const next = updater(prev);
        const nextRank = getRankInfo(next.exp).current;

        if (nextRank.level > prevRank.level) {
          const bonusCoins = nextRank.rewardCoins;
          soundFX.levelUp();
          setRankUpBanner(nextRank);
          return {
            ...next,
            coins: next.coins + bonusCoins,
          };
        }
        return next;
      });
    },
    []
  );

  // Count claimable daily missions + achievements for header indicator
  const claimableCount = useMemo(() => {
    const dailyReady = DAILY_MISSIONS.filter((m) => {
      if (state.daily.claimedMissionIds.includes(m.id)) return false;
      const val =
        m.metricKey === 'missionsSolvedToday'
          ? state.daily.missionsSolvedToday + state.daily.codeMatchPlayedToday
          : state.daily[m.metricKey];
      return val >= m.target;
    }).length;

    const achReady = ACHIEVEMENTS.filter(
      (a) => a.check(state).unlocked && !state.claimedAchievements.includes(a.id)
    ).length;

    return dailyReady + achReady;
  }, [state]);

  const handleNavigate = (view: ViewId) => {
    soundFX.click();
    setActiveView(view);
    const spriteByView: Record<ViewId, SpriteName> = {
      home: 'boyMascot',
      deck: 'girlMascot',
      arcade: 'boyCheer',
      missions: 'girlCheer',
      rewards: 'boyCheer',
      dashboard: 'girlCheer',
    };
    setBuddySprite(spriteByView[view]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToDeck = (cat: EthicsCategory) => {
    setDeckFilter(cat);
    handleNavigate('deck');
  };

  const handleClaimDailyMission = (missionId: string) => {
    const def = DAILY_MISSIONS.find((m) => m.id === missionId);
    if (!def || state.daily.claimedMissionIds.includes(missionId)) return;

    const ticketGain = def.rewardTicket || 0;
    soundFX.coin();
    applyExpAndCoins((prev) => ({
      ...prev,
      exp: prev.exp + def.rewardExp,
      coins: prev.coins + def.rewardCoins,
      tickets: prev.tickets + ticketGain,
      daily: {
        ...prev.daily,
        claimedMissionIds: [...prev.daily.claimedMissionIds, missionId],
      },
    }));
    const ticketTxt = ticketGain > 0 ? ` · +${ticketGain} ตั๋วฟรี` : '';
    notify(`รับรางวัลภารกิจรายวัน! +${def.rewardCoins} เหรียญ · +${def.rewardExp} EXP${ticketTxt}`, 'green');
  };

  const handleReadCardActivity = () => {
    setState((prev) => ({
      ...prev,
      daily: {
        ...prev.daily,
        cardsReadToday: prev.daily.cardsReadToday + 1,
      },
    }));
  };

  const handleClaimEthicsCard = (id: string) => {
    if (state.learnedIds.includes(id)) return;
    soundFX.coin();
    applyExpAndCoins((prev) => ({
      ...prev,
      exp: prev.exp + 10,
      coins: prev.coins + 15,
      learnedIds: [...prev.learnedIds, id],
    }));
    notify(`เรียนรู้ข้อ ${id} สำเร็จ! รับ +10 EXP · +15 เหรียญ`, 'green');
  };

  const handleArcadeCorrect = useCallback(
    (exp: number, coins: number, combo: number) => {
      applyExpAndCoins((prev) => ({
        ...prev,
        exp: prev.exp + exp,
        coins: prev.coins + coins,
        arcadeBestCombo: Math.max(prev.arcadeBestCombo, combo),
        daily: {
          ...prev.daily,
          bestComboToday: Math.max(prev.daily.bestComboToday, combo),
        },
      }));
    },
    [applyExpAndCoins]
  );

  const handleFinishDosDonts = useCallback(
    (score: number, maxCombo: number, _totalExp: number, _totalCoins: number) => {
      setState((prev) => ({
        ...prev,
        arcadeCompleted: true,
        arcadeTotalPlayed: prev.arcadeTotalPlayed + 1,
        arcadeBest: Math.max(prev.arcadeBest, score),
        arcadeBestCombo: Math.max(prev.arcadeBestCombo, maxCombo),
        daily: {
          ...prev.daily,
          arcadePlayedToday: prev.daily.arcadePlayedToday + 1,
          bestComboToday: Math.max(prev.daily.bestComboToday, maxCombo),
        },
      }));
      notify(`จบเกม ใช่ หรือ ไม่? ได้ ${score}/10 คะแนน!`, 'blue');
    },
    [notify]
  );

  const handleFinishCodeMatch = useCallback(
    (score: number, _totalExp: number, _totalCoins: number) => {
      setState((prev) => ({
        ...prev,
        codeMatchBest: Math.max(prev.codeMatchBest, score),
        daily: {
          ...prev.daily,
          codeMatchPlayedToday: prev.daily.codeMatchPlayedToday + 1,
        },
      }));
      notify(`จบเกมจับคู่รหัส 4-8-7 ได้ ${score}/8 คะแนน!`, 'blue');
    },
    [notify]
  );

  const handleUseShield = () => {
    setState((prev) => ({
      ...prev,
      shieldCharges: Math.max(0, prev.shieldCharges - 1),
    }));
  };

  const handleBuyShield = () => {
    if (state.coins < 25) return;
    soundFX.coin();
    setState((prev) => ({
      ...prev,
      coins: prev.coins - 25,
      shieldCharges: prev.shieldCharges + 1,
    }));
    notify('ซื้อโล่กันพลาด +1 ชิ้นเรียบร้อย!', 'blue');
  };

  const handleSolveMission = (missionId: string, starsEarned: number) => {
    const isFirstTime = !state.completedMissions.includes(missionId);
    applyExpAndCoins((prev) => ({
      ...prev,
      exp: prev.exp + (isFirstTime ? 35 : 0),
      coins: prev.coins + (isFirstTime ? 30 : 5),
      completedMissions: isFirstTime ? [...prev.completedMissions, missionId] : prev.completedMissions,
      missionStars: {
        ...prev.missionStars,
        [missionId]: Math.max(prev.missionStars[missionId] || 0, starsEarned),
      },
      daily: {
        ...prev.daily,
        missionsSolvedToday: prev.daily.missionsSolvedToday + 1,
      },
    }));

    if (isFirstTime) {
      notify('ผ่านภารกิจเคสจริง! รับ +35 EXP · +30 เหรียญ', 'green');
    } else {
      notify('ทบทวนเคสจริงสำเร็จ! รับ +5 เหรียญ', 'neutral');
    }
  };

  const handlePullGacha = (
    mode: 'ticket' | 'single' | 'triple'
  ): Array<{ item: CollectibleItem; isDuplicate: boolean }> | null => {
    const pullCount = mode === 'triple' ? 3 : 1;
    const coinCost = mode === 'ticket' ? 0 : mode === 'triple' ? 135 : 50;
    if (mode === 'ticket' && state.tickets <= 0) return null;
    if (coinCost > 0 && state.coins < coinCost) return null;

    const workingCollected: Record<string, number> = { ...state.collectedItems };
    const results: Array<{ item: CollectibleItem; isDuplicate: boolean }> = [];
    let refundCoins = 0;
    let totalExp = 0;

    for (let i = 0; i < pullCount; i++) {
      // Weighted rarity: 15% legendary, 30% rare, 55% common
      const roll = Math.random();
      const targetRarity = roll < 0.15 ? 'legendary' : roll < 0.45 ? 'rare' : 'common';
      const pool = COLLECTIBLES.filter((c) => c.rarity === targetRarity);
      const unowned = pool.filter((c) => !(workingCollected[c.id] > 0));
      const source = unowned.length > 0 && Math.random() < 0.78 ? unowned : pool;
      const item = source[Math.floor(Math.random() * source.length)];
      const isDuplicate = (workingCollected[item.id] || 0) > 0;

      workingCollected[item.id] = (workingCollected[item.id] || 0) + 1;
      if (isDuplicate) {
        refundCoins += 20;
        totalExp += 25;
      } else {
        totalExp += 15;
      }
      results.push({ item, isDuplicate });
    }

    applyExpAndCoins((prev) => ({
      ...prev,
      tickets: mode === 'ticket' ? prev.tickets - 1 : prev.tickets,
      coins: prev.coins - coinCost + refundCoins,
      exp: prev.exp + totalExp,
      collectedItems: workingCollected,
    }));

    if (pullCount === 1) {
      const first = results[0];
      if (first.isDuplicate) {
        notify(`ได้ชิ้นซ้ำ “${first.item.name}” แปลงเป็น +25 EXP และคืน 20 เหรียญ!`, 'gold');
      } else {
        notify(`ปลดล็อกของสะสมใหม่: ${first.item.name}!`, 'gold');
      }
    } else {
      const newCount = results.filter((r) => !r.isDuplicate).length;
      notify(
        `สุ่มรัว 3 ครั้งสำเร็จ! ได้ของใหม่ ${newCount} ชิ้น · +${totalExp} EXP${
          refundCoins > 0 ? ` · คืน ${refundCoins} เหรียญ` : ''
        }`,
        'gold'
      );
    }

    return results;
  };

  const handleEquipAccessory = (acc: AccessoryId) => {
    soundFX.openCard();
    setState((prev) => ({
      ...prev,
      equippedAccessory: acc,
    }));
    notify(acc === 'none' ? 'ถอดเครื่องประดับมาสคอตแล้ว' : 'สวมใส่เครื่องประดับให้น้องตรวจ & น้องเที่ยงธรรมแล้ว!', 'blue');
  };

  const handleClaimAchievement = (achId: string) => {
    const ach = ACHIEVEMENTS.find((a) => a.id === achId);
    if (!ach || state.claimedAchievements.includes(achId)) return;
    if (!ach.check(state).unlocked) return;

    const ticketGain = ach.rewardTicket || 0;
    soundFX.coin();
    applyExpAndCoins((prev) => ({
      ...prev,
      exp: prev.exp + ach.rewardExp,
      coins: prev.coins + ach.rewardCoins,
      tickets: prev.tickets + ticketGain,
      claimedAchievements: [...prev.claimedAchievements, achId],
    }));
    const ticketTxt = ticketGain > 0 ? ` · +${ticketGain} ตั๋วฟรี` : '';
    notify(`ปลดล็อกความสำเร็จ “${ach.title}”! รับ +${ach.rewardCoins} เหรียญ · +${ach.rewardExp} EXP${ticketTxt}`, 'gold');
  };

  const handleTriggerBuddyTip = () => {
    soundFX.click();
    const tip = BUDDY_TIPS[tipIndex % BUDDY_TIPS.length];
    setTipIndex((i) => i + 1);
    showBuddy(tip.who, tip.text, tip.sprite);
  };

  const toastToneCls: Record<ToastItem['tone'], string> = {
    gold: 'bg-amber-100 text-slate-900',
    green: 'bg-emerald-100 text-emerald-950',
    red: 'bg-red-100 text-red-950',
    blue: 'bg-sky-100 text-sky-950',
    neutral: 'bg-white text-slate-900',
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation & Compact Player HUD */}
      <Navbar
        activeView={activeView}
        onSelectView={handleNavigate}
        state={state}
        fontScale={fontScale}
        onChangeFontScale={(s) => {
          soundFX.click();
          setFontScale(s);
        }}
        claimableCount={claimableCount}
      />

      {/* Main Content Stage */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-7 pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
          >
            {activeView === 'home' && (
              <HomeView
                state={state}
                onNavigate={handleNavigate}
                onJumpToDeck={handleJumpToDeck}
                onClaimDailyMission={handleClaimDailyMission}
              />
            )}

            {activeView === 'deck' && (
              <DeckView
                learnedIds={state.learnedIds}
                initialFilter={deckFilter}
                accessory={state.equippedAccessory}
                onClaimCard={handleClaimEthicsCard}
                onReadCardActivity={handleReadCardActivity}
              />
            )}

            {activeView === 'arcade' && (
              <ArcadeView
                accessory={state.equippedAccessory}
                arcadeBest={state.arcadeBest}
                arcadeBestCombo={state.arcadeBestCombo}
                codeMatchBest={state.codeMatchBest}
                shieldCharges={state.shieldCharges}
                coins={state.coins}
                onUseShield={handleUseShield}
                onBuyShield={handleBuyShield}
                onCorrectAnswer={handleArcadeCorrect}
                onFinishDosDonts={handleFinishDosDonts}
                onFinishCodeMatch={handleFinishCodeMatch}
                onNavigate={handleNavigate}
              />
            )}

            {activeView === 'missions' && (
              <MissionsView
                completedMissions={state.completedMissions}
                missionStars={state.missionStars}
                accessory={state.equippedAccessory}
                onSolveMission={handleSolveMission}
                onNavigate={handleNavigate}
              />
            )}

            {activeView === 'rewards' && (
              <RewardsView
                state={state}
                onPullGacha={handlePullGacha}
                onEquipAccessory={handleEquipAccessory}
                onClaimAchievement={handleClaimAchievement}
              />
            )}

            {activeView === 'dashboard' && (
              <DashboardView
                state={state}
                onUpdateDraft={(patch) => setState((prev) => ({ ...prev, ...patch }))}
                onSubmitted={(dept) => {
                  setState((prev) => ({ ...prev, hasSubmitted: true }));
                  notify('บันทึกข้อมูลเข้าร่วมกิจกรรมเรียบร้อยแล้ว!', 'green');
                  showBuddy('น้องเที่ยงธรรม', `บันทึกข้อมูลเรียบร้อยแล้วค่ะ! ขอบคุณผู้เข้าร่วมจาก ${dept}`, 'girlCheer');
                }}
                onNavigate={handleNavigate}
                onNotify={notify}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-200 border-t-4 border-[#FACC15] py-5 px-4 text-xs">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="space-y-0.5">
            <div className="font-bold text-white">
              สำนักงานการตรวจเงินแผ่นดิน · สำนักบริหารทรัพยากรบุคคล (สบท.)
            </div>
            <div className="text-slate-400">
              www.audit.go.th · www.hr-sao.audit.go.th · โทร. 02-271-8000 # 1204, 1205
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFX.click();
              setRatingModalOpen(true);
            }}
            className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-300 font-bold transition-colors cursor-pointer"
          >
            <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
            <span>ให้คะแนนความพึงพอใจสื่อนี้</span>
          </button>
        </div>
      </footer>

      {/* Floating Pixel Mascot Companion */}
      <FloatingBuddy
        sprite={buddySprite}
        accessory={state.equippedAccessory}
        bubble={buddyBubble}
        onTriggerTip={handleTriggerBuddyTip}
        onCloseBubble={() => setBuddyBubble(null)}
      />

      {/* Toast Stack */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-xs sm:max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.94 }}
              transition={{ duration: 0.18 }}
              className={`${toastToneCls[t.tone]} border-2 border-slate-900 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold shadow-[0_3px_0_#1E293B] pointer-events-auto`}
            >
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Rank-Up Celebration Modal */}
      <AnimatePresence>
        {rankUpBanner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setRankUpBanner(null)}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
              className="toy-card w-full max-w-md p-7 text-center space-y-4 bg-gradient-to-b from-amber-50 via-white to-white"
            >
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#C81E2B]">
                <Crown className="w-4 h-4 text-amber-500" />
                <span>เลื่อนระดับแรงก์ใหม่แล้ว!</span>
              </div>

              <div className="flex justify-center gap-3 py-1">
                <PixelSprite name="boyCheer" pixelSize={2.4} accessory={state.equippedAccessory} />
                <PixelSprite name="girlCheer" pixelSize={2.4} accessory={state.equippedAccessory} />
              </div>

              <div className="space-y-1">
                <div className="font-pixel text-xl text-[#D97706]">{rankUpBanner.shortTitle}</div>
                <h2 className="text-2xl font-extrabold text-slate-900">{rankUpBanner.name}</h2>
              </div>

              {rankUpBanner.rewardCoins > 0 && (
                <div className="inline-flex items-center gap-1.5 bg-amber-100 border-2 border-amber-400 rounded-xl px-4 py-2 text-sm font-extrabold text-amber-900 tabular-nums">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>โบนัสเลื่อนแรงก์ +{rankUpBanner.rewardCoins} เหรียญจริยธรรม!</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  onClick={() => {
                    soundFX.click();
                    setRankUpBanner(null);
                  }}
                  className="w-full toy-btn bg-[#C81E2B] hover:bg-[#A61722] text-white py-3 text-sm font-extrabold"
                >
                  เยี่ยมเลย! ไปผจญภัยต่อ
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Private Satisfaction Rating Modal (User-triggered from Footer) */}
      <AnimatePresence>
        {ratingModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setRatingModalOpen(false)}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="toy-card relative w-full max-w-md p-6 bg-white"
            >
              <button
                type="button"
                aria-label="ปิดหน้าต่างให้คะแนน"
                onClick={() => {
                  soundFX.click();
                  setRatingModalOpen(false);
                }}
                className="absolute top-3.5 right-3.5 w-8 h-8 rounded-lg border-2 border-slate-200 hover:border-slate-900 flex items-center justify-center text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <SatisfactionWidget
                compact
                department={state.participantDept}
                rankName={getRankInfo(state.exp).current.name}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

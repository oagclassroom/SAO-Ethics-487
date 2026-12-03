import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Music, Award, Coins, Ticket } from 'lucide-react';
import { FontScale, PlayerState, ViewId } from '../types/game';
import { getRankInfo } from '../data/gameContent';
import { BgmTrack, soundFX } from '../utils/sound';
import { PixelSprite } from './PixelSprite';

interface NavbarProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
  state: PlayerState;
  fontScale: FontScale;
  onChangeFontScale: (scale: FontScale) => void;
  claimableCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onSelectView,
  state,
  fontScale,
  onChangeFontScale,
  claimableCount,
}) => {
  const [bgmPopoverOpen, setBgmPopoverOpen] = useState(false);
  const [bgmOn, setBgmOn] = useState(soundFX.isBGMOn());
  const [bgmVol, setBgmVol] = useState(Math.round(soundFX.getBGMVolume() * 100));
  const [bgmTrack, setBgmTrack] = useState<BgmTrack>(soundFX.getBGMTrack());
  const [sfxOn, setSfxOn] = useState(soundFX.isSFXOn());
  const popoverRef = useRef<HTMLDivElement>(null);

  const rankInfo = getRankInfo(state.exp);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setBgmPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const toggleBgm = () => {
    if (soundFX.isBGMOn()) {
      soundFX.stopBGM();
      setBgmOn(false);
    } else {
      if (bgmVol === 0) {
        soundFX.setBGMVolume(0.65);
        setBgmVol(65);
      }
      soundFX.startBGM();
      setBgmOn(true);
    }
  };

  const handleVolumeChange = (val: number) => {
    setBgmVol(val);
    soundFX.setBGMVolume(val / 100);
    if (val === 0 && soundFX.isBGMOn()) {
      soundFX.stopBGM();
      setBgmOn(false);
    } else if (val > 0 && !soundFX.isBGMOn()) {
      soundFX.startBGM();
      setBgmOn(true);
    }
  };

  const handleTrackChange = (track: BgmTrack) => {
    setBgmTrack(track);
    soundFX.setBGMTrack(track);
    if (!soundFX.isBGMOn()) {
      soundFX.startBGM();
      setBgmOn(true);
    }
    soundFX.click();
  };

  const toggleSfx = () => {
    const next = !sfxOn;
    setSfxOn(next);
    soundFX.setSFX(next);
    if (next) soundFX.click();
  };

  const navLinks: Array<{ id: ViewId; label: string; alert?: boolean }> = [
    { id: 'home', label: 'หน้าแรก' },
    { id: 'deck', label: 'คลัง 4-8-7' },
    { id: 'arcade', label: 'กิจกรรมเกม' },
    { id: 'missions', label: 'ภารกิจ 5 เคส' },
    { id: 'rewards', label: 'รางวัล & แรงก์', alert: claimableCount > 0 },
  ];

  return (
    <>
      {/* Sticky Top Bar (Strict 3-Zone Contract, Compact Mobile Footprint) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b-2 border-slate-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            onClick={() => onSelectView('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer group focus:outline-none"
          >
            <span className="w-8 h-8 rounded-lg bg-[#C81E2B] border-2 border-slate-900 flex items-center justify-center shadow-[0_2px_0_#1E293B] group-hover:-translate-y-0.5 transition-transform">
              <PixelSprite name="scaleGold" pixelSize={1.9} />
            </span>
            <span className="font-bold text-base sm:text-lg tracking-tight text-slate-900 whitespace-nowrap">
              SAO Ethics Quest
            </span>
          </button>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
            {navLinks.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectView(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'text-[#C81E2B]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.alert && (
                    <span className="ml-1.5 text-[11px] font-extrabold text-amber-600 tabular-nums">
                      ({claimableCount})
                    </span>
                  )}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-1 h-[3px] rounded-full bg-[#C81E2B]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action Button */}
          <div className="flex items-center shrink-0">
            <button
              onClick={() => onSelectView('dashboard')}
              className={`toy-btn px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 ${
                activeView === 'dashboard'
                  ? 'bg-slate-900 text-white'
                  : 'bg-[#C81E2B] text-white hover:bg-[#A61722]'
              }`}
            >
              บันทึกผล & สถิติ
            </button>
          </div>
        </div>
      </header>

      {/* Non-Sticky Compact Player HUD & Mobile Navigation Bar */}
      <div className="bg-[#FFFDF7] border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Player Rank, EXP & Currency Readout */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
            <button
              onClick={() => onSelectView('rewards')}
              className="flex items-center gap-2 text-left cursor-pointer group"
              title="ดูระบบแรงก์และของรางวัล"
            >
              <Award className="w-4 h-4 text-[#C81E2B] shrink-0" />
              <span className="font-extrabold text-slate-900 whitespace-nowrap">
                {rankInfo.current.shortTitle}
              </span>
              <span className="text-slate-400" aria-hidden="true">·</span>
              <span className="font-bold text-[#C81E2B] tabular-nums whitespace-nowrap">
                {state.exp.toLocaleString()} EXP
              </span>
              <div className="hidden sm:block w-24 h-2 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                <div
                  className="h-full bg-[#F59E0B] transition-all duration-300"
                  style={{ width: `${rankInfo.pct}%` }}
                />
              </div>
            </button>

            <button
              onClick={() => onSelectView('rewards')}
              className="flex items-center gap-1.5 font-extrabold text-amber-700 hover:text-amber-900 cursor-pointer tabular-nums whitespace-nowrap"
              title="เหรียญจริยธรรม ใช้หมุนกาชาปองรางวัล"
            >
              <Coins className="w-4 h-4 text-amber-500 shrink-0" />
              <span>{state.coins.toLocaleString()} เหรียญ</span>
            </button>

            {state.tickets > 0 && (
              <button
                onClick={() => onSelectView('rewards')}
                className="flex items-center gap-1.5 font-extrabold text-teal-700 hover:text-teal-900 cursor-pointer tabular-nums whitespace-nowrap"
                title="ตั๋วสุ่มกาชาปองฟรี"
              >
                <Ticket className="w-4 h-4 text-teal-600 shrink-0" />
                <span>{state.tickets} ตั๋วฟรี</span>
              </button>
            )}
          </div>

          {/* Accessibility & Audio Utility Controls */}
          <div className="flex items-center gap-2">
            {/* 3-Level Font Scaler */}
            <div
              className="flex items-center bg-slate-100 border border-slate-300 rounded-lg p-0.5"
              role="group"
              aria-label="ปรับขนาดตัวอักษร"
            >
              {(
                [
                  { id: 'sm', label: 'ก-' },
                  { id: 'md', label: 'ก' },
                  { id: 'lg', label: 'ก+' },
                ] as Array<{ id: FontScale; label: string }>
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => onChangeFontScale(item.id)}
                  className={`px-2 py-0.5 text-xs font-bold rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                    fontScale === item.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* BGM Popover Control */}
            <div className="relative" ref={popoverRef}>
              <button
                onClick={() => {
                  soundFX.click();
                  setBgmPopoverOpen((o) => !o);
                }}
                aria-label="ตั้งค่าเพลงพื้นหลัง"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                  bgmOn
                    ? 'bg-amber-100 border-amber-400 text-amber-950'
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Music className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{bgmOn ? 'เพลง: เปิด' : 'เพลง'}</span>
              </button>

              {bgmPopoverOpen && (
                <div className="absolute right-0 mt-2 w-64 toy-card p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900">เสียงเพลงพื้นหลัง 8-Bit</span>
                    <button
                      onClick={() => setBgmPopoverOpen(false)}
                      className="text-slate-400 hover:text-slate-900 text-xs font-bold cursor-pointer px-1"
                    >
                      ปิด
                    </button>
                  </div>

                  <button
                    onClick={toggleBgm}
                    className={`w-full toy-btn py-2 px-3 text-xs font-bold ${
                      bgmOn ? 'bg-[#C81E2B] text-white' : 'bg-[#FACC15] text-slate-900'
                    }`}
                  >
                    {bgmOn ? 'ปิดเพลงพื้นหลัง' : 'เปิดเพลงพื้นหลัง'}
                  </button>

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold text-slate-600">เลือกทำนองเพลง</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => handleTrackChange('cozy')}
                        className={`px-2 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                          bgmTrack === 'cozy'
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-700 border-slate-300'
                        }`}
                      >
                        หมู่บ้านสบาย ๆ
                      </button>
                      <button
                        onClick={() => handleTrackChange('arcade')}
                        className={`px-2 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                          bgmTrack === 'arcade'
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-700 border-slate-300'
                        }`}
                      >
                        จังหวะสนุกคึกคัก
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                      <span>ระดับความดัง</span>
                      <span className="text-[#C81E2B] tabular-nums">{bgmVol}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={bgmVol}
                      onChange={(e) => handleVolumeChange(Number(e.target.value))}
                      aria-label="ระดับความดังเพลงพื้นหลัง"
                      className="w-full h-2 accent-[#C81E2B] cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* SFX Toggle */}
            <button
              onClick={toggleSfx}
              aria-label="เปิดหรือปิดเสียงเอฟเฟกต์"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                sfxOn
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                  : 'bg-white border-slate-300 text-slate-500 hover:bg-slate-50'
              }`}
            >
              {sfxOn ? <Volume2 className="w-3.5 h-3.5 shrink-0" /> : <VolumeX className="w-3.5 h-3.5 shrink-0" />}
              <span className="hidden sm:inline">เอฟเฟกต์</span>
            </button>
          </div>
        </div>

        {/* Mobile Segmented Navigation Bar (Scrollable Single-Line) */}
        <div className="md:hidden border-t border-slate-200 bg-white px-3 py-2 flex items-center gap-1.5 overflow-x-auto touch-scroll">
          {navLinks.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectView(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#C81E2B] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {item.label}
                {item.alert ? ` (${claimableCount})` : ''}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};

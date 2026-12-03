import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Search, X, Check, Ban, Sparkles } from 'lucide-react';
import { AccessoryId, EthicsCategory, EthicsItem } from '../types/game';
import { ETHICS_DATA } from '../data/ethicsData';
import { soundFX } from '../utils/sound';
import { PixelSprite } from './PixelSprite';

interface DeckViewProps {
  learnedIds: string[];
  initialFilter: 'all' | EthicsCategory;
  accessory: AccessoryId;
  onClaimCard: (id: string) => void;
  onReadCardActivity: () => void;
}

export const DeckView: React.FC<DeckViewProps> = ({
  learnedIds,
  initialFilter,
  accessory,
  onClaimCard,
  onReadCardActivity,
}) => {
  const [filter, setFilter] = useState<'all' | EthicsCategory>(initialFilter);
  const [query, setQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<EthicsItem | null>(null);

  React.useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ETHICS_DATA.filter((item) => {
      if (filter !== 'all' && item.category !== filter) return false;
      if (!q) return true;
      const hay = [item.rhyme, item.fullTitle, ...item.dos, ...item.donts].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }, [filter, query]);

  const openModal = (item: EthicsItem) => {
    soundFX.openCard();
    setSelectedItem(item);
    onReadCardActivity();
  };

  const handleConfirmRead = () => {
    if (!selectedItem) return;
    if (!learnedIds.includes(selectedItem.id)) {
      onClaimCard(selectedItem.id);
    } else {
      soundFX.click();
    }
    setSelectedItem(null);
  };

  const guideMap: Record<'all' | EthicsCategory, { sprite: 'girlMascot' | 'girlCheer' | 'boyMascot'; text: string }> = {
    all: {
      sprite: 'girlMascot',
      text: 'เปิดอ่านให้ครบทั้ง 19 ข้อเพื่อรับข้อละ +10 EXP และ +15 เหรียญจริยธรรม พร้อมเตรียมลุยกิจกรรมฝึกทักษะได้เลยค่ะ!',
    },
    ideal: {
      sprite: 'girlCheer',
      text: 'หมวด 4 อุดมการณ์: ยึดมั่นสถาบันหลัก เห็นแก่ประโยชน์ชาติ ซื่อสัตย์ และไม่เรียกรับสินบนค่ะ!',
    },
    duty: {
      sprite: 'boyMascot',
      text: 'หมวด 8 การปฏิบัติหน้าที่: ยึดมาตรฐาน No Gift Policy แยกผลประโยชน์ทับซ้อน และรักษาความลับราชการครับ!',
    },
    conduct: {
      sprite: 'girlMascot',
      text: 'หมวด 7 วิถีดำรงตน: อุทิศเวลา ใช้ทรัพย์สินรัฐคุ้มค่า ให้เกียรติผู้อื่น และไม่คุกคามทางเพศค่ะ!',
    },
  };

  const guide = guideMap[filter];

  const catTextColor: Record<EthicsCategory, string> = {
    ideal: 'text-[#B45309]',
    duty: 'text-[#1D4ED8]',
    conduct: 'text-[#0F766E]',
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <section className="toy-card p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              คลังมาตรฐานทางจริยธรรม 4-8-7
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 font-body mt-1">
              คลิกการ์ดแต่ละข้อเพื่อเปรียบเทียบข้อควรทำ (Dos) และข้อไม่ควรทำ (Don'ts) · อ่านแล้ว {learnedIds.length} / {ETHICS_DATA.length} ข้อ
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาคำสำคัญ เช่น ของขวัญ, ความลับ..."
              className="w-full bg-[#F8FAFC] border-2 border-slate-900 rounded-xl pl-10 pr-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
            />
          </div>
        </div>

        {/* Segmented Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'ทั้งหมด (19)', activeCls: 'bg-[#C81E2B] text-white' },
              { id: 'ideal', label: '4 อุดมการณ์', activeCls: 'bg-[#D97706] text-white' },
              { id: 'duty', label: '8 การปฏิบัติหน้าที่', activeCls: 'bg-[#2563EB] text-white' },
              { id: 'conduct', label: '7 วิถีดำรงตน', activeCls: 'bg-[#0D9488] text-white' },
            ] as Array<{ id: 'all' | EthicsCategory; label: string; activeCls: string }>
          ).map((btn) => (
            <button
              key={btn.id}
              onClick={() => {
                soundFX.click();
                setFilter(btn.id);
              }}
              className={`toy-btn px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap ${
                filter === btn.id ? btn.activeCls : 'bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Mascot Guide Strip */}
        <div className="bg-[#FFFDF7] border-2 border-slate-200 rounded-xl p-3.5 flex items-center gap-3.5">
          <div className="w-14 h-14 bg-white border-2 border-slate-900 rounded-xl flex items-center justify-center shrink-0">
            <PixelSprite name={guide.sprite} pixelSize={1.55} accessory={accessory} />
          </div>
          <div className="text-xs sm:text-sm">
            <div className="font-extrabold text-[#C81E2B]">คำแนะนำจากมาสคอต สตง.</div>
            <p className="text-slate-700 font-body mt-0.5 leading-relaxed">{guide.text}</p>
          </div>
        </div>
      </section>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="toy-card p-10 text-center space-y-2">
          <p className="text-base font-bold text-slate-700">ไม่พบข้อจริยธรรมที่ตรงกับคำค้นหา “{query}”</p>
          <button
            onClick={() => {
              setQuery('');
              setFilter('all');
            }}
            className="toy-btn bg-white px-4 py-2 text-xs font-bold text-slate-900"
          >
            ล้างการค้นหา
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const isLearned = learnedIds.includes(item.id);
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ y: -4 }}
                whileTap={{ y: 1 }}
                onClick={() => openModal(item)}
                className={`toy-card p-5 text-left flex flex-col justify-between gap-4 cursor-pointer ${
                  isLearned ? 'bg-emerald-50/40' : 'bg-white'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span className={catTextColor[item.category]}>{item.catLabel}</span>
                    {isLearned ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        อ่านแล้ว
                      </span>
                    ) : (
                      <span className="text-amber-700 tabular-nums">+10 EXP · +15 เหรียญ</span>
                    )}
                  </div>

                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                    “{item.rhyme}”
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 font-body line-clamp-2 leading-relaxed">
                    {item.fullTitle}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs font-bold">
                  <span className="text-emerald-700 tabular-nums">ควรทำ ({item.dos.length})</span>
                  <span className="text-red-700 tabular-nums">ไม่ควรทำ ({item.donts.length})</span>
                  <span className="text-[#C81E2B]">เปิดอ่าน →</span>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Detail Comparison Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedItem(null)}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-3 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="toy-card w-full max-w-2xl max-h-[86dvh] flex flex-col overflow-hidden"
            >
              {/* Modal Header */}
              <div className="p-5 pb-4 border-b border-slate-200 bg-white flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className={`text-xs font-extrabold ${catTextColor[selectedItem.category]}`}>
                    {selectedItem.catLabel}
                  </div>
                  <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug">
                    “{selectedItem.rhyme}”
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedItem(null)}
                  aria-label="ปิดหน้าต่าง"
                  className="toy-btn bg-white w-9 h-9 flex items-center justify-center shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 min-h-0 overflow-y-auto touch-scroll p-5 space-y-5 bg-white">
                <p className="text-sm font-medium text-slate-800 bg-[#FFFDF7] border border-slate-200 rounded-xl p-4 leading-relaxed font-body">
                  {selectedItem.fullTitle}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-emerald-50/70 border-2 border-emerald-600 rounded-xl p-4 space-y-2.5">
                    <div className="font-extrabold text-emerald-800 text-sm flex items-center gap-1.5">
                      <Check className="w-4 h-4" />
                      <span>ข้อควรทำ (Dos)</span>
                    </div>
                    <ul className="space-y-2 text-xs sm:text-sm text-slate-800 font-body list-disc pl-5 leading-relaxed">
                      {selectedItem.dos.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-red-50/70 border-2 border-red-600 rounded-xl p-4 space-y-2.5">
                    <div className="font-extrabold text-red-800 text-sm flex items-center gap-1.5">
                      <Ban className="w-4 h-4" />
                      <span>ข้อไม่ควรทำ (Don'ts)</span>
                    </div>
                    <ul className="space-y-2 text-xs sm:text-sm text-slate-800 font-body list-disc pl-5 leading-relaxed">
                      {selectedItem.donts.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 sm:p-5 bg-[#FFFDF7] border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs font-bold text-slate-600">
                  {learnedIds.includes(selectedItem.id)
                    ? 'คุณได้บันทึกการเรียนรู้และรับรางวัลจากข้อนี้แล้ว'
                    : 'กดยืนยันเมื่ออ่านเข้าใจแล้วเพื่อรับ +10 EXP และ +15 เหรียญจริยธรรม'}
                </span>
                <button
                  onClick={handleConfirmRead}
                  className={`toy-btn px-5 py-2.5 text-sm font-extrabold inline-flex items-center justify-center gap-2 whitespace-nowrap ${
                    learnedIds.includes(selectedItem.id)
                      ? 'bg-white text-slate-900'
                      : 'bg-[#FACC15] hover:bg-[#EAB308] text-slate-900'
                  }`}
                >
                  {learnedIds.includes(selectedItem.id) ? (
                    <span>ปิดหน้าต่าง</span>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>อ่านเข้าใจแล้ว (+10 EXP · +15 เหรียญ)</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

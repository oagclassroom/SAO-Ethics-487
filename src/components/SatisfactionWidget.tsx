import React, { useState } from 'react';
import { CheckCircle2, Star, Send } from 'lucide-react';
import { SATISFACTION_WEB_APP_URL } from '../data/saoOrgData';
import { soundFX } from '../utils/sound';

const RATED_STORAGE_KEY = 'sao_ethics_satisfaction_done_v1';

const RATING_LABELS: Record<number, string> = {
  1: 'ควรปรับปรุง',
  2: 'พอใช้',
  3: 'ดี',
  4: 'ดีมาก',
  5: 'ยอดเยี่ยมมาก!',
};

function formatNowTimestamp() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

interface SatisfactionWidgetProps {
  department?: string;
  rankName?: string;
  compact?: boolean;
  onSubmittedSuccess?: () => void;
}

export const SatisfactionWidget: React.FC<SatisfactionWidgetProps> = ({
  department = '',
  rankName = '',
  compact = false,
  onSubmittedSuccess,
}) => {
  const [alreadyRated, setAlreadyRated] = useState<boolean>(() => {
    try {
      return localStorage.getItem(RATED_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const displayStar = hoverRating || rating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1 || submitting) return;

    setSubmitting(true);
    const payload = {
      action: 'satisfaction',
      timestamp: formatNowTimestamp(),
      rating,
      comment: comment.trim(),
      department: department.trim() || 'ไม่ระบุ',
      rank: rankName || '',
    };

    if (SATISFACTION_WEB_APP_URL) {
      try {
        await fetch(SATISFACTION_WEB_APP_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
        });
      } catch {
        // Silent graceful handling
      }
    }

    try {
      localStorage.setItem(RATED_STORAGE_KEY, 'true');
    } catch {
      // ignore storage errors
    }

    soundFX.coin();
    setSubmitting(false);
    setAlreadyRated(true);
    onSubmittedSuccess?.();
  };

  if (alreadyRated) {
    return (
      <div className={`${compact ? 'py-4' : 'toy-card p-6'} text-center space-y-2`}>
        <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-emerald-50 border-2 border-emerald-500 text-emerald-600 mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
          ขอบคุณสำหรับคะแนนความพึงพอใจครับ
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 font-body">
          ข้อมูลของคุณถูกส่งถึงผู้จัดทำเรียบร้อยแล้ว เพื่อนำไปพัฒนาสื่อการเรียนรู้ให้ดียิ่งขึ้น
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`${compact ? 'space-y-4' : 'toy-card p-6 space-y-4 bg-gradient-to-r from-[#FFFDF7] to-white'}`}
    >
      <div className="text-center space-y-1">
        <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
          ให้คะแนนความพึงพอใจการเรียนรู้ในรูปแบบนี้
        </h3>
        <p className="text-xs text-slate-500 font-body">
          แตะเลือกจำนวนดาวที่ต้องการ (ข้อมูลจะส่งเก็บให้ผู้จัดทำเห็นเท่านั้น)
        </p>
      </div>

      {/* 5 Interactive Stars */}
      <div className="flex flex-col items-center gap-1.5">
        <div className="flex items-center justify-center gap-1.5" role="radiogroup" aria-label="ระดับความพึงพอใจ 1 ถึง 5 ดาว">
          {[1, 2, 3, 4, 5].map((star) => {
            const active = star <= displayStar;
            return (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={rating === star}
                aria-label={`${star} ดาว - ${RATING_LABELS[star]}`}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => {
                  soundFX.click();
                  setRating(star);
                }}
                className="w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95 focus:outline-none"
              >
                <Star
                  className={`w-8 h-8 transition-colors ${
                    active ? 'text-[#FACC15] fill-[#FACC15]' : 'text-slate-300'
                  }`}
                />
              </button>
            );
          })}
        </div>
        <div className="h-5 text-xs font-extrabold text-amber-700">
          {displayStar > 0 ? `${displayStar} / 5 ดาว · ${RATING_LABELS[displayStar]}` : 'กรุณาแตะเลือกดาว'}
        </div>
      </div>

      {/* Optional 1-line suggestion */}
      <div className="max-w-md mx-auto space-y-3">
        <input
          type="text"
          maxLength={200}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="ข้อเสนอแนะสั้น ๆ เพิ่มเติม (ไม่บังคับ)"
          className="w-full bg-[#F8FAFC] border-2 border-slate-300 focus:border-slate-900 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium focus:outline-none"
        />

        <button
          type="submit"
          disabled={rating === 0 || submitting}
          className="w-full toy-btn bg-[#C81E2B] hover:bg-[#A61722] text-white py-2.5 px-4 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2"
        >
          <Send className="w-4 h-4" />
          <span>{submitting ? 'กำลังส่งคะแนน...' : 'ส่งคะแนนความพึงพอใจ'}</span>
        </button>
      </div>
    </form>
  );
};

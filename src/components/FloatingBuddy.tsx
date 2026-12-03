import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, MessageCircle } from 'lucide-react';
import { AccessoryId, SpriteName } from '../types/game';
import { PixelSprite } from './PixelSprite';

interface FloatingBuddyProps {
  sprite: SpriteName;
  accessory: AccessoryId;
  bubble: { name: string; text: string } | null;
  onTriggerTip: () => void;
  onCloseBubble: () => void;
}

export const FloatingBuddy: React.FC<FloatingBuddyProps> = ({
  sprite,
  accessory,
  bubble,
  onTriggerTip,
  onCloseBubble,
}) => {
  return (
    <div className="fixed bottom-4 left-4 z-30 flex items-end gap-2.5 pointer-events-none">
      <motion.button
        type="button"
        whileHover={{ scale: 1.06, y: -3 }}
        whileTap={{ scale: 0.94, y: 2 }}
        onClick={onTriggerTip}
        title="คลิกคุยกับน้องตรวจ / น้องเที่ยงธรรม เพื่อรับเกร็ดจริยธรรม 4-8-7"
        className="pointer-events-auto toy-btn bg-white p-1.5 flex items-center justify-center relative"
      >
        <PixelSprite name={sprite} pixelSize={1.45} accessory={accessory} />
        <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#FACC15] border-2 border-slate-900 flex items-center justify-center">
          <MessageCircle className="w-3.5 h-3.5 text-slate-900" />
        </span>
      </motion.button>

      <AnimatePresence>
        {bubble && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 6 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto max-w-[240px] sm:max-w-xs toy-card p-3.5 text-xs text-slate-900"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-extrabold text-[#C81E2B]">{bubble.name}</span>
              <button
                onClick={onCloseBubble}
                aria-label="ปิดข้อความ"
                className="text-slate-400 hover:text-slate-900 p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="mt-1 leading-relaxed text-slate-700 font-body">{bubble.text}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

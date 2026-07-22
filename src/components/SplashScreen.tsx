/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { BookOpen } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const completedRef = useRef(false);

  const handleComplete = () => {
    if (!completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
  };

  useEffect(() => {
    // Robust fallback: transition automatically after 3.2 seconds
    const timer = setTimeout(() => {
      handleComplete();
    }, 3200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-[#070B1A] overflow-hidden select-none">
      {/* Skip Button */}
      <button 
        onClick={handleComplete}
        className="absolute top-6 right-6 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-semibold tracking-wide transition-all z-50 cursor-pointer active:scale-95 flex items-center gap-1 font-sans"
      >
        <span>تخطي</span>
        <span className="text-[10px] opacity-65">Skip</span>
      </button>

      {/* Background soft ambient glowing circles */}
      <div className="absolute w-[300px] h-[300px] rounded-full bg-[#8A2BE2]/20 blur-[80px] -top-10 -left-10 animate-pulse duration-4000" />
      <div className="absolute w-[250px] h-[250px] rounded-full bg-[#3B82F6]/15 blur-[70px] -bottom-10 -right-10 animate-pulse duration-3000" />
      <div className="absolute w-[200px] h-[200px] rounded-full bg-[#C084FC]/10 blur-[60px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

      {/* Main Logo Container */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        {/* Glowing 3D-like Book Emblem */}
        <motion.div
          initial={{ scale: 0.6, rotateY: -90, opacity: 0 }}
          animate={{ scale: 1, rotateY: 0, opacity: 1 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          className="relative flex items-center justify-center w-36 h-36 rounded-[32px] bg-gradient-to-br from-[#121829] to-[#0d1222] border border-[#C084FC]/30 shadow-[0_0_50px_rgba(138,43,226,0.3)]"
        >
          {/* Neon Purple outer ring */}
          <div className="absolute inset-0 rounded-[32px] border border-[#8A2BE2]/50 animate-pulse" />
          
          {/* Blue aura rays emitted from behind the book */}
          <motion.div
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.5, 0.8, 0.5],
              rotate: [0, 45, 0]
            }}
            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
            className="absolute w-44 h-44 rounded-full bg-gradient-to-r from-[#3B82F6]/20 to-[#8A2BE2]/20 blur-xl -z-10"
          />

          {/* Glowing open book icon */}
          <motion.div
            animate={{ 
              scale: [1, 1.08, 1],
              y: [0, -4, 0]
            }}
            transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
          >
            <BookOpen className="w-16 h-16 text-[#C084FC] filter drop-shadow-[0_0_15px_rgba(192,132,252,0.8)]" />
          </motion.div>

          {/* Little sparks radiating outwards */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#3B82F6] animate-ping" />
          <div className="absolute -bottom-2 left-1/4 w-1 h-1 rounded-full bg-[#C084FC] animate-ping delay-1000" />
          <div className="absolute top-1/3 -right-2 w-1 h-1 rounded-full bg-[#8A2BE2] animate-ping delay-500" />
        </motion.div>

        {/* App Title with Arabic font and glowing styling */}
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="mt-8 font-sans text-4xl font-extrabold tracking-wide text-white text-center filter drop-shadow-[0_0_10px_rgba(255,255,255,0.4)]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          مكتبة آشور
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 0.8 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="mt-3 text-sm tracking-widest text-[#C084FC] font-medium text-center"
        >
          عالم من الكتب والمعرفة
        </motion.p>
      </div>

      {/* Bottom Progress Bar to transition */}
      <div className="absolute bottom-16 left-12 right-12 flex flex-col items-center">
        <div className="w-full h-[3px] bg-[#121829] rounded-full overflow-hidden border border-white/5">
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 3, ease: 'easeInOut' }}
            onAnimationComplete={handleComplete}
            className="h-full bg-gradient-to-r from-[#3B82F6] via-[#8A2BE2] to-[#C084FC] shadow-[0_0_8px_#8A2BE2]"
          />
        </div>
        <span className="mt-2 text-xs text-slate-400 font-sans tracking-wide">جاري تحميل 1,000,000 كتاب هادف ومهم...</span>
      </div>
    </div>
  );
}

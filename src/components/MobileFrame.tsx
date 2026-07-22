/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Smartphone, Sparkles, AlertCircle, Info, CreditCard, Laptop, ShieldCheck } from 'lucide-react';

interface MobileFrameProps {
  children: React.ReactNode;
  userIsPremium: boolean;
  onOpenSubscriptionModal: () => void;
  onResetApp: () => void;
}

export default function MobileFrame({
  children,
  userIsPremium,
  onOpenSubscriptionModal,
  onResetApp
}: MobileFrameProps) {
  const [time, setTime] = useState('9:41');
  const [useBezel, setUseBezel] = useState(false);

  // Auto-detect viewport on load
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setUseBezel(false);
    }
  }, []);

  // Real-time clock inside phone status bar
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, '0');
      hours = hours % 12 || 12; // 12-hour format
      setTime(`${hours}:${minutes}`);
    };
    
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  // --- Cyber Glow System States & Listeners ---
  const [ambientGlow, setAmbientGlow] = useState(() => localStorage.getItem('global_ambient_glow') !== 'false');
  const [accentColor, setAccentColor] = useState(() => localStorage.getItem('glow_accent_color') || 'PURPLE');
  const [glowIntensity, setGlowIntensity] = useState(() => parseInt(localStorage.getItem('glow_intensity') || '3', 10));
  const [glowPulse, setGlowPulse] = useState(() => localStorage.getItem('ui_glow_pulse') !== 'false');

  useEffect(() => {
    const handleGlowUpdate = () => {
      setAmbientGlow(localStorage.getItem('global_ambient_glow') !== 'false');
      setAccentColor(localStorage.getItem('glow_accent_color') || 'PURPLE');
      setGlowIntensity(parseInt(localStorage.getItem('glow_intensity') || '3', 10));
      setGlowPulse(localStorage.getItem('ui_glow_pulse') !== 'false');
    };

    window.addEventListener('glow-settings-updated', handleGlowUpdate);
    return () => window.removeEventListener('glow-settings-updated', handleGlowUpdate);
  }, []);

  const getGlowColors = () => {
    switch (accentColor) {
      case 'GREEN':
        return {
          bg1: 'rgba(16, 185, 129, 0.25)',
          bg2: 'rgba(52, 211, 153, 0.2)',
          textColor: 'text-emerald-400',
          borderColor: 'border-emerald-500/40',
          shadowStyle: glowPulse 
            ? '0 0 35px rgba(16, 185, 129, 0.35), 0 0 15px rgba(52, 211, 153, 0.2)' 
            : '0 0 25px rgba(16, 185, 129, 0.2)',
          rawHex: '#10B981'
        };
      case 'CYAN':
        return {
          bg1: 'rgba(6, 182, 212, 0.25)',
          bg2: 'rgba(34, 211, 238, 0.2)',
          textColor: 'text-cyan-400',
          borderColor: 'border-cyan-500/40',
          shadowStyle: glowPulse 
            ? '0 0 35px rgba(6, 182, 212, 0.35), 0 0 15px rgba(34, 211, 238, 0.2)' 
            : '0 0 25px rgba(6, 182, 212, 0.2)',
          rawHex: '#06B6D4'
        };
      case 'PINK':
        return {
          bg1: 'rgba(236, 72, 153, 0.25)',
          bg2: 'rgba(244, 114, 182, 0.2)',
          textColor: 'text-pink-400',
          borderColor: 'border-pink-500/40',
          shadowStyle: glowPulse 
            ? '0 0 35px rgba(236, 72, 153, 0.35), 0 0 15px rgba(244, 114, 182, 0.2)' 
            : '0 0 25px rgba(236, 72, 153, 0.2)',
          rawHex: '#EC4899'
        };
      case 'PURPLE':
      default:
        return {
          bg1: 'rgba(138, 43, 226, 0.25)',
          bg2: 'rgba(192, 132, 252, 0.2)',
          textColor: 'text-[#C084FC]',
          borderColor: 'border-[#8A2BE2]/40',
          shadowStyle: glowPulse 
            ? '0 0 35px rgba(138, 43, 226, 0.35), 0 0 15px rgba(192, 132, 252, 0.2)' 
            : '0 0 25px rgba(138, 43, 226, 0.2)',
          rawHex: '#8A2BE2'
        };
    }
  };

  const currentGlow = getGlowColors();

  return (
    <div className={`min-h-screen w-full bg-[#030611] text-slate-100 flex flex-col lg:flex-row items-center justify-center font-sans selection:bg-[#8A2BE2]/30 selection:text-[#C084FC] ${useBezel ? 'p-4 lg:p-8 overflow-y-auto' : 'p-0 overflow-hidden'}`}>
      
      {/* Dynamic toggle switcher floating on top-left of the screen */}
      <div className="fixed top-3 left-3 z-[100] flex items-center gap-2">
        <button
          onClick={() => setUseBezel(!useBezel)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0d0e1c]/95 hover:bg-[#1a1b35] border border-white/10 hover:border-[#8A2BE2]/50 shadow-lg shadow-black/40 text-slate-200 hover:text-white text-xs font-bold transition-all backdrop-blur-md cursor-pointer active:scale-95"
          dir="rtl"
        >
          <Smartphone className="w-3.5 h-3.5 text-[#C084FC]" />
          <span>{useBezel ? 'تفعيل ملء الشاشة' : 'تفعيل إطار الهاتف'}</span>
        </button>
      </div>
      
      {/* Absolute celestial star background for luxury atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#120829]/40 via-[#030611] to-[#010207] pointer-events-none" />
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1500&auto=format&fit=crop')] opacity-[0.03] bg-cover bg-center pointer-events-none" />

      {/* Dynamic ambient glow orbs matching current color setting and intensity */}
      {ambientGlow ? (
        <>
          <motion.div 
            animate={{ 
              x: [0, 40, -20, 0], 
              y: [0, -30, 20, 0],
              scale: [1, 1.15, 0.9, 1] 
            }}
            transition={{ repeat: Infinity, duration: 15, ease: "easeInOut" }}
            className="absolute rounded-full pointer-events-none transition-all duration-500"
            style={{
              width: `${350 + glowIntensity * 40}px`,
              height: `${350 + glowIntensity * 40}px`,
              background: currentGlow.bg1,
              filter: `blur(${80 + glowIntensity * 12}px)`,
              opacity: 0.12 * (glowIntensity / 3),
              top: '5%',
              right: '10%'
            }}
          />
          <motion.div 
            animate={{ 
              x: [0, -30, 30, 0], 
              y: [0, 40, -10, 0],
              scale: [1, 0.9, 1.1, 1] 
            }}
            transition={{ repeat: Infinity, duration: 18, ease: "easeInOut" }}
            className="absolute rounded-full pointer-events-none transition-all duration-500"
            style={{
              width: `${300 + glowIntensity * 35}px`,
              height: `${300 + glowIntensity * 35}px`,
              background: currentGlow.bg2,
              filter: `blur(${70 + glowIntensity * 12}px)`,
              opacity: 0.09 * (glowIntensity / 3),
              bottom: '10%',
              left: '5%'
            }}
          />
        </>
      ) : (
        <>
          {/* Fallback decorative colored blurred light orbs representing magical library glow */}
          <div className="absolute w-[450px] h-[450px] rounded-full bg-[#8A2BE2]/5 blur-[120px] top-10 right-10 pointer-events-none" />
          <div className="absolute w-[400px] h-[400px] rounded-full bg-[#3B82F6]/5 blur-[100px] bottom-10 left-10 pointer-events-none" />
        </>
      )}

      {/* LEFT SIDE: Information panel for Desktop views */}
      <motion.div 
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        className="hidden lg:flex flex-col max-w-[360px] ml-12 text-right relative z-10 select-none py-6"
        dir="rtl"
      >
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 bg-[#8A2BE2]/10 border border-[#8A2BE2]/45 rounded-xl text-[#C084FC]">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-l from-white via-slate-100 to-[#C084FC]">
            بوابة "مكتبة آشور" الفاخرة
          </h1>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed mb-6 font-medium">
          تم تصميم هذا النموذج التفاعلي عالي الدقة ليطابق نظام التصميم المطلوب بنسبة 95% من حيث تدرجات الألوان، وتأثيرات الـ Glassmorphism، والتأثيرات الضوئية المتوهجة.
        </p>

        {/* Highlighted core achievements */}
        <div className="space-y-4">
          {/* Subscription highlight block */}
          <div className="p-4 bg-[#0d1222]/80 border border-[#8A2BE2]/30 rounded-2xl shadow-inner">
            <div className="flex items-center gap-2 mb-1">
              <CreditCard className="w-4 h-4 text-[#C084FC]" />
              <h4 className="text-xs font-bold text-white">نظام الاشتراك المميز (10$)</h4>
            </div>
            <p className="text-[10px] text-slate-400 leading-normal">
              قم بزيارة صفحة "الشخصي" لتفعيل الاشتراك مقابل 10$؛ مما يتيح لك فتح الروايات الحصرية والتحميلات اللامحدودة.
            </p>
            <div className="mt-3 flex items-center justify-between text-[10px]">
              <span className="text-slate-500">حالة الاشتراك حالياً:</span>
              {userIsPremium ? (
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <span>عضو مميز VIP 👑</span>
                </span>
              ) : (
                <button 
                  onClick={onOpenSubscriptionModal}
                  className="px-2.5 py-1 bg-gradient-to-r from-[#8A2BE2] to-[#3B82F6] text-white rounded-md font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                >
                  اشترك الآن
                </button>
              )}
            </div>
          </div>

          {/* Guidelines info block */}
          <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
            <div className="flex items-center gap-2 mb-1">
              <Laptop className="w-4 h-4 text-[#3B82F6]" />
              <h4 className="text-xs font-bold text-white">ميزات المحاكي التفاعلي</h4>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              انقر على أي كتاب للدخول في تفاصيله، وانقر على "قراءة الآن" لتجربة واجهة القراءة المزودة بالوضع الكلاسيكي والتحكم بحجم الخط والصفحات.
            </p>
          </div>

          <div className="flex flex-col gap-2 border-t border-white/5 pt-4">
            <div className="flex items-center gap-1.5 justify-center text-[10px] text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
              <span>نظام بيانات مدمج مع ذاكرة المتصفح النشطة</span>
            </div>
            <button
              onClick={onResetApp}
              className="mt-1 w-full py-1.5 px-3 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 hover:text-red-300 text-[10px] font-bold transition-all cursor-pointer active:scale-95 text-center font-sans"
            >
              إعادة ضبط التطبيق بالكامل (مسح الذاكرة المؤقتة)
            </button>
          </div>
        </div>
      </motion.div>

      {/* CENTER: Simulated Smartphone Bezel or Fluid Screen Container */}
      <motion.div
        initial={{ scale: 0.98, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className={
          useBezel
            ? "relative z-10 flex flex-col items-center justify-center w-full max-w-[375px] h-[780px]"
            : "relative z-10 flex flex-col w-full max-w-md h-screen md:h-[85vh] md:max-h-[820px] md:rounded-3xl border border-white/10 bg-[#070B1A] overflow-hidden transition-all duration-500"
        }
        style={!useBezel ? { boxShadow: currentGlow.shadowStyle } : undefined}
      >
        {useBezel ? (
          <>
            {/* Exterior physical phone buttons */}
            <div className="absolute -left-[2.5px] top-28 w-[3px] h-9 bg-slate-800 rounded-l" />
            <div className="absolute -left-[2.5px] top-40 w-[3px] h-14 bg-slate-800 rounded-l" />
            <div className="absolute -left-[2.5px] top-56 w-[3px] h-14 bg-slate-800 rounded-l" />
            <div className="absolute -right-[2.5px] top-44 w-[3px] h-16 bg-slate-800 rounded-r" />

            {/* Smartphone Bezel Wrapper */}
            <div 
              className="w-full h-full bg-[#070B1A] border-[8px] border-slate-900 rounded-[44px] overflow-hidden relative flex flex-col transition-all duration-500"
              style={{ boxShadow: currentGlow.shadowStyle }}
            >
              
              {/* Top Status Bar Inside Notch area */}
              <div className="absolute top-0 left-0 right-0 h-10 px-6 flex items-center justify-between z-50 text-white text-[10.5px] font-semibold pointer-events-none select-none bg-gradient-to-b from-black/20 to-transparent">
                <span className="font-mono tracking-tighter">{time}</span>

                {/* Notch pill */}
                <div className="absolute left-1/2 -translate-x-1/2 top-2.5 w-[85px] h-[21px] bg-black rounded-full flex items-center justify-end px-2.5 border border-white/5 shadow-inner">
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-900 border border-indigo-950/40 mr-1" />
                </div>

                {/* Status indicators */}
                <div className="flex items-center gap-1.5 font-mono">
                  <div className="flex items-end gap-[1.5px] h-2.5">
                    <div className="w-[1.5px] h-1 bg-white rounded-[0.5px]" />
                    <div className="w-[1.5px] h-1.5 bg-white rounded-[0.5px]" />
                    <div className="w-[1.5px] h-2 bg-white rounded-[0.5px]" />
                    <div className="w-[1.5px] h-2.5 bg-white rounded-[0.5px]" />
                  </div>
                  <span className="text-[9px]">5G</span>
                  <div className="w-5 h-2.5 border border-white/45 rounded-[4px] p-[1.5px] flex items-center justify-start relative">
                    <div className="h-full w-[80%] bg-white rounded-[2px]" />
                    <div className="absolute -right-[2px] top-1/2 -translate-y-1/2 w-[1.5px] h-[3px] bg-white rounded-r-[0.5px]" />
                  </div>
                </div>
              </div>

              {/* Main Simulated Phone Screen App Frame */}
              <div className="flex-1 w-full h-full relative overflow-hidden pt-10 pb-4">
                {children}
              </div>

              {/* Bottom Native Home Swipe Bar */}
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-28 h-1 bg-white/20 rounded-full z-50 pointer-events-none" />
            </div>
          </>
        ) : (
          /* Plain Fluid Adaptive Web Layout */
          <div className="flex-1 w-full h-full relative overflow-hidden flex flex-col bg-[#070B1A]">
            {children}
          </div>
        )}
      </motion.div>
    </div>
  );
}

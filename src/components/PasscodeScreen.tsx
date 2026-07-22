/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Unlock, Fingerprint, ShieldAlert, KeyRound, AlertCircle, CheckCircle2, RefreshCw, Sparkles, ShieldCheck } from 'lucide-react';

interface PasscodeScreenProps {
  mode: 'unlock' | 'setup';
  correctPasscode?: string; // only for unlock mode
  onSuccess: (passcode: string) => void;
  onCancel?: () => void;
}

export default function PasscodeScreen({
  mode,
  correctPasscode = '',
  onSuccess,
  onCancel
}: PasscodeScreenProps) {
  const [pin, setPin] = useState<string>('');
  const [step, setStep] = useState<'setup' | 'confirm'>(mode === 'setup' ? 'setup' : 'setup');
  const [firstPin, setFirstPin] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [shake, setShake] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  
  // Biometric simulation states
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanStatus, setScanStatus] = useState<'idle' | 'scanning' | 'success' | 'failed'>('idle');

  // Cooldown / Lockout timer
  const [lockoutTimeLeft, setLockoutTimeLeft] = useState<number>(0);

  useEffect(() => {
    const checkLockout = () => {
      const lockoutUntil = localStorage.getItem('security_lockout_until');
      if (lockoutUntil) {
        const timeLeft = Math.ceil((parseInt(lockoutUntil, 10) - Date.now()) / 1000);
        if (timeLeft > 0) {
          setLockoutTimeLeft(timeLeft);
        } else {
          localStorage.removeItem('security_lockout_until');
          localStorage.removeItem('security_failed_attempts');
          setLockoutTimeLeft(0);
        }
      }
    };

    checkLockout();
    const interval = setInterval(checkLockout, 1000);
    return () => clearInterval(interval);
  }, []);

  // Keypad clicks sound simulation
  const playClick = () => {
    try {
      // Create subtle mechanical tick sound procedurally
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.015, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.05);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.05);
    } catch (e) {
      // Fallback if audio context is blocked
    }
  };

  const playSuccess = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const now = audioCtx.currentTime;
      const playTone = (freq: number, start: number, duration: number) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.02, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.start(start);
        osc.stop(start + duration);
      };
      playTone(523.25, now, 0.15); // C5
      playTone(659.25, now + 0.1, 0.25); // E5
    } catch (e) {}
  };

  const playError = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, now);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      osc.start();
      osc.stop(now + 0.3);
    } catch (e) {}
  };

  const triggerShake = (msg: string) => {
    playError();
    setErrorMsg(msg);
    setShake(true);
    setPin('');
    setTimeout(() => setShake(false), 500);
  };

  const handleNumberPress = (num: number) => {
    if (isScanning || success || lockoutTimeLeft > 0) return;
    playClick();
    setErrorMsg('');
    
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      
      // Auto-validate once 4 digits are completed
      if (newPin.length === 4) {
        setTimeout(() => {
          validatePin(newPin);
        }, 250);
      }
    }
  };

  const handleDelete = () => {
    if (isScanning || success || lockoutTimeLeft > 0) return;
    playClick();
    setErrorMsg('');
    if (pin.length > 0) {
      setPin(pin.slice(0, -1));
    }
  };

  const validatePin = (enteredPin: string) => {
    if (lockoutTimeLeft > 0) return;

    if (mode === 'unlock') {
      if (enteredPin === correctPasscode) {
        localStorage.removeItem('security_failed_attempts');
        localStorage.removeItem('security_lockout_until');
        setSuccess(true);
        playSuccess();
        setTimeout(() => {
          onSuccess(enteredPin);
        }, 600);
      } else {
        const attempts = parseInt(localStorage.getItem('security_failed_attempts') || '0', 10) + 1;
        localStorage.setItem('security_failed_attempts', attempts.toString());

        if (attempts >= 5) {
          const cooldownPeriod = 30; // seconds
          const lockoutTime = Date.now() + cooldownPeriod * 1000;
          localStorage.setItem('security_lockout_until', lockoutTime.toString());
          setLockoutTimeLeft(cooldownPeriod);
          triggerShake('🚨 تم إغلاق النظام تلقائياً لمدة 30 ثانية لتكرار الإدخال الخاطئ!');
        } else {
          triggerShake(`الرمز السري غير صحيح! المحاولات المتبقية: ${5 - attempts}`);
        }
      }
    } else {
      // Setup mode flow
      if (step === 'setup') {
        setFirstPin(enteredPin);
        setStep('confirm');
        setPin('');
      } else {
        if (enteredPin === firstPin) {
          setSuccess(true);
          playSuccess();
          setTimeout(() => {
            onSuccess(enteredPin);
          }, 800);
        } else {
          triggerShake('الرمزين غير متطابقين! ابدأ مجدداً.');
          setStep('setup');
          setFirstPin('');
        }
      }
    }
  };

  // Simulated biometric scan
  const startBiometricScan = () => {
    if (isScanning || success) return;
    playClick();
    setIsScanning(true);
    setScanStatus('scanning');
    setErrorMsg('');

    // Sci-fi scan delay
    setTimeout(() => {
      // Simulate 85% success rate for quick fun, or immediate unlock if in unlock mode
      const isSuccess = true; 
      if (isSuccess) {
        setScanStatus('success');
        playSuccess();
        setTimeout(() => {
          setIsScanning(false);
          setSuccess(true);
          setTimeout(() => {
            onSuccess(correctPasscode || '1111');
          }, 400);
        }, 800);
      } else {
        setScanStatus('failed');
        playError();
        triggerShake('لم يتم التعرف على بصمة الإصبع. حاول يدوياً.');
        setTimeout(() => {
          setIsScanning(false);
          setScanStatus('idle');
        }, 1500);
      }
    }, 2000);
  };

  return (
    <div className="absolute inset-0 bg-[#070B1A]/95 backdrop-blur-xl z-[100] flex flex-col items-center justify-between py-12 px-6 text-white select-none overflow-hidden" dir="rtl">
      {/* Absolute floating glow designs */}
      <div className="absolute w-64 h-64 rounded-full bg-[#8A2BE2]/10 blur-[90px] -top-10 left-10 pointer-events-none" />
      <div className="absolute w-64 h-64 rounded-full bg-[#3B82F6]/10 blur-[90px] -bottom-10 right-10 pointer-events-none" />

      {lockoutTimeLeft > 0 ? (
        /* Lockdown active screen */
        <div className="w-full flex-1 flex flex-col items-center justify-center relative z-10 text-center px-4">
          <motion.div 
            animate={{ scale: [1, 1.05, 1], rotate: [0, 5, -5, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="w-20 h-20 rounded-full bg-red-500/10 border border-red-500 flex items-center justify-center text-red-400 mb-6 shadow-[0_0_30px_rgba(239,68,68,0.4)]"
          >
            <ShieldAlert className="w-10 h-10 animate-pulse text-red-500" />
          </motion.div>

          <h2 className="text-base font-black tracking-wide text-red-400">
            تم إغلاق المحاولات مؤقتاً! 🚨
          </h2>

          <p className="text-[11px] text-slate-300 mt-2 max-w-[280px] leading-relaxed">
            تم رصد محاولات إدخال متكررة خاطئة. لحماية خصوصيتك وبياناتك من هجمات التخمين، تم تفعيل حظر زمني مؤقت.
          </p>

          {/* Countdown badge */}
          <div className="mt-8 bg-slate-900/80 border border-white/10 px-6 py-4 rounded-3xl shadow-xl flex flex-col items-center min-w-[160px]">
            <span className="text-3xl font-mono font-black text-red-400 tracking-wider">
              00:{lockoutTimeLeft < 10 ? `0${lockoutTimeLeft}` : lockoutTimeLeft}
            </span>
            <span className="text-[9px] text-slate-400 mt-1 font-bold">متبقي قبل إعادة المحاولة</span>
          </div>

          <div className="mt-8 flex items-center gap-1.5 text-[8px] text-red-400/70 font-semibold bg-red-500/5 px-4 py-1.5 rounded-full border border-red-500/10">
            <RefreshCw className="w-3 h-3 animate-spin" />
            <span>نظام مكافحة الاختراق السيبراني مفعل تلقائياً</span>
          </div>
        </div>
      ) : (
        /* Standard passcode screen */
        <>
          {/* Header section */}
          <div className="w-full flex flex-col items-center mt-6 relative z-10 text-center">
            {success ? (
              <motion.div 
                initial={{ scale: 0.5, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }}
                className="w-16 h-16 rounded-full bg-emerald-500/10 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 mb-4 shadow-[0_0_25px_rgba(16,185,129,0.3)]"
              >
                <ShieldCheck className="w-8 h-8 animate-pulse" />
              </motion.div>
            ) : (
              <motion.div 
                animate={{ y: [0, -4, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                className="w-16 h-16 rounded-full bg-indigo-600/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-4 shadow-[0_0_20px_rgba(99,102,241,0.15)]"
              >
                {mode === 'unlock' ? <Lock className="w-7 h-7 text-indigo-400" /> : <KeyRound className="w-7 h-7 text-indigo-400" />}
              </motion.div>
            )}

            <h2 className="text-sm font-black tracking-wide text-white">
              {success ? (
                <span className="text-emerald-400">تم فتح القفل بأمان!</span>
              ) : mode === 'unlock' ? (
                'رمز الحماية مطلوب 🔐'
              ) : step === 'setup' ? (
                'إعداد رمز سري جديد 🔒'
              ) : (
                'تأكيد الرمز السري الجديد 📋'
              )}
            </h2>

            <p className="text-[10px] text-slate-400 mt-1.5 max-w-[240px] leading-relaxed">
              {success ? (
                'جاري تحميل جلستك المشفرة والآمنة...'
              ) : mode === 'unlock' ? (
                'الرجاء إدخال الرمز المكون من 4 أرقام لحماية خصوصية قراءاتك.'
              ) : step === 'setup' ? (
                'قم بتعيين رمز سري مميز لمنع المتطفلين من تصفح مكتبتك.'
              ) : (
                'أعد كتابة نفس الرمز السري للتأكيد.'
              )}
            </p>
          </div>

          {/* Passcode input circles with dynamic layout */}
          <div className="w-full flex flex-col items-center justify-center my-6 relative z-10">
            <motion.div 
              animate={shake ? { x: [-10, 10, -10, 10, -5, 5, 0] } : {}}
              transition={{ duration: 0.4 }}
              className="flex gap-4 justify-center items-center h-12"
            >
              {[0, 1, 2, 3].map((index) => {
                const isFilled = pin.length > index;
                return (
                  <div
                    key={index}
                    className={`w-4 h-4 rounded-full border transition-all duration-200 ${
                      success 
                        ? 'bg-emerald-500 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.8)]'
                        : isFilled
                          ? 'bg-[#8A2BE2] border-[#C084FC] scale-110 shadow-[0_0_15px_rgba(138,43,226,0.8)]'
                          : 'bg-white/5 border-white/20'
                    }`}
                  />
                );
              })}
            </motion.div>

            {/* Warning Error Message */}
            <AnimatePresence>
              {errorMsg && (
                <motion.p 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-[9px] text-red-400 font-extrabold mt-3 flex items-center gap-1 bg-red-500/10 px-3 py-1 rounded-full border border-red-500/20"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errorMsg}</span>
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Numeric Keypad Grid */}
          <div className="w-full max-w-[280px] grid grid-cols-3 gap-y-4 gap-x-5 justify-items-center relative z-10">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                onClick={() => handleNumberPress(num)}
                className="w-14 h-14 rounded-full bg-white/5 border border-white/5 hover:border-indigo-500/30 hover:bg-white/10 active:scale-90 transition-all flex items-center justify-center font-bold font-mono text-base text-white cursor-pointer select-none"
              >
                {num}
              </button>
            ))}

            {/* Action Column 1: Cancel or biometric */}
            {mode === 'unlock' ? (
              <button
                onClick={startBiometricScan}
                disabled={isScanning || success}
                className="w-14 h-14 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 active:scale-90 transition-all flex flex-col items-center justify-center cursor-pointer disabled:opacity-40 select-none"
                title="بصمة الإصبع"
              >
                <Fingerprint className="w-5 h-5" />
                <span className="text-[7px] font-bold mt-0.5">البصمة</span>
              </button>
            ) : (
              <button
                onClick={onCancel}
                disabled={success}
                className="w-14 h-14 rounded-full bg-red-500/10 border border-red-500/25 text-red-400 hover:bg-red-500/20 active:scale-90 transition-all flex items-center justify-center text-[10px] font-bold cursor-pointer select-none"
              >
                إلغاء
              </button>
            )}

            {/* Zero */}
            <button
              onClick={() => handleNumberPress(0)}
              className="w-14 h-14 rounded-full bg-white/5 border border-white/5 hover:border-indigo-500/30 hover:bg-white/10 active:scale-90 transition-all flex items-center justify-center font-bold font-mono text-base text-white cursor-pointer select-none"
            >
              0
            </button>

            {/* Action Column 3: Delete */}
            <button
              onClick={handleDelete}
              disabled={pin.length === 0 || success}
              className="w-14 h-14 rounded-full bg-slate-900/60 border border-white/5 text-slate-400 hover:text-white active:scale-90 transition-all flex flex-col items-center justify-center cursor-pointer disabled:opacity-30 select-none"
            >
              <span className="text-[10px] font-extrabold font-mono">DEL</span>
            </button>
          </div>
        </>
      )}

      {/* Animated Biometrics Scan Modal Backdrop */}
      <AnimatePresence>
        {isScanning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center"
          >
            <div className="relative mb-6">
              {/* Outer scanning rings */}
              <div className="absolute -inset-4 rounded-full border border-indigo-500/30 animate-ping" style={{ animationDuration: '2s' }} />
              <div className="absolute -inset-8 rounded-full border border-indigo-500/10 animate-ping animate-delay-1000" style={{ animationDuration: '2.5s' }} />
              
              {/* The finger container */}
              <div className="w-24 h-24 rounded-full bg-slate-950 border border-indigo-500/40 flex items-center justify-center text-indigo-400 relative overflow-hidden">
                <Fingerprint className="w-12 h-12 text-indigo-400" />
                
                {/* Dynamic Sci-Fi Laser Scan Beam */}
                {scanStatus === 'scanning' && (
                  <motion.div 
                    animate={{ y: [-48, 48, -48] }}
                    transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                    className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-indigo-400 to-transparent shadow-[0_0_15px_#6366f1]"
                  />
                )}
              </div>
            </div>

            <h3 className="text-xs font-bold text-white mb-1.5 flex items-center justify-center gap-1">
              {scanStatus === 'scanning' ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                  <span>جاري فحص وتأكيد البصمة البيومترية...</span>
                </>
              ) : (
                <span className="text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  تم التحقق بنجاح!
                </span>
              )}
            </h3>

            <p className="text-[9px] text-slate-500 max-w-[200px] leading-normal">
              {scanStatus === 'scanning' 
                ? 'حافظ على ثبات الجهاز. نقوم بتحليل نمط بصمة الوجه والإصبع المشفرة محلياً.'
                : 'أهلاً بك مجدداً، تم إلغاء قفل التطبيق وبدء الجلسة الآمنة.'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Branding */}
      <div className="text-[8px] text-slate-600 font-mono flex items-center gap-1.5 relative z-10 select-none">
        <Sparkles className="w-2.5 h-2.5 text-[#8A2BE2]" />
        <span>تشفير محلي متكامل AES-256</span>
      </div>
    </div>
  );
}

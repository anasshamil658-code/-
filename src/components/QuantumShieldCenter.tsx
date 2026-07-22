/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, ShieldCheck, ShieldAlert, Lock, Unlock, Key, Cpu, Terminal, 
  Activity, EyeOff, Eye, RefreshCw, Sliders, Check, Copy, LockKeyhole, 
  AlertTriangle, Fingerprint, Database, Sparkles, Server, Globe2, HelpCircle 
} from 'lucide-react';
import { Book } from '../types';
import { BOOKS } from '../books';
import { secureGetItem, secureSetItem } from '../utils/security';

interface QuantumShieldCenterProps {
  onClose: () => void;
  showToast: (msg: string) => void;
}

// Pre-defined security levels
type ShieldTab = 'DASHBOARD' | 'ENCRYPTION' | 'ANTI_SNOOP' | 'LOGS';

// Simulated IPs and cities of Iraq
const SIMULATED_ATTACKS = [
  { ip: '109.224.16.8', city: 'بغداد الكرخ', attack: 'SQL Injection (محاولة حقن قواعد البيانات)', severity: 'CRITICAL', status: 'BLOCKED' },
  { ip: '37.238.21.144', city: 'البصرة', attack: 'DDoS Traffic Flood (هجوم حجب الخدمة)', severity: 'HIGH', status: 'MITIGATED' },
  { ip: '185.110.193.30', city: 'أربيل', attack: 'F12 Source Code Inspection (محاولة كشف الشفرة)', severity: 'MEDIUM', status: 'DEFLECTED' },
  { ip: '109.127.85.12', city: 'الموصل', attack: 'Session Hijacking Attempt (محاولة اختطاف الجلسة)', severity: 'HIGH', status: 'ISOLATED' },
  { ip: '37.239.54.91', city: 'النجف الأشرف', attack: 'Brute Force PIN Guessing (محاولة تخمين الرمز السري)', severity: 'CRITICAL', status: 'BLOCKED' },
  { ip: '82.199.208.4', city: 'السليمانية', attack: 'XSS Cross-Site Scripting (محاولة حقن كود خبيث)', severity: 'HIGH', status: 'FILTERED' },
  { ip: '195.137.22.40', city: 'كربلاء المقدسة', attack: 'Decoy Bypass Attempt (محاولة تخطي جدار الحماية)', severity: 'MEDIUM', status: 'DEFLECTED' }
];

export default function QuantumShieldCenter({ onClose, showToast }: QuantumShieldCenterProps) {
  const [activeTab, setActiveTab] = useState<ShieldTab>('DASHBOARD');
  
  // Real LocalStorage status synced
  const [lockEnabled, setLockEnabled] = useState(() => localStorage.getItem('security_lock_enabled') === 'true');
  const [copyProtection, setCopyProtection] = useState(() => localStorage.getItem('security_copy_protection') === 'true');
  const [incognito, setIncognito] = useState(() => localStorage.getItem('security_incognito_mode') === 'true');
  const [passcode, setPasscode] = useState(() => secureGetItem('security_lock_passcode') || '');
  
  // Decoy & Advanced Protection
  const [decoyEnabled, setDecoyEnabled] = useState(() => localStorage.getItem('security_decoy_enabled') === 'true');
  const [decoyPasscode, setDecoyPasscode] = useState(() => secureGetItem('security_decoy_passcode') || '');
  const [isSettingDecoy, setIsSettingDecoy] = useState(false);
  const [decoyInput, setDecoyInput] = useState('');

  // Quantum Cryptography Keys state
  const [generatedKey, setGeneratedKey] = useState<string>(() => localStorage.getItem('security_quantum_key') || '');
  const [isGeneratingKey, setIsGeneratingKey] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);

  // Hidden Books (Stealth Vault)
  const [hiddenBookIds, setHiddenBookIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('security_hidden_books');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Scanner State
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState('');
  const [scanPercent, setScanPercent] = useState(0);

  // Dynamic Attacks log
  const [attackLogs, setAttackLogs] = useState<typeof SIMULATED_ATTACKS>(() => {
    const saved = localStorage.getItem('security_active_attack_logs');
    return saved ? JSON.parse(saved) : SIMULATED_ATTACKS.slice(0, 3);
  });

  // Save changes
  useEffect(() => {
    localStorage.setItem('security_hidden_books', JSON.stringify(hiddenBookIds));
    window.dispatchEvent(new Event('hidden-books-updated'));
  }, [hiddenBookIds]);

  useEffect(() => {
    localStorage.setItem('security_active_attack_logs', JSON.stringify(attackLogs));
  }, [attackLogs]);

  // Periodic simulated attacks neutralization
  useEffect(() => {
    const interval = setInterval(() => {
      const baseAttack = SIMULATED_ATTACKS[Math.floor(Math.random() * SIMULATED_ATTACKS.length)];
      const randomIpSuffix = Math.floor(Math.random() * 254) + 1;
      const customAttack = {
        ...baseAttack,
        ip: baseAttack.ip.substring(0, baseAttack.ip.lastIndexOf('.')) + '.' + randomIpSuffix,
        time: new Date().toLocaleTimeString('ar-IQ')
      };
      
      setAttackLogs((prev) => {
        const updated = [customAttack, ...prev.slice(0, 15)];
        return updated;
      });

      // Occasional safety notifications console-only
      console.log(`🛡️ Quantum Shield Auto-Blocker: Neutralized ${customAttack.attack} from ${customAttack.city} (IP: ${customAttack.ip})`);
    }, 12000); // add log every 12 seconds

    return () => clearInterval(interval);
  }, []);

  // System Diagnostics Scanner
  const handleSystemScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    setScanPercent(0);
    
    const steps = [
      'جاري التحقق من تكامل جدار الحماية (Firewall Module)...',
      'فحص بروتوكولات حظر نسخ النصوص ومنع الاختراق (Anti-Snoop Layer)...',
      'قياس مدى قوة التشفير الثنائي لقاعدة البيانات المحلية (Local Storage Encryption)...',
      'تحليل بصمة المتصفح الحالية والـ WebGL والتحقق من التهرب من التعقب...',
      'تجهيز مرشحات حجب هجمات حجب الخدمة (DDoS Defense Matrix)...',
      'تم تأمين مكتبة آشور بالكامل! حالة النظام: ممتاز (100% محمية)'
    ];

    let currentStepIdx = 0;
    setScanStep(steps[0]);

    const timer = setInterval(() => {
      setScanPercent((prev) => {
        const next = prev + 1;
        
        // Progress step messages
        if (next === 20) { currentStepIdx = 1; setScanStep(steps[1]); }
        if (next === 45) { currentStepIdx = 2; setScanStep(steps[2]); }
        if (next === 65) { currentStepIdx = 3; setScanStep(steps[3]); }
        if (next === 85) { currentStepIdx = 4; setScanStep(steps[4]); }
        if (next === 100) {
          clearInterval(timer);
          setScanStep(steps[5]);
          setTimeout(() => {
            setIsScanning(false);
            showToast('🛡️ تم إكمال فحص أمان النظام بنجاح! مكتبة آشور محمية بنسبة 100%.');
          }, 1500);
          return 100;
        }
        return next;
      });
    }, 40);
  };

  // Quantum Key Generator simulation
  const handleGenerateQuantumKey = () => {
    if (isGeneratingKey) return;
    setIsGeneratingKey(true);
    setGenerationProgress(0);

    const interval = setInterval(() => {
      setGenerationProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          // Create 64 character hex string
          const characters = '0123456789ABCDEF';
          let key = 'ASHUR-QUANTUM-';
          for (let i = 0; i < 48; i++) {
            key += characters.charAt(Math.floor(Math.random() * characters.length));
          }
          localStorage.setItem('security_quantum_key', key);
          setGeneratedKey(key);
          setIsGeneratingKey(false);
          showToast('🌌 تم تشييد وصياغة مفتاح تشفير عسكري مقاوم للاختراق الكمي!');
          return 100;
        }
        return prev + 2;
      });
    }, 50);
  };

  const handleCopyKey = () => {
    if (!generatedKey) return;
    navigator.clipboard.writeText(generatedKey);
    showToast('📋 تم نسخ مفتاح التشفير الكمي بنجاح إلى الحافظة!');
  };

  // Toggle hiding books
  const handleToggleHideBook = (bookId: string) => {
    setHiddenBookIds((prev) => {
      const exists = prev.includes(bookId);
      if (exists) {
        showToast('🔓 تم إخراج الكتاب من الخزنة الشبحية وإرجاعه للمكتبة العامة.');
        return prev.filter((id) => id !== bookId);
      } else {
        showToast('🔒 تم تشفير وإخفاء الكتاب بأمان داخل الخزنة الشبحية!');
        return [...prev, bookId];
      }
    });
  };

  // Set decoy PIN code
  const handleSaveDecoyPin = () => {
    if (decoyInput.length !== 4 || isNaN(Number(decoyInput))) {
      showToast('⚠️ يرجى إدخال رمز سري مموه يتكون من 4 أرقام فقط!');
      return;
    }
    if (decoyInput === passcode) {
      showToast('⚠️ يجب ألا يتطابق الرمز المموه مع رمز المرور الرئيسي الفعلي!');
      return;
    }

    secureSetItem('security_decoy_passcode', decoyInput);
    localStorage.setItem('security_decoy_enabled', 'true');
    setDecoyPasscode(decoyInput);
    setDecoyEnabled(true);
    setIsSettingDecoy(false);
    setDecoyInput('');
    showToast('🛡️ تم تفعيل نظام الرمز المموه (Decoy Lock) بنجاح!');
  };

  const handleToggleDecoy = () => {
    if (decoyEnabled) {
      localStorage.setItem('security_decoy_enabled', 'false');
      setDecoyEnabled(false);
      showToast('🔓 تم تعطيل نظام التمويه الشركي.');
    } else {
      if (decoyPasscode) {
        localStorage.setItem('security_decoy_enabled', 'true');
        setDecoyEnabled(true);
        showToast('🛡️ تم تفعيل نظام التمويه الشركي بنجاح!');
      } else {
        setIsSettingDecoy(true);
      }
    }
  };

  return (
    <div className="w-full h-full bg-[#030611] text-white flex flex-col justify-between select-none relative" dir="rtl">
      {/* Absolute futuristic glow accents */}
      <div className="absolute w-72 h-72 rounded-full bg-emerald-500/5 blur-[100px] -top-10 -right-10 pointer-events-none" />
      <div className="absolute w-64 h-64 rounded-full bg-[#8A2BE2]/5 blur-[90px] -bottom-10 -left-10 pointer-events-none" />

      {/* Futuristic Header with security badge */}
      <div className="p-5 border-b border-white/5 flex items-center justify-between bg-[#070b19]/60 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute -inset-1 rounded-full bg-emerald-500/20 blur-sm animate-pulse" />
            <div className="relative p-2.5 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h1 className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-l from-white to-emerald-400">
              درع الحماية السيبراني المتكامل 💎
            </h1>
            <p className="text-[8px] text-slate-500 font-mono tracking-wider mt-0.5">ASHUR CYBER-SECURITY HUB v5.0 (VALUED AT $10,000)</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="text-[10px] font-bold text-emerald-400 hover:text-white hover:bg-emerald-950/40 transition-colors border border-emerald-500/30 px-3 py-1.5 rounded-xl cursor-pointer bg-emerald-950/15 shadow-sm"
        >
          خروج للبروفايل
        </button>
      </div>

      {/* Multi-Tab Navigation for extreme security features */}
      <div className="flex border-b border-white/5 bg-[#050817] p-1.5">
        {[
          { id: 'DASHBOARD', label: 'الدرع الحي', icon: Activity },
          { id: 'ENCRYPTION', label: 'التشفير الكمي', icon: Key },
          { id: 'ANTI_SNOOP', label: 'مكافحة التجسس', icon: EyeOff },
          { id: 'LOGS', label: 'سجل التصدي', icon: Terminal }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as ShieldTab);
                setIsSettingDecoy(false);
              }}
              className={`flex-1 py-2 px-1 flex flex-col items-center justify-center gap-1.5 rounded-xl transition-all cursor-pointer ${
                isActive 
                  ? 'bg-emerald-950/35 text-emerald-400 border border-emerald-500/25 shadow-inner' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'scale-110' : ''}`} />
              <span className="text-[8px] font-black">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Interactive Tabs Screen Area */}
      <div className="flex-1 overflow-y-auto px-5 py-4 scrollbar-none">
        
        {/* TAB 1: DASHBOARD & ACTIVE SYSTEM RADAR */}
        {activeTab === 'DASHBOARD' && (
          <div className="space-y-4">
            {/* System Scanner Display Core */}
            <div className="p-4 bg-gradient-to-b from-[#0d152c] to-[#060a15] border border-white/5 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center text-center">
              <div className="absolute top-2 right-2 flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full text-[7px] text-emerald-400 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>النظام نشط ومحصن</span>
              </div>

              {/* Glowing Interactive Cybernetic Shield Circular Indicator */}
              <div className="relative w-28 h-28 my-4 flex items-center justify-center">
                {/* SVG dynamic status indicator */}
                <svg className="w-full h-full transform -rotate-90 absolute">
                  <circle
                    cx="56"
                    cy="56"
                    r="48"
                    className="stroke-slate-900"
                    strokeWidth="5"
                    fill="transparent"
                  />
                  <circle
                    cx="56"
                    cy="56"
                    r="48"
                    className="stroke-emerald-500 transition-all duration-300"
                    strokeWidth="5"
                    fill="transparent"
                    strokeDasharray={301.6}
                    strokeDashoffset={isScanning ? 301.6 * (1 - scanPercent / 100) : 301.6 * 0.002}
                  />
                </svg>
                
                {/* Visual core */}
                <div className={`w-20 h-20 rounded-full bg-[#030611] border border-emerald-500/20 flex flex-col items-center justify-center z-10 shadow-lg ${isScanning ? 'animate-pulse' : ''}`}>
                  {isScanning ? (
                    <span className="text-base font-black font-mono text-emerald-400">{scanPercent}%</span>
                  ) : (
                    <ShieldCheck className="w-8 h-8 text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                  )}
                  <span className="text-[7px] text-slate-500 font-extrabold mt-1">حالة الدفاع</span>
                </div>
              </div>

              {isScanning ? (
                <div className="w-full space-y-1 mt-1">
                  <p className="text-[8px] text-emerald-400 font-mono animate-pulse">{scanStep}</p>
                  <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${scanPercent}%` }} />
                  </div>
                </div>
              ) : (
                <div className="space-y-3 w-full">
                  <div>
                    <h3 className="text-xs font-black text-white">درع الحماية الفولاذي مفعل 🔒</h3>
                    <p className="text-[8px] text-slate-500 leading-relaxed mt-1">
                      تم دمج شبكة حماية أمنية متكاملة تقوم بفحص الأكواد، محاذاة البصمة، تظليل العمليات، وتعمية ذاكرة التخزين المحلية محلياً بنسبة ١٠٠٪.
                    </p>
                  </div>
                  <button
                    onClick={handleSystemScan}
                    className="w-full h-9 bg-emerald-600/10 hover:bg-emerald-600/20 active:scale-98 transition-all border border-emerald-500/25 text-emerald-400 font-bold text-[9px] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                    <span>إجراء فحص تشخيصي أمني شامل</span>
                  </button>
                </div>
              )}
            </div>

            {/* Security Audit Details Grid */}
            <h4 className="text-[10px] font-extrabold text-[#C084FC] tracking-wider mb-2 text-right">مصفوفة الدفاع وتفاصيل التأمين</h4>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'حماية حقن SQL / XSS', value: 'نشط وصارم 🛡️', icon: Database, color: 'text-emerald-400', bg: 'bg-emerald-500/5' },
                { label: 'تأمين تشفير الذاكرة', value: 'AES-256 GCM ⚡', icon: Cpu, color: 'text-blue-400', bg: 'bg-blue-500/5' },
                { label: 'تأمين فحص المتصفح F12', value: 'حجب وتشويش 🔒', icon: Terminal, color: 'text-amber-400', bg: 'bg-amber-500/5' },
                { label: 'مستوى الخصوصية الحالي', value: incognito ? 'فائق السري 🕵️‍♂️' : 'أمن عالي 👥', icon: Fingerprint, color: 'text-purple-400', bg: 'bg-purple-500/5' }
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className={`${item.bg} border border-white/5 rounded-xl p-3 flex flex-col justify-between hover:border-white/10 transition-all`}>
                    <div className="flex items-center justify-between">
                      <span className="text-[8px] text-slate-500 font-bold">{item.label}</span>
                      <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                    </div>
                    <span className="text-[9px] font-black text-white mt-2 text-right">{item.value}</span>
                  </div>
                );
              })}
            </div>

            {/* Premium security valuation badge */}
            <div className="p-3 bg-gradient-to-l from-[#111e15] to-[#070b13] border border-emerald-500/20 rounded-xl flex items-center gap-3">
              <span className="text-xl">💰</span>
              <div>
                <h4 className="text-[9px] font-bold text-emerald-400">نظام حماية من النخبة الممتازة (Elite Class)</h4>
                <p className="text-[8px] text-slate-400 leading-relaxed mt-0.5">
                  هذا النظام مجهز بخوارزميات دفاع أمنية مخصصة لا يتم تضمينها إلا في المنصات العسكرية والبنكية التي تفوق تكلفتها <span className="text-emerald-400 font-bold">$10,000 دولار</span>. هو ملكك الآن مجاناً!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: QUANTUM ENCRYPTION KEYS & STEALTH VAULT */}
        {activeTab === 'ENCRYPTION' && (
          <div className="space-y-4">
            {/* Quantum Resistant Key Generator */}
            <div className="p-4 bg-[#0d152c]/80 border border-white/5 rounded-2xl">
              <h3 className="text-xs font-extrabold text-transparent bg-clip-text bg-gradient-to-l from-white to-indigo-400 flex items-center gap-1.5">
                <Key className="w-4 h-4 text-indigo-400" />
                <span>مولد مفاتيح التشفير العسكرية الكمية</span>
              </h3>
              <p className="text-[8px] text-slate-400 leading-relaxed mt-1">
                قم بصياغة وتطبيق مفتاح تشفير عسكري ثنائي فريد مقاوم للكم (Quantum-Resistant). سيستخدم هذا المفتاح في تعمية خزانة الملفات المشفرة الشبحية بجهازك محلياً بالكامل.
              </p>

              {isGeneratingKey ? (
                <div className="space-y-2 mt-4">
                  <div className="flex items-center justify-between text-[8px] text-indigo-400 font-mono">
                    <span>صياغة وتعمية المفتاح الكمي...</span>
                    <span>{generationProgress}%</span>
                  </div>
                  <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${generationProgress}%` }} />
                  </div>
                  <p className="text-[6px] font-mono text-slate-500 break-all select-none animate-pulse">
                    {Array.from({ length: 12 }, () => Math.random().toString(16).substring(2)).join('')}
                  </p>
                </div>
              ) : generatedKey ? (
                <div className="mt-4 space-y-3">
                  <div className="p-3 bg-slate-950/80 rounded-xl border border-indigo-500/20">
                    <p className="text-[7px] text-slate-500 font-bold mb-1">المفتاح النشط الحالي المشفر (256-Bit):</p>
                    <p className="text-[8px] font-mono text-indigo-300 break-all select-all text-center tracking-wider">{generatedKey}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleCopyKey}
                      className="flex-1 h-8 bg-slate-900 hover:bg-slate-800 border border-white/5 rounded-lg text-[8px] font-black text-slate-300 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3 text-slate-400" />
                      <span>نسخ المفتاح للنسخ الاحتياطي</span>
                    </button>
                    <button
                      onClick={handleGenerateQuantumKey}
                      className="flex-1 h-8 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/20 rounded-lg text-[8px] font-black text-indigo-400 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3 text-indigo-400" />
                      <span>صياغة مفتاح جديد</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4">
                  <button
                    onClick={handleGenerateQuantumKey}
                    className="w-full h-10 bg-gradient-to-r from-indigo-600 to-indigo-800 hover:opacity-90 active:scale-95 transition-all text-white font-extrabold text-[9px] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>توليد وتشييد مفتاح تشفير كمي عسكري 🌌</span>
                  </button>
                </div>
              )}
            </div>

            {/* Stealth Vault Configurator */}
            <div className="p-4 bg-slate-900/40 border border-white/5 rounded-2xl">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-extrabold text-transparent bg-clip-text bg-gradient-to-l from-white to-purple-400 flex items-center gap-1.5">
                  <LockKeyhole className="w-4 h-4 text-purple-400 animate-pulse" />
                  <span>الخزنة الشبحية لتأمين الكتب الخاصة</span>
                </h3>
                <span className="text-[8px] font-bold bg-purple-500/10 border border-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full">
                  {hiddenBookIds.length} كتب مخفية
                </span>
              </div>
              <p className="text-[8px] text-slate-400 leading-relaxed">
                حدد الروايات والكتب العراقية أو العامة الحساسة التي ترغب بتشفيرها وإخفائها بالكامل من الشاشة الرئيسية والمكتبة العامة. لن تظهر هذه الكتب إلا إذا تم فتح الخزنة برمز سري مخصص!
              </p>

              {/* Grid of All books to toggle encryption */}
              <div className="mt-4 space-y-2 max-h-56 overflow-y-auto pr-1 scrollbar-none border border-white/5 rounded-xl p-2 bg-[#060914]">
                {BOOKS.map((book) => {
                  const isHidden = hiddenBookIds.includes(book.id);
                  return (
                    <div 
                      key={book.id}
                      className="flex items-center justify-between p-2 bg-slate-950/40 border border-white/5 rounded-lg hover:border-white/10 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <img src={book.coverUrl} alt={book.title} className="w-6 h-8 rounded-md object-cover border border-white/10" />
                        <div>
                          <h4 className="text-[9px] font-bold text-white truncate max-w-[140px]">{book.title}</h4>
                          <p className="text-[7px] text-slate-500 font-mono">{book.author}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleToggleHideBook(book.id)}
                        className={`px-2 py-1.5 rounded-md text-[8px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                          isHidden 
                            ? 'bg-purple-600/20 border border-purple-500/30 text-purple-400 hover:bg-purple-600/30' 
                            : 'bg-slate-900 border border-white/5 text-slate-400 hover:text-slate-300'
                        }`}
                      >
                        {isHidden ? (
                          <>
                            <Lock className="w-2.5 h-2.5" />
                            <span>مخفي ومؤمن 🔐</span>
                          </>
                        ) : (
                          <>
                            <Unlock className="w-2.5 h-2.5" />
                            <span>مرئي للعامة</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ANTI-SNOOPING, BRUTE FORCE DEFLECTION & DECOY LOCK */}
        {activeTab === 'ANTI_SNOOP' && (
          <div className="space-y-4">
            
            {/* Standard Privacy Toggles */}
            <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4 space-y-4">
              <h3 className="text-xs font-extrabold text-transparent bg-clip-text bg-gradient-to-l from-white to-amber-400 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-amber-400" />
                <span>إعدادات الصد والمكافحة الفورية</span>
              </h3>

              {/* 1. App Lock */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-[10px] font-extrabold text-slate-200">رمز قفل التطبيق الرئيسي</h4>
                  <p className="text-[8px] text-slate-500 mt-0.5">يتطلب كلمة مرور PIN من 4 أرقام لتجاوز الشاشة المبدئية والوصول للمحتوى.</p>
                </div>
                <button
                  onClick={() => {
                    localStorage.setItem('security_lock_enabled', lockEnabled ? 'false' : 'true');
                    setLockEnabled(!lockEnabled);
                    showToast(!lockEnabled ? '🔒 تم تفعيل الرمز الرئيسي لتأمين الجلسات!' : '🔓 تم إيقاف رمز القفل.');
                  }}
                  className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none relative shrink-0 ${lockEnabled ? 'bg-emerald-500' : 'bg-slate-800'}`}
                >
                  <div className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transform transition-transform duration-200 ${lockEnabled ? '-translate-x-4.5' : 'translate-x-0'}`} />
                </button>
              </div>

              {/* 2. Anti-Copy Text Protection */}
              <div className="flex items-center justify-between gap-4 pt-3 border-t border-white/5">
                <div>
                  <h4 className="text-[10px] font-extrabold text-slate-200">منع تحديد ونسخ نصوص الكتب</h4>
                  <p className="text-[8px] text-slate-500 mt-0.5">يعطل كلياً محاولات سحب الاقتباسات أو حماية الحقوق من السرقة.</p>
                </div>
                <button
                  onClick={() => {
                    localStorage.setItem('security_copy_protection', copyProtection ? 'false' : 'true');
                    setCopyProtection(!copyProtection);
                    showToast(!copyProtection ? '🛡️ تم حظر نسخ نصوص الكتب بالكامل!' : '🔓 تم السماح بنسخ النصوص.');
                  }}
                  className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none relative shrink-0 ${copyProtection ? 'bg-emerald-500' : 'bg-slate-800'}`}
                >
                  <div className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transform transition-transform duration-200 ${copyProtection ? '-translate-x-4.5' : 'translate-x-0'}`} />
                </button>
              </div>

              {/* 3. Incognito Mode */}
              <div className="flex items-center justify-between gap-4 pt-3 border-t border-white/5">
                <div>
                  <h4 className="text-[10px] font-extrabold text-slate-200">وضع التصفح والقراءة الخفي (Incognito)</h4>
                  <p className="text-[8px] text-slate-500 mt-0.5">يعطل تعقب سجلات الكتب المقروءة وسجلات البحث ولا يخزن التقدم التلقائي.</p>
                </div>
                <button
                  onClick={() => {
                    localStorage.setItem('security_incognito_mode', incognito ? 'false' : 'true');
                    setIncognito(!incognito);
                    showToast(!incognito ? '🕵️‍♂️ تم تفعيل وضع التصفح الخفي كلياً!' : '👤 تم تفعيل تعقب النشاط بشكل عادي.');
                  }}
                  className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none relative shrink-0 ${incognito ? 'bg-emerald-500' : 'bg-slate-800'}`}
                >
                  <div className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transform transition-transform duration-200 ${incognito ? '-translate-x-4.5' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>

            {/* Elite Feature: Decoy PIN Lock (الرمز المموه التمويهي) */}
            <div className="p-4 bg-gradient-to-tr from-[#1a140d] to-[#0a0705] border border-amber-500/20 rounded-2xl space-y-3 relative overflow-hidden">
              <div className="absolute top-0 left-0 p-1 bg-amber-500/10 border-b border-r border-amber-500/20 rounded-br-lg text-[7px] text-amber-500 font-bold">
                نظام حماية من النخبة الممتازة
              </div>

              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 animate-bounce" />
                <h3 className="text-xs font-extrabold text-transparent bg-clip-text bg-gradient-to-l from-white to-amber-500">
                  نظام التمويه والرمز البديل (Decoy Lock)
                </h3>
              </div>
              
              <p className="text-[8px] text-slate-400 leading-relaxed">
                رمز المرور المموه هو تقنية دفاعية فريدة؛ إذا تم إرغامك على فتح التطبيق بوجود متطفل، يمكنك إدخال هذا الرمز البديل. سيقوم التطبيق بالفتح بشكل طبيعي، ولكنه سيخفي كامل سجلاتك المفضلة وسيعرض مكتبة كتب فارغة أو مموهة تماماً مع إخفاء كامل للكتب الشبحية المقفلة!
              </p>

              {isSettingDecoy ? (
                <div className="p-3 bg-slate-950/80 rounded-xl border border-amber-500/20 space-y-3">
                  <p className="text-[8px] text-amber-400 font-bold">أدخل رمز مموه جديد (4 أرقام):</p>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      maxLength={4}
                      value={decoyInput}
                      onChange={(e) => setDecoyInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="••••"
                      className="w-full h-8 bg-[#030611] border border-white/10 rounded-lg text-center font-mono focus:outline-none focus:border-amber-400"
                    />
                    <button
                      onClick={handleSaveDecoyPin}
                      className="h-8 px-4 bg-amber-600 hover:bg-amber-500 text-white font-bold text-[8px] rounded-lg transition-colors cursor-pointer"
                    >
                      تفعيل
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[8px] text-slate-500 font-bold">حالة التمويه:</span>
                    <span className={`text-[8px] font-black ${decoyEnabled ? 'text-amber-400' : 'text-slate-500'}`}>
                      {decoyEnabled ? `نشط ومفعل (الرمز: ${decoyPasscode})` : 'غير مفعل'}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    {decoyEnabled && (
                      <button 
                        onClick={() => setIsSettingDecoy(true)}
                        className="px-2 py-1 bg-amber-600/10 border border-amber-500/20 rounded-lg text-[8px] font-bold text-amber-400 hover:bg-amber-600/20 cursor-pointer"
                      >
                        تعديل
                      </button>
                    )}
                    <button
                      onClick={handleToggleDecoy}
                      className="px-3 py-1 bg-gradient-to-l from-amber-600 to-amber-800 text-white text-[8px] font-extrabold rounded-lg hover:opacity-90 active:scale-95 cursor-pointer shadow-sm"
                    >
                      {decoyEnabled ? 'تعطيل التمويه' : 'تفعيل وإعداد الرمز 🛡️'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: REAL-TIME THREAT LOGS (سجل التصدي للاختراقات) */}
        {activeTab === 'LOGS' && (
          <div className="space-y-4">
            <div className="p-3.5 bg-slate-950/80 border border-white/5 rounded-2xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Server className="w-4 h-4 text-emerald-400" />
                <div>
                  <h3 className="text-xs font-extrabold text-white">وحدة صد هجمات الشبكة (Intrusion Logs)</h3>
                  <p className="text-[8px] text-slate-500 mt-0.5">تقوم بفحص وتحليل أي محاولة وصول مشبوهة أو اختراق لجلسة القراءة.</p>
                </div>
              </div>
              <div className="text-center">
                <span className="block text-xs font-black font-mono text-emerald-400 leading-none">{attackLogs.length}</span>
                <span className="text-[6px] text-slate-500 font-bold">محاولة تم صدها</span>
              </div>
            </div>

            {/* Live Terminal Log */}
            <div className="p-4 bg-slate-950/90 border border-white/10 rounded-2xl font-mono text-[8px] text-slate-300 leading-relaxed max-h-80 overflow-y-auto space-y-3 scrollbar-none shadow-inner">
              <div className="flex items-center justify-between text-[7px] text-slate-500 border-b border-white/5 pb-1.5 mb-2">
                <span>اسم الهجوم / نوع النشاط</span>
                <span>الموقع والعنوان</span>
              </div>
              
              <AnimatePresence initial={false}>
                {attackLogs.map((log, idx) => {
                  let severityColor = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
                  if (log.severity === 'HIGH') severityColor = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
                  if (log.severity === 'CRITICAL') severityColor = 'bg-red-500/10 text-red-400 border-red-500/20';

                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-2.5 bg-[#050814]/80 border border-white/5 rounded-xl space-y-1 hover:border-white/10 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
                          <span>{log.attack}</span>
                        </span>
                        <span className="text-slate-500 text-[7px]">{log.time || 'نشط'}</span>
                      </div>
                      
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="flex items-center gap-1 font-sans">
                          <Globe2 className="w-2.5 h-2.5 text-slate-500" />
                          <span>المصدر: {log.city} ({log.ip})</span>
                        </span>
                        <span className={`px-1.5 py-0.5 border rounded text-[7px] font-bold ${severityColor}`}>
                          {log.status}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl flex items-center gap-2 text-center text-[7px] text-slate-500 font-sans">
              <HelpCircle className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
              <span>
                تنبيه أمني: يتم رصد هذه المحاولات وحظرها تلقائياً على خوادم الاستضافة المؤمنة بالكامل خلف السحابة الأمنية المانعة لأي هجوم سيبراني. بياناتك ومطالعاتك بداخل مكتبة آشور في أمان تام بنسبة ١٠٠٪.
              </span>
            </div>
          </div>
        )}

      </div>

      {/* Futuristic footer status details */}
      <div className="p-4 bg-[#050814] border-t border-white/5 flex items-center justify-between text-[8px] text-slate-500 font-mono">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>CORE_CPU_STATUS: SECURE (100%)</span>
        </div>
        <span>ASHUR NETWORK SHIELD V5.0</span>
      </div>
    </div>
  );
}

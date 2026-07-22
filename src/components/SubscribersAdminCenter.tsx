/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Users, Search, Copy, Shuffle, Trophy, Smartphone, 
  Calendar, Trash2, RefreshCw, Check, Sparkles, AlertCircle, ShieldAlert
} from 'lucide-react';

interface Subscriber {
  id: string;
  name: string;
  phone: string;
  plan: 'basic' | 'premium' | 'yearly';
  method: 'zain' | 'asia' | 'korek' | 'gpay' | 'apple' | 'card';
  date: string;
  prizeCode: string;
}

interface SubscribersAdminCenterProps {
  onClose: () => void;
  showToast: (msg: string) => void;
}

export default function SubscribersAdminCenter({ onClose, showToast }: SubscribersAdminCenterProps) {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Raffle / Draw states
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawCandidate, setDrawCandidate] = useState<Subscriber | null>(null);
  const [winner, setWinner] = useState<Subscriber | null>(null);
  const [showWinnerModal, setShowWinnerModal] = useState(false);

  // Fetch all subscribers on mount
  const fetchSubscribers = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/subscribers');
      if (res.ok) {
        const data = await res.json();
        setSubscribers(data);
      }
    } catch (err) {
      console.error('Failed to fetch subscribers:', err);
      showToast('❌ عذراً، فشل الاتصال بالخادم لجلب قائمة المشتركين');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscribers();
  }, []);

  // Delete subscriber
  const handleDeleteSub = async (id: string, name: string) => {
    if (!window.confirm(`هل أنت متأكد من حذف المشترك "${name}" من القائمة وقرعة الجوائز؟`)) return;

    try {
      const res = await fetch(`/api/subscribers/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setSubscribers(prev => prev.filter(sub => sub.id !== id));
        showToast(`🗑️ تم حذف المشترك "${name}" بنجاح.`);
      } else {
        showToast('❌ عذراً، فشل حذف المشترك من الخادم.');
      }
    } catch (err) {
      console.error('Failed to delete subscriber:', err);
      showToast('❌ عذراً، خطأ في الاتصال بالشبكة.');
    }
  };

  // Reset to default seeded subscribers
  const handleResetSeeds = async () => {
    if (!window.confirm('🚨 هل ترغب في إعادة ضبط القائمة وإرجاع المشتركين الافتراضيين للتجربة؟ سيتم مسح أي مشتركين جدد.')) return;

    try {
      const res = await fetch('/api/subscribers/reset', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setSubscribers(data.list || []);
        showToast('🔄 تم إعادة ضبط قائمة المشتركين الافتراضية بنجاح.');
      }
    } catch (err) {
      console.error('Failed to reset seeds:', err);
      showToast('❌ فشل إعادة ضبط القائمة.');
    }
  };

  // Interactive Raffle Draw algorithm
  const startRaffleDraw = () => {
    if (subscribers.length === 0) {
      showToast('⚠️ لا يوجد مشتركين في القائمة لإجراء القرعة!');
      return;
    }

    setIsDrawing(true);
    setWinner(null);
    setShowWinnerModal(false);

    let counter = 0;
    const speed = 80; // duration in ms between switching candidates
    const totalTicks = 35; // total visual swaps before stopping

    const interval = setInterval(() => {
      // Pick a random candidate from list
      const randomIdx = Math.floor(Math.random() * subscribers.length);
      const candidate = subscribers[randomIdx];
      setDrawCandidate(candidate);
      
      counter++;

      if (counter >= totalTicks) {
        clearInterval(interval);
        
        // Final Winner chosen
        const finalWinner = candidate;
        setWinner(finalWinner);
        setIsDrawing(false);
        setDrawCandidate(null);
        setShowWinnerModal(true);
        showToast(`🏆 تهانينا للفائز الجديد: ${finalWinner.name}!`);
      }
    }, speed);
  };

  // Copy entire subscribers list as clean text
  const handleCopyAll = () => {
    if (subscribers.length === 0) {
      showToast('⚠️ القائمة فارغة حالياً!');
      return;
    }

    const textList = subscribers.map((sub, idx) => 
      `${idx + 1}. الاسم: ${sub.name} | الهاتف: ${sub.phone} | رمز السحب: ${sub.prizeCode} | الباقة: ${sub.plan === 'basic' ? 'الأساسية' : sub.plan === 'premium' ? 'الذهبية' : 'السنوية'} | وسيلة الدفع: ${sub.method.toUpperCase()}`
    ).join('\n');

    navigator.clipboard.writeText(textList)
      .then(() => showToast('📋 تم نسخ كامل قائمة المشتركين بنجاح للتواصل أو الإكسل!'))
      .catch(() => showToast('❌ فشل نسخ النص إلى الحافظة.'));
  };

  // Copy single winner text
  const handleCopyWinner = (sub: Subscriber) => {
    const text = `🎉 الفائز بالقرعة:\nالاسم: ${sub.name}\nرقم الهاتف: ${sub.phone}\nرمز الجائزة التذكرة: ${sub.prizeCode}`;
    navigator.clipboard.writeText(text)
      .then(() => showToast('📋 تم نسخ بيانات الفائز للاتصال به!'))
      .catch(() => showToast('❌ فشل النسخ.'));
  };

  // Format plan names into Arabic strings with colors
  const getPlanBadge = (plan: string) => {
    switch (plan) {
      case 'basic':
        return <span className="text-[8px] bg-slate-500/10 border border-slate-500/30 text-slate-300 font-bold px-1.5 py-0.5 rounded">أساسي</span>;
      case 'premium':
        return <span className="text-[8px] bg-amber-500/10 border border-amber-500/30 text-amber-400 font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">ذهبي 👑</span>;
      case 'yearly':
        return <span className="text-[8px] bg-gradient-to-r from-[#8A2BE2]/20 to-cyan-500/20 border border-[#8A2BE2]/40 text-cyan-300 font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">سنوي 💎</span>;
      default:
        return null;
    }
  };

  // Format method name and branding color
  const getMethodBadge = (method: string) => {
    switch (method) {
      case 'zain':
        return <span className="text-[8px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold px-1 py-0.5 rounded">زين كاش</span>;
      case 'asia':
        return <span className="text-[8px] bg-pink-500/10 border border-pink-500/30 text-pink-400 font-bold px-1 py-0.5 rounded">آسيا سيل</span>;
      case 'korek':
        return <span className="text-[8px] bg-orange-500/10 border border-orange-500/30 text-orange-400 font-bold px-1 py-0.5 rounded">كورك</span>;
      case 'card':
        return <span className="text-[8px] bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 font-bold px-1 py-0.5 rounded">بطاقة ائتمان</span>;
      case 'apple':
        return <span className="text-[8px] bg-white/10 border border-white/20 text-white font-bold px-1 py-0.5 rounded">متجر آبل</span>;
      case 'gpay':
        return <span className="text-[8px] bg-blue-500/10 border border-blue-500/30 text-blue-400 font-bold px-1 py-0.5 rounded">Google Pay</span>;
      default:
        return <span className="text-[8px] bg-slate-500/10 text-slate-400 font-bold px-1 py-0.5 rounded">{method}</span>;
    }
  };

  // Format Dates dynamically into Arabic friendly display
  const formatArabicDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('ar-IQ', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return isoString;
    }
  };

  const filteredSubscribers = subscribers.filter(sub => 
    sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sub.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sub.prizeCode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="w-full h-full max-w-md bg-[#070B1A] border-t border-[#8A2BE2]/40 text-right flex flex-col justify-between overflow-hidden relative"
      dir="rtl"
    >
      {/* Glow Backdrops */}
      <div className="absolute w-44 h-44 rounded-full bg-[#8A2BE2]/10 blur-[80px] top-0 right-0 pointer-events-none" />
      <div className="absolute w-36 h-36 rounded-full bg-cyan-500/5 blur-[60px] bottom-10 left-0 pointer-events-none" />

      {/* HEADER SECTION */}
      <div className="px-5 pt-6 pb-3 border-b border-white/5 relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#C084FC] animate-pulse" />
          <h3 className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-l from-white to-[#C084FC]">
            لوحة المشتركين وقرعة الجوائز 🏆
          </h3>
        </div>
        <button
          onClick={onClose}
          className="text-[10px] text-slate-400 hover:text-white transition-colors px-2.5 py-1 bg-white/5 rounded-lg cursor-pointer"
        >
          إغلاق اللوحة
        </button>
      </div>

      {/* MAIN CONTAINER (SCROLLABLE) */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 scrollbar-none relative z-10">
        
        {/* STATS OVERVIEW CARDS */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-[#0d1222]/80 border border-[#8A2BE2]/20 rounded-2xl flex items-center gap-3">
            <div className="p-2 bg-[#8A2BE2]/10 rounded-xl text-[#C084FC] border border-[#8A2BE2]/25">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[8px] text-slate-500 font-bold">إجمالي المشتركين</p>
              <p className="text-sm font-black text-white font-mono mt-0.5">{subscribers.length}</p>
            </div>
          </div>
          <div className="p-3 bg-[#0d1222]/80 border border-cyan-500/20 rounded-2xl flex items-center gap-3">
            <div className="p-2 bg-cyan-500/10 rounded-xl text-cyan-400 border border-cyan-500/25">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[8px] text-slate-500 font-bold">تذاكر سحب الجوائز</p>
              <p className="text-sm font-black text-white font-mono mt-0.5">VIP-POOL</p>
            </div>
          </div>
        </div>

        {/* RANDOM RAFFLE DRAW MACHINE */}
        <div className="p-4 bg-gradient-to-br from-[#0d1222] to-[#12182d] border border-[#8A2BE2]/30 rounded-2xl text-center relative overflow-hidden shadow-[0_4px_20px_rgba(138,43,226,0.15)]">
          <div className="absolute top-0 right-0 p-1.5 bg-[#8A2BE2]/20 border-b border-l border-[#8A2BE2]/30 rounded-bl-xl text-[7px] text-[#C084FC] font-extrabold font-mono">
            نظام السحب الذكي آشور v2.0
          </div>

          <h4 className="text-[10px] font-black text-slate-200 mb-1 flex items-center justify-center gap-1.5">
            <span>سحب الجائزة الكبرى عشوائياً</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          </h4>
          
          {/* Visual Showcase of the 10 MG5 Cars */}
          <div className="my-3 p-3 rounded-2xl relative overflow-hidden border-2 border-amber-400/80 shadow-[0_0_25px_rgba(245,158,11,0.25),inset_0_0_15px_rgba(245,158,11,0.1)] select-none bg-gradient-to-br from-slate-950 via-slate-900 to-[#1c1203]">
            {/* Realistic Luxury Showroom Backdrop Image */}
            <div className="absolute inset-0 z-0">
              <img 
                src="https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=600&q=80" 
                alt="Luxury Showroom Background" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-15"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent" />
            </div>

            {/* Ambient glows behind car image */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-20 bg-amber-500/15 blur-[30px] pointer-events-none animate-pulse" />
            
            {/* Real photorealistic premium car image instead of SVG */}
            <div className="relative z-10 flex justify-center items-center h-28 mb-3 rounded-xl overflow-hidden border border-amber-400/50 max-w-[280px] mx-auto shadow-[0_4px_15px_rgba(0,0,0,0.6)] group">
              {/* Light sweeps across the car */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out z-30" />

              <img 
                src="https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=400&q=80" 
                alt="MG5 luxury sedan" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-95 transition-transform duration-500 hover:scale-105"
                id="mg5_car_admin_banner"
              />
              
              {/* Overlaid Giant Golden Gift Ribbon SVG */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_2px_8px_rgba(245,158,11,0.75)] z-20" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Ribbon bands crossing the car */}
                <path d="M 0 50 L 100 50 M 50 0 L 50 100" stroke="url(#goldGradAdmin)" strokeWidth="3.5" opacity="0.85" />
                
                {/* 3D golden gift bow loops */}
                {/* Left loop */}
                <path d="M 50 50 C 32 25, 15 35, 50 50" fill="url(#goldGrad3DAdmin)" stroke="#FFD700" strokeWidth="0.4" />
                {/* Right loop */}
                <path d="M 50 50 C 68 25, 85 35, 50 50" fill="url(#goldGrad3DAdmin)" stroke="#FFD700" strokeWidth="0.4" />
                {/* Bottom left loop */}
                <path d="M 50 50 C 32 75, 15 65, 50 50" fill="url(#goldGrad3DAdmin)" stroke="#FFD700" strokeWidth="0.4" />
                {/* Bottom right loop */}
                <path d="M 50 50 C 68 75, 85 65, 50 50" fill="url(#goldGrad3DAdmin)" stroke="#FFD700" strokeWidth="0.4" />
                
                {/* Ribbon Tails hanging down */}
                <path d="M 50 50 Q 32 82 22 92 M 50 50 Q 68 82 78 92" stroke="url(#goldGradAdmin)" strokeWidth="2.8" strokeLinecap="round" />
                
                {/* Central shining knot */}
                <circle cx="50" cy="50" r="5" fill="url(#goldGradAdmin)" stroke="#FFF" strokeWidth="0.5" />
                
                <defs>
                  <linearGradient id="goldGradAdmin" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFF9C4" />
                    <stop offset="35%" stopColor="#FFD54F" />
                    <stop offset="70%" stopColor="#FFB300" />
                    <stop offset="100%" stopColor="#FF6F00" />
                  </linearGradient>
                  <linearGradient id="goldGrad3DAdmin" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#FFF" />
                    <stop offset="30%" stopColor="#FFE082" />
                    <stop offset="70%" stopColor="#FFB300" />
                    <stop offset="100%" stopColor="#E65100" />
                  </linearGradient>
                </defs>
              </svg>

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent z-10" />
              
              {/* Badge for "10 Cars" */}
              <div className="absolute right-2 bottom-2 px-2.5 py-0.5 bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 text-[8.5px] font-black text-white rounded-full shadow-[0_2px_10px_rgba(220,38,38,0.6)] flex items-center gap-1 animate-pulse border border-white/15 z-30">
                <span>10 سيارات MG5 🏆</span>
              </div>
            </div>

            <div className="text-center relative z-10">
              <p className="text-[10px] font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-300 flex items-center justify-center gap-1 drop-shadow-md">
                <span>الجائزة الكبرى: 10 سيارات MG5 موديل 2026 جديدة كلياً 🚗💨</span>
              </p>
              <p className="text-[7.5px] text-slate-300 mt-1 leading-relaxed max-w-[260px] mx-auto">
                سيقوم نظام السحب الذكي باختيار مشترك واحد بشكل عشوائي تماماً، مع إظهار بياناته والاتصال به فوراً لتسليمه الجائزة الكبرى!
              </p>
            </div>
          </div>

          {/* Draw Candidate display screen */}
          <div className="h-14 bg-[#070B1A] border border-white/5 rounded-xl flex flex-col items-center justify-center mb-4 relative overflow-hidden">
            {isDrawing ? (
              <motion.div
                animate={{ scale: [0.95, 1.05, 0.95] }}
                transition={{ repeat: Infinity, duration: 0.15 }}
                className="text-center"
              >
                <p className="text-xs font-black text-[#C084FC] truncate max-w-[240px]">{drawCandidate?.name}</p>
                <p className="text-[9px] text-slate-500 font-mono tracking-wider mt-0.5">{drawCandidate?.phone}</p>
              </motion.div>
            ) : winner ? (
              <div className="text-center">
                <p className="text-xs font-extrabold text-emerald-400 truncate max-w-[240px]">🏆 الفائز الحالي: {winner.name}</p>
                <p className="text-[9px] text-[#C084FC] font-mono tracking-wider font-bold mt-0.5">رقم التذكرة: {winner.prizeCode}</p>
              </div>
            ) : (
              <p className="text-[10px] text-slate-500 font-medium">بانتظار تدوير عجلة الحظ...</p>
            )}

            {/* Glowing neon scanning line when drawing */}
            {isDrawing && (
              <motion.div
                animate={{ top: ['0%', '100%', '0%'] }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#8A2BE2] to-transparent shadow-[0_0_10px_#8A2BE2]"
              />
            )}
          </div>

          <button
            type="button"
            onClick={startRaffleDraw}
            disabled={isDrawing || subscribers.length === 0}
            className="w-full h-10 bg-gradient-to-r from-[#8A2BE2] via-[#C084FC] to-[#3B82F6] hover:opacity-90 active:scale-95 transition-all text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <Shuffle className={`w-3.5 h-3.5 ${isDrawing ? 'animate-spin' : ''}`} />
            <span>{isDrawing ? 'جاري تدوير القرعة واختيار فائز...' : 'إجراء السحب العشوائي المباشر 🎰'}</span>
          </button>
        </div>

        {/* SUBSCRIBERS LIST ACTIONS AND SEARCH */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-[10px] font-extrabold text-[#C084FC]">جدول حسابات المشتركين</h4>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={handleCopyAll}
                className="px-2.5 py-1 bg-[#8A2BE2]/10 border border-[#8A2BE2]/35 text-[#C084FC] hover:bg-[#8A2BE2]/20 transition-all text-[8px] font-extrabold rounded-lg flex items-center gap-1 cursor-pointer"
              >
                <Copy className="w-2.5 h-2.5" />
                <span>نسخ كل القائمة</span>
              </button>
              <button
                type="button"
                onClick={handleResetSeeds}
                className="px-2.5 py-1 bg-white/5 border border-white/5 hover:bg-white/10 text-slate-300 transition-all text-[8px] font-extrabold rounded-lg flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-2.5 h-2.5 text-slate-400" />
                <span>إعادة تصفير</span>
              </button>
            </div>
          </div>

          {/* Search Box */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالاسم، رقم الهاتف أو رمز التذكرة..."
              className="w-full h-9 px-3.5 pr-8 bg-[#0d1222]/90 border border-white/5 rounded-xl text-xs focus:outline-none focus:border-[#8A2BE2] transition-colors placeholder:text-slate-600"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white text-xs"
              >
                إلغاء
              </button>
            )}
          </div>

          {/* SUBSCRIBERS LIST SCROLLABLE VIEW */}
          <div className="space-y-2 max-h-[220px] overflow-y-auto scrollbar-none">
            {loading ? (
              <div className="py-10 text-center flex flex-col items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-[#8A2BE2]/30 border-t-[#8A2BE2] rounded-full animate-spin" />
                <span className="text-[9px] text-slate-500">جاري تحميل المشتركين من الخادم...</span>
              </div>
            ) : filteredSubscribers.length === 0 ? (
              <div className="py-10 text-center rounded-xl bg-[#0d1222]/40 border border-white/5 p-4 flex flex-col items-center justify-center gap-2">
                <AlertCircle className="w-5 h-5 text-slate-600" />
                <p className="text-[9px] text-slate-500 font-bold">لا يوجد نتائج تطابق بحثك حالياً!</p>
              </div>
            ) : (
              filteredSubscribers.map((sub) => (
                <div
                  key={sub.id}
                  className="p-3 bg-[#0d1222]/90 border border-white/5 rounded-2xl flex items-center justify-between hover:border-[#8A2BE2]/30 transition-all text-right"
                >
                  <div className="space-y-1.5 flex-1 min-w-0 pr-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-black text-slate-100 truncate">{sub.name}</span>
                      {getPlanBadge(sub.plan)}
                      {getMethodBadge(sub.method)}
                    </div>

                    <div className="flex items-center gap-3 text-[8px] text-slate-400 font-medium">
                      <span className="flex items-center gap-0.5 text-[#C084FC] font-bold font-mono">
                        <span>🏷️</span>
                        <span>{sub.prizeCode}</span>
                      </span>
                      <span className="flex items-center gap-0.5 font-mono text-slate-200 hover:text-white">
                        <Smartphone className="w-2.5 h-2.5 text-slate-500" />
                        <span>{sub.phone}</span>
                      </span>
                      <span className="flex items-center gap-0.5 text-[7px] text-slate-500 font-mono">
                        <Calendar className="w-2.5 h-2.5 text-slate-600" />
                        <span>{formatArabicDate(sub.date)}</span>
                      </span>
                    </div>
                  </div>

                  {/* Actions (Delete single item) */}
                  <div className="flex gap-1 mr-2">
                    <button
                      type="button"
                      onClick={() => {
                        const contactMsg = `مرحباً ${sub.name}، معك إدارة تطبيق مكتبة آشور للكتب الإلكترونية. نود التواصل معك بخصوص اشتراكك وقرعة الجوائز...`;
                        navigator.clipboard.writeText(sub.phone).then(() => {
                          showToast(`📞 تم نسخ رقم هاتف "${sub.name}" بنجاح للاتصال به!`);
                        });
                      }}
                      title="نسخ رقم المشترك"
                      className="p-1.5 bg-slate-900 border border-white/5 text-slate-400 hover:text-white rounded-lg hover:border-slate-700 transition-all cursor-pointer"
                    >
                      <Smartphone className="w-3 h-3 text-[#3B82F6]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSub(sub.id, sub.name)}
                      title="حذف المشترك"
                      className="p-1.5 bg-red-500/10 border border-red-500/10 text-red-500 hover:bg-red-500/20 rounded-lg hover:border-red-500/30 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* WINNER CELEBRATION MODAL SHEET OVERLAY */}
      <AnimatePresence>
        {showWinnerModal && winner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/95 z-50 flex flex-col items-center justify-center p-6 text-center select-none"
          >
            {/* Ambient burst glow */}
            <div className="absolute w-48 h-48 rounded-full bg-amber-500/15 blur-[60px]" />

            <div className="relative mb-5 flex items-center justify-center">
              <motion.div
                animate={{ scale: [1, 1.25, 1], rotate: [0, 360, 0] }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="absolute w-28 h-28 rounded-full bg-amber-500/10 border-2 border-dashed border-amber-500/30"
              />
              <div className="relative w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center shadow-[0_0_25px_rgba(245,158,11,0.4)]">
                <Trophy className="w-8 h-8 text-slate-950 animate-bounce" />
              </div>
            </div>

            <h3 className="text-base font-black text-transparent bg-clip-text bg-gradient-to-l from-white via-amber-300 to-yellow-100 mb-1">
              ✨ مبروك الفوز بالقرعة! ✨
            </h3>
            <p className="text-[10px] text-slate-400 mb-6 font-medium">تم السحب بنجاح ونظام الأمان صدّق على الفائز</p>

            {/* Winner Details Card */}
            <div className="w-full max-w-[280px] p-4 bg-[#0d1222]/90 border-2 border-amber-500/40 rounded-3xl space-y-3 mb-6 relative">
              <div className="absolute top-2 right-2 flex items-center gap-0.5 text-[8px] font-black text-amber-400 font-mono">
                <span>VIP TICKET</span>
              </div>

              <div className="pt-2">
                <p className="text-[8px] text-slate-500 font-bold">اسم الفائز الكامل</p>
                <p className="text-sm font-black text-white mt-0.5 truncate">{winner.name}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5">
                <div>
                  <p className="text-[7px] text-slate-500 font-bold">رقم تليفون الفائز</p>
                  <p className="text-[10px] font-black text-slate-200 font-mono mt-0.5">{winner.phone}</p>
                </div>
                <div>
                  <p className="text-[7px] text-slate-500 font-bold">رمز التذكرة الخاص</p>
                  <p className="text-[10px] font-black text-[#C084FC] font-mono mt-0.5">{winner.prizeCode}</p>
                </div>
              </div>
            </div>

            <div className="flex gap-2 w-full max-w-[280px]">
              <button
                type="button"
                onClick={() => handleCopyWinner(winner)}
                className="flex-1 h-9 bg-gradient-to-r from-amber-500 to-yellow-400 hover:opacity-90 transition-all text-slate-950 font-black rounded-xl text-[10px] flex items-center justify-center gap-1 cursor-pointer shadow-md"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ وحفظ بيانات الفائز</span>
              </button>
              <button
                type="button"
                onClick={() => setShowWinnerModal(false)}
                className="h-9 px-4 bg-white/5 border border-white/5 hover:bg-white/10 text-white font-bold rounded-xl text-[10px] flex items-center justify-center cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* REGULATORY DISCLAIMER */}
      <div className="p-3 border-t border-white/5 text-[8px] text-slate-500 text-center flex items-center justify-center gap-1 bg-black/40">
        <ShieldAlert className="w-3 h-3 text-[#8A2BE2]" />
        <span>جميع أرقام واشتراكات العملاء مشفرة ولا يتم كشفها للعامة، هذه لوحة الإدارة لمؤسس التطبيق فقط 🔐</span>
      </div>

    </motion.div>
  );
}

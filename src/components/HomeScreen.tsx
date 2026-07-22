/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Search, Bell, Menu, Star, Bookmark, Sparkles, BookOpen, History, Atom, 
  Brain, Compass, Smile, ChevronLeft, Heart, TrendingUp, PenTool, Flame, Glasses, Mic, MicOff, Music, Download, Upload, Trophy
} from 'lucide-react';
import { Book, Category, ScreenType } from '../types';
import { CATEGORIES, BOOKS } from '../books';
import { BookCover } from './BookCover';

interface HomeScreenProps {
  onNavigate: (screen: ScreenType) => void;
  onSelectBook: (book: Book) => void;
  onSelectCategory: (categoryId: string) => void;
  favorites: string[];
  onToggleFavorite: (bookId: string) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  userName?: string;
  onOpenSubscriptionModal?: () => void;
}

export default function HomeScreen({ 
  onNavigate, 
  onSelectBook, 
  onSelectCategory,
  favorites,
  onToggleFavorite,
  searchQuery,
  onSearchQueryChange,
  userName,
  onOpenSubscriptionModal
}: HomeScreenProps) {

  // Speech Recognition States for Home Screen
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const [recognitionInstance, setRecognitionInstance] = useState<any>(null);

  const [hasUnread, setHasUnread] = useState(() => {
    try {
      const saved = localStorage.getItem('ashur_notifications');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.some((n: any) => !n.read);
      }
    } catch {
      // default
    }
    return true;
  });

  const startSpeechRecognition = () => {
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setSpeechError('البحث الصوتي غير مدعوم في متصفحك الحالي');
      setTimeout(() => setSpeechError(''), 4000);
      return;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = false;
      recognition.lang = 'ar-IQ'; // Sweet support for Iraqi/Arabic accent
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setSpeechError('');
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          onSearchQueryChange(transcript);
          // Redirect immediately to Search results
          onNavigate('SEARCH');
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        if (event.error === 'not-allowed') {
          setSpeechError('الرجاء السماح بالوصول للميكروفون من إعدادات المتصفح');
        } else if (event.error === 'no-speech') {
          setSpeechError('لم نسمع أي صوت، حاول مجدداً');
        } else {
          setSpeechError('حدث خطأ في التعرف على الصوت');
        }
        setIsListening(false);
        setTimeout(() => setSpeechError(''), 4000);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
      setRecognitionInstance(recognition);
    } catch (e) {
      console.error(e);
      setSpeechError('فشل تشغيل ميزة البحث الصوتي');
      setIsListening(false);
      setTimeout(() => setSpeechError(''), 4000);
    }
  };

  const stopSpeechRecognition = () => {
    if (recognitionInstance) {
      recognitionInstance.stop();
    }
    setIsListening(false);
  };

  // Clean up recognition instance on unmount
  useEffect(() => {
    return () => {
      if (recognitionInstance) {
        recognitionInstance.stop();
      }
    };
  }, [recognitionInstance]);

  // Icon mapping for Categories
  const getCategoryIcon = (id: string, colorClass: string) => {
    const iconProps = { className: `w-5 h-5 ${colorClass}` };
    switch (id) {
      case 'novels': return <BookOpen {...iconProps} />;
      case 'history': return <History {...iconProps} />;
      case 'science': return <Atom {...iconProps} />;
      case 'self-dev': return <Brain {...iconProps} />;
      case 'religion': return <Compass {...iconProps} />;
      case 'philosophy': return <Glasses {...iconProps} />;
      case 'business': return <TrendingUp {...iconProps} />;
      case 'poetry': return <PenTool {...iconProps} />;
      case 'mysteries': return <Flame {...iconProps} />;
      case 'children': return <Smile {...iconProps} />;
      case 'love': return <Heart {...iconProps} />;
      default: return <BookOpen {...iconProps} />;
    }
  };

  const categoryGlowColors: { [key: string]: string } = {
    novels: 'from-[#8A2BE2]/30 to-[#C084FC]/30 border-[#8A2BE2]/30 text-[#C084FC]',
    history: 'from-amber-500/20 to-amber-600/20 border-amber-500/20 text-amber-400',
    science: 'from-[#3B82F6]/30 to-[#60A5FA]/30 border-[#3B82F6]/30 text-[#60A5FA]',
    'self-dev': 'from-[#C084FC]/30 to-pink-500/30 border-pink-500/20 text-pink-400',
    religion: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/20 text-emerald-400',
    philosophy: 'from-purple-500/20 to-indigo-500/20 border-purple-500/20 text-indigo-300',
    business: 'from-cyan-500/20 to-[#3B82F6]/20 border-cyan-500/20 text-cyan-400',
    poetry: 'from-rose-500/20 to-pink-500/20 border-rose-500/20 text-rose-300',
    mysteries: 'from-red-600/25 to-orange-500/20 border-red-500/25 text-red-400',
    children: 'from-orange-500/20 to-red-500/20 border-orange-500/20 text-orange-400',
    love: 'from-pink-500/25 to-rose-500/20 border-pink-500/20 text-pink-400'
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onNavigate('SEARCH');
    }
  };

  return (
    <div className="w-full h-full pb-20 overflow-y-auto bg-[#070B1A] select-none text-white scrollbar-none" dir="rtl">
      {/* Background ambient light sources */}
      <div className="absolute w-44 h-44 rounded-full bg-[#8A2BE2]/10 blur-[60px] top-10 right-0 pointer-events-none" />
      <div className="absolute w-44 h-44 rounded-full bg-[#3B82F6]/10 blur-[60px] top-60 left-0 pointer-events-none" />

      {/* Header section */}
      <div className="px-5 pt-6 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => onNavigate('PROFILE')}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h4 className="text-[11px] text-[#C084FC] tracking-wider font-medium">مرحبًا بك في البوابة</h4>
            <h2 className="text-lg font-bold text-white flex items-center gap-1.5">
              <span>مرحبًا بك، {userName || 'أنس شامل'}</span>
              <span className="text-sm">👑</span>
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Glowing Music Hub Button */}
          <button 
            onClick={() => onNavigate('MUSIC')}
            className="relative w-10 h-10 rounded-xl bg-[#8A2BE2]/15 border border-[#8A2BE2]/40 flex items-center justify-center text-[#C084FC] hover:text-white transition-all cursor-pointer hover:bg-[#8A2BE2]/25 shadow-[0_0_10px_rgba(138,43,226,0.2)]"
            title="مركز الأغاني والموسيقى"
          >
            <Music className="w-4 h-4 animate-pulse" />
            <span className="absolute -top-1 -left-1 px-1 py-0.2 bg-emerald-500 text-white text-[7px] font-bold rounded-full border border-[#070B1A]">
              موسيقى
            </span>
          </button>

          <button 
            onClick={() => onNavigate('DOWNLOADS')}
            className="relative w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-all cursor-pointer hover:bg-white/10"
            title="إدارة التنزيلات"
          >
            <Download className="w-4.5 h-4.5" />
          </button>

          <button 
            onClick={() => onNavigate('NOTIFICATIONS')}
            className="relative w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-all cursor-pointer hover:bg-white/10"
          >
            <Bell className="w-5 h-5" />
            {hasUnread && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#3B82F6] animate-pulse" />
            )}
          </button>
        </div>
      </div>

      {/* Subtitle Message */}
      <div className="px-5 mb-4 flex items-center justify-between">
        <p className="text-xs text-slate-400">اكتشف كتباً هادفة وقيمة بلا حدود</p>
        <span className="flex items-center gap-1 text-[8px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>المكتبة متصلة</span>
        </span>
      </div>

      {/* Voice Search Error Toast */}
      {speechError && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-5 mb-3 p-2.5 rounded-xl bg-red-950/40 border border-red-500/20 text-red-300 text-[10px] text-center font-bold flex items-center justify-center gap-1.5"
        >
          <span>⚠️ {speechError}</span>
        </motion.div>
      )}

      {/* Search Bar with glowing borders */}
      <div className="px-5 mb-5">
        <form onSubmit={handleSearchSubmit} className="relative group">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="ابحث عن كتاب، مؤلف، أو موضوع..."
            className="w-full h-11 pl-20 pr-11 bg-[#0d1222]/80 border border-white/5 group-hover:border-[#8A2BE2]/40 focus:border-[#8A2BE2] rounded-2xl text-xs text-white placeholder:text-slate-500 focus:outline-none transition-all shadow-[0_4px_20px_rgba(0,0,0,0.5)] text-right font-medium"
          />
          <button type="submit" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 group-hover:text-[#C084FC] transition-colors cursor-pointer">
            <Search className="w-4 h-4" />
          </button>

          {/* Micro-interactivity Mic button */}
          <button
            type="button"
            onClick={isListening ? stopSpeechRecognition : startSpeechRecognition}
            className={`absolute left-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-xl transition-all flex items-center justify-center cursor-pointer ${
              isListening 
                ? 'bg-red-500/25 text-red-400 animate-pulse scale-105' 
                : 'bg-white/5 border border-white/5 text-slate-300 hover:text-white hover:border-[#8A2BE2]/30'
            }`}
            title="بحث صوتي"
          >
            <Mic className="w-3.5 h-3.5 text-[#C084FC]" />
          </button>

          {searchQuery && (
            <button 
              type="button"
              onClick={() => onSearchQueryChange('')}
              className="absolute left-11 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-white transition-colors"
            >
              مسح
            </button>
          )}
        </form>
      </div>

      {/* Hero Banner (Glowing Library Scene) */}
      <div className="px-5 mb-6">
        <div className="relative w-full h-[140px] rounded-[24px] overflow-hidden border border-[#8A2BE2]/30 shadow-[0_0_20px_rgba(138,43,226,0.15)] bg-gradient-to-l from-[#121829] to-[#070B1A]">
          {/* Cover background image with overlay */}
          <img 
            src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=1000&auto=format&fit=crop" 
            alt="Library background" 
            className="absolute inset-0 w-full h-full object-cover opacity-35 filter blur-[1px]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070B1A] via-transparent to-[#8A2BE2]/25" />

          {/* Banner content */}
          <div className="absolute inset-y-0 right-5 flex flex-col justify-center max-w-[65%] z-10 text-right">
            <div className="flex items-center gap-1 text-[10px] text-[#C084FC] font-semibold mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>مكتبة الغد الرقمية</span>
            </div>
            <h3 className="text-sm font-bold text-white mb-1">اكتشف عالم المعرفة</h3>
            <p className="text-[10px] text-slate-300 leading-normal mb-3">آلاف الكتب والروايات العالمية الهادفة في مكان واحد بتصاميم غامرة تفاعلية.</p>
            <button 
              onClick={() => onNavigate('CATEGORIES')}
              className="w-24 h-7 bg-gradient-to-r from-[#8A2BE2] to-[#3B82F6] hover:opacity-95 active:scale-95 transition-all text-white text-[10px] font-bold rounded-lg flex items-center justify-center cursor-pointer shadow-[0_2px_10px_rgba(138,43,226,0.3)]"
            >
              استكشف الآن
            </button>
          </div>
        </div>
      </div>

      {/* 10 MG5 Cars Grand Prize Main Banner */}
      <div className="px-5 mb-6">
        <div 
          onClick={onOpenSubscriptionModal}
          className="relative w-full p-4.5 rounded-[24px] overflow-hidden border-2 border-amber-400/80 shadow-[0_0_35px_rgba(245,158,11,0.35),inset_0_0_25px_rgba(245,158,11,0.15)] cursor-pointer hover:border-amber-300 hover:shadow-[0_0_45px_rgba(245,158,11,0.5)] transition-all duration-500 active:scale-[0.99] select-none text-right group bg-gradient-to-br from-slate-950 via-slate-900 to-[#1c1203]"
        >
          {/* Realistic Premium Luxury Showroom Backdrop Image */}
          <div className="absolute inset-0 z-0">
            <img 
              src="https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=800&q=80" 
              alt="Luxury Showroom Background" 
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-105 group-hover:scale-100 transition-transform duration-1000 ease-out opacity-15"
            />
            {/* Rich multi-layer premium dark gradient overlays to guarantee perfect text contrast */}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/45" />
          </div>

          {/* Glowing premium spotlight behind the car */}
          <div className="absolute left-10 top-1/2 -translate-y-1/2 w-44 h-32 rounded-full bg-gradient-to-r from-amber-500/25 via-yellow-500/15 to-purple-500/25 blur-[35px] pointer-events-none animate-pulse" />

          {/* Shimmering Gold Confetti & Floating Sparkles */}
          <div className="absolute right-1/4 top-4 w-1.5 h-1.5 rounded-full bg-amber-400 opacity-80 animate-ping" />
          <div className="absolute left-1/3 bottom-4 w-1 h-1 rounded-full bg-yellow-300 opacity-60 animate-pulse delay-75" />
          <div className="absolute right-1/3 bottom-6 w-2 h-2 rounded-full bg-amber-500/40 blur-xs animate-bounce" />
          <div className="absolute left-1/2 top-3 w-1.5 h-1.5 rounded-full bg-yellow-400 opacity-50 animate-ping delay-150" />
          
          {/* Floating Sparkle Icons inside the banner */}
          <Sparkles className="absolute text-amber-400/60 w-3 h-3 top-3 right-1/2 animate-spin-slow pointer-events-none" />
          <Sparkles className="absolute text-yellow-300/40 w-4 h-4 bottom-3 left-1/4 animate-pulse pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between gap-3">
            
            {/* Right side: Information and interactive badge */}
            <div className="flex-1 min-w-0 pr-1">
              <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                <span className="text-[9px] font-black bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-600 text-slate-950 px-2.5 py-0.5 rounded-full shadow-[0_2px_12px_rgba(245,158,11,0.5)] flex items-center gap-1">
                  <Trophy className="w-2.5 h-2.5 animate-bounce" />
                  <span>الحدث السنوي الأضخم لعام 2026 🏆</span>
                </span>
                <span className="text-[8px] font-extrabold bg-gradient-to-r from-red-600 to-amber-600 text-white px-2 py-0.5 rounded-full shadow-sm animate-pulse">
                  المفاجأة الكبرى 🎉
                </span>
              </div>
              
              <h3 className="text-[14px] font-black text-white flex items-center gap-1 flex-wrap leading-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                <span>امتلك سيارة الأحلام</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 font-extrabold drop-shadow-[0_0_20px_rgba(245,158,11,0.6)]">MG5 2026</span>
                <span className="text-amber-400">الجديدة! 🚗✨</span>
              </h3>
              
              <p className="text-[9.5px] text-slate-300 mt-1.5 leading-relaxed max-w-[210px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                ادخل السحب الذهبي التلقائي بمجرد اشتراكك في باقات المكتبة المميزة (الذهبية أو السنوية) برقم هاتفك لربح <span className="text-amber-400 font-bold">1 من أصل 10 سيارات فاخرة</span>.
              </p>

              <div className="mt-3.5 flex items-center gap-1">
                <span className="px-3 py-1 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 text-[8.5px] font-black rounded-xl transition-all duration-300 shadow-[0_2px_10px_rgba(245,158,11,0.3)] flex items-center gap-1 group-hover:scale-105">
                  <span>احجز مقعدك الذهبي وسجل الآن</span>
                  <span>🎟️</span>
                </span>
              </div>
            </div>

            {/* Left side: Luxury Car Real Image (Luxurious Gold/Yellow) with overlaid giant Golden Gift Ribbon */}
            <div className="relative flex-shrink-0 w-36 h-24 bg-slate-950 rounded-2xl border-2 border-amber-400/50 overflow-hidden shadow-[0_0_25px_rgba(245,158,11,0.3)] group-hover:border-amber-300 transition-all duration-300 group-hover:shadow-[0_0_35px_rgba(245,158,11,0.5)]">
              {/* Ultra realistic light sweep reflection */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out z-30" />
              
              {/* Luxurious Gold MG5 Sedan Image */}
              <img 
                src="https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=400&q=80" 
                alt="Luxurious Gold MG5 Luxury Sedan" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-95 scale-105 group-hover:scale-112 transition-transform duration-700 ease-out" 
                id="mg5_car_home_banner"
              />
              
              {/* Overlaid Giant Golden Gift Ribbon SVG */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_2px_8px_rgba(245,158,11,0.75)] z-20" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Ribbon bands crossing the car */}
                <path d="M 0 50 L 100 50 M 50 0 L 50 100" stroke="url(#goldGrad)" strokeWidth="3.5" opacity="0.85" />
                
                {/* 3D golden gift bow loops */}
                {/* Left loop */}
                <path d="M 50 50 C 32 25, 15 35, 50 50" fill="url(#goldGrad3D)" stroke="#FFD700" strokeWidth="0.4" />
                {/* Right loop */}
                <path d="M 50 50 C 68 25, 85 35, 50 50" fill="url(#goldGrad3D)" stroke="#FFD700" strokeWidth="0.4" />
                {/* Bottom left loop */}
                <path d="M 50 50 C 32 75, 15 65, 50 50" fill="url(#goldGrad3D)" stroke="#FFD700" strokeWidth="0.4" />
                {/* Bottom right loop */}
                <path d="M 50 50 C 68 75, 85 65, 50 50" fill="url(#goldGrad3D)" stroke="#FFD700" strokeWidth="0.4" />
                
                {/* Ribbon Tails hanging down */}
                <path d="M 50 50 Q 32 82 22 92 M 50 50 Q 68 82 78 92" stroke="url(#goldGrad)" strokeWidth="2.8" strokeLinecap="round" />
                
                {/* Central shining knot */}
                <circle cx="50" cy="50" r="5" fill="url(#goldGrad)" stroke="#FFF" strokeWidth="0.5" />
                
                <defs>
                  <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFF9C4" />
                    <stop offset="35%" stopColor="#FFD54F" />
                    <stop offset="70%" stopColor="#FFB300" />
                    <stop offset="100%" stopColor="#FF6F00" />
                  </linearGradient>
                  <linearGradient id="goldGrad3D" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#FFF" />
                    <stop offset="30%" stopColor="#FFE082" />
                    <stop offset="70%" stopColor="#FFB300" />
                    <stop offset="100%" stopColor="#E65100" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Studio floor elegant dark ambient gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-90 z-10" />
              
              {/* Floating "10x Cars" badge with 3D shadow and glowing animation */}
              <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 text-[7px] font-black text-white rounded-md uppercase tracking-wider shadow-[0_3px_12px_rgba(220,38,38,0.75)] border border-white/20 z-30 animate-pulse">
                10 سيارات
              </div>

              {/* Model Tag */}
              <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-slate-950/90 backdrop-blur-xs rounded text-[6px] text-amber-300 font-extrabold font-mono tracking-wider border border-amber-400/30 z-30 shadow-md">
                MG5 - 2026
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Categories Horizontal Rail Section */}
      <div className="mb-6">
        <div className="px-5 flex items-center justify-between mb-3">
          <h3 className="text-xs font-extrabold text-slate-200 tracking-wider">التصنيفات المميزة</h3>
          <button 
            onClick={() => onNavigate('CATEGORIES')}
            className="text-[10px] font-bold text-[#C084FC] flex items-center gap-0.5 hover:underline"
          >
            <span>عرض الكل</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Scrollable grid categories */}
        <div className="flex gap-3 overflow-x-auto px-5 pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const glowStyles = categoryGlowColors[cat.id] || 'from-[#8A2BE2]/20 to-[#3B82F6]/20 border-white/5 text-white';
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`flex-none flex flex-col items-center justify-center p-3.5 w-[85px] h-[95px] rounded-2xl bg-gradient-to-b border backdrop-blur-md transition-all active:scale-95 hover:border-[#C084FC]/40 cursor-pointer ${glowStyles}`}
              >
                <div className="mb-2 p-2 bg-[#070B1A]/70 rounded-xl border border-white/5">
                  {getCategoryIcon(cat.id, '')}
                </div>
                <span className="text-[9px] font-bold text-center tracking-wide">{cat.name.split(' ')[0]}</span>
                <span className="text-[7px] text-slate-400 mt-0.5">{cat.bookCount.toLocaleString('en-US')} كتاب</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Popular Books Section */}
      <div className="px-5 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-extrabold text-slate-200 tracking-wider">الأكثر قراءة هذا الأسبوع</h3>
          <button 
            onClick={() => onNavigate('SEARCH')}
            className="text-[10px] font-bold text-[#C084FC] flex items-center gap-0.5 hover:underline"
          >
            <span>عرض الكل</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Book Grid Cards */}
        <div className="grid grid-cols-2 gap-4">
          {BOOKS.slice(0, 4).map((book) => {
            const isFav = favorites.includes(book.id);
            return (
              <div 
                key={book.id}
                className="relative group bg-gradient-to-b from-[#121829]/90 to-[#0d1222]/90 border border-white/5 rounded-[20px] p-2.5 flex flex-col transition-all hover:border-[#8A2BE2]/40 shadow-[0_4px_20px_rgba(0,0,0,0.4)] hover:shadow-[0_0_15px_rgba(138,43,226,0.15)]"
              >
                {/* Book Cover Container */}
                <div 
                  onClick={() => onSelectBook(book)}
                  className="relative w-full aspect-[3/4] rounded-xl overflow-hidden mb-2.5 cursor-pointer shadow-[0_4px_10px_rgba(0,0,0,0.5)] group-hover:scale-[1.02] transition-transform duration-300"
                >
                  <BookCover book={book} />
                  
                  {/* Glass overlay with neon lighting on hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070B1A] via-transparent to-transparent opacity-60" />
                  
                  {/* Rating Badge */}
                  <div className="absolute bottom-2 right-2 flex items-center gap-0.5 px-1.5 py-0.5 bg-[#070B1Ac0]/90 border border-white/5 rounded-md text-[8px] font-bold text-amber-400">
                    <Star className="w-2.5 h-2.5 fill-amber-400" />
                    <span>{book.rating}</span>
                  </div>

                  {/* Premium Tag if applicable */}
                  {book.isPremium && (
                    <div className="absolute top-2 left-2 px-1.5 py-0.5 bg-[#8A2BE2] text-white text-[7px] font-bold rounded-md shadow-lg border border-white/10">
                      مميز
                    </div>
                  )}
                </div>

                {/* Save Bookmarks Button */}
                <button 
                  onClick={() => onToggleFavorite(book.id)}
                  className="absolute top-4 right-4 w-7 h-7 rounded-lg bg-[#070B1Ac0]/95 border border-white/10 flex items-center justify-center text-slate-300 active:scale-90 transition-all cursor-pointer z-10"
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isFav ? 'text-[#C084FC] fill-[#C084FC]' : 'text-slate-400'}`} />
                </button>

                {/* Metadata */}
                <div onClick={() => onSelectBook(book)} className="cursor-pointer text-right">
                  <h4 className="text-[10px] font-extrabold text-white truncate group-hover:text-[#C084FC] transition-colors">{book.title}</h4>
                  <p className="text-[8px] text-slate-400 mt-0.5 truncate">{book.author}</p>
                  
                  {/* Reviews Count */}
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-[7px] text-slate-500 font-mono">({book.reviewsCount} مراجعة)</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Immersive Voice Search Listening Overlay */}
      {isListening && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-[#070B1Ac0]/95 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center"
        >
          {/* Pulsing glow circles */}
          <div className="relative mb-8 flex items-center justify-center">
            <motion.div 
              animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.1, 0.3] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="absolute w-32 h-32 rounded-full bg-[#8A2BE2]/20"
            />
            <motion.div 
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.2, 0.5] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
              className="absolute w-24 h-24 rounded-full bg-[#3B82F6]/30"
            />
            <div className="relative w-16 h-16 rounded-full bg-gradient-to-tr from-[#8A2BE2] to-[#3B82F6] flex items-center justify-center shadow-[0_0_25px_rgba(138,43,226,0.5)]">
              <Mic className="w-7 h-7 text-white animate-bounce" />
            </div>
          </div>

          <h3 className="text-lg font-extrabold text-white mb-2">جاري الاستماع الآن...</h3>
          <p className="text-xs text-slate-400 max-w-xs mb-6">
            قل اسم الكتاب، الكاتب أو التصنيف الذي تبحث عنه (مثال: "رواية الجريمة والعقاب" أو "تاريخ").
          </p>

          {/* Voice level simulated indicators */}
          <div className="flex gap-1.5 mb-8 h-8 items-center justify-center">
            {[1, 2, 3, 4, 5, 4, 3, 2, 1].map((val, idx) => (
              <motion.div
                key={idx}
                animate={{ height: [12, val * 6, 12] }}
                transition={{ repeat: Infinity, duration: 0.5 + idx * 0.05, ease: "easeInOut" }}
                className="w-1 rounded-full bg-[#C084FC]"
              />
            ))}
          </div>

          <button
            onClick={stopSpeechRecognition}
            className="px-6 h-10 bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold text-slate-300 rounded-xl transition-all active:scale-95 cursor-pointer"
          >
            إلغاء البحث
          </button>
        </motion.div>
      )}
    </div>
  );
}

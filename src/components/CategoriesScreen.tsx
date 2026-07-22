/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { BookOpen, History, Atom, Brain, Compass, Smile, ChevronRight, Share2 } from 'lucide-react';
import { Category, ScreenType } from '../types';
import { CATEGORIES } from '../books';

interface CategoriesScreenProps {
  onNavigate: (screen: ScreenType) => void;
  onSelectCategory: (categoryId: string) => void;
  onGoBack?: () => void;
}

export default function CategoriesScreen({ onNavigate, onSelectCategory, onGoBack }: CategoriesScreenProps) {
  // Icon mapping for Categories
  const getCategoryIcon = (id: string, colorClass: string) => {
    const iconProps = { className: `w-7 h-7 ${colorClass}` };
    switch (id) {
      case 'novels': return <BookOpen {...iconProps} />;
      case 'history': return <History {...iconProps} />;
      case 'science': return <Atom {...iconProps} />;
      case 'self-dev': return <Brain {...iconProps} />;
      case 'religion': return <Compass {...iconProps} />;
      case 'children': return <Smile {...iconProps} />;
      default: return <BookOpen {...iconProps} />;
    }
  };

  // Specific custom gradients and glows matching the elegant luxury mockup
  const categoryGlows: { [key: string]: { border: string, bg: string, text: string } } = {
    novels: {
      border: 'border-[#8A2BE2]/40 shadow-[0_0_15px_rgba(138,43,226,0.15)]',
      bg: 'from-[#8A2BE2]/10 via-[#121829] to-[#070B1A]',
      text: 'text-[#C084FC]'
    },
    history: {
      border: 'border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.15)]',
      bg: 'from-amber-500/10 via-[#121829] to-[#070B1A]',
      text: 'text-amber-400'
    },
    science: {
      border: 'border-[#3B82F6]/40 shadow-[0_0_15px_rgba(59,130,246,0.15)]',
      bg: 'from-[#3B82F6]/10 via-[#121829] to-[#070B1A]',
      text: 'text-[#60A5FA]'
    },
    'self-dev': {
      border: 'border-pink-500/30 shadow-[0_0_15px_rgba(236,72,153,0.15)]',
      bg: 'from-pink-500/10 via-[#121829] to-[#070B1A]',
      text: 'text-pink-400'
    },
    religion: {
      border: 'border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.15)]',
      bg: 'from-emerald-500/10 via-[#121829] to-[#070B1A]',
      text: 'text-emerald-400'
    },
    children: {
      border: 'border-orange-500/30 shadow-[0_0_15px_rgba(249,115,22,0.15)]',
      bg: 'from-orange-500/10 via-[#121829] to-[#070B1A]',
      text: 'text-orange-400'
    }
  };

  return (
    <div className="w-full h-full pb-20 overflow-y-auto bg-[#070B1A] select-none text-white scrollbar-none" dir="rtl">
      {/* Background soft ambient glowing circles */}
      <div className="absolute w-[300px] h-[300px] rounded-full bg-[#8A2BE2]/5 blur-[90px] top-10 right-10 pointer-events-none" />
      <div className="absolute w-[250px] h-[250px] rounded-full bg-[#3B82F6]/5 blur-[80px] bottom-10 left-10 pointer-events-none" />

      {/* Screen Header */}
      <div className="px-5 pt-6 pb-4 flex items-center justify-between border-b border-white/5 relative z-10 bg-[#070B1Ac0]/90 backdrop-blur-md sticky top-0">
        <div className="flex items-center gap-3">
          <button 
            onClick={onGoBack || (() => onNavigate('HOME'))}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <h2 className="text-lg font-bold text-white tracking-wide">التصنيفات</h2>
        </div>

        <button className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300">
          <Share2 className="w-4 h-4" />
        </button>
      </div>

      {/* Categories Grid (2 Columns, Glassmorphism 3D-Look) */}
      <div className="p-5">
        <p className="text-[11px] text-slate-400 mb-5 text-right">اختر أحد التصنيفات المميزة للغوص في غمار المعرفة والحكمة:</p>
        
        <div className="grid grid-cols-2 gap-4">
          {CATEGORIES.map((cat, idx) => {
            const styling = categoryGlows[cat.id] || {
              border: 'border-white/5',
              bg: 'from-[#121829] to-[#0d1222]',
              text: 'text-[#C084FC]'
            };

            return (
              <motion.button
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.5 }}
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`relative overflow-hidden w-full h-[145px] rounded-[24px] bg-gradient-to-b border backdrop-blur-md p-4 flex flex-col justify-between text-right active:scale-95 transition-all cursor-pointer ${styling.bg} ${styling.border}`}
              >
                {/* Visual glow element */}
                <div className="absolute -top-6 -left-6 w-16 h-16 rounded-full bg-white/5 blur-xl pointer-events-none" />

                {/* Top Row: Icon inside premium capsule */}
                <div className="flex items-center justify-between w-full">
                  <div className="p-2.5 bg-[#070B1A]/85 rounded-2xl border border-white/5 shadow-inner">
                    {getCategoryIcon(cat.id, styling.text)}
                  </div>
                  
                  {/* Circle dot decorator */}
                  <div className={`w-1.5 h-1.5 rounded-full ${styling.text.replace('text-', 'bg-')} animate-pulse`} />
                </div>

                {/* Bottom Metadata */}
                <div>
                  <h3 className="text-xs font-extrabold text-white leading-normal mb-1">{cat.name}</h3>
                  <p className="text-[7px] text-slate-400 font-mono leading-normal">{cat.bookCount.toLocaleString('en-US')} كتاب إلكتروني</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

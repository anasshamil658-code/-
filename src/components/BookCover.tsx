import React, { useState, useEffect } from 'react';
import { BookOpen, Sparkles, Award } from 'lucide-react';
import { Book } from '../types';

interface BookCoverProps {
  book: Book;
  className?: string;
}

// Deterministic gradients based on book category or ID
const getGradientForBook = (book: Book) => {
  const cat = book.category || 'novels';
  switch (cat) {
    case 'novels':
      return 'from-purple-600 via-indigo-700 to-indigo-900';
    case 'history':
      return 'from-amber-700 via-yellow-800 to-stone-900';
    case 'science':
      return 'from-cyan-600 via-blue-700 to-slate-900';
    case 'self-dev':
      return 'from-emerald-600 via-teal-700 to-zinc-900';
    case 'religion':
      return 'from-blue-700 via-indigo-800 to-slate-950';
    case 'children':
      return 'from-rose-500 via-pink-600 to-red-800';
    default:
      // Fallback based on name hashing
      const hash = book.title.charCodeAt(0) % 4;
      if (hash === 0) return 'from-violet-600 to-fuchsia-900';
      if (hash === 1) return 'from-amber-600 to-rose-900';
      if (hash === 2) return 'from-emerald-600 to-cyan-900';
      return 'from-blue-600 to-indigo-900';
  }
};

export const BookCover: React.FC<BookCoverProps> = ({ book, className = '' }) => {
  const [imageError, setImageError] = useState(false);
  const [loading, setLoading] = useState(true);

  // Reset state if book changes
  useEffect(() => {
    setImageError(false);
    setLoading(true);
  }, [book.coverUrl, book.id]);

  const fallbackGradient = getGradientForBook(book);

  return (
    <div className={`relative w-full h-full overflow-hidden select-none bg-slate-950 ${className}`}>
      {!imageError ? (
        <>
          {/* Main Cover Image */}
          <img
            src={book.coverUrl}
            alt={book.title}
            onError={() => setImageError(true)}
            onLoad={() => setLoading(false)}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover transition-all duration-500 ${
              loading ? 'blur-md scale-105 opacity-50' : 'blur-none scale-100 opacity-100'
            }`}
          />
          {/* Subtly animated shimmer for loading state */}
          {loading && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" />
          )}
        </>
      ) : (
        /* GORGEOUS FALLBACK CSS COVER */
        <div 
          className={`w-full h-full bg-gradient-to-b ${fallbackGradient} flex flex-col justify-between p-3 text-right text-white relative`}
          style={{ direction: 'rtl' }}
        >
          {/* Left Book Spine Shadow for a 3D depth look */}
          <div className="absolute top-0 right-0 bottom-0 w-[8%] bg-gradient-to-l from-black/50 via-black/20 to-transparent z-10 border-l border-white/5" />
          <div className="absolute top-0 left-0 bottom-0 w-[4%] bg-gradient-to-r from-black/25 to-transparent z-10" />

          {/* Golden Corner Ornaments */}
          <div className="absolute top-2 left-2 right-2 bottom-2 border border-white/10 rounded-lg pointer-events-none z-10" />
          
          {/* Category Pill / Mini Icon */}
          <div className="flex items-center justify-between relative z-10 mt-1">
            <span className="text-[7px] font-mono tracking-wider text-white/40 uppercase bg-black/30 px-1.5 py-0.5 rounded border border-white/5">
              {book.category?.toUpperCase() || 'READ'}
            </span>
            <Sparkles className="w-3.5 h-3.5 text-amber-300/60 animate-pulse" />
          </div>

          {/* Central Section: Emblem and Styled Title */}
          <div className="flex flex-col items-center justify-center my-auto px-1 relative z-10">
            <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/15 mb-2 shadow-inner">
              <BookOpen className="w-4 h-4 text-amber-300" />
            </div>
            
            {/* Styled title with vertical line spacing */}
            <h4 
              className="text-center font-bold text-white tracking-wide leading-tight px-1 text-shadow drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
              style={{ 
                fontSize: book.title.length > 20 ? '10px' : book.title.length > 12 ? '11px' : '13px',
                display: '-webkit-box',
                WebkitLineClamp: 4,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
              }}
            >
              {book.title}
            </h4>
          </div>

          {/* Footer: Author info & badge */}
          <div className="mt-auto pt-1 border-t border-white/10 flex flex-col items-center gap-0.5 relative z-10">
            <span className="text-[8px] font-medium text-amber-300/90 text-center truncate w-full">
              {book.author}
            </span>
            <div className="flex items-center gap-0.5 text-[6px] text-white/50 font-mono">
              <Award className="w-2 h-2 text-amber-400" />
              <span>مكتبة الغد الأنيقة</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

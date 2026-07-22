/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { Search, Filter, Star, ChevronLeft, ChevronRight, Trash, Bookmark, RefreshCw, Sparkles, Mic, MicOff } from 'lucide-react';
import { Book, ScreenType } from '../types';
import { searchVirtualBooks, CATEGORIES } from '../books';
import { BookCover } from './BookCover';

interface SearchScreenProps {
  onNavigate: (screen: ScreenType) => void;
  onSelectBook: (book: Book) => void;
  favorites: string[];
  onToggleFavorite: (bookId: string) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  selectedCategory: string;
  onSelectedCategoryChange: (category: string) => void;
  onGoBack?: () => void;
}

export default function SearchScreen({
  onNavigate,
  onSelectBook,
  favorites,
  onToggleFavorite,
  searchQuery,
  onSearchQueryChange,
  selectedCategory,
  onSelectedCategoryChange,
  onGoBack
}: SearchScreenProps) {
  const [minRating, setMinRating] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // Speech Recognition States
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const [recognitionInstance, setRecognitionInstance] = useState<any>(null);

  // Voice Search Activation Function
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
      recognition.lang = 'ar-IQ'; // Beautiful support for Arabic & Iraqi accent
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
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        if (event.error === 'not-allowed') {
          setSpeechError('الرجاء السماح بالوصول للميكروفون من إعدادات المتصفح');
        } else if (event.error === 'no-speech') {
          setSpeechError('لم يتم الكشف عن صوت. حاول مجدداً');
        } else {
          setSpeechError('حدث خطأ أثناء التعرف على الصوت');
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

  // Reset pagination when filter criteria change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, minRating]);

  // Filter book database dynamically across the virtual million books index
  const filteredBooks = useMemo(() => {
    return searchVirtualBooks(searchQuery, selectedCategory, minRating);
  }, [searchQuery, selectedCategory, minRating]);

  const itemsPerPage = 10;
  const totalPages = Math.ceil(filteredBooks.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedBooks = filteredBooks.slice(startIndex, startIndex + itemsPerPage);

  const categoriesList = [
    { id: 'ALL', name: 'الكل' },
    ...CATEGORIES.map(c => ({ id: c.id, name: c.name }))
  ];

  return (
    <div className="w-full h-full pb-20 overflow-y-auto bg-[#070B1A] select-none text-white scrollbar-none" dir="rtl">
      {/* Background ambient lighting */}
      <div className="absolute w-36 h-36 rounded-full bg-[#3B82F6]/5 blur-[60px] top-10 right-1/2" />

      {/* Screen Header */}
      <div className="px-5 pt-6 pb-4 flex items-center gap-3 border-b border-white/5 sticky top-0 bg-[#070B1Ac0]/90 backdrop-blur-md z-30">
        <button 
          onClick={onGoBack || (() => onNavigate('HOME'))}
          className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer animate-none"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
        <div className="text-right">
          <h2 className="text-lg font-bold text-white leading-tight">البحث والفلترة</h2>
          <p className="text-[10px] text-slate-500 mt-0.5">ابحث في 1,000,000 كتاب هادف وقيم بأدوات ذكية</p>
        </div>
      </div>

      {/* Voice Search Error Toast */}
      {speechError && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-5 mt-2 p-2.5 rounded-xl bg-red-950/40 border border-red-500/20 text-red-300 text-[10px] text-center font-bold flex items-center justify-center gap-1.5"
        >
          <span>⚠️ {speechError}</span>
        </motion.div>
      )}

      {/* Interactive Search input container with filter button */}
      <div className="px-5 mt-4 flex gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="ابحث بالعنوان، الكاتب، أو الكلمات المفتاحية..."
            className="w-full h-11 pl-20 pr-11 bg-[#0d1222]/80 border border-white/5 focus:border-[#8A2BE2] rounded-2xl text-xs text-white placeholder:text-slate-500 focus:outline-none transition-all shadow-md text-right font-medium"
          />
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          
          {/* Futuristic Micro-interactivity Mic button */}
          <button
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
              onClick={() => onSearchQueryChange('')}
              className="absolute left-11 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-white transition-colors"
            >
              مسح
            </button>
          )}
        </div>

        {/* Filter expander toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`w-11 h-11 rounded-2xl flex items-center justify-center border transition-all cursor-pointer ${
            showFilters 
              ? 'bg-[#8A2BE2]/20 border-[#C084FC]/50 text-[#C084FC]' 
              : 'bg-[#0d1222]/80 border-white/5 text-slate-400 hover:text-white'
          }`}
        >
          <Filter className="w-4 h-4" />
        </button>
      </div>

      {/* Advanced Filter Sub-drawer */}
      {showFilters && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="mx-5 mt-3 p-4 bg-[#0d1222]/90 border border-white/5 rounded-2xl flex flex-col gap-3.5 relative z-20 text-right"
        >
          {/* Categories select row */}
          <div>
            <span className="text-[10px] text-slate-400 font-bold block mb-1.5">التصنيف الرئيسي</span>
            <div className="flex flex-wrap gap-1.5">
              {categoriesList.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => onSelectedCategoryChange(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-bold border transition-colors cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-[#8A2BE2]/20 border-[#C084FC]/50 text-[#C084FC]'
                      : 'bg-[#070B1A]/80 border-white/5 text-slate-400'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Rating filter select */}
          <div className="flex items-center justify-between text-xs pt-1.5 border-t border-white/5">
            <span className="text-[10px] text-slate-400 font-bold">الحد الأدنى للتقييم</span>
            <div className="flex gap-1.5">
              {[0, 4.5, 4.7, 4.9].map((rating) => (
                <button
                  key={rating}
                  onClick={() => setMinRating(rating)}
                  className={`px-2 py-1 rounded-md text-[9px] font-bold flex items-center gap-1 border transition-colors cursor-pointer ${
                    minRating === rating
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-400'
                      : 'bg-[#070B1A]/80 border-white/5 text-slate-400'
                  }`}
                >
                  <Star className="w-3 h-3 fill-amber-400" />
                  <span>{rating === 0 ? 'الكل' : `${rating}+`}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Reset Filters button */}
          <button
            onClick={() => {
              onSelectedCategoryChange('ALL');
              setMinRating(0);
              onSearchQueryChange('');
            }}
            className="w-full py-2 bg-white/5 text-slate-300 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1.5 hover:bg-white/10"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>إعادة تعيين الفلاتر</span>
          </button>
        </motion.div>
      )}

      {/* Results Title with Counter */}
      <div className="px-5 mt-5 flex items-center justify-between">
        <span className="text-[10px] text-slate-400 font-bold">
          {searchQuery 
            ? `تم العثور على (${filteredBooks.length}) كتب هادفة` 
            : `نتائج البحث المقترحة (${filteredBooks.length})`}
        </span>
        {searchQuery && <span className="text-[9px] text-[#C084FC] font-semibold">مزامنة البحث الذكي</span>}
      </div>

      {/* Book Search Results Grid */}
      <div className="px-5 mt-3 space-y-3.5">
        {paginatedBooks.length > 0 ? (
          paginatedBooks.map((book) => {
            const isFav = favorites.includes(book.id);
            return (
              <div
                key={book.id}
                className="p-3 bg-[#0d1222]/80 border border-white/5 rounded-2xl flex items-center gap-3.5 hover:border-[#8A2BE2]/30 transition-all shadow-md group relative"
              >
                {/* Small cover */}
                <div 
                  onClick={() => onSelectBook(book)}
                  className="w-16 h-[88px] rounded-xl overflow-hidden shadow-inner border border-white/5 flex-none cursor-pointer"
                >
                  <BookCover book={book} className="group-hover:scale-105 transition-transform" />
                </div>

                {/* Details side */}
                <div className="flex-grow min-w-0 text-right">
                  <h3 
                    onClick={() => onSelectBook(book)}
                    className="text-xs font-bold text-white truncate hover:text-[#C084FC] transition-colors cursor-pointer"
                  >
                    {book.title}
                  </h3>
                  <p className="text-[9px] text-slate-400 mt-0.5">{book.author}</p>
                  
                  {/* Rating summary */}
                  <div className="flex items-center gap-1.5 mt-2 text-[10px]">
                    <div className="flex items-center gap-0.5 text-amber-400 font-bold">
                      <Star className="w-3 h-3 fill-amber-400" />
                      <span>{book.rating}</span>
                    </div>
                    <span className="text-[9px] text-slate-500 font-mono">• {book.reviewsCount} مراجعة</span>
                  </div>

                  {/* Tag pill */}
                  <div className="mt-2 flex gap-1">
                    {book.tags.slice(0, 2).map((tag, idx) => (
                      <span key={idx} className="px-1.5 py-0.5 bg-white/5 text-slate-400 text-[8px] rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Favorite Bookmark */}
                <button
                  onClick={() => onToggleFavorite(book.id)}
                  className="w-8 h-8 rounded-xl bg-[#070B1A]/80 border border-white/5 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isFav ? 'text-[#C084FC] fill-[#C084FC]' : ''}`} />
                </button>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-white/5 border border-white/5 flex items-center justify-center mb-4">
              <Search className="w-5 h-5 text-slate-500" />
            </div>
            <h4 className="text-xs font-bold text-slate-300">لم نعثر على أي نتائج مطابقة</h4>
            <p className="text-[10px] text-slate-500 mt-1 max-w-[200px]">يرجى تجربة البحث بكلمات أخرى أو إعادة تعيين الفلاتر.</p>
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="px-5 py-4 flex items-center justify-between border-t border-white/5 mt-6 mb-8 text-xs">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className={`px-3 py-1.5 rounded-lg border font-bold flex items-center gap-1 transition-colors ${
              currentPage === 1
                ? 'opacity-40 border-white/5 text-slate-500 cursor-not-allowed'
                : 'bg-[#0d1222]/80 border-white/10 text-[#C084FC] hover:bg-white/5 active:scale-95 cursor-pointer'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
            <span>السابق</span>
          </button>

          <span className="text-[10px] text-slate-400 font-bold">
            الصفحة <span className="text-white font-mono">{currentPage}</span> من <span className="text-white font-mono">{totalPages}</span>
          </span>

          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
            className={`px-3 py-1.5 rounded-lg border font-bold flex items-center gap-1 transition-colors ${
              currentPage === totalPages
                ? 'opacity-40 border-white/5 text-slate-500 cursor-not-allowed'
                : 'bg-[#0d1222]/80 border-white/10 text-[#C084FC] hover:bg-white/5 active:scale-95 cursor-pointer'
            }`}
          >
            <span>التالي</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      )}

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

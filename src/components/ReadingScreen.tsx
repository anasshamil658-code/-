/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, ChevronLeft, Type, Sun, Moon, Maximize2, Minimize2, 
  Bookmark, Settings, HelpCircle, VolumeX, CloudRain, Droplets, Wind, Volume2, Sparkles, Home 
} from 'lucide-react';
import { Book, ScreenType } from '../types';
import { getCompleteBookPages } from '../books';

interface ReadingScreenProps {
  book: Book;
  onNavigate: (screen: ScreenType) => void;
  savedProgress: number; // Page index
  onSaveProgress: (bookId: string, page: number) => void;
  onGoBack?: () => void;
}

type ThemeType = 'DARK' | 'SEPIA' | 'LIGHT' | 'NEON_GLOW';
type FontType = 'SANS' | 'MONO' | 'SERIF';

const pageFlipVariants = {
  initial: (dir: 'forward' | 'backward') => ({
    rotateY: dir === 'forward' ? -120 : 120,
    opacity: 0,
    z: -30,
    transformOrigin: 'right center',
  }),
  animate: {
    rotateY: 0,
    opacity: 1,
    z: 0,
    transformOrigin: 'right center',
    transition: {
      type: 'spring',
      stiffness: 85,
      damping: 18,
      mass: 0.9,
    },
  },
  exit: (dir: 'forward' | 'backward') => ({
    rotateY: dir === 'forward' ? 120 : -120,
    opacity: 0,
    z: -30,
    transformOrigin: 'right center',
    transition: {
      duration: 0.35,
      ease: 'easeInOut',
    },
  }),
};

export default function ReadingScreen({
  book,
  onNavigate,
  savedProgress = 0,
  onSaveProgress,
  onGoBack
}: ReadingScreenProps) {
  const [currentPage, setCurrentPage] = useState(() => {
    const savedBookmark = localStorage.getItem(`bookmark_${book.id}`);
    if (savedBookmark !== null) {
      return parseInt(savedBookmark, 10);
    }
    return savedProgress;
  });
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [fontSize, setFontSize] = useState(18); // 12 to 28
  const [theme, setTheme] = useState<ThemeType>('DARK');
  const [fontFamily, setFontFamily] = useState<FontType>('SERIF');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // States for loading real authentic book pages from the Express + Gemini backend
  const [loadedPages, setLoadedPages] = useState<string[]>(() => {
    const defaultPages = getCompleteBookPages(book);
    for (let i = 0; i < defaultPages.length; i++) {
      const cached = localStorage.getItem(`real_book_page_${book.id}_${i}`);
      if (cached) {
        defaultPages[i] = cached;
      }
    }
    return defaultPages;
  });

  const [isRealPage, setIsRealPage] = useState<Record<number, boolean>>(() => {
    const realMap: Record<number, boolean> = {};
    for (let i = 0; i < book.pagesCount; i++) {
      if (localStorage.getItem(`real_book_page_${book.id}_${i}`)) {
        realMap[i] = true;
      }
    }
    return realMap;
  });

  const [loadingPageIndices, setLoadingPageIndices] = useState<Record<number, boolean>>({});

  // Bookmark specific states
  const [bookmarkedPage, setBookmarkedPage] = useState<number | null>(() => {
    const saved = localStorage.getItem(`bookmark_${book.id}`);
    return saved !== null ? parseInt(saved, 10) : null;
  });

  // Ambient sound states
  const [activeSound, setActiveSound] = useState<string>('none');
  const [soundVolume, setSoundVolume] = useState<number>(0.4);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState<string>('');
  const toastTimeoutRef = useRef<any>(null);

  const showToast = (message: string) => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    setToastMessage(message);
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  const handleToggleBookmark = () => {
    if (bookmarkedPage === currentPage) {
      localStorage.removeItem(`bookmark_${book.id}`);
      setBookmarkedPage(null);
      showToast('تم إزالة علامة القراءة من هذه الصفحة.');
    } else {
      localStorage.setItem(`bookmark_${book.id}`, currentPage.toString());
      setBookmarkedPage(currentPage);
      showToast('📌 تم حفظ هذه الصفحة كعلامة قراءة بنجاح!');
    }
  };

  const AMBIENT_SOUNDS = [
    { id: 'none', name: 'صمت', icon: VolumeX, url: null },
    { id: 'rain', name: 'مطر هادئ', icon: CloudRain, url: 'https://www.soundjay.com/nature/sounds/rain-07.mp3' },
    { id: 'water', name: 'خرير الماء', icon: Droplets, url: 'https://www.soundjay.com/nature/sounds/river-1.mp3' },
    { id: 'wind', name: 'هواء الغابة', icon: Wind, url: 'https://www.soundjay.com/nature/sounds/wind-weather-01.mp3' },
  ];

  // Ambient sound playback loop
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    if (activeSound !== 'none') {
      const sound = AMBIENT_SOUNDS.find(s => s.id === activeSound);
      if (sound && sound.url) {
        const audio = new Audio(sound.url);
        audio.loop = true;
        audio.volume = soundVolume;
        audioRef.current = audio;
        
        audio.play().catch(err => {
          console.warn("Audio autoplay blocked by browser policy:", err);
          showToast('انقر لتفعيل الصوت (سياسة تشغيل المتصفح)');
        });
      }
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [activeSound]);

  // Handle ambient sound volume changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = soundVolume;
    }
  }, [soundVolume]);

  // Content Protection & Copy Prevention Event Interceptors
  useEffect(() => {
    const handleCopy = (e: ClipboardEvent) => {
      if (localStorage.getItem('security_copy_protection') === 'true') {
        e.preventDefault();
        showToast('⚠️ تم حظر نسخ المحتوى لحفظ الحقوق الفكرية ونشر الكتب!');
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (localStorage.getItem('security_copy_protection') === 'true') {
        e.preventDefault();
        showToast('🛡️ تم قفل القائمة السريعة لحماية حقوق النشر.');
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (localStorage.getItem('security_copy_protection') === 'true') {
        // Prevent Ctrl+C / Cmd+C
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
          e.preventDefault();
          showToast('⚠️ تم حظر نسخ النصوص لحماية الملكية الفكرية!');
        }
        // Prevent Ctrl+P / Cmd+P (Print)
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
          e.preventDefault();
          showToast('🖨️ غير مسموح بطباعة أو تصدير كتابة الفصل حالياً.');
        }
      }
    };

    document.addEventListener('copy', handleCopy);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Synchronize loadedPages when book.id changes
  useEffect(() => {
    const defaultPages = getCompleteBookPages(book);
    for (let i = 0; i < defaultPages.length; i++) {
      const cached = localStorage.getItem(`real_book_page_${book.id}_${i}`);
      if (cached) {
        defaultPages[i] = cached;
      }
    }
    setLoadedPages(defaultPages);

    const realMap: Record<number, boolean> = {};
    for (let i = 0; i < book.pagesCount; i++) {
      if (localStorage.getItem(`real_book_page_${book.id}_${i}`)) {
        realMap[i] = true;
      }
    }
    setIsRealPage(realMap);
    setLoadingPageIndices({});
  }, [book.id]);

  const totalPages = loadedPages.length;

  const fetchRealPage = async (pageIndex: number) => {
    if (loadingPageIndices[pageIndex] || isRealPage[pageIndex]) return;

    setLoadingPageIndices(prev => ({ ...prev, [pageIndex]: true }));

    try {
      const response = await fetch("/api/books/page", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId: book.id,
          title: book.title,
          author: book.author,
          pageIdx: pageIndex,
          category: book.category,
          description: book.description
        })
      });

      if (!response.ok) {
        throw new Error("Failed to fetch real page");
      }

      const data = await response.json();
      if (data.text) {
        localStorage.setItem(`real_book_page_${book.id}_${pageIndex}`, data.text);
        
        setLoadedPages(prev => {
          const updated = [...prev];
          updated[pageIndex] = data.text;
          return updated;
        });

        setIsRealPage(prev => ({ ...prev, [pageIndex]: true }));
      }
    } catch (err) {
      console.error("Error fetching real page:", err);
    } finally {
      setLoadingPageIndices(prev => ({ ...prev, [pageIndex]: false }));
    }
  };

  useEffect(() => {
    // Fetch current page if not already real text
    if (!isRealPage[currentPage] && !loadingPageIndices[currentPage]) {
      fetchRealPage(currentPage);
    }

    // Pre-fetch next page if it exists
    const nextPage = currentPage + 1;
    if (nextPage < totalPages && !isRealPage[nextPage] && !loadingPageIndices[nextPage]) {
      const timer = setTimeout(() => {
        fetchRealPage(nextPage);
      }, 1500); // 1.5 seconds delay before prefetching
      return () => clearTimeout(timer);
    }
  }, [currentPage, book.id, isRealPage, totalPages]);

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      const next = currentPage + 1;
      setDirection('forward');
      setCurrentPage(next);
      onSaveProgress(book.id, next);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 0) {
      const prev = currentPage - 1;
      setDirection('backward');
      setCurrentPage(prev);
      onSaveProgress(book.id, prev);
    }
  };

  // Theme Styling Configuration
  const themeStyles = {
    DARK: {
      bg: 'bg-[#070B1A]',
      cardBg: 'bg-[#0d1222]/90 border border-white/5 shadow-2xl',
      paperBg: 'bg-[#0f1426] border-white/5 shadow-md',
      crease: 'from-black/40 via-black/15 to-transparent',
      text: 'text-slate-200',
      heading: 'text-[#C084FC]',
      controlsBg: 'bg-[#0d1222]/95 border-t border-white/10'
    },
    SEPIA: {
      bg: 'bg-[#F4ECD8]',
      cardBg: 'bg-[#EAE0C5] border border-amber-900/15 shadow-xl',
      paperBg: 'bg-[#ECE2C7] border-amber-900/10 shadow-md',
      crease: 'from-amber-950/20 via-amber-950/5 to-transparent',
      text: 'text-amber-950',
      heading: 'text-amber-900',
      controlsBg: 'bg-[#EAE0C5] border-t border-amber-900/10'
    },
    LIGHT: {
      bg: 'bg-slate-50',
      cardBg: 'bg-white border border-slate-200 shadow-xl',
      paperBg: 'bg-slate-50/80 border-slate-200/80 shadow-md',
      crease: 'from-slate-300/35 via-slate-100/5 to-transparent',
      text: 'text-slate-800',
      heading: 'text-slate-900',
      controlsBg: 'bg-white border-t border-slate-200'
    },
    NEON_GLOW: {
      bg: 'bg-[#03000A]',
      cardBg: 'bg-[#0a0518]/95 border border-[#EC4899]/30 shadow-[0_0_20px_rgba(236,72,153,0.15)]',
      paperBg: 'bg-[#0e0722] border-[#EC4899]/20 shadow-md',
      crease: 'from-[#EC4899]/20 via-[#EC4899]/5 to-transparent',
      text: 'text-cyan-300 font-medium drop-shadow-[0_0_6px_rgba(34,211,238,0.3)]',
      heading: 'text-pink-500 drop-shadow-[0_0_8px_rgba(236,72,153,0.5)]',
      controlsBg: 'bg-[#0a0518]/95 border-t border-[#EC4899]/30 shadow-[0_-5px_20px_rgba(236,72,153,0.1)]'
    }
  };

  const selectedTheme = themeStyles[theme];

  const getFontFamilyClass = () => {
    switch (fontFamily) {
      case 'SANS': return 'font-sans';
      case 'MONO': return 'font-mono';
      case 'SERIF': return 'font-serif leading-[1.8]';
      default: return 'font-serif leading-[1.8]';
    }
  };

  return (
    <div className={`w-full h-full relative overflow-hidden flex flex-col select-none transition-colors duration-300 ${selectedTheme.bg}`}>
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="absolute top-20 left-1/2 -translate-x-1/2 z-50 bg-[#8A2BE2] text-white px-5 py-2 rounded-full text-xs font-bold shadow-lg border border-white/20 flex items-center gap-2 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Reading Bar - Hides on fullscreen */}
      {!isFullscreen && (
        <div className={`px-5 pt-6 pb-4 flex items-center justify-between border-b border-white/5 z-10 transition-colors ${selectedTheme.cardBg}`}>
          <div className="flex items-center gap-3">
            <button 
              onClick={onGoBack || (() => onNavigate('BOOK_DETAILS'))}
              className={`w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 transition-colors cursor-pointer ${theme === 'LIGHT' ? 'text-slate-700 hover:bg-slate-100 border-slate-200' : 'hover:text-white'}`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <div>
              <h4 className="text-[10px] text-slate-500 font-bold">قراءة في الفصل الأول</h4>
              <h2 className={`text-xs font-extrabold truncate max-w-[150px] ${selectedTheme.heading}`}>{book.title}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsFullscreen(true)}
              className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="w-10 h-10 rounded-xl bg-[#8A2BE2]/10 border border-[#8A2BE2]/30 flex items-center justify-center text-[#C084FC] hover:text-white cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen Minimize button floating */}
      {isFullscreen && (
        <button
          onClick={() => setIsFullscreen(false)}
          className="absolute top-6 left-6 z-50 w-10 h-10 rounded-full bg-black/40 border border-white/10 flex items-center justify-center text-white backdrop-blur-md cursor-pointer shadow-lg"
        >
          <Minimize2 className="w-4 h-4" />
        </button>
      )}

      {/* Main 3D Book Content Canvas with Realistic Paper Page Flips */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-4 relative select-none overflow-hidden" style={{ perspective: '1200px' }} dir="rtl">
        
        {/* Dynamic Background Stack of Pages for Left Side (Future pages) */}
        {currentPage < totalPages - 1 && (
          <div className="absolute w-full max-w-[360px] sm:max-w-[400px] h-[410px] sm:h-[450px] z-0 pointer-events-none" style={{ transformStyle: 'preserve-3d' }}>
            <div className={`absolute inset-y-1.5 left-[-4px] w-full h-full rounded-l-2xl rounded-r-md border opacity-80 ${selectedTheme.paperBg} -rotate-[0.5deg]`} />
            <div className={`absolute inset-y-3.5 left-[-8px] w-full h-full rounded-l-2xl rounded-r-md border opacity-50 ${selectedTheme.paperBg} -rotate-[1.5deg]`} />
          </div>
        )}

        {/* Dynamic Background Stack of Pages for Right Side (Past pages) */}
        {currentPage > 0 && (
          <div className="absolute w-full max-w-[360px] sm:max-w-[400px] h-[410px] sm:h-[450px] z-0 pointer-events-none" style={{ transformStyle: 'preserve-3d' }}>
            <div className={`absolute inset-y-1.5 right-[-4px] w-full h-full rounded-r-2xl rounded-l-md border opacity-80 ${selectedTheme.paperBg} rotate-[0.5deg]`} />
            <div className={`absolute inset-y-3.5 right-[-8px] w-full h-full rounded-r-2xl rounded-l-md border opacity-50 ${selectedTheme.paperBg} rotate-[1.5deg]`} />
          </div>
        )}

        {/* The 3D Animating Flip Page Container */}
        <div className="w-full max-w-[360px] sm:max-w-[400px] h-[410px] sm:h-[450px] relative z-10" style={{ transformStyle: 'preserve-3d' }}>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentPage}
              custom={direction}
              variants={pageFlipVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(e, info) => {
                const swipeThreshold = 50;
                if (info.offset.x > swipeThreshold) {
                  // Swipe Left-to-Right (Arabic backward/prev)
                  handlePrevPage();
                } else if (info.offset.x < -swipeThreshold) {
                  // Swipe Right-to-Left (Arabic forward/next)
                  handleNextPage();
                }
              }}
              className={`w-full h-full relative rounded-l-2xl rounded-r-md border px-5 py-5 overflow-hidden flex flex-col justify-between ${selectedTheme.cardBg} select-text`}
              style={{ transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
            >
              {/* Center spine crease effect overlay (RTL right-hinged) */}
              <div className={`absolute top-0 right-0 w-6 h-full bg-gradient-to-l ${selectedTheme.crease} pointer-events-none z-10 opacity-80`} />
              <div className="absolute top-0 right-0 w-[1.5px] h-full bg-black/10 pointer-events-none z-10" />

              {/* Scrollable page body */}
              <div 
                className={`flex-1 overflow-y-auto scrollbar-none pr-3 pl-1 select-text text-right ${getFontFamilyClass()}`}
                style={{ fontSize: `${fontSize}px` }}
              >
                {loadingPageIndices[currentPage] && !isRealPage[currentPage] && (
                  <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400 select-none animate-pulse">
                    <Sparkles className="w-8 h-8 text-[#C084FC] animate-spin" style={{ animationDuration: '3s' }} />
                    <span className="text-xs font-bold text-slate-400">جاري جلب النص الأصلي الموثق...</span>
                  </div>
                )}

                {(!loadingPageIndices[currentPage] || isRealPage[currentPage]) && (
                  <>
                    {isRealPage[currentPage] && (
                      <div className="flex items-center gap-1 justify-end mb-3 text-[10px] text-amber-500 font-bold select-none opacity-80 animate-fade-in">
                        <Sparkles className="w-3 h-3 text-amber-400" />
                        <span>النص الأصلي الموثق</span>
                      </div>
                    )}
                    {(loadedPages[currentPage] || "").split('\n\n').map((paragraph, index) => (
                      <p key={index} className={`mb-4 text-justify leading-relaxed ${selectedTheme.text}`}>
                        {paragraph}
                      </p>
                    ))}
                  </>
                )}
              </div>

              {/* Tactile Page Footer Header for Bookish Experience */}
              <div className="text-[9px] text-slate-500 font-serif border-t border-white/5 pt-2 flex justify-between items-center mt-2 select-none">
                <span className="opacity-60">{book.author}</span>
                <span className="font-extrabold tracking-widest text-[#C084FC]">صفحة {currentPage + 1}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Floating control Settings panel inside reader */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className={`absolute bottom-20 left-4 right-4 z-40 p-5 rounded-3xl border shadow-xl flex flex-col gap-4 backdrop-blur-md text-right ${selectedTheme.cardBg}`}
            dir="rtl"
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <span className="text-xs font-bold text-[#C084FC]">تعديل واجهة القراءة</span>
              <button 
                onClick={() => setShowSettings(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                إغلاق
              </button>
            </div>

            {/* Font size adjustment slider */}
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="text-slate-400">حجم الخط:</span>
              <div className="flex-1 flex items-center gap-3">
                <span className="text-[10px] text-slate-500 font-bold">A</span>
                <input
                  type="range"
                  min="12"
                  max="28"
                  value={fontSize}
                  onChange={(e) => setFontSize(parseInt(e.target.value))}
                  className="flex-grow accent-[#8A2BE2]"
                />
                <span className="text-base text-slate-300 font-bold">A</span>
              </div>
            </div>

            {/* Themes Selector */}
            <div className="flex flex-col gap-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">المظهر والنمط البصري:</span>
              </div>
              <div className="flex flex-wrap gap-1.5 justify-start" dir="rtl">
                <button
                  onClick={() => setTheme('DARK')}
                  className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-1 text-[10px] ${theme === 'DARK' ? 'bg-[#8A2BE2]/20 border-[#C084FC]/50 text-white font-bold' : 'bg-slate-900/50 border-white/5 text-slate-400'}`}
                >
                  <Moon className="w-3 h-3 text-indigo-400" />
                  <span>ليلي</span>
                </button>
                <button
                  onClick={() => setTheme('SEPIA')}
                  className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-1 text-[10px] ${theme === 'SEPIA' ? 'bg-amber-100 border-amber-900/20 text-amber-950 font-bold' : 'bg-slate-900/50 border-white/5 text-slate-400'}`}
                >
                  <Sun className="w-3 h-3 text-amber-600" />
                  <span>كلاسيك</span>
                </button>
                <button
                  onClick={() => setTheme('LIGHT')}
                  className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-1 text-[10px] ${theme === 'LIGHT' ? 'bg-white border-slate-300 text-slate-900 font-bold' : 'bg-slate-900/50 border-white/5 text-slate-400'}`}
                >
                  <Sun className="w-3 h-3 text-yellow-500" />
                  <span>نهاري</span>
                </button>
                <button
                  onClick={() => setTheme('NEON_GLOW')}
                  className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-1 text-[10px] ${theme === 'NEON_GLOW' ? 'bg-pink-500/20 border-pink-500/60 text-pink-400 font-bold shadow-[0_0_12px_rgba(236,72,153,0.3)]' : 'bg-slate-900/50 border-white/5 text-slate-400'}`}
                >
                  <Sparkles className="w-3 h-3 text-pink-500 animate-pulse" />
                  <span>نيون متوهج 🌌</span>
                </button>
              </div>
            </div>

            {/* Font Family Selection */}
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="text-slate-400">نوع الخط:</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setFontFamily('SERIF')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${fontFamily === 'SERIF' ? 'bg-[#8A2BE2]/20 border-[#C084FC]/50 text-white' : 'bg-slate-900/50 border-white/5 text-slate-400'}`}
                >
                  نسخي (ديواني)
                </button>
                <button
                  onClick={() => setFontFamily('SANS')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${fontFamily === 'SANS' ? 'bg-[#8A2BE2]/20 border-[#C084FC]/50 text-white' : 'bg-slate-900/50 border-white/5 text-slate-400'}`}
                >
                  رقعي (حديث)
                </button>
                <button
                  onClick={() => setFontFamily('MONO')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${fontFamily === 'MONO' ? 'bg-[#8A2BE2]/20 border-[#C084FC]/50 text-white' : 'bg-slate-900/50 border-white/5 text-slate-400'}`}
                >
                  برمجي (تقني)
                </button>
              </div>
            </div>

            {/* Background Ambient Sounds */}
            <div className="border-t border-white/5 pt-3 mt-1 flex flex-col gap-2 text-right">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#C084FC]">الأصوات الخلفية الطبيعية 🎵</span>
                {activeSound !== 'none' && (
                  <span className="text-[10px] text-indigo-400 animate-pulse flex items-center gap-1 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                    مُفعَّل الآن
                  </span>
                )}
              </div>
              <p className="text-[9px] text-slate-500 leading-normal">أصوات هادئة مريحة مدمجة لمساعدتك على التركيز التام والاندماج أثناء القراءة</p>
              
              {/* Sounds Buttons Grid */}
              <div className="grid grid-cols-4 gap-2 mt-0.5">
                {AMBIENT_SOUNDS.map((sound) => {
                  const SoundIcon = sound.icon;
                  const isActive = activeSound === sound.id;
                  return (
                    <button
                      key={sound.id}
                      onClick={() => setActiveSound(sound.id)}
                      className={`py-1.5 px-0.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-[0_0_10px_rgba(99,102,241,0.15)]'
                          : 'bg-slate-900/40 border-white/5 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <SoundIcon className={`w-3.5 h-3.5 ${isActive ? 'animate-bounce' : ''}`} style={{ animationDuration: '3s' }} />
                      <span className="text-[9px] font-bold">{sound.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Sound Volume Slider */}
              {activeSound !== 'none' && (
                <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400 bg-slate-950/45 p-1.5 rounded-xl border border-white/5">
                  <Volume2 className="w-3 h-3 text-indigo-400" />
                  <span className="shrink-0 text-[9px]">شدة الصوت:</span>
                  <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.05"
                    value={soundVolume}
                    onChange={(e) => setSoundVolume(parseFloat(e.target.value))}
                    className="flex-1 accent-indigo-500 h-1 bg-white/10 rounded-full appearance-none cursor-pointer"
                  />
                  <span className="w-6 text-left font-mono text-[9px]">{Math.round(soundVolume * 100)}%</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Pagination Control Bar */}
      <div className={`px-5 py-4 flex flex-col gap-3 border-t border-white/5 z-10 transition-colors ${selectedTheme.controlsBg}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* Back a page */}
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 0}
              className={`w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center cursor-pointer disabled:opacity-30 ${theme === 'LIGHT' ? 'text-slate-800' : 'text-white'}`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Elegant Home button moved here */}
            <button
              onClick={onGoBack || (() => onNavigate('HOME'))}
              className={`w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 transition-colors cursor-pointer hover:text-white`}
              title="الصفحة الرئيسية"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>

          {/* Progress Indicators */}
          <div className="text-center">
            <span className={`text-xs font-extrabold ${selectedTheme.heading}`}>
              صفحة {currentPage + 1} من {totalPages}
            </span>
            <p className="text-[9px] text-slate-500 font-semibold mt-0.5">اسحب أو انقر للتنقل</p>
          </div>

          <div className="flex items-center gap-2">
            {/* Elegant Bookmark Button moved here */}
            <button
              onClick={handleToggleBookmark}
              className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                bookmarkedPage === currentPage
                  ? 'bg-amber-500/20 border-amber-500 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.25)]'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
              }`}
              title={bookmarkedPage === currentPage ? 'إزالة علامة القراءة' : 'حفظ علامة القراءة'}
            >
              <Bookmark className={`w-4 h-4 ${bookmarkedPage === currentPage ? 'fill-current text-amber-400' : ''}`} />
            </button>

            {/* Forward a page */}
            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages - 1}
              className={`w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center cursor-pointer disabled:opacity-30 ${theme === 'LIGHT' ? 'text-slate-800' : 'text-white'}`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Linear progress timeline bar */}
        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-[#3B82F6] to-[#8A2BE2]"
            style={{ width: `${((currentPage + 1) / totalPages) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}

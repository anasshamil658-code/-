/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bookmark, Star, Play, CheckCircle, RefreshCw, BookOpen, 
  ChevronRight, Upload, Plus, X, FileText, Image as ImageIcon, 
  AlertCircle, Tag, Type, HelpCircle, ArrowLeft
} from 'lucide-react';
import { Book, LibraryTab, ScreenType } from '../types';
import { getBookById, addCustomBook, BOOKS } from '../books';
import { BookCover } from './BookCover';

interface LibraryScreenProps {
  onNavigate: (screen: ScreenType) => void;
  onSelectBook: (book: Book) => void;
  favorites: string[];
  readingProgress: { [bookId: string]: number }; // Map of bookId -> page index
  onToggleFavorite: (bookId: string) => void;
  onGoBack?: () => void;
  autoOpenUpload?: boolean;
  onCloseUpload?: () => void;
}

export default function LibraryScreen({
  onNavigate,
  onSelectBook,
  favorites,
  readingProgress,
  onToggleFavorite,
  onGoBack,
  autoOpenUpload,
  onCloseUpload
}: LibraryScreenProps) {
  const [activeTab, setActiveTab] = useState<LibraryTab>('READING_NOW');
  const [refreshCounter, setRefreshCounter] = useState(0);

  // Upload Form Modal States
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // React to autoOpenUpload from the bottom bar
  React.useEffect(() => {
    if (autoOpenUpload) {
      setActiveTab('UPLOADED');
      setIsUploadModalOpen(true);
    }
  }, [autoOpenUpload]);

  const handleCloseModal = () => {
    setIsUploadModalOpen(false);
    if (onCloseUpload) {
      onCloseUpload();
    }
  };
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookCategory, setBookCategory] = useState('novels');
  const [bookDescription, setBookDescription] = useState('');
  const [bookTags, setBookTags] = useState('');
  
  // Content Method: 'file' | 'manual'
  const [contentMethod, setContentMethod] = useState<'file' | 'manual'>('file');
  const [manualText, setManualText] = useState('');
  const [fileContent, setFileContent] = useState<string[]>([]);
  const [fileName, setFileName] = useState('');
  const [dragActive, setDragActive] = useState(false);
  
  // Cover image: base64 Data URL or empty
  const [coverImage, setCoverImage] = useState('');
  const [coverFileName, setCoverFileName] = useState('');

  // Form Validation & Status
  const [formError, setFormError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [newlyCreatedBook, setNewlyCreatedBook] = useState<Book | null>(null);

  // Categories list for select dropdown
  const categoriesList = [
    { id: 'novels', name: 'روايات وأدب' },
    { id: 'history', name: 'تاريخ وسير' },
    { id: 'science', name: 'علوم ومعرفة' },
    { id: 'self-dev', name: 'تطوير الذات' },
    { id: 'religion', name: 'دين وفكر' },
    { id: 'philosophy', name: 'فلسفة وحكمة' },
    { id: 'business', name: 'مال وأعمال' },
    { id: 'poetry', name: 'شعر وأدب' },
    { id: 'mysteries', name: 'غموض وتشويق' },
    { id: 'children', name: 'أطفال وعائلة' },
    { id: 'love', name: 'حب ورومانسية' }
  ];

  // Split plain text into pages gracefully
  const splitTextIntoPages = (text: string, charsPerPage = 1200): string[] => {
    if (!text.trim()) return [];
    
    const cleanText = text.replace(/\r\n/g, '\n');
    const paragraphs = cleanText.split('\n');
    const pages: string[] = [];
    let currentPage = '';
    
    for (const para of paragraphs) {
      if ((currentPage + '\n' + para).length > charsPerPage) {
        if (currentPage.trim()) {
          pages.push(currentPage.trim());
        }
        currentPage = para;
      } else {
        currentPage += (currentPage ? '\n' : '') + para;
      }
    }
    
    if (currentPage.trim()) {
      pages.push(currentPage.trim());
    }
    
    return pages.length > 0 ? pages : [cleanText];
  };

  // Drag and Drop Handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleTextFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleTextFile(e.target.files[0]);
    }
  };

  const handleTextFile = (file: File) => {
    if (!file.name.endsWith('.txt') && !file.name.endsWith('.md')) {
      setFormError('يرجى اختيار ملف نصي بصيغة (.txt) أو (.md) فقط.');
      return;
    }
    setFormError('');
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        const pages = splitTextIntoPages(text);
        setFileContent(pages);
      }
    };
    reader.readAsText(file);
  };

  // Cover Image Handler
  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith('image/')) {
        setFormError('يرجى اختيار ملف صورة صالح للغلاف.');
        return;
      }
      setCoverFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        if (base64) {
          setCoverImage(base64);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Reset the upload form
  const resetForm = () => {
    setBookTitle('');
    setBookAuthor('');
    setBookCategory('novels');
    setBookDescription('');
    setBookTags('');
    setContentMethod('file');
    setManualText('');
    setFileContent([]);
    setFileName('');
    setCoverImage('');
    setCoverFileName('');
    setFormError('');
    setUploadSuccess(false);
    setNewlyCreatedBook(null);
  };

  // Form Submit Handler
  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!bookTitle.trim()) {
      setFormError('عنوان الكتاب مطلوب.');
      return;
    }

    if (!bookAuthor.trim()) {
      setFormError('اسم المؤلف مطلوب.');
      return;
    }

    let finalPages: string[] = [];
    if (contentMethod === 'manual') {
      if (!manualText.trim()) {
        setFormError('يرجى كتابة أو لصق محتوى الكتاب.');
        return;
      }
      finalPages = splitTextIntoPages(manualText);
    } else {
      if (fileContent.length === 0) {
        setFormError('يرجى تحميل ملف نصي يحتوي على صفحات الكتاب.');
        return;
      }
      finalPages = fileContent;
    }

    // Prepare tags
    const tagsArray = bookTags
      ? bookTags.split(',').map(t => t.trim()).filter(Boolean)
      : ['كتاب مرفوع', categoriesList.find(c => c.id === bookCategory)?.name || 'أخرى'];

    // Create custom unique ID
    const uniqueId = `custom-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;

    // Build the book object
    const newBook: Book = {
      id: uniqueId,
      title: bookTitle.trim(),
      author: bookAuthor.trim(),
      rating: 5.0,
      reviewsCount: '1',
      coverUrl: coverImage || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&auto=format&fit=crop&q=80',
      description: bookDescription.trim() || 'كتاب شخصي تم رفعه ومطالعته بأناقة عبر المنصة.',
      category: bookCategory,
      tags: tagsArray,
      pagesCount: finalPages.length,
      content: finalPages,
      isPremium: false
    };

    // Save to books database (updates global array + localStorage)
    addCustomBook(newBook);
    
    // Increment refresh state
    setRefreshCounter(prev => prev + 1);

    // Show success
    setNewlyCreatedBook(newBook);
    setUploadSuccess(true);
  };

  // Filter book database based on active tab and progress metrics using the dynamic million book resolver
  const getFilteredBooks = () => {
    switch (activeTab) {
      case 'FAVORITES':
        return favorites.map(id => getBookById(id)).filter(Boolean) as Book[];
      case 'READING_NOW': {
        const readingIds = Object.keys(readingProgress);
        return readingIds
          .map(id => getBookById(id))
          .filter(Boolean)
          .filter((b) => {
            const prog = readingProgress[b!.id];
            return prog !== undefined && prog < b!.pagesCount - 1;
          }) as Book[];
      }
      case 'COMPLETED': {
        const completedIds = Object.keys(readingProgress);
        return completedIds
          .map(id => getBookById(id))
          .filter(Boolean)
          .filter((b) => {
            const prog = readingProgress[b!.id];
            return prog !== undefined && prog >= b!.pagesCount - 1;
          }) as Book[];
      }
      case 'SAVED': {
        const savedIds = Array.from(new Set([...favorites, ...Object.keys(readingProgress)]));
        return savedIds.map(id => getBookById(id)).filter(Boolean) as Book[];
      }
      case 'UPLOADED': {
        return BOOKS.filter(b => b.id.startsWith('custom-'));
      }
      default:
        return [];
    }
  };

  const filtered = getFilteredBooks();

  const tabs: { id: LibraryTab; label: string }[] = [
    { id: 'READING_NOW', label: 'أقرأ حاليًا' },
    { id: 'FAVORITES', label: 'المفضلة' },
    { id: 'UPLOADED', label: 'مرفوعاتي' },
    { id: 'COMPLETED', label: 'مكتملة' },
    { id: 'SAVED', label: 'المحفوظة' }
  ];

  return (
    <div className="w-full h-full pb-20 overflow-y-auto bg-[#070B1A] select-none text-white scrollbar-none relative" dir="rtl">
      {/* Background soft lighting */}
      <div className="absolute w-40 h-40 rounded-full bg-[#8A2BE2]/5 blur-[60px] top-10 left-10" />

      {/* Screen Title & Header */}
      <div className="px-5 pt-6 pb-4 flex items-center justify-between border-b border-white/5 sticky top-0 bg-[#070B1Ac0]/90 backdrop-blur-md z-30">
        <div className="flex items-center gap-3">
          <button 
            onClick={onGoBack || (() => onNavigate('HOME'))}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer animate-none"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <div className="text-right">
            <h2 className="text-lg font-bold text-white leading-tight">مكتبتي الشخصية</h2>
            <p className="text-[10px] text-slate-500 mt-0.5">تابع تقدم قراءتك ونظم رفوف كتبك بسهولة</p>
          </div>
        </div>

        {/* Dynamic Premium Uploader Button */}
        <button
          onClick={() => {
            resetForm();
            setIsUploadModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-[#8A2BE2] to-[#3B82F6] hover:from-[#9d44f6] hover:to-[#4e92fc] active:scale-95 transition-all rounded-xl border border-white/10 shadow-[0_4px_12px_rgba(138,43,226,0.25)] text-xs font-bold cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>رفع كتاب</span>
        </button>
      </div>

      {/* Navigation Subtabs */}
      <div className="px-5 mt-4">
        <div className="flex border-b border-white/5 h-10 gap-3 overflow-x-auto scrollbar-none whitespace-nowrap">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative h-full px-2 flex items-center justify-center text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                  isActive ? 'text-[#C084FC]' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="libraryTabUnderline"
                    className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#C084FC] rounded-full shadow-[0_0_8px_#C084FC]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Book Shelves Grid Content */}
      <div className="p-5">
        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {filtered.map((book) => {
              const hasProgress = readingProgress[book.id] !== undefined;
              const pageIdx = readingProgress[book.id] || 0;
              const totalPages = book.pagesCount;
              const progressPct = Math.round(((pageIdx + 1) / totalPages) * 100);
              const isFav = favorites.includes(book.id);

              return (
                <div
                  key={book.id}
                  className="bg-gradient-to-b from-[#121829]/90 to-[#0d1222]/90 border border-white/5 rounded-[22px] p-2.5 flex flex-col justify-between hover:border-[#C084FC]/40 transition-all shadow-md relative group"
                >
                  <div className="relative aspect-[3/4.2] rounded-xl overflow-hidden mb-2.5">
                    <BookCover book={book} />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070B1A]/85 via-transparent to-transparent" />

                    {/* Quick Resume Hover Circle overlay */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/40 backdrop-blur-[1px] transition-all duration-300">
                      <button
                        onClick={() => onSelectBook(book)}
                        className="w-10 h-10 rounded-full bg-[#8A2BE2] text-white flex items-center justify-center shadow-lg active:scale-90 transition-transform cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-white translate-x-[-1px]" />
                      </button>
                    </div>

                    {/* Bookmark Favorite dot at top */}
                    <button
                      onClick={() => onToggleFavorite(book.id)}
                      className="absolute top-2 right-2 w-6 h-6 rounded-md bg-[#070B1Ac0]/90 border border-white/5 flex items-center justify-center text-slate-400 cursor-pointer z-10"
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isFav ? 'text-[#C084FC] fill-[#C084FC]' : ''}`} />
                    </button>

                    {/* Custom Book Indicator Badge */}
                    {book.id.startsWith('custom-') && (
                      <div className="absolute top-2 left-2 px-1.5 py-0.5 bg-[#8A2BE2] border border-[#a14eff]/50 text-[6px] font-bold text-white rounded uppercase tracking-wider shadow">
                        شخصي
                      </div>
                    )}

                    {/* Progress percentage pill tag */}
                    {hasProgress && (
                      <div className="absolute bottom-2 left-2 px-1.5 py-0.5 bg-black/60 backdrop-blur-md border border-white/5 text-[8px] font-bold text-[#C084FC] rounded-md">
                        {progressPct}% مقروء
                      </div>
                    )}
                  </div>

                  {/* Metadata and progress slide */}
                  <div className="text-right">
                    <h3
                      onClick={() => onSelectBook(book)}
                      className="text-[10px] font-bold text-white truncate hover:text-[#C084FC] transition-colors cursor-pointer"
                    >
                      {book.title}
                    </h3>
                    <p className="text-[8px] text-slate-500 mt-0.5 truncate">{book.author}</p>

                    {/* Progress bar line representation */}
                    {hasProgress ? (
                      <div className="mt-3">
                        <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-[#3B82F6] to-[#C084FC]"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[7px] text-slate-500 mt-1 font-mono">
                          <span>ص {pageIdx + 1}</span>
                          <span>متبقي {totalPages - pageIdx - 1} ص</span>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-0.5 text-amber-400 text-[9px] font-bold">
                          <Star className="w-3 h-3 fill-amber-400" />
                          <span>{book.rating}</span>
                        </div>
                        
                        <button
                          onClick={() => onSelectBook(book)}
                          className="px-2 py-0.5 bg-[#8A2BE2]/10 border border-[#8A2BE2]/30 text-[#C084FC] text-[8px] font-bold rounded-md hover:bg-[#8A2BE2]/20 transition-all cursor-pointer"
                        >
                          ابدأ الآن
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-12 h-12 rounded-full bg-white/5 border border-white/5 flex items-center justify-center mb-4 text-slate-500">
              <BookOpen className="w-5 h-5 text-slate-400" />
            </div>
            <h4 className="text-xs font-bold text-slate-300">الرفوف فارغة حاليًا</h4>
            <p className="text-[10px] text-slate-500 mt-1 max-w-[220px] leading-relaxed">
              {activeTab === 'UPLOADED' 
                ? 'لم تقم برفع أي كتب شخصية بعد. انقر على "رفع كتاب" بالقرص العلوي لبناء مكتبتك الخاصة!'
                : 'اختر الكتب المفضلة لديك أو ابدأ القراءة لتظهر الكتب في هذا الرف.'}
            </p>
            
            {activeTab === 'UPLOADED' ? (
              <button
                onClick={() => {
                  resetForm();
                  setIsUploadModalOpen(true);
                }}
                className="mt-4 px-4 py-2 bg-gradient-to-r from-[#8A2BE2] to-[#3B82F6] text-white text-[10px] font-bold rounded-xl active:scale-95 transition-all shadow-md cursor-pointer"
              >
                ارفع كتابك الأول الآن
              </button>
            ) : (
              <button
                onClick={() => onNavigate('HOME')}
                className="mt-4 px-4 py-2 bg-gradient-to-r from-[#8A2BE2] to-[#3B82F6] text-white text-[10px] font-bold rounded-xl active:scale-95 transition-all shadow-md cursor-pointer"
              >
                استكشف كتب المنصة
              </button>
            )}
          </div>
        )}
      </div>

      {/* --- PREMIUM ELEGANT BOOK UPLOADER OVERLAY DIALOG --- */}
      <AnimatePresence>
        {isUploadModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col justify-end p-0"
          >
            {/* Modal Body Container */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="w-full h-[90%] bg-gradient-to-b from-[#0b0f1e] to-[#070a14] rounded-t-[32px] border-t border-white/10 flex flex-col overflow-hidden text-right shadow-[0_-10px_40px_rgba(0,0,0,0.8)]"
            >
              {/* Modal Header */}
              <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between sticky top-0 bg-[#0b0f1e]/90 backdrop-blur-md z-10 shrink-0">
                <button
                  onClick={handleCloseModal}
                  className="w-8 h-8 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="text-right">
                  <h3 className="text-sm font-black text-white flex items-center gap-2 justify-end">
                    <Upload className="w-4 h-4 text-[#C084FC]" />
                    <span>رفع وإضافة كتاب جديد</span>
                  </h3>
                  <p className="text-[9px] text-slate-500">ارفع ملفاتك الخاصة واقرأها بمشغل الكتب التفاعلي</p>
                </div>
              </div>

              {/* Form Content Scrollable area */}
              <div className="p-5 flex-1 overflow-y-auto scrollbar-none space-y-4">
                
                {uploadSuccess ? (
                  /* --- SUCCESS STATE VIEW --- */
                  <motion.div 
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex flex-col items-center justify-center py-8 text-center"
                  >
                    <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4 animate-bounce">
                      <CheckCircle className="w-8 h-8" />
                    </div>
                    <h4 className="text-sm font-bold text-white">🎉 تم رفع كتابك بنجاح!</h4>
                    <p className="text-[10px] text-slate-400 mt-2 max-w-[280px] leading-relaxed">
                      تم تجهيز كتاب <span className="text-[#C084FC] font-bold">"{newlyCreatedBook?.title}"</span> وحفظه بنجاح على رفوفك الشخصية. يمكنك الآن مطالعته بالكامل!
                    </p>

                    {newlyCreatedBook && (
                      <div className="my-6 w-36 aspect-[3/4.2] rounded-xl overflow-hidden shadow-[0_10px_25px_rgba(0,0,0,0.5)]">
                        <BookCover book={newlyCreatedBook} />
                      </div>
                    )}

                    <div className="flex flex-col gap-2.5 w-full max-w-[240px]">
                      <button
                        onClick={() => {
                          if (newlyCreatedBook) {
                            onSelectBook(newlyCreatedBook);
                            onNavigate('READING');
                          }
                          handleCloseModal();
                        }}
                        className="w-full py-2.5 bg-gradient-to-r from-[#8A2BE2] to-[#3B82F6] text-white text-xs font-bold rounded-xl active:scale-95 transition-all shadow-md cursor-pointer"
                      >
                        ابدأ القراءة الآن
                      </button>

                      <button
                        onClick={() => {
                          resetForm();
                          setActiveTab('UPLOADED');
                        }}
                        className="w-full py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 text-xs font-bold rounded-xl active:scale-95 transition-all cursor-pointer"
                      >
                        رفع كتاب آخر
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  /* --- UPLOAD FORM VIEW --- */
                  <form onSubmit={handleUploadSubmit} className="space-y-4">
                    {formError && (
                      <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] rounded-xl flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span className="font-bold">{formError}</span>
                      </div>
                    )}

                    {/* Book Metadata Grid */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1 justify-end">
                          <Type className="w-3 h-3 text-slate-500" />
                          <span>عنوان الكتاب *</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={bookTitle}
                          onChange={(e) => setBookTitle(e.target.value)}
                          placeholder="مثال: رحلتي مع القراءة"
                          className="w-full p-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-[#8A2BE2]/50 text-white text-xs font-bold outline-none text-right transition-colors"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1 justify-end">
                          <HelpCircle className="w-3 h-3 text-slate-500" />
                          <span>اسم المؤلف *</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={bookAuthor}
                          onChange={(e) => setBookAuthor(e.target.value)}
                          placeholder="مثال: الكاتب شامل"
                          className="w-full p-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-[#8A2BE2]/50 text-white text-xs font-bold outline-none text-right transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {/* Category Selector */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 block">التصنيف الرئيسي</label>
                        <select
                          value={bookCategory}
                          onChange={(e) => setBookCategory(e.target.value)}
                          className="w-full p-2.5 rounded-xl bg-[#0d1122] border border-white/10 focus:border-[#8A2BE2]/50 text-white text-xs font-bold outline-none text-right transition-colors cursor-pointer"
                        >
                          {categoriesList.map((cat) => (
                            <option key={cat.id} value={cat.id} className="bg-[#0b0f1e] text-white">
                              {cat.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Tags */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1 justify-end">
                          <Tag className="w-3 h-3 text-slate-500" />
                          <span>الوسوم (مفصولة بفواصل)</span>
                        </label>
                        <input
                          type="text"
                          value={bookTags}
                          onChange={(e) => setBookTags(e.target.value)}
                          placeholder="رواية, غموض, مغامرة"
                          className="w-full p-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-[#8A2BE2]/50 text-white text-xs font-bold outline-none text-right transition-colors"
                        />
                      </div>
                    </div>

                    {/* Short Description */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 block">وصف أو نبذة عن الكتاب</label>
                      <textarea
                        value={bookDescription}
                        onChange={(e) => setBookDescription(e.target.value)}
                        placeholder="اكتب نبذة مختصرة تلخص محتوى الكتاب وسحره الإبداعي..."
                        rows={2}
                        className="w-full p-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-[#8A2BE2]/50 text-white text-xs font-bold outline-none text-right resize-none transition-colors"
                      />
                    </div>

                    {/* Book Cover Image Selector */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 block">غلاف الكتاب (اختياري)</label>
                      <div className="flex items-center gap-3">
                        {/* Image input button */}
                        <label className="flex-1 h-12 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-colors text-xs text-slate-300">
                          <ImageIcon className="w-4 h-4 text-[#C084FC]" />
                          <span className="truncate max-w-[150px]">
                            {coverFileName ? coverFileName : 'اختر صورة للغلاف'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleCoverChange}
                            className="hidden"
                          />
                        </label>

                        {/* Image Preview */}
                        {coverImage && (
                          <div className="relative w-12 h-16 rounded-lg overflow-hidden border border-white/20">
                            <img src={coverImage} alt="Cover Preview" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => {
                                setCoverImage('');
                                setCoverFileName('');
                              }}
                              className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/60 flex items-center justify-center text-white"
                            >
                              <X className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        )}
                      </div>
                      <p className="text-[8px] text-slate-500 mt-0.5">في حال عدم اختيار صورة، سنصنع غلافاً سحرياً خاصاً بناءً على التصنيف.</p>
                    </div>

                    {/* Content Method Selector Tab */}
                    <div className="space-y-2 mt-2">
                      <label className="text-[10px] font-bold text-slate-400 block">محتوى الصفحات والقراءة</label>
                      <div className="flex bg-white/5 p-1 rounded-xl border border-white/5">
                        <button
                          type="button"
                          onClick={() => setContentMethod('file')}
                          className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                            contentMethod === 'file' 
                              ? 'bg-gradient-to-r from-[#8A2BE2] to-[#3B82F6] text-white shadow-sm' 
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>رفع ملف نصي</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setContentMethod('manual')}
                          className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                            contentMethod === 'manual' 
                              ? 'bg-gradient-to-r from-[#8A2BE2] to-[#3B82F6] text-white shadow-sm' 
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <Type className="w-3.5 h-3.5" />
                          <span>إدخال يدوي للمتن</span>
                        </button>
                      </div>
                    </div>

                    {/* Drag and drop text area */}
                    {contentMethod === 'file' ? (
                      <div
                        onDragEnter={handleDrag}
                        onDragOver={handleDrag}
                        onDragLeave={handleDrag}
                        onDrop={handleDrop}
                        className={`h-28 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-4 text-center transition-all cursor-pointer ${
                          dragActive 
                            ? 'border-[#C084FC] bg-[#C084FC]/5' 
                            : 'border-white/10 bg-white/5 hover:bg-white/10'
                        }`}
                        onClick={() => document.getElementById('text-file-input')?.click()}
                      >
                        <input
                          id="text-file-input"
                          type="file"
                          accept=".txt,.md"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                        <FileText className="w-8 h-8 text-slate-400 mb-1.5 animate-pulse" />
                        
                        {fileName ? (
                          <div className="space-y-1">
                            <p className="text-[10px] font-bold text-[#C084FC] truncate max-w-[200px]">{fileName}</p>
                            <p className="text-[8px] text-emerald-400 font-mono font-bold">✓ تم التحميل: {fileContent.length} صفحات مستخرجة</p>
                          </div>
                        ) : (
                          <div>
                            <p className="text-[10px] font-bold text-slate-300">اسحب وأفلت ملفك النصي هنا</p>
                            <p className="text-[8px] text-slate-500 mt-1">يدعم صيغ .txt و .md فقط. نقوم بتقسيم الصفحات لك تلقائياً.</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Manual Text Box */
                      <div className="space-y-1">
                        <textarea
                          value={manualText}
                          onChange={(e) => setManualText(e.target.value)}
                          placeholder="اكتب هنا أو ألصق نص الكتاب بالكامل... سنقوم بتحويله لصفحات تصفح مريحة للعين وبطراز حديث."
                          rows={4}
                          className="w-full p-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-[#8A2BE2]/50 text-white text-xs font-bold outline-none text-right resize-none transition-colors"
                        />
                        {manualText.trim() && (
                          <div className="flex justify-between items-center text-[8px] text-slate-500 px-1 font-mono">
                            <span>حروف: {manualText.length}</span>
                            <span>صفحات متوقعة: {splitTextIntoPages(manualText).length}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Submission Buttons */}
                    <div className="pt-3 flex gap-3">
                      <button
                        type="button"
                        onClick={handleCloseModal}
                        className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer text-center"
                      >
                        إلغاء
                      </button>

                      <button
                        type="submit"
                        className="flex-[2] py-2.5 bg-gradient-to-r from-[#8A2BE2] to-[#3B82F6] hover:from-[#9d44f6] hover:to-[#4e92fc] active:scale-95 transition-all text-white text-xs font-bold rounded-xl shadow-lg cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        <span>تأكيد ورفع الكتاب</span>
                      </button>
                    </div>
                  </form>
                )}

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

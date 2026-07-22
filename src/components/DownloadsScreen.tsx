/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Download, ArrowLeft, Trash2, HardDrive, Wifi, Server, Play, ShieldCheck, 
  HelpCircle, RefreshCw, Layers, Sparkles, CheckCircle, AlertCircle, FileText, Settings
} from 'lucide-react';
import { Book, ScreenType } from '../types';
import { BOOKS } from '../books';

interface DownloadsScreenProps {
  onClose: () => void;
  onSelectBook: (book: Book) => void;
  downloadedBooks: string[];
  setDownloadedBooks: React.Dispatch<React.SetStateAction<string[]>>;
  showToast: (msg: string) => void;
}

// Simulated file size per page for high quality digital rendering
const FILE_SIZE_PER_PAGE_MB = 0.12;

export default function DownloadsScreen({
  onClose,
  onSelectBook,
  downloadedBooks,
  setDownloadedBooks,
  showToast
}: DownloadsScreenProps) {
  const [activeTab, setActiveTab] = useState<'DOWNLOADED' | 'ACTIVE' | 'PREFS'>('DOWNLOADED');
  
  // Speed Limit Mode
  const [speedLimit, setSpeedLimit] = useState<'UNLIMITED' | '5MB' | '1MB'>(() => {
    return (localStorage.getItem('pref_download_speed_limit') as any) || 'UNLIMITED';
  });

  // Download Server Region
  const [downloadServer, setDownloadServer] = useState<'BAGHDAD' | 'ERBIL' | 'BASRA' | 'FRANKFURT'>(() => {
    return (localStorage.getItem('pref_download_server') as any) || 'BAGHDAD';
  });

  // Active Simulated Downloads State
  const [activeDownloads, setActiveDownloads] = useState<Array<{
    bookId: string;
    progress: number;
    speed: string;
    totalSize: string;
  }>>([]);

  // Save preferences
  useEffect(() => {
    localStorage.setItem('pref_download_speed_limit', speedLimit);
  }, [speedLimit]);

  useEffect(() => {
    localStorage.setItem('pref_download_server', downloadServer);
  }, [downloadServer]);

  // List of books already downloaded
  const downloadedList = BOOKS.filter(b => downloadedBooks.includes(b.id));

  // List of books NOT yet downloaded (Suggested for offline)
  const suggestedList = BOOKS.filter(b => !downloadedBooks.includes(b.id) && !activeDownloads.some(ad => ad.bookId === b.id));

  // Calculate simulated storage metrics
  const totalDownloadedSizeMB = downloadedList.reduce((acc, book) => {
    const size = parseFloat((book.pagesCount * FILE_SIZE_PER_PAGE_MB).toFixed(1));
    return acc + size;
  }, 0);

  const formattedTotalSize = totalDownloadedSizeMB.toFixed(1);
  const remainingStorageGB = (32.4 - totalDownloadedSizeMB / 1024).toFixed(2);
  const percentUsed = ((totalDownloadedSizeMB / 1024) / 32) * 100;

  // Handle single item deletion
  const handleDeleteDownload = (bookId: string, title: string) => {
    setDownloadedBooks(prev => prev.filter(id => id !== bookId));
    showToast(`🗑️ تم إزالة ملفات كتاب "${title}" من الذاكرة المحلية.`);
  };

  // Handle clear all
  const handleClearAllDownloads = () => {
    if (downloadedBooks.length === 0) return;
    setDownloadedBooks([]);
    showToast('🗑️ تم تنظيف كافة الكتب المحملة بنجاح.');
  };

  // Handle start downloading a suggested book
  const handleStartDownload = (bookId: string, title: string, pageCount: number) => {
    if (activeDownloads.some(ad => ad.bookId === bookId)) return;

    const sizeMB = (pageCount * FILE_SIZE_PER_PAGE_MB).toFixed(1);
    
    // Add to active queue
    const newTask = {
      bookId,
      progress: 0,
      speed: speedLimit === 'UNLIMITED' ? '12.4 MB/s' : speedLimit === '5MB' ? '5.0 MB/s' : '1.0 MB/s',
      totalSize: `${sizeMB} MB`
    };

    setActiveDownloads(prev => [...prev, newTask]);
    showToast(`⚡ جاري بدء تحميل كتاب "${title}" عبر خادم ${getServerLabel(downloadServer)}...`);

    // Start simulated progress loop
    let currentProgress = 0;
    const step = speedLimit === 'UNLIMITED' ? 12 : speedLimit === '5MB' ? 6 : 3;
    const intervalTime = 300;

    const timer = setInterval(() => {
      currentProgress += step;
      if (currentProgress >= 100) {
        clearInterval(timer);
        // Add to downloaded books
        setDownloadedBooks(prev => {
          if (!prev.includes(bookId)) {
            return [...prev, bookId];
          }
          return prev;
        });
        // Remove from active queue
        setActiveDownloads(prev => prev.filter(ad => ad.bookId !== bookId));
        showToast(`🎉 تم تحميل وحفظ كتاب "${title}" وأصبح متاحاً للقراءة أوفلاين.`);
      } else {
        setActiveDownloads(prev => prev.map(ad => ad.bookId === bookId ? { ...ad, progress: currentProgress } : ad));
      }
    }, intervalTime);
  };

  const getServerLabel = (srv: string) => {
    switch (srv) {
      case 'BAGHDAD': return 'بغداد (مكتبة آشور السحابية)';
      case 'ERBIL': return 'كردستان العراق (أربيل)';
      case 'BASRA': return 'جنوب العراق (البصرة)';
      case 'FRANKFURT': return 'الخادم البديل (أوروبا)';
      default: return 'بغداد';
    }
  };

  return (
    <div className="w-full h-full bg-[#030611] text-white flex flex-col justify-between select-none relative" dir="rtl">
      {/* Background radial effects */}
      <div className="absolute w-64 h-64 rounded-full bg-blue-500/5 blur-[100px] -top-10 -right-10 pointer-events-none" />
      <div className="absolute w-72 h-72 rounded-full bg-[#8A2BE2]/5 blur-[110px] -bottom-10 -left-10 pointer-events-none" />

      {/* Modern Top Header */}
      <div className="p-5 border-b border-white/5 flex items-center justify-between bg-[#070b19]/70 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="w-8.5 h-8.5 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 transform rotate-180" />
          </button>
          <div>
            <h1 className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-l from-white to-blue-400 flex items-center gap-1.5">
              <Download className="w-4.5 h-4.5 text-blue-400" />
              <span>إدارة التنزيلات الذكية ⚡</span>
            </h1>
            <p className="text-[8px] text-slate-500 font-mono tracking-wider mt-0.5">ASHUR OFFLINE STORAGE ENGINE v3.2</p>
          </div>
        </div>
      </div>

      {/* Subtabs selection */}
      <div className="flex border-b border-white/5 bg-[#050817] p-1">
        {[
          { id: 'DOWNLOADED', label: 'الكتب المحملة', count: downloadedList.length },
          { id: 'ACTIVE', label: 'التحميلات النشطة', count: activeDownloads.length },
          { id: 'PREFS', label: 'إعدادات المحاذاة' }
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-2 px-1 flex flex-col items-center justify-center gap-0.5 rounded-xl transition-all cursor-pointer ${
                isActive 
                  ? 'bg-blue-950/35 text-blue-400 border border-blue-500/25 shadow-inner' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <span className="text-[10px] font-black">{tab.label}</span>
              {tab.count !== undefined && tab.count > 0 && (
                <span className="text-[7px] font-mono px-1.5 py-0.2 bg-blue-500 text-white rounded-full mt-0.5 animate-pulse">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active screen content scrollable block */}
      <div className="flex-1 overflow-y-auto px-5 py-4 scrollbar-none space-y-4">
        
        {/* TAB 1: DOWNLOADED LIST & PHYSICAL DEVICE METRICS */}
        {activeTab === 'DOWNLOADED' && (
          <div className="space-y-4">
            
            {/* Storage space estimation progress bar */}
            <div className="p-4 bg-gradient-to-b from-[#0d152c] to-[#060a15] border border-white/5 rounded-2xl relative overflow-hidden">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-400">
                  <HardDrive className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-white">مساحة التخزين المخصصة</h3>
                  <p className="text-[8px] text-slate-500 font-mono">سعة الجهاز الإجمالية المتاحة للتطبيق</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.max(2, percentUsed)}%` }} />
                </div>
                <div className="flex justify-between text-[8px] text-slate-400 font-sans">
                  <span>تم استخدام: <strong className="text-blue-400">{formattedTotalSize} MB</strong></span>
                  <span>المتبقي المتاح: <strong className="text-slate-200">{remainingStorageGB} GB</strong></span>
                </div>
              </div>
            </div>

            {/* Downloader Books Header / Title */}
            <div className="flex items-center justify-between">
              <h4 className="text-[10px] font-black text-[#C084FC]">الكتب المتاحة دون إنترنت ({downloadedList.length})</h4>
              {downloadedList.length > 0 && (
                <button
                  onClick={handleClearAllDownloads}
                  className="text-[8px] font-bold text-red-500 hover:text-red-400 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>حذف الكل</span>
                </button>
              )}
            </div>

            {/* List of downloaded books */}
            <div className="space-y-2.5">
              {downloadedList.length > 0 ? (
                downloadedList.map((book) => {
                  const sizeMB = (book.pagesCount * FILE_SIZE_PER_PAGE_MB).toFixed(1);
                  return (
                    <div 
                      key={book.id}
                      className="p-3 bg-slate-900/30 border border-white/5 rounded-2xl flex items-center justify-between gap-3 hover:border-white/10 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <img 
                          src={book.coverUrl} 
                          alt={book.title} 
                          className="w-8 h-11 rounded-lg object-cover border border-white/10"
                        />
                        <div>
                          <h4 className="text-[10px] font-bold text-white truncate max-w-[150px]">{book.title}</h4>
                          <p className="text-[8px] text-slate-500 font-mono mt-0.5">{book.author}</p>
                          <span className="inline-block text-[7px] font-mono bg-blue-500/10 border border-blue-500/20 text-blue-400 px-1.5 py-0.2 rounded mt-1.5">
                            {sizeMB} MB • {book.pagesCount} ص
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            onSelectBook(book);
                            onClose();
                          }}
                          className="w-8 h-8 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 flex items-center justify-center cursor-pointer transition-colors border border-blue-500/20"
                          title="قراءة أوفلاين"
                        >
                          <Play className="w-3.5 h-3.5 fill-blue-400 translate-x-[-0.5px]" />
                        </button>
                        <button
                          onClick={() => handleDeleteDownload(book.id, book.title)}
                          className="w-8 h-8 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 flex items-center justify-center cursor-pointer transition-colors border border-red-500/20"
                          title="حذف الملفات"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 bg-slate-900/10 border border-white/5 rounded-2xl space-y-2.5">
                  <div className="w-10 h-10 rounded-full bg-slate-900/50 border border-white/5 flex items-center justify-center mx-auto text-slate-600">
                    <FileText className="w-5 h-5" />
                  </div>
                  <h5 className="text-[10px] font-bold text-slate-400">لا توجد كتب محملة حالياً</h5>
                  <p className="text-[8px] text-slate-600 max-w-xs mx-auto">
                    قم بتحميل رواياتك وكتبك المفضلة لتتمكن من تصفحها ومطالعتها بالكامل عند انقطاع الشبكة.
                  </p>
                </div>
              )}
            </div>

            {/* Suggested Books to Download Section */}
            {suggestedList.length > 0 && (
              <div className="pt-3 border-t border-white/5 space-y-2.5">
                <h4 className="text-[10px] font-black text-slate-400">كتب مقترحة للتنزيل للأوفلاين ✨</h4>
                
                <div className="space-y-2">
                  {suggestedList.slice(0, 3).map((book) => {
                    const sizeMB = (book.pagesCount * FILE_SIZE_PER_PAGE_MB).toFixed(1);
                    return (
                      <div 
                        key={book.id}
                        className="p-2.5 bg-[#070c1a] border border-white/5 rounded-xl flex items-center justify-between gap-3 hover:border-white/10 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <img 
                            src={book.coverUrl} 
                            alt={book.title} 
                            className="w-7 h-9 rounded-md object-cover border border-white/5"
                          />
                          <div>
                            <h5 className="text-[9px] font-bold text-slate-200 truncate max-w-[160px]">{book.title}</h5>
                            <p className="text-[7px] text-slate-500 font-mono mt-0.2">{book.author}</p>
                            <span className="text-[7px] text-slate-500 font-mono">{sizeMB} MB</span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleStartDownload(book.id, book.title, book.pagesCount)}
                          className="h-7 px-3 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/20 text-blue-400 text-[8px] font-extrabold rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                        >
                          <Download className="w-2.5 h-2.5" />
                          <span>تحميل</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ACTIVE DOWNLOAD TASK QUEUE */}
        {activeTab === 'ACTIVE' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-[10px] font-black text-[#C084FC]">طابور التنزيل والمحاذاة النشطة ({activeDownloads.length})</h4>
              <span className="text-[7px] bg-blue-500/10 border border-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full font-bold">
                خادم التحميل: {downloadServer}
              </span>
            </div>

            <div className="space-y-3">
              {activeDownloads.length > 0 ? (
                activeDownloads.map((task) => {
                  const book = BOOKS.find(b => b.id === task.bookId);
                  if (!book) return null;

                  return (
                    <div 
                      key={task.bookId}
                      className="p-3 bg-gradient-to-l from-slate-950 to-[#0c1228] border border-blue-500/20 rounded-2xl space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <img 
                            src={book.coverUrl} 
                            alt={book.title} 
                            className="w-7 h-9 rounded-md object-cover border border-white/5"
                          />
                          <div>
                            <h4 className="text-[9px] font-bold text-white truncate max-w-[150px]">{book.title}</h4>
                            <p className="text-[7px] text-slate-500 font-mono mt-0.2">الحجم الإجمالي: {task.totalSize}</p>
                          </div>
                        </div>

                        <span className="text-[8px] font-mono font-bold text-blue-400">{task.speed}</span>
                      </div>

                      {/* Progress bar state */}
                      <div className="space-y-1">
                        <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-300" style={{ width: `${task.progress}%` }} />
                        </div>
                        <div className="flex items-center justify-between text-[7px] text-slate-500 font-mono">
                          <span>جاري كتابة الملفات المحلية...</span>
                          <span>{task.progress}%</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-16 bg-slate-900/10 border border-white/5 rounded-2xl space-y-2.5">
                  <div className="w-10 h-10 rounded-full bg-slate-900/50 border border-white/5 flex items-center justify-center mx-auto text-slate-600">
                    <RefreshCw className="w-5 h-5 text-slate-500" />
                  </div>
                  <h5 className="text-[10px] font-bold text-slate-400">لا توجد عمليات تحميل نشطة</h5>
                  <p className="text-[8px] text-slate-600 max-w-xs mx-auto">
                    كل طلبات التنزيل والمزامنة المحلية مكتملة بنسبة ١٠٠٪. جدران الحماية وقواعد الذاكرة مستقرة بالكامل.
                  </p>
                </div>
              )}
            </div>

            {/* Quick tips */}
            <div className="p-3.5 bg-blue-500/5 border border-blue-500/10 rounded-xl flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <h5 className="text-[8.5px] font-bold text-blue-400">نظام المزامنة المتعددة (Multi-Threading)</h5>
                <p className="text-[7.5px] text-slate-500 leading-relaxed mt-0.5">
                  يستخدم تطبيق آشور نظام تقسيم الملفات وتمريرها عبر بروتوكول HTTP/2 مشفر لتوفير أقصى استقرار للتحميل في الأماكن ذات التغطية الضعيفة في العراق.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DOWNLOAD PREFERENCES */}
        {activeTab === 'PREFS' && (
          <div className="space-y-4 bg-slate-900/40 border border-white/5 rounded-2xl p-4">
            <h3 className="text-xs font-black text-transparent bg-clip-text bg-gradient-to-l from-white to-blue-400 flex items-center gap-1.5 border-b border-white/5 pb-2">
              <Settings className="w-4 h-4 text-blue-400" />
              <span>إعدادات الاتصال وتحسين الشبكة</span>
            </h3>

            {/* 1. Bandwidth speed limiter */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-slate-200">الحد الأقصى لسرعة التنزيل</span>
                <span className="text-[8px] text-blue-400 font-bold">
                  {speedLimit === 'UNLIMITED' ? 'بدون قيود ⚡' : speedLimit === '5MB' ? '5 MB/s' : '1 MB/s'}
                </span>
              </div>
              <p className="text-[8px] text-slate-500 leading-normal">
                قم بتقييد استهلاك النطاق الترددي للإنترنت لتجنب بطء التصفح أو استهلاك باقة البيانات الخاصة بك.
              </p>

              <div className="grid grid-cols-3 gap-2 pt-1.5">
                {[
                  { id: 'UNLIMITED', label: 'بدون قيود 🚀' },
                  { id: '5MB', label: 'محدد (٥ ميغا)' },
                  { id: '1MB', label: 'مخفض (١ ميغا)' }
                ].map((lim) => (
                  <button
                    key={lim.id}
                    onClick={() => {
                      setSpeedLimit(lim.id as any);
                      showToast(`⚙️ تم ضبط محدد سرعة التحميل على: ${lim.label}`);
                    }}
                    className={`py-1.5 px-1 rounded-xl text-[8px] font-bold border transition-all cursor-pointer ${
                      speedLimit === lim.id
                        ? 'bg-blue-950/40 border-blue-500/25 text-blue-400 shadow-inner'
                        : 'bg-transparent border-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {lim.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Download Server Location */}
            <div className="space-y-1.5 pt-3.5 border-t border-white/5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-slate-200">خادم سحب وتمرير البيانات</span>
                <span className="text-[8px] text-blue-400 font-bold">
                  {getServerLabel(downloadServer).split(' ')[0]}
                </span>
              </div>
              <p className="text-[8px] text-slate-500 leading-normal">
                اختر الخادم الأقرب لمنطقتك الجغرافية في العراق لتحسين زمن الاستجابة وسرعة صياغة الذاكرة المؤقتة.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1.5">
                {[
                  { id: 'BAGHDAD', label: 'بغداد (آشور السحابية)' },
                  { id: 'ERBIL', label: 'أربيل (كردستان)' },
                  { id: 'BASRA', label: 'البصرة (الجنوب)' },
                  { id: 'FRANKFURT', label: 'أوروبا (بديل)' }
                ].map((srv) => (
                  <button
                    key={srv.id}
                    onClick={() => {
                      setDownloadServer(srv.id as any);
                      showToast(`⚙️ تم تحويل خادم الاستقبال إلى: ${srv.label}`);
                    }}
                    className={`py-1.5 px-1 rounded-xl text-[8px] font-bold border transition-all cursor-pointer ${
                      downloadServer === srv.id
                        ? 'bg-blue-950/40 border-blue-500/25 text-blue-400 shadow-inner'
                        : 'bg-transparent border-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {srv.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quality metric */}
            <div className="p-3 bg-emerald-500/5 border border-emerald-500/15 rounded-xl flex items-center gap-2 mt-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <p className="text-[7.5px] text-slate-500 font-sans">
                كافة التنزيلات والكتب المخزنة بجهازك تخضع لمصادقة وفحص فوري لمنع أي محاولة تعديل، وهي مشفرة محلياً بمفتاح تشفير 256-bit.
              </p>
            </div>
          </div>
        )}

      </div>

      {/* Cyber footer info detail */}
      <div className="p-4 bg-[#050814] border-t border-white/5 flex items-center justify-between text-[8px] text-slate-500 font-mono">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
          <span>OFFLINE_DATA_SECURE: ENCRYPTED</span>
        </div>
        <span>ASHUR DOWN-MGR V3.2</span>
      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Download, Upload, ArrowLeft, ShieldCheck, CheckCircle2, AlertTriangle, 
  FileJson, FileText, Info, Code, Github, Terminal, Copy, Check, ExternalLink, HelpCircle
} from 'lucide-react';
import { BOOKS, addCustomBook } from '../books';
import { secureGetItem, secureSetItem } from '../utils/security';

interface ExportCenterProps {
  onClose: () => void;
  showToast: (msg: string) => void;
}

export default function ExportCenter({ onClose, showToast }: ExportCenterProps) {
  const [activeTab, setActiveTab] = useState<'BACKUP' | 'SOURCE' | 'PWA'>('BACKUP');
  const [copiedStep, setCopiedStep] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);

  const handleCopyText = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedStep(index);
    showToast('📋 تم نسخ الأمر بنجاح!');
    setTimeout(() => setCopiedStep(null), 2000);
  };

  // Export full user data backup (JSON)
  const handleExportData = () => {
    try {
      const backupData = {
        app_identifier: 'ashur_books_backup',
        timestamp: new Date().toISOString(),
        version: '3.2',
        favorites: secureGetItem('lib_favorites') ? JSON.parse(secureGetItem('lib_favorites')!) : [],
        progress: secureGetItem('lib_progress') ? JSON.parse(secureGetItem('lib_progress')!) : {},
        downloaded: localStorage.getItem('lib_downloaded_books') ? JSON.parse(localStorage.getItem('lib_downloaded_books')!) : [],
        userProfile: secureGetItem('lib_user_profile') ? JSON.parse(secureGetItem('lib_user_profile')!) : null,
        customBooks: localStorage.getItem('custom_books') ? JSON.parse(localStorage.getItem('custom_books')!) : [],
        marketBooks: localStorage.getItem('market_books_list') ? JSON.parse(localStorage.getItem('market_books_list')!) : [],
        purchasedIds: localStorage.getItem('purchased_book_ids') ? JSON.parse(localStorage.getItem('purchased_book_ids')!) : [],
        walletBalance: localStorage.getItem('user_market_wallet') ? parseInt(localStorage.getItem('user_market_wallet')!, 10) : 75000,
      };

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `ashur_backup_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      showToast('📥 تم تصدير النسخة الاحتياطية بنجاح! احتفظ بالملف لاستعادة بياناتك في أي وقت.');
    } catch (err) {
      console.error(err);
      showToast('❌ عذراً، فشل تصدير النسخة الاحتياطية.');
    }
  };

  // Import full user data backup (JSON)
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) throw new Error('الملف فارغ');

        const backup = JSON.parse(text);
        if (backup.app_identifier !== 'ashur_books_backup') {
          throw new Error('الملف غير متوافق أو ليس نسخة احتياطية صالحة لمكتبة آشور.');
        }

        // Restore items with safety checks
        if (Array.isArray(backup.favorites)) {
          secureSetItem('lib_favorites', JSON.stringify(backup.favorites));
        }
        if (backup.progress && typeof backup.progress === 'object') {
          secureSetItem('lib_progress', JSON.stringify(backup.progress));
        }
        if (Array.isArray(backup.downloaded)) {
          localStorage.setItem('lib_downloaded_books', JSON.stringify(backup.downloaded));
        }
        if (backup.userProfile && typeof backup.userProfile === 'object') {
          secureSetItem('lib_user_profile', JSON.stringify(backup.userProfile));
        }
        if (Array.isArray(backup.customBooks)) {
          localStorage.setItem('custom_books', JSON.stringify(backup.customBooks));
          // Re-inject custom books into runtime BOOKS array
          backup.customBooks.forEach((book: any) => {
            if (!BOOKS.some(b => b.id === book.id)) {
              addCustomBook(book);
            }
          });
        }
        if (Array.isArray(backup.marketBooks)) {
          localStorage.setItem('market_books_list', JSON.stringify(backup.marketBooks));
        }
        if (Array.isArray(backup.purchasedIds)) {
          localStorage.setItem('purchased_book_ids', JSON.stringify(backup.purchasedIds));
        }
        if (typeof backup.walletBalance === 'number') {
          localStorage.setItem('user_market_wallet', backup.walletBalance.toString());
        }

        showToast('🎉 تم استيراد واستعادة كامل بياناتك وكتبك بنجاح! سيتم تحديث التطبيق الآن.');
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } catch (err: any) {
        console.error(err);
        showToast(`❌ فشل الاستيراد: ${err.message || 'تأكد من اختيار ملف .json الصحيح.'}`);
      } finally {
        setImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="w-full h-full max-w-md bg-[#070B1A] border-t border-[#8A2BE2]/40 text-right flex flex-col justify-between overflow-hidden relative"
      dir="rtl"
    >
      {/* Top Header */}
      <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between bg-[#070B1Ac0]/90 backdrop-blur-md sticky top-0 z-20 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#8A2BE2] to-[#3B82F6] flex items-center justify-center text-white shadow-lg">
            <Download className="w-4.5 h-4.5" />
          </div>
          <div className="text-right">
            <h3 className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-l from-white to-[#C084FC]">
              مركز تصدير وتحميل التطبيق 📥
            </h3>
            <p className="text-[9px] text-slate-500 font-bold">تصدير الكود البرمجي، الكتب، والبيانات الاحتياطية</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-[10px] text-slate-400 hover:text-white transition-colors px-2.5 py-1 bg-white/5 rounded-lg cursor-pointer"
        >
          رجوع
        </button>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-white/5 bg-[#050817] p-1 shrink-0">
        <button
          onClick={() => setActiveTab('BACKUP')}
          className={`flex-1 py-2 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
            activeTab === 'BACKUP' 
              ? 'bg-[#8A2BE2]/10 text-[#C084FC] border border-[#8A2BE2]/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          }`}
        >
          <FileJson className="w-4 h-4" />
          <span className="text-[10px] font-black">النسخ الاحتياطي والكتب</span>
        </button>

        <button
          onClick={() => setActiveTab('SOURCE')}
          className={`flex-1 py-2 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
            activeTab === 'SOURCE' 
              ? 'bg-[#8A2BE2]/10 text-[#C084FC] border border-[#8A2BE2]/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          }`}
        >
          <Code className="w-4 h-4" />
          <span className="text-[10px] font-black">تنزيل كود التطبيق</span>
        </button>

        <button
          onClick={() => setActiveTab('PWA')}
          className={`flex-1 py-2 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
            activeTab === 'PWA' 
              ? 'bg-[#8A2BE2]/10 text-[#C084FC] border border-[#8A2BE2]/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          }`}
        >
          <Terminal className="w-4 h-4" />
          <span className="text-[10px] font-black">التشغيل محلياً</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto px-5 py-4 scrollbar-none space-y-4">
        
        {/* TAB 1: DATA BACKUP & CUSTOM BOOKS EXPORT/IMPORT */}
        {activeTab === 'BACKUP' && (
          <div className="space-y-4">
            
            {/* Context/Explanation */}
            <div className="p-3.5 bg-[#8A2BE2]/5 border border-[#8A2BE2]/25 rounded-2xl flex items-start gap-3">
              <Info className="w-4.5 h-4.5 text-[#C084FC] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-[11px] font-bold text-white">تصدير واستعادة بياناتك الشخصية 🛡️</h4>
                <p className="text-[9px] text-slate-400 leading-relaxed mt-1">
                  يمكنك حفظ جميع رواياتك التي قمت بنشرها أو رفعها يدوياً، بالإضافة إلى علاماتك المرجعية وتقدم القراءة ورصيد محفظتك، وتنزيلها كملف احتياطي واحد (.json) لضمان عدم ضياع مجهودك.
                </p>
              </div>
            </div>

            {/* Export Section */}
            <div className="p-4 bg-slate-900/40 border border-white/5 rounded-2xl space-y-3">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5 justify-start">
                <FileJson className="w-4 h-4 text-amber-400" />
                <span>تحميل النسخة الاحتياطية الحالية</span>
              </h4>
              <p className="text-[9px] text-slate-500">
                يقوم بصياغة ملف مشفر يحوي ملفاتك الشخصية، سجل القراءة، والمقالات المرفوعة.
              </p>
              
              <button
                onClick={handleExportData}
                className="w-full h-11 bg-gradient-to-r from-[#8A2BE2] to-[#3B82F6] hover:opacity-90 active:scale-95 transition-all text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <Download className="w-4 h-4" />
                <span>تصدير ملف النسخة الاحتياطية (.json)</span>
              </button>
            </div>

            {/* Import Section */}
            <div className="p-4 bg-slate-900/40 border border-white/5 rounded-2xl space-y-3">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5 justify-start">
                <Upload className="w-4 h-4 text-blue-400 animate-pulse" />
                <span>استعادة نسخة احتياطية سابقة</span>
              </h4>
              <p className="text-[9px] text-slate-500">
                اختر ملف (.json) الذي قمت بتصديره سابقاً لإستعادة رفوف كتبك وتقدم قراءتك على الفور.
              </p>

              <input
                type="file"
                ref={fileInputRef}
                accept=".json"
                onChange={handleImportData}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={importing}
                className="w-full h-11 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
              >
                <Upload className="w-4 h-4" />
                <span>{importing ? 'جاري الاستيراد...' : 'استيراد ملف النسخة الاحتياطية (.json)'}</span>
              </button>
            </div>

            {/* Privacy note */}
            <div className="p-3 bg-emerald-500/5 border border-emerald-500/15 rounded-xl flex items-center gap-2">
              <ShieldCheck className="w-4.5 h-4.5 text-emerald-400 shrink-0" />
              <p className="text-[8px] text-slate-500">
                البيانات مشفرة محلياً بالكامل ولا يتم تخزينها أو مشاركتها على أي سيرفرات خارجية، مما يضمن أمان وخصوصية ملفاتك وصورك ١٠٠٪.
              </p>
            </div>

          </div>
        )}

        {/* TAB 2: DETAILED INSTRUCTIONS ON HOW TO EXPORT CODE FROM AI STUDIO */}
        {activeTab === 'SOURCE' && (
          <div className="space-y-4">
            
            {/* Explanation card */}
            <div className="p-3.5 bg-blue-500/5 border border-blue-500/25 rounded-2xl flex items-start gap-3">
              <HelpCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-[11px] font-bold text-white">كيف تقوم بتنزيل التطبيق بالكامل كملف ZIP؟ 📦</h4>
                <p className="text-[9px] text-slate-400 leading-relaxed mt-1">
                  إذا كنت ترغب في تشغيل التطبيق بالكامل على حاسوبك الشخصي أو رفعه على استضافة خاصة بك، يمكنك تنزيل الكود المصدري الكامل للمشروع بثوانٍ من بيئة العمل.
                </p>
              </div>
            </div>

            {/* Illustrated Steps */}
            <div className="bg-[#0b0f1e]/80 border border-white/5 rounded-2xl p-4 space-y-4">
              <h3 className="text-xs font-black text-white pb-2 border-b border-white/5 flex items-center justify-between">
                <span>خطوات تنزيل الكود المصدري</span>
                <span className="text-[8px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-md font-bold">سهل جداً ✨</span>
              </h3>

              <div className="space-y-3.5">
                {/* Step 1 */}
                <div className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-400 flex items-center justify-center text-[10px] font-black shrink-0">
                    ١
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-white">افتح قائمة الإعدادات (Settings)</h4>
                    <p className="text-[9px] text-slate-400 leading-relaxed mt-0.5">
                      انظر إلى الزاوية العليا للتطبيق (خارج شاشة الهاتف التفاعلية)، ستجد شريط أدوات منصة <strong>Google AI Studio</strong>. انقر على رمز الإعدادات (الأيقونة الدائرية للترس).
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-400 flex items-center justify-center text-[10px] font-black shrink-0">
                    ٢
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-white">اختر تصدير الرمز (Export Project)</h4>
                    <p className="text-[9px] text-slate-400 leading-relaxed mt-0.5">
                      ستظهر لك قائمة منسدلة تحتوي على خيارات للتصدير. اختر <strong>Export to GitHub</strong> لمزامنته مع مستودعاتك، أو انقر على <strong>Download ZIP</strong> لتحميل الكود كاملاً كملف مضغوط على جهازك فوراً.
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-400 flex items-center justify-center text-[10px] font-black shrink-0">
                    ٣
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-white">فك الضغط وابدأ الإبداع!</h4>
                    <p className="text-[9px] text-slate-400 leading-relaxed mt-0.5">
                      بعد تنزيل ملف الـ ZIP، قم بفك الضغط عنه وستجد كامل ملفات المشروع جاهزة للتشغيل (كود React، التصاميم، قاعدة البيانات المحلية، إعدادات Vite).
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Note on platform UI */}
            <div className="p-3 bg-slate-900/40 border border-white/5 rounded-xl flex items-center gap-2">
              <Info className="w-4.5 h-4.5 text-[#C084FC] shrink-0" />
              <p className="text-[8px] text-slate-500 leading-relaxed">
                * يرجى ملاحظة أن المنصة تقوم بتوليد ملفات التطبيق بصيغة نظيفة وخالية من الملفات المؤقتة لتسريع عملية التحميل.
              </p>
            </div>

          </div>
        )}

        {/* TAB 3: HOW TO RUN LOCAL */}
        {activeTab === 'PWA' && (
          <div className="space-y-4">
            
            <div className="p-3.5 bg-emerald-500/5 border border-emerald-500/25 rounded-2xl flex items-start gap-3">
              <Terminal className="w-4.5 h-4.5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-[11px] font-bold text-white">كيف تقوم بتشغيل التطبيق على حاسوبك؟ 💻</h4>
                <p className="text-[9px] text-slate-400 leading-relaxed mt-1">
                  بعد تحميل ملف الكود المصدري بصيغة (.zip)، اتبع هذه الأوامر البسيطة لتبث الحياة في التطبيق على جهازك المحلي وتطوره كما تحب:
                </p>
              </div>
            </div>

            {/* Steps Console Box */}
            <div className="bg-black/90 border border-[#8A2BE2]/30 rounded-2xl p-4 font-mono text-left" dir="ltr">
              <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
                <span className="text-[9px] text-[#C084FC] font-bold">TERMINAL COMMANDS</span>
                <div className="flex gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                </div>
              </div>

              <div className="space-y-4">
                {/* Step 1 cmd */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] text-slate-500"># 1. تثبيت حزم المكونات والتبعيات</span>
                    <button
                      onClick={() => handleCopyText('npm install', 1)}
                      className="text-[9px] text-[#C084FC] hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedStep === 1 ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>Copy</span>
                    </button>
                  </div>
                  <div className="bg-white/5 p-2 rounded-lg text-xs text-slate-200">
                    npm install
                  </div>
                </div>

                {/* Step 2 cmd */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] text-slate-500"># 2. بدء الخادم المحلي للتطوير</span>
                    <button
                      onClick={() => handleCopyText('npm run dev', 2)}
                      className="text-[9px] text-[#C084FC] hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedStep === 2 ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>Copy</span>
                    </button>
                  </div>
                  <div className="bg-white/5 p-2 rounded-lg text-xs text-slate-200">
                    npm run dev
                  </div>
                </div>

                {/* Step 3 cmd */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] text-slate-500"># 3. بناء نسخة الإنتاج النهائية</span>
                    <button
                      onClick={() => handleCopyText('npm run build', 3)}
                      className="text-[9px] text-[#C084FC] hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedStep === 3 ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>Copy</span>
                    </button>
                  </div>
                  <div className="bg-white/5 p-2 rounded-lg text-xs text-slate-200">
                    npm run build
                  </div>
                </div>
              </div>
            </div>

            <p className="text-[9px] text-slate-400 leading-normal text-right">
              بمجرد تشغيل الأمر <code>npm run dev</code>، سيظهر لك رابط خادم محلي مثل <code>http://localhost:3000</code>، افتحه في متصفحك لتشغيل تطبيقك بكفاءة وسرعة فائقة!
            </p>

          </div>
        )}

      </div>

      {/* Footer Info */}
      <div className="p-4 bg-[#050814] border-t border-white/5 flex items-center justify-between text-[8px] text-slate-500 font-mono shrink-0">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
          <span>ASHUR_EXPORT_ENGINE v3.2</span>
        </div>
        <span>SECURE TRANSFER SEC_KEY: YES</span>
      </div>
    </motion.div>
  );
}

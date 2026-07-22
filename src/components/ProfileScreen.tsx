/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Award, BookOpen, Clock, FolderHeart, Settings, Bell, Download, Palette, Globe, LogOut, 
  Sparkles, ShieldAlert, BadgeAlert, Camera, Check, Link, Image, Shield, ShieldCheck, 
  EyeOff, Lock, Unlock, KeyRound, Trash2, Fingerprint, AlertTriangle 
} from 'lucide-react';
import PasscodeScreen from './PasscodeScreen';
import QuantumShieldCenter from './QuantumShieldCenter';
import SubscribersAdminCenter from './SubscribersAdminCenter';
import ExportCenter from './ExportCenter';
import { ScreenType, UserProfile } from '../types';
import { secureGetItem, secureSetItem } from '../utils/security';

interface ProfileScreenProps {
  onNavigate: (screen: ScreenType) => void;
  userProfile: UserProfile;
  onOpenSubscriptionModal: () => void;
  onCancelSubscription: () => void;
  onUpdateAvatar: (url: string) => void;
}

export default function ProfileScreen({
  onNavigate,
  userProfile,
  onOpenSubscriptionModal,
  onCancelSubscription,
  onUpdateAvatar
}: ProfileScreenProps) {
  const [isEditingAvatar, setIsEditingAvatar] = useState(false);
  const [customUrl, setCustomUrl] = useState('');

  // --- Complete Security & Privacy States ---
  const [isSecurityOpen, setIsSecurityOpen] = useState(false);
  const [isSubscribersAdminOpen, setIsSubscribersAdminOpen] = useState(false);
  const [isPasscodeSetupOpen, setIsPasscodeSetupOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastTimer, setToastTimer] = useState<any>(null);

  const [lockEnabled, setLockEnabled] = useState(() => localStorage.getItem('security_lock_enabled') === 'true');
  const [passcode, setPasscode] = useState(() => secureGetItem('security_lock_passcode') || '');
  const [copyProtection, setCopyProtection] = useState(() => localStorage.getItem('security_copy_protection') === 'true');
  const [incognito, setIncognito] = useState(() => localStorage.getItem('security_incognito_mode') === 'true');

  // --- Cyber Glow States & Handlers ---
  const [isGlowOpen, setIsGlowOpen] = useState(false);
  const [globalAmbientGlow, setGlobalAmbientGlow] = useState(() => localStorage.getItem('global_ambient_glow') !== 'false');
  const [glowAccentColor, setGlowAccentColor] = useState(() => localStorage.getItem('glow_accent_color') || 'PURPLE');
  const [uiGlowPulse, setUiGlowPulse] = useState(() => localStorage.getItem('ui_glow_pulse') !== 'false');
  const [glowIntensity, setGlowIntensity] = useState(() => parseInt(localStorage.getItem('glow_intensity') || '3', 10));

  const showToast = (msg: string) => {
    if (toastTimer) clearTimeout(toastTimer);
    setToastMessage(msg);
    const timer = setTimeout(() => {
      setToastMessage('');
    }, 3000);
    setToastTimer(timer);
  };

  const handleToggleAmbientGlow = () => {
    const newValue = !globalAmbientGlow;
    localStorage.setItem('global_ambient_glow', newValue ? 'true' : 'false');
    setGlobalAmbientGlow(newValue);
    window.dispatchEvent(new Event('glow-settings-updated'));
    showToast(newValue ? '🌌 تم تفعيل التوهج الخلفي المحيطي!' : '🌑 تم إيقاف التوهج الخلفي المحيطي.');
  };

  const handleToggleUiGlowPulse = () => {
    const newValue = !uiGlowPulse;
    localStorage.setItem('ui_glow_pulse', newValue ? 'true' : 'false');
    setUiGlowPulse(newValue);
    window.dispatchEvent(new Event('glow-settings-updated'));
    showToast(newValue ? '✨ تم تفعيل نبض العناصر النشطة!' : '💤 تم إيقاف نبض العناصر النشطة.');
  };

  const handleSetGlowAccentColor = (color: string) => {
    localStorage.setItem('glow_accent_color', color);
    setGlowAccentColor(color);
    window.dispatchEvent(new Event('glow-settings-updated'));
    let colorName = 'البنفسجي السيبراني';
    if (color === 'GREEN') colorName = 'الأخضر الفسفوري';
    if (color === 'CYAN') colorName = 'الأزرق الجليدي';
    if (color === 'PINK') colorName = 'الوردي الفاقع';
    showToast(`🎨 تم تغيير لون التوهج إلى ${colorName}!`);
  };

  const handleSetGlowIntensity = (val: number) => {
    localStorage.setItem('glow_intensity', val.toString());
    setGlowIntensity(val);
    window.dispatchEvent(new Event('glow-settings-updated'));
  };

  const handleToggleLock = () => {
    if (lockEnabled) {
      localStorage.setItem('security_lock_enabled', 'false');
      setLockEnabled(false);
      showToast('🔓 تم إيقاف تفعيل رمز قفل التطبيق بنجاح.');
    } else {
      if (passcode) {
        localStorage.setItem('security_lock_enabled', 'true');
        setLockEnabled(true);
        showToast('🔒 تم تفعيل رمز قفل التطبيق بنجاح!');
      } else {
        setIsPasscodeSetupOpen(true);
      }
    }
  };

  const handleToggleCopyProtection = () => {
    const newVal = !copyProtection;
    localStorage.setItem('security_copy_protection', newVal ? 'true' : 'false');
    setCopyProtection(newVal);
    showToast(newVal ? '🛡️ تم تفعيل حماية النصوص ضد النسخ والسرقة!' : '🔓 تم إيقاف حماية النصوص.');
  };

  const handleToggleIncognito = () => {
    const newVal = !incognito;
    localStorage.setItem('security_incognito_mode', newVal ? 'true' : 'false');
    setIncognito(newVal);
    showToast(newVal ? '🕵️‍♂️ تم تفعيل وضع التصفح والقراءة الخفي بنجاح!' : '👤 تم العودة للوضع العادي وحفظ السجلات.');
  };

  const handleWipeData = () => {
    if (window.confirm('🚨 هل أنت متأكد من رغبتك في مسح كافة البيانات المؤقتة وسجل التصفح وقفل الجلسة؟ سيعيد هذا تشغيل التطبيق بالكامل.')) {
      localStorage.clear();
      showToast('🧹 تم مسح كافة البيانات بنجاح!');
      setTimeout(() => {
        window.location.reload();
      }, 1200);
    }
  };

  const handlePasscodeSetupSuccess = (newPin: string) => {
    secureSetItem('security_lock_passcode', newPin);
    localStorage.setItem('security_lock_enabled', 'true');
    setPasscode(newPin);
    setLockEnabled(true);
    setIsPasscodeSetupOpen(false);
    showToast('🔑 تم تعيين وتفعيل رمز الأمان الجديد بنجاح!');
  };
  
  const stats = [
    { label: 'الكتب المقروءة', value: userProfile.stats.booksRead, icon: BookOpen, color: 'text-[#C084FC]' },
    { label: 'ساعات القراءة', value: userProfile.stats.readingHours, icon: Clock, color: 'text-[#3B82F6]' },
    { label: 'المجلدات', value: userProfile.stats.collectionsCount, icon: FolderHeart, color: 'text-pink-400' }
  ];

  const achievementList = [
    { title: 'قارئ نهم', desc: 'قراءة أكثر من ١٠٠ كتاب إلكتروني', level: 'ذهبي 🏆' },
    { title: 'عاشق الأدب الكلاسيكي', desc: 'إكمال كامل روايات يوسف زيدان', level: 'فضي 🥈' },
    { title: 'العادة الذرية', desc: 'القراءة اليومية المستمرة لمدة ٣٠ يومًا', level: 'برونزي 🥉' }
  ];

  const settingsMenu = [
    { label: 'الحساب وإعدادات الأمان', icon: Settings, desc: 'تحديث البريد وكلمة المرور' },
    { label: 'الإشعارات والتنبيهات', icon: Bell, desc: 'تخصيص تنبيهات إصدار الكتب الجديدة' },
    { label: 'إدارة التنزيلات', icon: Download, desc: 'الكتب المحفوظة للمطالعة أوفلاين' },
    { label: 'المظهر والتصميم', icon: Palette, desc: 'تغيير الخلفيات المتوهجة وأنماط العرض' },
    { label: 'اللغة والإقليم', icon: Globe, desc: 'تخصيص اللغات المدعومة (العربية)' },
    { label: 'لوحة المشتركين وقرعة الجوائز 🏆', icon: Award, desc: 'سحب أسماء الفائزين ومعرفة أرقامهم للتواصل' },
    { label: 'تصدير البيانات وتحميل التطبيق 📤', icon: Download, desc: 'حفظ النسخة الاحتياطية وتصدير الكود البرمجي للمشروع' }
  ];

  // standard google initial-based avatar
  const googleInitialsUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent('أنس شامل')}&background=8A2BE2&color=fff&size=200&bold=true&rounded=true`;

  const presetAvatars = [
    { name: 'افتراضي جوجل أ ش', url: googleInitialsUrl },
    { name: 'قارئ كلاسيكي', url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=400&auto=format&fit=crop' },
    { name: 'أفتار ذكي', url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=400&auto=format&fit=crop' },
    { name: 'أفتار إبداعي', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop' }
  ];

  return (
    <div className="w-full h-full pb-20 overflow-y-auto bg-[#070B1A] select-none text-white scrollbar-none relative" dir="rtl">
      {/* Background radial glows */}
      <div className="absolute w-48 h-48 rounded-full bg-[#8A2BE2]/10 blur-[80px] top-0 left-0 pointer-events-none" />
      <div className="absolute w-44 h-44 rounded-full bg-[#3B82F6]/5 blur-[70px] top-60 right-0 pointer-events-none" />

      {/* Profile Header Block */}
      <div className="flex flex-col items-center justify-center px-6 pt-8 pb-4 relative z-10">
        <div className="relative group cursor-pointer" onClick={() => setIsEditingAvatar(true)}>
          {/* Avatar frame glowing */}
          <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-[#8A2BE2] via-[#C084FC] to-[#3B82F6] blur-sm animate-pulse" />
          
          <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-[#070B1A]">
            <img 
              src={userProfile.avatarUrl} 
              alt={userProfile.name} 
              className="w-full h-full object-cover"
            />
            {/* Edit overlay */}
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="w-5 h-5 text-white" />
            </div>
          </div>

          {/* Quick Edit Badge overlay */}
          <div className="absolute bottom-0 right-0 p-1 bg-[#8A2BE2] rounded-full border border-[#070B1A] shadow-md text-white">
            <Camera className="w-3 h-3" />
          </div>

          {/* Golden crown subscription status bubble */}
          {userProfile.isPremium && (
            <div className="absolute -bottom-1.5 -left-1.5 bg-[#8A2BE2] text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-full border border-[#070B1A] shadow-md flex items-center gap-0.5">
              <span>PRO</span>
              <span>👑</span>
            </div>
          )}
        </div>

        {/* User Name */}
        <h2 className="mt-4 text-sm font-extrabold text-white text-center flex items-center gap-1.5">
          <span>{userProfile.name}</span>
          {userProfile.isPremium && <span className="text-xs text-amber-400">👑</span>}
        </h2>
        
        {/* Email */}
        <p className="text-[10px] text-slate-500 font-mono text-center mt-0.5">{userProfile.email}</p>

        {/* Premium activation Banner if not subscribed */}
        {!userProfile.isPremium ? (
          <button
            onClick={onOpenSubscriptionModal}
            className="mt-4 px-4 py-1.5 bg-gradient-to-r from-[#8A2BE2] via-[#C084FC] to-[#3B82F6] hover:opacity-90 active:scale-95 transition-all text-white text-[10px] font-extrabold rounded-full flex items-center gap-1.5 shadow-md cursor-pointer animate-bounce"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>ترقية العضوية للاشتراك المميز 👑</span>
          </button>
        ) : (
          <div className="mt-4 px-4 py-1 bg-[#8A2BE2]/10 border border-[#8A2BE2]/35 text-[#C084FC] text-[9px] font-extrabold rounded-full flex items-center gap-1 shadow-inner">
            <span>عضو مميز VIP مفعل 👑</span>
          </div>
        )}
      </div>

      {/* Reading Statistics Row Panel */}
      <div className="px-5 mt-4">
        <div className="grid grid-cols-3 gap-3">
          {stats.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div 
                key={idx}
                className="bg-[#0d1222]/80 border border-white/5 rounded-2xl p-3 flex flex-col items-center justify-center text-center shadow-md hover:border-white/10 transition-colors"
              >
                <div className={`p-2 bg-[#070B1A]/80 rounded-xl mb-1.5 border border-white/5 ${item.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-sm font-black font-mono text-white leading-none">{item.value}</span>
                <span className="text-[8px] text-slate-500 font-bold mt-1.5">{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* User Achievements List */}
      <div className="px-5 mt-6">
        <h3 className="text-xs font-extrabold text-[#C084FC] tracking-wider mb-3 text-right">الإنجازات والأوسمة</h3>
        <div className="space-y-3">
          {achievementList.map((item, idx) => (
            <div 
              key={idx}
              className="p-3 bg-[#0d1222]/80 border border-white/5 rounded-2xl flex items-center justify-between hover:border-white/10 transition-all text-right"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-500/10 rounded-xl border border-amber-500/25 text-amber-400">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-white">{item.title}</h4>
                  <p className="text-[8px] text-slate-500 mt-0.5">{item.desc}</p>
                </div>
              </div>
              <span className="text-[9px] bg-white/5 text-slate-300 font-bold px-2 py-0.5 rounded-md border border-white/5">
                {item.level}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* App Settings Menu */}
      <div className="px-5 mt-6">
        <h3 className="text-xs font-extrabold text-[#C084FC] tracking-wider mb-3 text-right">إعدادات التطبيق</h3>
        <div className="bg-[#0d1222]/90 border border-white/5 rounded-[22px] divide-y divide-white/5 overflow-hidden">
          {settingsMenu.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button 
                key={idx}
                onClick={() => {
                  if (idx === 0) {
                    setIsSecurityOpen(true);
                  } else if (idx === 1) {
                    onNavigate('NOTIFICATIONS');
                  } else if (idx === 2) {
                    onNavigate('DOWNLOADS');
                  } else if (idx === 3) {
                    setIsGlowOpen(true);
                  } else if (idx === 5) {
                    setIsSubscribersAdminOpen(true);
                  } else if (idx === 6) {
                    setIsExportOpen(true);
                  } else {
                    showToast('تم حفظ التغييرات لهذه الميزة تلقائياً!');
                  }
                }}
                className="w-full p-3.5 flex items-center justify-between text-right hover:bg-white/5 active:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="p-2 bg-slate-900/80 rounded-xl border border-white/5 text-slate-400">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-200">{item.label}</h4>
                    <p className="text-[8px] text-slate-500 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Log Out Button */}
      <div className="px-5 mt-6">
        <button
          onClick={() => alert("تم محاكاة تسجيل الخروج بنجاح!")}
          className="w-full h-11 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 active:scale-95 transition-all font-bold rounded-2xl text-[10px] flex items-center justify-center gap-2 cursor-pointer shadow-md"
        >
          <LogOut className="w-4 h-4" />
          <span>تسجيل خروج الحساب</span>
        </button>
      </div>

      {/* Avatar Edit Modal Sheet */}
      <AnimatePresence>
        {isEditingAvatar && (
          <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-md">
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-full max-w-md bg-[#0d1222] border-t border-[#8A2BE2]/40 rounded-t-[28px] p-6 text-right select-none shadow-[0_-10px_40px_rgba(138,43,226,0.2)] pb-8"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
                <h3 className="text-xs font-extrabold text-transparent bg-clip-text bg-gradient-to-l from-white to-[#C084FC]">
                  تعديل صورة الحساب
                </h3>
                <button
                  onClick={() => setIsEditingAvatar(false)}
                  className="text-[10px] text-slate-400 hover:text-white transition-colors px-2 py-1 bg-white/5 rounded-lg cursor-pointer"
                >
                  إغلاق
                </button>
              </div>

              <p className="text-[10px] text-slate-400 mb-4 leading-relaxed">
                تطبيقات الويب التجريبية لا يمكنها سحب صورتك الحالية تلقائياً بدون تصريح كامل. يمكنك اختيار صورة مباشرة من الاستوديو بجهازك، أو استخدام أفتار جاهز، أو لصق رابط صورة:
              </p>

              {/* Local File Picker (Gallery/Studio Access) */}
              <div className="mb-4 p-3 rounded-2xl bg-[#8A2BE2]/5 border border-[#8A2BE2]/25 text-center">
                <p className="text-[9px] font-bold text-slate-300 mb-1.5">📥 رفع صورة من الاستوديو (معرض الصور):</p>
                <input
                  type="file"
                  id="gallery-image-input"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        const result = reader.result as string;
                        onUpdateAvatar(result);
                        setIsEditingAvatar(false);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => document.getElementById('gallery-image-input')?.click()}
                  className="w-full h-9 bg-gradient-to-r from-[#8A2BE2] to-[#3B82F6] hover:opacity-90 active:scale-95 transition-all text-white font-extrabold rounded-xl text-[10px] flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                >
                  <Image className="w-3.5 h-3.5" />
                  <span>فتح استوديو الصور واختيار صورة</span>
                </button>
                <p className="text-[7px] text-slate-500 mt-1">
                  * سيتم حفظ الصورة بأمان تام في الذاكرة المحلية لجهازك.
                </p>
              </div>

              {/* Presets Grid */}
              <div className="mb-5">
                <p className="text-[9px] text-slate-400 font-bold mb-2">أفتارات سريعة مجهزة لك:</p>
                <div className="grid grid-cols-2 gap-2">
                  {presetAvatars.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        onUpdateAvatar(preset.url);
                        setIsEditingAvatar(false);
                      }}
                      className="p-2 bg-white/5 border border-white/5 hover:border-[#8A2BE2]/40 rounded-xl flex items-center gap-2 text-right transition-all cursor-pointer hover:bg-[#8A2BE2]/10"
                    >
                      <img
                        src={preset.url}
                        alt={preset.name}
                        className="w-7 h-7 rounded-full object-cover border border-white/10"
                      />
                      <span className="text-[9px] font-extrabold text-slate-300 truncate">{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom URL Input */}
              <div className="space-y-2">
                <label className="block text-[9px] text-slate-400 font-bold">أو الصق رابط صورة مخصص (رابط صورتك بجوجل):</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={customUrl}
                      onChange={(e) => setCustomUrl(e.target.value)}
                      placeholder="https://lh3.googleusercontent.com/..."
                      className="w-full h-9 px-3 bg-[#070B1A] border border-white/10 rounded-xl text-[10px] focus:outline-none focus:border-[#8A2BE2] transition-colors font-mono placeholder:text-slate-600"
                      dir="ltr"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (customUrl.trim()) {
                        onUpdateAvatar(customUrl.trim());
                        setIsEditingAvatar(false);
                      }
                    }}
                    disabled={!customUrl.trim()}
                    className="h-9 px-4 bg-gradient-to-r from-[#8A2BE2] to-[#3B82F6] hover:opacity-90 active:scale-95 transition-all text-white font-bold rounded-xl text-[10px] flex items-center gap-1 cursor-pointer disabled:opacity-45"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>تطبيق</span>
                  </button>
                </div>
                <p className="text-[8px] text-slate-500 leading-normal">
                  * تلميح: يمكنك فتح صورتك بجوجل، والضغط عليها بالزر الأيمن واختيار "نسخ عنوان الصورة" (Copy image address) ثم لصقه هنا.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="absolute top-24 left-1/2 -translate-x-1/2 z-[90] bg-[#8A2BE2] text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-lg border border-white/20 flex items-center gap-2 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Security & Privacy sliding sub-sheet */}
      <AnimatePresence>
        {isSecurityOpen && (
          <div className="absolute inset-0 z-40 bg-[#070B1A]/95 backdrop-blur-md flex flex-col justify-end">
            <QuantumShieldCenter
              onClose={() => setIsSecurityOpen(false)}
              showToast={showToast}
            />
          </div>
        )}
      </AnimatePresence>

      {/* Glow Themes & Visual Customizer sliding sub-sheet */}
      <AnimatePresence>
        {isGlowOpen && (
          <div className="absolute inset-0 z-40 bg-[#070B1A]/95 backdrop-blur-md flex flex-col justify-end">
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-full h-full max-w-md bg-[#070B1A] border-t border-[#8A2BE2]/40 p-6 text-right flex flex-col justify-between"
            >
              {/* Header */}
              <div>
                <div className="flex items-center justify-between mb-6 pb-3 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <Palette className="w-5 h-5 text-[#C084FC] animate-pulse" />
                    <h3 className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-l from-white to-[#C084FC]">
                      مركز تخصيص المظاهر المتوهجة 🌌
                    </h3>
                  </div>
                  <button
                    onClick={() => setIsGlowOpen(false)}
                    className="text-[10px] text-slate-400 hover:text-white transition-colors px-2.5 py-1 bg-white/5 rounded-lg cursor-pointer"
                  >
                    إغلاق
                  </button>
                </div>

                <p className="text-[10px] text-slate-400 mb-6 leading-relaxed">
                  تحكّم بجمالية وتوهج الواجهات الرقمية لمكتبة آشور، مع دعم التأثيرات الضوئية السيبرانية فائقة الجاذبية وخلفيات الجزيئات المتحركة.
                </p>

                <div className="space-y-4">
                  {/* 1. Ambient Glow toggle */}
                  <div className="p-3.5 bg-slate-900/40 border border-white/5 rounded-2xl flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl border ${globalAmbientGlow ? 'bg-indigo-500/10 border-indigo-500/25 text-indigo-400' : 'bg-slate-800/80 border-white/5 text-slate-500'}`}>
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-[10px] font-bold text-slate-200">التوهج الخلفي المحيطي</h4>
                        <p className="text-[8px] text-slate-500 mt-0.5">تأثيرات إضاءة ديناميكية متوهجة ومتحركة بالخلفية</p>
                      </div>
                    </div>
                    <button
                      onClick={handleToggleAmbientGlow}
                      className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none relative ${globalAmbientGlow ? 'bg-[#8A2BE2]' : 'bg-slate-800'}`}
                    >
                      <div className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transform transition-transform duration-200 ${globalAmbientGlow ? '-translate-x-4.5' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  {/* 2. UI Pulsating Glow */}
                  <div className="p-3.5 bg-slate-900/40 border border-white/5 rounded-2xl flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl border ${uiGlowPulse ? 'bg-purple-500/10 border-purple-500/25 text-purple-400' : 'bg-slate-800/80 border-white/5 text-slate-500'}`}>
                        <Palette className="w-4 h-4 animate-pulse" />
                      </div>
                      <div>
                        <h4 className="text-[10px] font-bold text-slate-200">نبض العناصر والبطاقات النشطة</h4>
                        <p className="text-[8px] text-slate-500 mt-0.5">تأثير تنفس متوهج ناعم على الأزرار والنوافذ والمحاكيات</p>
                      </div>
                    </div>
                    <button
                      onClick={handleToggleUiGlowPulse}
                      className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none relative ${uiGlowPulse ? 'bg-[#8A2BE2]' : 'bg-slate-800'}`}
                    >
                      <div className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transform transition-transform duration-200 ${uiGlowPulse ? '-translate-x-4.5' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  {/* 3. Glow Accent Color Selection */}
                  <div className="p-3.5 bg-slate-900/40 border border-white/5 rounded-2xl flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl border bg-pink-500/10 border-pink-500/25 text-pink-400">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-[10px] font-bold text-slate-200">ألوان التوهج السيبراني والنيون</h4>
                        <p className="text-[8px] text-slate-500 mt-0.5">اختر طيف الألوان المفضل لديك للتأثيرات الفاقعة</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-4 gap-2 mt-1">
                      {[
                        { id: 'PURPLE', name: 'بنفسجي', bg: 'bg-[#8A2BE2]' },
                        { id: 'GREEN', name: 'فسفوري', bg: 'bg-[#10B981]' },
                        { id: 'CYAN', name: 'أزرق جليدي', bg: 'bg-[#06B6D4]' },
                        { id: 'PINK', name: 'وردي نيون', bg: 'bg-[#EC4899]' }
                      ].map((col) => (
                        <button
                          key={col.id}
                          onClick={() => handleSetGlowAccentColor(col.id)}
                          className={`py-2 px-1 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                            glowAccentColor === col.id
                              ? 'bg-slate-900 border-white/30 text-white shadow-lg'
                              : 'bg-slate-950/40 border-white/5 text-slate-400 hover:text-slate-300'
                          }`}
                        >
                          <div className={`w-3.5 h-3.5 rounded-full ${col.bg} border border-white/20 shadow-[0_0_8px_rgba(255,255,255,0.3)]`} />
                          <span className="text-[8px] font-extrabold">{col.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 4. Glow Intensity Slider */}
                  <div className="p-3.5 bg-slate-900/40 border border-white/5 rounded-2xl flex flex-col gap-3">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold text-slate-200">شدة سطوع وقوة التوهج البصري</span>
                      <span className="font-mono font-bold text-[#C084FC] bg-[#8A2BE2]/10 px-2 py-0.5 rounded-md border border-[#8A2BE2]/20">
                        مستوى {glowIntensity} / 5
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[8px] text-slate-500">خافت</span>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        value={glowIntensity}
                        onChange={(e) => handleSetGlowIntensity(parseInt(e.target.value, 10))}
                        className="flex-grow accent-[#8A2BE2]"
                      />
                      <span className="text-[8px] text-slate-500">فائق السطوع</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer note */}
              <div className="text-center mt-6">
                <p className="text-[7px] text-slate-600 font-semibold leading-normal">
                  * يتم تكييف وتطبيق التأثيرات الفولاذية واللمسات المتوهجة على كامل التطبيق بشكل متزامن فوري.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Setup passcode overlay */}
      <AnimatePresence>
        {isPasscodeSetupOpen && (
          <PasscodeScreen
            mode="setup"
            onSuccess={handlePasscodeSetupSuccess}
            onCancel={() => setIsPasscodeSetupOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Subscribers & Raffle Center overlay */}
      <AnimatePresence>
        {isSubscribersAdminOpen && (
          <div className="absolute inset-0 z-40 bg-[#070B1A]/95 backdrop-blur-md flex flex-col justify-end">
            <SubscribersAdminCenter
              onClose={() => setIsSubscribersAdminOpen(false)}
              showToast={showToast}
            />
          </div>
        )}
      </AnimatePresence>

      {/* Export & Project Code Downloader overlay */}
      <AnimatePresence>
        {isExportOpen && (
          <div className="absolute inset-0 z-40 bg-[#070B1A]/95 backdrop-blur-md flex flex-col justify-end">
            <ExportCenter
              onClose={() => setIsExportOpen(false)}
              showToast={showToast}
            />
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

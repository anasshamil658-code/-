/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, BellOff, ShieldAlert, Sparkles, BookOpen, Trash2, CheckCheck, 
  ChevronRight, ArrowLeft, Settings, Volume2, VolumeX, Eye, Info, AlertTriangle, ShieldCheck
} from 'lucide-react';
import { Book } from '../types';
import { BOOKS } from '../books';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'SECURITY' | 'RELEASE' | 'SYSTEM' | 'REWARD';
  read: boolean;
  bookId?: string; // If clicked, can navigate directly to the book
}

interface NotificationsCenterProps {
  onClose: () => void;
  onSelectBook: (book: Book) => void;
  showToast: (msg: string) => void;
  onNavigate: (screen: any) => void;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'تأمين فوري من الهجمات السيبرانية 🛡️',
    message: 'نجح درع الحماية السيبراني في رصد وتدمير محاولة حقن SQL Injection خبيثة من مصدر مجهول. تم تصفير وحظر الـ IP المعني.',
    time: 'منذ دقيقة واحدة',
    type: 'SECURITY',
    read: false
  },
  {
    id: 'notif-2',
    title: 'تمت إضافة كتاب المسبار الجديد للتو! 📖',
    message: 'كتاب "المسبار: المخابرات العراقية - المسار والأسرار" متوفر الآن للقراءة. اضغط هنا للاطلاع الفوري ومطالعة كواليس الظل.',
    time: 'منذ ١٠ دقائق',
    type: 'RELEASE',
    read: false,
    bookId: 'iraqi-intelligence-almisbar'
  },
  {
    id: 'notif-3',
    title: 'تم تفعيل وضع التصفح الخارق الخفي 🕵️‍♂️',
    message: 'يمكنك الآن مطالعة وتصفح جميع الكتب المفضلة وسجلات البحث مع تعمية كاملة محلياً دون ترك أي أثر في الذاكرة التخزينية.',
    time: 'منذ ساعة',
    type: 'SYSTEM',
    read: true
  },
  {
    id: 'notif-4',
    title: 'وسام القارئ السيادي الفاخر 👑',
    message: 'مبروك! لقد منحت وسام التميز السيادي تقديراً لنشاطك المتواصل في إحياء الفكر والأدب العراقي العريق عبر البوابة.',
    time: 'منذ ٣ ساعات',
    type: 'REWARD',
    read: true
  },
  {
    id: 'notif-5',
    title: 'ديوان أنشودة المطر متاح الآن 🌧️',
    message: 'تم دمج الروائع الكاملة لبدر شاكر السياب وتأسيس الشعر الحر الحديث. اضغط لتشغيل موسيقى هادئة وقراءة قصيدة المطر.',
    time: 'منذ يوم واحد',
    type: 'RELEASE',
    read: true,
    bookId: 'unshudat-al-matar'
  },
  {
    id: 'notif-6',
    title: 'نظام التمويه (Decoy PIN) جاهز 🔒',
    message: 'قم بضبط الرمز البديل لخداع المتطفلين؛ بفتحه يتم تصفير وحجب سجلك وتثبيت شاشة تمويهية مضللة كلياً حمايةً لخصوصيتك.',
    time: 'منذ يومين',
    type: 'SECURITY',
    read: true
  }
];

type NotifFilter = 'ALL' | 'SECURITY' | 'RELEASE' | 'SYSTEM';

export default function NotificationsCenter({ 
  onClose, 
  onSelectBook, 
  showToast,
  onNavigate 
}: NotificationsCenterProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const saved = localStorage.getItem('ashur_notifications');
      return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  });

  const [filter, setFilter] = useState<NotifFilter>('ALL');
  const [showSettings, setShowSettings] = useState(false);
  
  // Settings Preferences
  const [soundEnabled, setSoundEnabled] = useState(() => localStorage.getItem('pref_notif_sound') !== 'false');
  const [securityAlerts, setSecurityAlerts] = useState(() => localStorage.getItem('pref_notif_security') !== 'false');
  const [dailyReminders, setDailyReminders] = useState(() => localStorage.getItem('pref_notif_reminders') !== 'false');

  useEffect(() => {
    localStorage.setItem('ashur_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Handle Mark Single as Read
  const handleMarkAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  // Handle Mark All as Read
  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    showToast('✔️ تم تحديد جميع الإشعارات كمقروءة بنجاح.');
    if (soundEnabled) playSuccessChime();
  };

  // Handle Delete Notification
  const handleDeleteNotif = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering click navigation
    setNotifications(prev => prev.filter(n => n.id !== id));
    showToast('🗑️ تم حذف التنبيه من السجل.');
  };

  // Clear all notifications
  const handleClearAll = () => {
    setNotifications([]);
    showToast('🗑️ تم إفراغ سجل الإشعارات والتنبيهات بالكامل.');
  };

  // Sound emulator
  const playSuccessChime = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2); // G5
      
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) {
      console.log('Audio Context block or unsupported.');
    }
  };

  // Action click handler
  const handleNotificationClick = (notif: NotificationItem) => {
    handleMarkAsRead(notif.id);
    
    if (notif.bookId) {
      const book = BOOKS.find(b => b.id === notif.bookId);
      if (book) {
        onSelectBook(book);
        onClose();
        showToast(`📖 الانتقال الفوري لكتاب: ${book.title}`);
        return;
      }
    }
    
    // Just show info dialog for security/system notifications
    showToast(`ℹ️ تم تأكيد التنبيه: ${notif.title}`);
  };

  // Filtered list
  const filteredNotifications = notifications.filter(n => {
    if (filter === 'ALL') return true;
    return n.type === filter;
  });

  // Toggle Preferences
  const handleToggleSound = () => {
    const val = !soundEnabled;
    setSoundEnabled(val);
    localStorage.setItem('pref_notif_sound', String(val));
    if (val) playSuccessChime();
    showToast(val ? '🔊 تم تفعيل المؤثرات الصوتية للتنبيهات.' : '🔇 تم كتم المؤثرات الصوتية.');
  };

  const handleToggleSecurity = () => {
    const val = !securityAlerts;
    setSecurityAlerts(val);
    localStorage.setItem('pref_notif_security', String(val));
    showToast(val ? '🛡️ تم تمكين إنذارات جدار الحماية الفورية.' : '⚠️ تم حظر إشعارات الأمان الفورية.');
  };

  const handleToggleReminders = () => {
    const val = !dailyReminders;
    setDailyReminders(val);
    localStorage.setItem('pref_notif_reminders', String(val));
    showToast(val ? '⏰ تم تشغيل منبهات التذكير اليومية بالمطالعة.' : '🚫 تم إيقاف منبه القراءة.');
  };

  // Simulated live notification injection (Every 30s we might receive a dynamic shield alert)
  useEffect(() => {
    const interval = setInterval(() => {
      if (!securityAlerts) return;
      
      // Inject simulated block logs
      const randomCities = ['بغداد الكرخ', 'البصرة الفيحاء', 'أربيل', 'الموصل الحدباء', 'النجف الأشرف', 'كربلاء المقدسة'];
      const city = randomCities[Math.floor(Math.random() * randomCities.length)];
      
      const newNotif: NotificationItem = {
        id: `dyn-notif-${Date.now()}`,
        title: '🛡️ تصدي سيبراني ناجح بنسبة 100%',
        message: `حظر هجوم إلكتروني مشبوه فاشل مصدره (${city}) حاول فحص منافذ الجلسة. جدار الحماية المزدوج عزز الدفاع بنجاح.`,
        time: 'الآن',
        type: 'SECURITY',
        read: false
      };

      setNotifications(prev => {
        // limit to 15 max
        const updated = [newNotif, ...prev.slice(0, 14)];
        return updated;
      });

      showToast('🛡️ تنبيه سيبراني: تصدي فوري لهجوم إلكتروني بنجاح!');
      if (soundEnabled) playSuccessChime();
    }, 45000); // Trigger every 45s if active

    return () => clearInterval(interval);
  }, [securityAlerts, soundEnabled]);

  return (
    <div className="w-full h-full bg-[#040714] text-white flex flex-col justify-between select-none relative" dir="rtl">
      {/* Visual background decorations */}
      <div className="absolute w-56 h-56 rounded-full bg-blue-500/5 blur-[90px] -top-10 -left-10 pointer-events-none" />
      <div className="absolute w-64 h-64 rounded-full bg-[#8A2BE2]/5 blur-[100px] -bottom-10 -right-10 pointer-events-none" />

      {/* Header section with back button */}
      <div className="p-5 border-b border-white/5 flex items-center justify-between bg-[#070b1a]/80 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 transform rotate-180" />
          </button>
          <div>
            <h1 className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-l from-white to-blue-400 flex items-center gap-1.5">
              <span>مركز التنبيهات والدرع 🔔</span>
              {notifications.some(n => !n.read) && (
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              )}
            </h1>
            <p className="text-[8px] text-slate-500 font-mono mt-0.5">ASHUR COMMUNICATIONS MATRIX v2.4</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              showSettings 
                ? 'bg-blue-950/40 border-blue-500/40 text-blue-400' 
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
            }`}
            title="إعدادات الإشعارات"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Settings configuration drawer/screen overlay */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-[#090e24] border-b border-white/10 p-4 space-y-4 z-10 relative shadow-2xl"
          >
            <h3 className="text-[10px] font-black text-blue-400 uppercase tracking-widest border-b border-white/5 pb-2">تفصيلات الاتصال وتخصيص التنبيهات</h3>
            
            <div className="space-y-3.5">
              {/* Sound toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-[10px] font-extrabold text-slate-200">المؤثرات الصوتية والإنذار</h4>
                  <p className="text-[8px] text-slate-500">إصدار رنين ناعم عند تلقي تصدي أمني أو تنبيه جديد</p>
                </div>
                <button
                  onClick={handleToggleSound}
                  className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                    soundEnabled 
                      ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400' 
                      : 'bg-slate-900 border-white/5 text-slate-500'
                  }`}
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              </div>

              {/* Security Alerts toggle */}
              <div className="flex items-center justify-between pt-2.5 border-t border-white/5">
                <div>
                  <h4 className="text-[10px] font-extrabold text-slate-200">تنبيهات جدار الحماية الحية</h4>
                  <p className="text-[8px] text-slate-500">إشعارك بكل عملية تصدي ومكافحة هجمات SQL/XSS في العراق</p>
                </div>
                <button
                  onClick={handleToggleSecurity}
                  className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none relative shrink-0 ${securityAlerts ? 'bg-blue-500' : 'bg-slate-800'}`}
                >
                  <div className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transform transition-transform duration-200 ${securityAlerts ? '-translate-x-4.5' : 'translate-x-0'}`} />
                </button>
              </div>

              {/* Daily Reminder toggle */}
              <div className="flex items-center justify-between pt-2.5 border-t border-white/5">
                <div>
                  <h4 className="text-[10px] font-extrabold text-slate-200">منبه التذكير بالمطالعة</h4>
                  <p className="text-[8px] text-slate-500">مراسلتك بإشعارات تحفيزية لاستكمال قراءاتك يومياً</p>
                </div>
                <button
                  onClick={handleToggleReminders}
                  className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none relative shrink-0 ${dailyReminders ? 'bg-blue-500' : 'bg-slate-800'}`}
                >
                  <div className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transform transition-transform duration-200 ${dailyReminders ? '-translate-x-4.5' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter Tabs for Quick Navigation */}
      <div className="flex gap-1.5 p-3 bg-[#050816] border-b border-white/5">
        {[
          { id: 'ALL', label: 'الكل' },
          { id: 'SECURITY', label: 'الأمن والدرع' },
          { id: 'RELEASE', label: 'الكتب الجديدة' },
          { id: 'SYSTEM', label: 'التحديثات' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as NotifFilter)}
            className={`flex-1 py-1.5 px-1 rounded-xl text-[9px] font-bold transition-all border cursor-pointer text-center ${
              filter === tab.id
                ? 'bg-blue-950/40 border-blue-500/25 text-blue-400 shadow-inner'
                : 'bg-transparent border-transparent text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Action panel: Mark read and clean logs */}
      <div className="px-4 py-2.5 bg-[#070b1a]/40 border-b border-white/5 flex items-center justify-between text-[8px] text-slate-400">
        <span className="font-mono">مجموع التنبيهات: {filteredNotifications.length}</span>
        
        <div className="flex gap-3">
          {notifications.some(n => !n.read) && (
            <button
              onClick={handleMarkAllRead}
              className="hover:text-white transition-colors flex items-center gap-1 cursor-pointer font-bold"
            >
              <CheckCheck className="w-3.5 h-3.5 text-blue-400" />
              <span>تحديد الكل كمقروء</span>
            </button>
          )}

          {notifications.length > 0 && (
            <button
              onClick={handleClearAll}
              className="hover:text-red-400 transition-colors flex items-center gap-1 cursor-pointer font-bold text-red-500"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-500" />
              <span>حذف السجلات</span>
            </button>
          )}
        </div>
      </div>

      {/* Notifications List scrolling block */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 scrollbar-none">
        <AnimatePresence initial={false}>
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notif) => {
              // Custom style/icon per type
              let Icon = Info;
              let iconColor = 'text-blue-400';
              let iconBg = 'bg-blue-500/10 border-blue-500/20';

              if (notif.type === 'SECURITY') {
                Icon = ShieldAlert;
                iconColor = 'text-red-400';
                iconBg = 'bg-red-500/10 border-red-500/20';
              } else if (notif.type === 'RELEASE') {
                Icon = Sparkles;
                iconColor = 'text-amber-400';
                iconBg = 'bg-amber-500/10 border-amber-500/20';
              } else if (notif.type === 'REWARD') {
                Icon = BookOpen;
                iconColor = 'text-purple-400';
                iconBg = 'bg-purple-500/10 border-purple-500/20';
              }

              return (
                <motion.div
                  key={notif.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 50 }}
                  onClick={() => handleNotificationClick(notif)}
                  className={`p-3.5 border rounded-2xl transition-all cursor-pointer relative overflow-hidden flex gap-3 ${
                    notif.read 
                      ? 'bg-slate-900/20 border-white/5 text-slate-300 opacity-75' 
                      : 'bg-gradient-to-l from-slate-900 to-[#0c1228] border-blue-500/20 text-white shadow-[0_2px_15px_rgba(59,130,246,0.1)]'
                  }`}
                >
                  {/* Left unread glow indicator dot */}
                  {!notif.read && (
                    <span className="absolute top-4.5 left-3.5 w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                  )}

                  {/* Icon badge */}
                  <div className={`p-2.5 rounded-xl border shrink-0 flex items-center justify-center self-start ${iconBg}`}>
                    <Icon className={`w-4.5 h-4.5 ${iconColor}`} />
                  </div>

                  {/* Notification Content */}
                  <div className="flex-1 space-y-1 pr-1.5">
                    <div className="flex items-center justify-between">
                      <h4 className={`text-[10px] font-black ${notif.read ? 'text-slate-300' : 'text-white'}`}>
                        {notif.title}
                      </h4>
                      <span className="text-[7px] text-slate-500 font-medium font-sans shrink-0">{notif.time}</span>
                    </div>
                    
                    <p className="text-[9px] text-slate-400 leading-relaxed font-sans">
                      {notif.message}
                    </p>

                    {/* Interactive hint for book links */}
                    {notif.bookId && (
                      <span className="inline-flex items-center gap-0.5 text-[7px] text-amber-400 font-extrabold mt-1">
                        <span>اضغط لفتح الكتاب فورا ⚡</span>
                        <ChevronRight className="w-2.5 h-2.5 transform rotate-180" />
                      </span>
                    )}
                  </div>

                  {/* Delete button per-item */}
                  <button
                    onClick={(e) => handleDeleteNotif(notif.id, e)}
                    className="self-center p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
                    title="حذف"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              );
            })
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-20 space-y-3">
              <div className="p-4 bg-slate-900/30 border border-white/5 rounded-full text-slate-600">
                <BellOff className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-400">لا توجد تنبيهات حالياً</h4>
                <p className="text-[8px] text-slate-500 mt-1 max-w-xs">
                  سجلك خالٍ من الإشعارات. عند رصد هجوم أو إضافة رواية جديدة، ستظهر تنبيهاتك السيادية هنا فوراً.
                </p>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer system details */}
      <div className="p-4 bg-[#050815] border-t border-white/5 flex items-center justify-between text-[8px] text-slate-600 font-mono">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>DRY_RUN_MATRIX_MODE: ENHANCED</span>
        </div>
        <span>ASHUR COMS SECURE</span>
      </div>
    </div>
  );
}

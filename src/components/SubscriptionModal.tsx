/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, CreditCard, Sparkles, Check, ShieldCheck, Heart, 
  Smartphone, Fingerprint, Apple, CheckCircle, Flame, ShieldAlert,
  Trophy
} from 'lucide-react';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function SubscriptionModal({ isOpen, onClose, onSuccess }: SubscriptionModalProps) {
  // Plan states
  const [selectedPlan, setSelectedPlan] = useState<'basic' | 'premium' | 'yearly'>('basic');
  
  // Payment Provider states
  const [paymentMethod, setPaymentMethod] = useState<'zain' | 'asia' | 'korek' | 'gpay' | 'apple' | 'card'>('zain');
  
  // Credit Card states
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardName, setCardName] = useState('');

  // Mobile Wallets & Telecom Billing states (Zain, Asia, Korek)
  const [walletPhone, setWalletPhone] = useState('');
  const [walletName, setWalletName] = useState('');
  const [walletPin, setWalletPin] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [asiaSubMethod, setAsiaSubMethod] = useState<'balance' | 'hawala'>('balance');

  // Biometric / Quick Pay states (GPay, Apple Pay)
  const [biometricScanning, setBiometricScanning] = useState(false);
  const [biometricType, setBiometricType] = useState<'gpay' | 'apple' | null>(null);
  const [quickPayConfirm, setQuickPayConfirm] = useState<'gpay' | 'apple' | null>(null);
  const [biometricName, setBiometricName] = useState('');
  const [biometricPhone, setBiometricPhone] = useState('');

  // General Loading & Success states
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Field Validations based on provider
    if (paymentMethod === 'card') {
      if (!cardNumber || !expiry || !cvv || !cardName) return;
    } else if (paymentMethod === 'zain') {
      if (!walletPhone) return;
      if (!otpSent) {
        // Send OTP Simulation
        setLoading(true);
        setTimeout(() => {
          setLoading(false);
          setOtpSent(true);
        }, 1200);
        return;
      } else {
        if (!otpCode) return;
      }
    } else if (paymentMethod === 'asia') {
      if (!walletPhone) return;
      if (!otpSent) {
        setLoading(true);
        setTimeout(() => {
          setLoading(false);
          setOtpSent(true);
        }, 1200);
        return;
      } else {
        if (!otpCode) return;
      }
    } else if (paymentMethod === 'korek') {
      if (!walletPhone) return;
      if (!otpSent) {
        setLoading(true);
        setTimeout(() => {
          setLoading(false);
          setOtpSent(true);
        }, 1200);
        return;
      } else {
        if (!otpCode) return;
      }
    }

    // Process payment success
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);

      // Save subscription details to server for the draw/list
      let finalName = '';
      let finalPhone = '';

      if (paymentMethod === 'card') {
        finalName = cardName || 'مشترك فيزا/ماستر';
        finalPhone = '078' + Math.floor(10000000 + Math.random() * 90000000);
      } else {
        finalName = walletName || 'مشترك محفظة';
        finalPhone = walletPhone || '07700000000';
      }

      fetch('/api/subscribers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: finalName,
          phone: finalPhone,
          plan: selectedPlan,
          method: paymentMethod
        })
      }).catch(err => console.error("Error saving subscriber to API:", err));

      setTimeout(() => {
        onSuccess();
        setSuccess(false);
        // Reset states
        setOtpSent(false);
        setOtpCode('');
        setWalletPhone('');
        setWalletName('');
        setWalletPin('');
        setCardNumber('');
        setExpiry('');
        setCvv('');
        setCardName('');
        onClose();
      }, 2500);
    }, 1800);
  };

  // Biometric Pay Simulation (Google Pay, Apple Pay)
  const handleBiometricFlow = (type: 'gpay' | 'apple') => {
    setBiometricType(type);
    setBiometricScanning(true);

    // Simulate scanning and confirmation
    setTimeout(() => {
      setBiometricScanning(false);
      setBiometricType(null);
      setLoading(true);

      setTimeout(() => {
        setLoading(false);
        setSuccess(true);

        const finalName = biometricName.trim() || (type === 'gpay' ? 'مشترك Google Pay' : 'مشترك App Store');
        const finalPhone = biometricPhone.trim() || '078' + Math.floor(10000000 + Math.random() * 90000000);

        fetch('/api/subscribers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: finalName,
            phone: finalPhone,
            plan: selectedPlan,
            method: type
          })
        }).catch(err => console.error("Error saving biometric subscriber:", err));

        setTimeout(() => {
          onSuccess();
          setSuccess(false);
          setBiometricName('');
          setBiometricPhone('');
          onClose();
        }, 2200);
      }, 1000);
    }, 2800);
  };

  // Card formatting tools
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    value = value.substring(0, 16);
    const matches = value.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      setCardNumber(parts.join(' '));
    } else {
      setCardNumber(value);
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.substring(0, 4);
    if (value.length > 2) {
      setExpiry(value.substring(0, 2) + '/' + value.substring(2));
    } else {
      setExpiry(value);
    }
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    setCvv(value.substring(0, 3));
  };

  // Auto clean biometric state on unmount
  useEffect(() => {
    return () => {
      setBiometricScanning(false);
      setBiometricType(null);
    };
  }, []);

  const paymentMethods = [
    { id: 'zain', name: 'زين كاش', color: 'from-[#10B981] to-[#047857]', label: 'Z' },
    { id: 'asia', name: 'آسيا سيل', color: 'from-[#EC4899] to-[#BE185D]', label: 'A' },
    { id: 'korek', name: 'كورك', color: 'from-[#F97316] to-[#C2410C]', label: 'K' },
    { id: 'gpay', name: 'GPay', color: 'from-[#3B82F6] to-[#1D4ED8]', label: 'G' },
    { id: 'apple', name: 'Apple Pay', color: 'from-slate-800 to-black', icon: Apple },
    { id: 'card', name: 'البطاقة', color: 'from-[#8A2BE2] to-[#3B82F6]', icon: CreditCard }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            className="relative w-full max-w-[365px] bg-[#0d1222]/95 border border-[#8A2BE2]/40 rounded-[24px] p-5 text-white overflow-hidden shadow-[0_0_40px_rgba(138,43,226,0.25)] select-none"
            dir="rtl"
          >
            {/* Ambient glows inside the modal */}
            <div className="absolute w-36 h-36 rounded-full bg-[#8A2BE2]/15 blur-2xl -top-10 -right-10 pointer-events-none" />
            <div className="absolute w-36 h-36 rounded-full bg-[#3B82F6]/10 blur-2xl -bottom-10 -left-10 pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between mb-4 relative z-10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#C084FC] animate-pulse" />
                <h3 className="text-base font-bold text-transparent bg-clip-text bg-gradient-to-l from-white to-[#C084FC]">
                  الاشتراك المميز (المكتبة VIP)
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!success ? (
              <div className="space-y-4 relative z-10">
                {/* Custom Plan Selector Option Cards */}
                <div className="space-y-1.5">
                  <p className="text-[10px] text-slate-400 font-bold">اختر باقة الاشتراك المناسبة لك:</p>
                  <div className="flex flex-col gap-1.5">
                    {/* Basic Monthly plan button */}
                    <div
                      onClick={() => setSelectedPlan('basic')}
                      className={`p-2 px-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        selectedPlan === 'basic'
                          ? 'bg-[#8A2BE2]/15 border-[#8A2BE2] shadow-[0_0_12px_rgba(138,43,226,0.2)]'
                          : 'bg-white/5 border-white/5 hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full border flex items-center justify-center ${selectedPlan === 'basic' ? 'border-[#C084FC]' : 'border-slate-500'}`}>
                          {selectedPlan === 'basic' && <div className="w-1.5 h-1.5 rounded-full bg-[#C084FC]" />}
                        </div>
                        <div>
                          <h4 className="text-[11px] font-bold text-white">اشتراك شهري أساسي</h4>
                          <p className="text-[8px] text-slate-400">وصول كامل لجميع الروايات</p>
                        </div>
                      </div>
                      <p className="text-xs font-black text-[#C084FC] font-mono">10$ / شهرياً</p>
                    </div>

                    {/* Premium Monthly plan button */}
                    <div
                      onClick={() => setSelectedPlan('premium')}
                      className={`p-2 px-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        selectedPlan === 'premium'
                          ? 'bg-[#8A2BE2]/15 border-[#8A2BE2] shadow-[0_0_12px_rgba(138,43,226,0.2)]'
                          : 'bg-white/5 border-white/5 hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full border flex items-center justify-center ${selectedPlan === 'premium' ? 'border-[#C084FC]' : 'border-slate-500'}`}>
                          {selectedPlan === 'premium' && <div className="w-1.5 h-1.5 rounded-full bg-[#C084FC]" />}
                        </div>
                        <div>
                          <h4 className="text-[11px] font-bold text-white">اشتراك شهري ذهبي</h4>
                          <p className="text-[8px] text-slate-400">تحميل غير محدود للقراءة دون إنترنت</p>
                        </div>
                      </div>
                      <p className="text-xs font-black text-[#C084FC] font-mono">50$ / شهرياً</p>
                    </div>

                    {/* Yearly plan button */}
                    <div
                      onClick={() => setSelectedPlan('yearly')}
                      className={`p-2 px-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all relative overflow-hidden ${
                        selectedPlan === 'yearly'
                          ? 'bg-[#8A2BE2]/15 border-[#C084FC] shadow-[0_0_12px_rgba(192,132,252,0.2)]'
                          : 'bg-white/5 border-white/5 hover:border-white/10'
                      }`}
                    >
                      <div className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-pink-500 to-rose-500 text-[7px] text-white font-black px-2 flex items-center justify-center leading-none">
                        توفير 58% 🔥
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full border flex items-center justify-center ${selectedPlan === 'yearly' ? 'border-[#C084FC]' : 'border-slate-500'}`}>
                          {selectedPlan === 'yearly' && <div className="w-1.5 h-1.5 rounded-full bg-[#C084FC]" />}
                        </div>
                        <div>
                          <h4 className="text-[11px] font-bold text-white">اشتراك سنوي شامل</h4>
                          <p className="text-[8px] text-slate-400 font-medium">الخيار الاقتصادي الأفضل والأشمل</p>
                        </div>
                      </div>
                      <p className="text-xs font-black text-emerald-400 font-mono pl-12">250$ / سنة</p>
                    </div>
                  </div>
                </div>

                {/* Iraqi and International Payments selection grid */}
                <div className="space-y-1.5">
                  <p className="text-[10px] text-slate-400 font-bold">طريقة الدفع:</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {paymentMethods.map((method) => {
                      const isSelected = paymentMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => {
                            setPaymentMethod(method.id as any);
                            setOtpSent(false);
                            setOtpCode('');
                            setWalletPhone('');
                            setWalletPin('');
                          }}
                          className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#8A2BE2]/15 border-[#C084FC] shadow-[0_0_10px_rgba(138,43,226,0.2)] scale-[1.03]'
                              : 'bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/10'
                          }`}
                        >
                          {method.icon ? (
                            <method.icon className={`w-4 h-4 ${isSelected ? 'text-[#C084FC]' : 'text-slate-300'}`} />
                          ) : (
                            <div className={`w-4 h-4 rounded-full bg-gradient-to-tr ${method.color} flex items-center justify-center text-[7px] font-black text-white`}>
                              {method.label}
                            </div>
                          )}
                          <span className="text-[9px] font-extrabold text-slate-200">{method.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Form dynamic body */}
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  
                  {/* Credit Card inputs */}
                  {paymentMethod === 'card' && (
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-[9px] text-slate-400 mb-0.5">اسم حامل البطاقة</label>
                        <input
                          type="text"
                          required
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          placeholder="مثال: أحمد محمد"
                          className="w-full h-9 px-3 bg-[#070B1A]/80 border border-white/10 rounded-xl text-xs focus:outline-none focus:border-[#8A2BE2] transition-colors placeholder:text-slate-600 text-right"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] text-slate-400 mb-0.5">رقم البطاقة الائتمانية</label>
                        <div className="relative">
                          <input
                            type="text"
                            required
                            value={cardNumber}
                            onChange={handleCardNumberChange}
                            placeholder="٤٢٤٢ ٤٢٤٢ ٤٢٤٢ ٤٢٤٢"
                            className="w-full h-9 px-3 pl-9 bg-[#070B1A]/80 border border-white/10 rounded-xl text-xs focus:outline-none focus:border-[#8A2BE2] transition-colors text-left font-mono placeholder:text-slate-600"
                            dir="ltr"
                          />
                          <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[9px] text-slate-400 mb-0.5">تاريخ الانتهاء</label>
                          <input
                            type="text"
                            required
                            value={expiry}
                            onChange={handleExpiryChange}
                            placeholder="MM/YY"
                            className="w-full h-9 px-3 bg-[#070B1A]/80 border border-white/10 rounded-xl text-xs focus:outline-none focus:border-[#8A2BE2] transition-colors text-center font-mono placeholder:text-slate-600"
                            dir="ltr"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] text-slate-400 mb-0.5">الرمز السري (CVV)</label>
                          <input
                            type="password"
                            required
                            maxLength={3}
                            value={cvv}
                            onChange={handleCvvChange}
                            placeholder="•••"
                            className="w-full h-9 px-3 bg-[#070B1A]/80 border border-white/10 rounded-xl text-xs focus:outline-none focus:border-[#8A2BE2] transition-colors text-center font-mono placeholder:text-slate-600"
                            dir="ltr"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Zain Cash Input Form */}
                  {paymentMethod === 'zain' && (
                    <div className="space-y-2.5">
                      <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex gap-2 items-center">
                        <div className="w-6 h-6 rounded-lg bg-emerald-500 flex items-center justify-center font-black text-xs text-black">Z</div>
                        <div>
                          <h5 className="text-[10px] font-bold text-emerald-400">بوابة دفع زين كاش العراق</h5>
                          <p className="text-[8px] text-slate-400">ادفع محلياً بمرونة تامة وبأمان فائق.</p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[9px] text-slate-400 mb-0.5">الاسم الثلاثي الكامل للمشترك (للمشاركة في سحب الجوائز 🏆)</label>
                        <input
                          type="text"
                          required
                          value={walletName}
                          onChange={(e) => setWalletName(e.target.value)}
                          placeholder="مثال: أحمد عبد الله الجبوري"
                          className="w-full h-9 px-3 bg-[#070B1A]/80 border border-white/10 rounded-xl text-xs focus:outline-none focus:border-[#10B981] transition-colors placeholder:text-slate-600"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] text-slate-400 mb-0.5">رقم هاتف المحفظة</label>
                        <div className="relative">
                          <input
                            type="tel"
                            required
                            value={walletPhone}
                            onChange={(e) => setWalletPhone(e.target.value.replace(/\D/g, ''))}
                            placeholder="078XXXXXXXX"
                            className="w-full h-9 px-3 pl-9 bg-[#070B1A]/80 border border-white/10 rounded-xl text-xs focus:outline-none focus:border-[#10B981] transition-colors text-left font-mono placeholder:text-slate-600"
                            dir="ltr"
                          />
                          <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                        </div>
                      </div>

                      {!otpSent ? (
                        <div>
                          <label className="block text-[9px] text-slate-400 mb-0.5">الرمز السري للمحفظة (PIN)</label>
                          <input
                            type="password"
                            required
                            maxLength={4}
                            value={walletPin}
                            onChange={(e) => setWalletPin(e.target.value.replace(/\D/g, ''))}
                            placeholder="••••"
                            className="w-full h-9 px-3 bg-[#070B1A]/80 border border-white/10 rounded-xl text-xs focus:outline-none focus:border-[#10B981] transition-colors text-center font-mono placeholder:text-slate-600"
                            dir="ltr"
                          />
                        </div>
                      ) : (
                        <motion.div
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="space-y-1.5"
                        >
                          <div className="flex justify-between items-center">
                            <label className="block text-[9px] text-slate-400">رمز التحقق المؤقت (OTP)</label>
                            <span className="text-[8px] text-emerald-400 animate-pulse font-bold">تم إرسال الرمز برسالة SMS</span>
                          </div>
                          <input
                            type="text"
                            required
                            maxLength={6}
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                            placeholder="أدخل الرمز السداسي"
                            className="w-full h-9 px-3 bg-[#070B1A]/80 border border-emerald-500/30 rounded-xl text-xs focus:outline-none focus:border-emerald-500 transition-colors text-center font-mono placeholder:text-slate-600"
                            dir="ltr"
                          />
                        </motion.div>
                      )}
                    </div>
                  )}

                  {/* AsiaCell Input Form */}
                  {paymentMethod === 'asia' && (
                    <div className="space-y-2.5">
                      <div className="p-2.5 rounded-xl bg-pink-500/10 border border-pink-500/20 flex gap-2 items-center">
                        <div className="w-6 h-6 rounded-lg bg-pink-500 flex items-center justify-center font-black text-xs text-white">A</div>
                        <div>
                          <h5 className="text-[10px] font-bold text-pink-400">بوابة آسيا سيل وآسيا حوالة</h5>
                          <p className="text-[8px] text-slate-400">ادفع من الرصيد المباشر أو عبر المحفظة.</p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[9px] text-slate-400 mb-1">طريقة الخصم</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setAsiaSubMethod('balance')}
                            className={`py-1.5 rounded-lg border text-[9px] font-extrabold transition-all cursor-pointer ${
                              asiaSubMethod === 'balance'
                                ? 'bg-pink-500/20 border-pink-500 text-pink-300'
                                : 'bg-white/5 border-white/5 text-slate-400'
                            }`}
                          >
                            رصيد الهاتف المباشر
                          </button>
                          <button
                            type="button"
                            onClick={() => setAsiaSubMethod('hawala')}
                            className={`py-1.5 rounded-lg border text-[9px] font-extrabold transition-all cursor-pointer ${
                              asiaSubMethod === 'hawala'
                                ? 'bg-pink-500/20 border-pink-500 text-pink-300'
                                : 'bg-white/5 border-white/5 text-slate-400'
                            }`}
                          >
                            محفظة آسيا حوالة
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[9px] text-slate-400 mb-0.5">الاسم الثلاثي الكامل للمشترك (للمشاركة في سحب الجوائز 🏆)</label>
                        <input
                          type="text"
                          required
                          value={walletName}
                          onChange={(e) => setWalletName(e.target.value)}
                          placeholder="مثال: فاطمة حيدر الكعبي"
                          className="w-full h-9 px-3 bg-[#070B1A]/80 border border-white/10 rounded-xl text-xs focus:outline-none focus:border-[#EC4899] transition-colors placeholder:text-slate-600"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] text-slate-400 mb-0.5">رقم هاتف آسيا سيل</label>
                        <div className="relative">
                          <input
                            type="tel"
                            required
                            value={walletPhone}
                            onChange={(e) => setWalletPhone(e.target.value.replace(/\D/g, ''))}
                            placeholder="077XXXXXXXX"
                            className="w-full h-9 px-3 pl-9 bg-[#070B1A]/80 border border-white/10 rounded-xl text-xs focus:outline-none focus:border-[#EC4899] transition-colors text-left font-mono placeholder:text-slate-600"
                            dir="ltr"
                          />
                          <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                        </div>
                      </div>

                      {otpSent && (
                        <motion.div
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="space-y-1.5"
                        >
                          <div className="flex justify-between items-center">
                            <label className="block text-[9px] text-slate-400">رمز التحقق المؤقت (OTP)</label>
                            <span className="text-[8px] text-pink-400 animate-pulse font-bold">تم إرسال رمز OTP الآن برقمك</span>
                          </div>
                          <input
                            type="text"
                            required
                            maxLength={6}
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                            placeholder="أدخل الرمز السداسي"
                            className="w-full h-9 px-3 bg-[#070B1A]/80 border border-pink-500/30 rounded-xl text-xs focus:outline-none focus:border-pink-500 transition-colors text-center font-mono placeholder:text-slate-600"
                            dir="ltr"
                          />
                        </motion.div>
                      )}
                    </div>
                  )}

                  {/* Korek Input Form */}
                  {paymentMethod === 'korek' && (
                    <div className="space-y-2.5">
                      <div className="p-2.5 rounded-xl bg-orange-500/10 border border-orange-500/20 flex gap-2 items-center">
                        <div className="w-6 h-6 rounded-lg bg-orange-500 flex items-center justify-center font-black text-xs text-white">K</div>
                        <div>
                          <h5 className="text-[10px] font-bold text-orange-400">بوابة دفع كورك تليكوم</h5>
                          <p className="text-[8px] text-slate-400 font-medium">الخصم الآمن والمباشر من رصيد الهاتف الخلوي.</p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[9px] text-slate-400 mb-0.5">الاسم الثلاثي الكامل للمشترك (للمشاركة في سحب الجوائز 🏆)</label>
                        <input
                          type="text"
                          required
                          value={walletName}
                          onChange={(e) => setWalletName(e.target.value)}
                          placeholder="مثال: مقتدى علاء التميمي"
                          className="w-full h-9 px-3 bg-[#070B1A]/80 border border-white/10 rounded-xl text-xs focus:outline-none focus:border-[#F97316] transition-colors placeholder:text-slate-600"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] text-slate-400 mb-0.5">رقم هاتف كورك</label>
                        <div className="relative">
                          <input
                            type="tel"
                            required
                            value={walletPhone}
                            onChange={(e) => setWalletPhone(e.target.value.replace(/\D/g, ''))}
                            placeholder="075XXXXXXXX"
                            className="w-full h-9 px-3 pl-9 bg-[#070B1A]/80 border border-white/10 rounded-xl text-xs focus:outline-none focus:border-[#F97316] transition-colors text-left font-mono placeholder:text-slate-600"
                            dir="ltr"
                          />
                          <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                        </div>
                      </div>

                      {otpSent && (
                        <motion.div
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="space-y-1.5"
                        >
                          <div className="flex justify-between items-center">
                            <label className="block text-[9px] text-slate-400">رمز التأكيد (OTP)</label>
                            <span className="text-[8px] text-orange-400 animate-pulse font-bold">يرجى فحص رسائل كورك</span>
                          </div>
                          <input
                            type="text"
                            required
                            maxLength={6}
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                            placeholder="أدخل الرمز السداسي"
                            className="w-full h-9 px-3 bg-[#070B1A]/80 border border-orange-500/30 rounded-xl text-xs focus:outline-none focus:border-orange-500 transition-colors text-center font-mono placeholder:text-slate-600"
                            dir="ltr"
                          />
                        </motion.div>
                      )}
                    </div>
                  )}

                  {/* Google Pay View */}
                  {paymentMethod === 'gpay' && (
                    <div className="py-2 flex flex-col items-center justify-center text-center">
                      <p className="text-[10px] text-slate-400 mb-3 leading-relaxed">ادفع بنقرة واحدة عبر بصمة الإصبع المخزنة في حساب Google Pay الخاص بك</p>
                      <button
                        type="button"
                        onClick={() => setQuickPayConfirm('gpay')}
                        className="w-full h-11 bg-white hover:bg-slate-50 text-black font-extrabold rounded-xl transition-all flex items-center justify-center gap-2 border border-slate-200 active:scale-95 shadow-md cursor-pointer"
                      >
                        <div className="flex items-center gap-1 font-mono">
                          <span className="text-[#4285F4] font-black">G</span>
                          <span className="text-[#EA4335] font-black">o</span>
                          <span className="text-[#FBBC05] font-black">o</span>
                          <span className="text-[#4285F4] font-black">g</span>
                          <span className="text-[#34A853] font-black">l</span>
                          <span className="text-[#EA4335] font-black">e</span>
                          <span className="text-slate-700 font-bold ml-1">Pay</span>
                        </div>
                      </button>
                    </div>
                  )}

                  {/* Apple Pay / Store View */}
                  {paymentMethod === 'apple' && (
                    <div className="py-2 flex flex-col items-center justify-center text-center">
                      <p className="text-[10px] text-slate-400 mb-3 leading-relaxed">ادفع الآن بسهولة وبأمان مطلق من خلال آبل باي أو حساب متجر التطبيقات App Store</p>
                      <button
                        type="button"
                        onClick={() => setQuickPayConfirm('apple')}
                        className="w-full h-11 bg-black text-white hover:bg-zinc-900 font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 border border-white/15 active:scale-95 shadow-[0_0_15px_rgba(255,255,255,0.05)] cursor-pointer"
                      >
                        <Apple className="w-4 h-4 fill-white -mt-0.5" />
                        <span className="font-sans font-extrabold tracking-tight">Pay</span>
                      </button>
                    </div>
                  )}

                  {/* Safety Assurance details */}
                  <div className="flex items-center justify-center gap-1 text-[9px] text-slate-400 mt-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#3B82F6]" />
                    <span>عملية الدفع مشفرة ثنائياً وآمنة 100% بنظام SSL العراقي والعالمي</span>
                  </div>

                  {/* CTA Pay Button for Forms */}
                  {(paymentMethod === 'card' || paymentMethod === 'zain' || paymentMethod === 'asia' || paymentMethod === 'korek') && (
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full h-10 mt-1 bg-gradient-to-r from-[#8A2BE2] via-[#C084FC] to-[#3B82F6] hover:opacity-90 active:scale-95 transition-all text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-[0_4px_15px_rgba(138,43,226,0.3)] disabled:opacity-50"
                    >
                      {loading ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <span>
                            {otpSent 
                              ? 'تأكيد الرمز وإتمام الاشتراك' 
                              : `دفع وتفعيل - ${selectedPlan === 'basic' ? '10$' : selectedPlan === 'premium' ? '50$' : '250$'}`
                            }
                          </span>
                          <Heart className="w-3.5 h-3.5 fill-white" />
                        </>
                      )}
                    </button>
                  )}
                </form>
              </div>
            ) : (
              /* Success screen state */
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-10 relative z-10 text-center"
              >
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                  <Check className="w-7 h-7 text-emerald-400" />
                </div>
                <h4 className="text-base font-bold text-white mb-1.5">تم تفعيل الاشتراك بنجاح!</h4>
                <p className="text-xs text-slate-300 leading-normal">مرحباً بك في عالم المعرفة اللامحدود.</p>
                <p className="text-[10px] text-[#C084FC] mt-3 font-mono font-bold">أنت الآن عضو مميز 👑</p>
              </motion.div>
            )}

            {/* Interactive Biometric Scanning overlay inside the modal */}
            {biometricScanning && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-[#070B1Ac0]/95 backdrop-blur-md z-30 flex flex-col items-center justify-center text-center p-6"
              >
                <div className="relative mb-6 flex items-center justify-center">
                  <motion.div
                    animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.1, 0.3] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    className="absolute w-24 h-24 rounded-full bg-[#8A2BE2]/20"
                  />
                  <motion.div
                    animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.2, 0.5] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                    className="absolute w-16 h-16 rounded-full bg-cyan-500/25"
                  />
                  
                  {/* High-fidelity scanning sensor visual feedback */}
                  <div className="relative w-12 h-12 rounded-full bg-gradient-to-tr from-[#8A2BE2] to-cyan-500 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.4)]">
                    {biometricType === 'gpay' ? (
                      <Fingerprint className="w-6 h-6 text-white animate-pulse" />
                    ) : (
                      <Apple className="w-6 h-6 text-white animate-bounce" />
                    )}
                  </div>
                </div>

                <h4 className="text-sm font-extrabold text-white mb-1">
                  {biometricType === 'gpay' ? 'التحقق ببصمة الإصبع...' : 'التحقق بـ FaceID للـ Apple Store...'}
                </h4>
                <p className="text-[10px] text-slate-400 max-w-[200px] leading-relaxed">
                  {biometricType === 'gpay' 
                    ? 'يرجى وضع إصبعك على مستشعر البصمة للمتابعة الآمنة والخصم المباشر' 
                    : 'يرجى النظر للكاميرا أو لمس المستشعر لتأكيد الدفع عبر متجر آبل'
                  }
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setBiometricScanning(false);
                    setBiometricType(null);
                  }}
                  className="mt-6 px-4 py-1.5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg text-[9px] text-slate-300 transition-all cursor-pointer"
                >
                  إلغاء التوثيق
                </button>
              </motion.div>
            )}

            {/* Quick Pay Confirmation Sheet (Google Pay / Apple Pay) */}
            {quickPayConfirm && (
              <motion.div
                initial={{ opacity: 0, y: 150 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute inset-x-0 bottom-0 bg-[#070B1A]/95 border-t border-[#8A2BE2]/50 rounded-t-[24px] p-5 z-30 text-right shadow-[0_-10px_30px_rgba(0,0,0,0.5)] backdrop-blur-lg"
              >
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    {quickPayConfirm === 'gpay' ? (
                      <div className="flex items-center gap-1 font-mono text-xs bg-white px-1.5 py-0.5 rounded text-black font-black">
                        <span className="text-[#4285F4]">G</span>
                        <span className="text-[#EA4335]">o</span>
                        <span className="text-[#FBBC05]">o</span>
                        <span className="text-[#4285F4]">g</span>
                        <span className="text-[#34A853]">l</span>
                        <span className="text-[#EA4335]">e</span>
                        <span className="text-slate-700 ml-0.5">Pay</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 bg-black border border-white/10 px-1.5 py-0.5 rounded text-white text-[10px] font-bold font-sans">
                        <Apple className="w-3 h-3 fill-white" />
                        <span>Pay</span>
                      </div>
                    )}
                    <span className="text-[11px] font-bold text-slate-200">تأكيد عملية الشراء</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuickPayConfirm(null)}
                    className="text-slate-400 hover:text-white text-[10px] transition-colors cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>

                <div className="space-y-2.5 text-[10px] mb-4">
                  <div className="flex justify-between items-center text-slate-400">
                    <span>الحساب المستخدم</span>
                    <span className="font-mono text-white">
                      {quickPayConfirm === 'gpay' ? 'anasshamil658@gmail.com' : 'anasshamil••••@icloud.com'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-slate-400">
                    <span>بطاقة الدفع المحفوظة</span>
                    <span className="flex items-center gap-1 text-white">
                      <CreditCard className="w-3 h-3 text-[#C084FC]" />
                      <span className="font-mono">Visa •••• 9821</span>
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-slate-400">
                    <span>باقة الاشتراك</span>
                    <span className="font-bold text-white">
                      {selectedPlan === 'basic' ? 'اشتراك شهري أساسي' : selectedPlan === 'premium' ? 'اشتراك شهري ذهبي' : 'اشتراك سنوي شامل'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-white/5 font-extrabold text-slate-200">
                    <span>المبلغ المطلوب</span>
                    <span className="text-xs font-black text-[#C084FC] font-mono">
                      {selectedPlan === 'basic' ? '10.00$' : selectedPlan === 'premium' ? '50.00$' : '250.00$'}
                    </span>
                  </div>
                </div>

                {/* الاسم ورقم الهاتف للمشاركة في سحب الجائزة */}
                <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-right space-y-2.5">
                  <div className="flex items-center gap-1.5 text-amber-400">
                    <Trophy className="w-3.5 h-3.5" />
                    <span className="text-[9px] font-bold">تسجيل بياناتك في قرعة الجوائز الكبرى 🏆</span>
                  </div>
                  <p className="text-[8px] text-slate-400">
                    أدخل اسمك ورقم هاتفك لتأكيد دخولك في سحب الجوائز تلقائياً بعد إتمام الدفع:
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[8px] text-slate-400 mb-0.5">الاسم الثلاثي الكامل</label>
                      <input
                        type="text"
                        value={biometricName}
                        onChange={(e) => setBiometricName(e.target.value)}
                        placeholder="أحمد علي البغدادي"
                        className="w-full h-8 px-2.5 bg-black/50 border border-white/10 rounded-lg text-[10px] focus:outline-none focus:border-amber-400 transition-colors placeholder:text-slate-600 text-right"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] text-slate-400 mb-0.5">رقم الهاتف للتواصل</label>
                      <input
                        type="tel"
                        value={biometricPhone}
                        onChange={(e) => setBiometricPhone(e.target.value.replace(/\D/g, ''))}
                        placeholder="07XXXXXXXXX"
                        className="w-full h-8 px-2.5 bg-black/50 border border-white/10 rounded-lg text-[10px] focus:outline-none focus:border-amber-400 transition-colors font-mono text-left placeholder:text-slate-600"
                        dir="ltr"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const type = quickPayConfirm;
                    setQuickPayConfirm(null);
                    handleBiometricFlow(type);
                  }}
                  className={`w-full h-10 rounded-xl font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    quickPayConfirm === 'gpay'
                      ? 'bg-white text-black hover:bg-slate-100 shadow-[0_4px_12px_rgba(255,255,255,0.15)]'
                      : 'bg-white text-black hover:bg-neutral-100 shadow-[0_4px_12px_rgba(255,255,255,0.15)]'
                  }`}
                >
                  <Fingerprint className="w-4 h-4 text-slate-800" />
                  <span>تأكيد بـ {quickPayConfirm === 'gpay' ? 'بصمة الإصبع' : 'بصمة الوجه ID'}</span>
                </button>
              </motion.div>
            )}

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

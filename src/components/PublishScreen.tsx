/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Store, Plus, ArrowLeft, TrendingUp, Coins, BookOpen, Upload, 
  DollarSign, Wallet, Star, Sparkles, CheckCircle, Flame, 
  AlertCircle, Eye, ShoppingBag, Check, Trash2, Tag, BookOpenCheck, ShieldAlert,
  Search, MessageSquare, CreditCard
} from 'lucide-react';
import { Book, ScreenType } from '../types';
import { addCustomBook, BOOKS } from '../books';
import { BookCover } from './BookCover';

interface PublishScreenProps {
  onNavigate: (screen: ScreenType) => void;
  onSelectBook: (book: Book) => void;
  onGoBack?: () => void;
  favorites: string[];
  onToggleFavorite: (bookId: string) => void;
}

interface MarketBook {
  id: string;
  title: string;
  author: string;
  description: string;
  category: string;
  price: number; // in IQD
  rating: number;
  reviewsCount: string;
  coverUrl: string;
  tags: string[];
  publisherName: string;
  publisherAvatar: string;
  salesCount: number;
  pagesCount: number;
  content: string[];
  isCustom?: boolean;
}

interface Review {
  bookId: string;
  reviewerName: string;
  reviewerAvatar: string;
  rating: number;
  comment: string;
  date: string;
}

export default function PublishScreen({
  onNavigate,
  onSelectBook,
  onGoBack,
  favorites,
  onToggleFavorite
}: PublishScreenProps) {
  const [activeTab, setActiveTab] = useState<'MARKET' | 'PUBLISH_FORM' | 'DASHBOARD'>('MARKET');
  
  // Wallet state synchronized with localStorage
  const [walletBalance, setWalletBalance] = useState<number>(() => {
    const saved = localStorage.getItem('user_market_wallet');
    return saved ? parseInt(saved, 10) : 75000; // starts with 75,000 IQD
  });

  // Save wallet
  useEffect(() => {
    localStorage.setItem('user_market_wallet', walletBalance.toString());
  }, [walletBalance]);

  // Market books list synchronized with localStorage
  const [marketBooks, setMarketBooks] = useState<MarketBook[]>(() => {
    const saved = localStorage.getItem('market_books_list');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }

    // Default pre-populated community listings
    return [
      {
        id: 'market-marketing-secrets',
        title: 'أسرار التسويق الرقمي الحديث',
        author: 'م. علي الرافدي',
        description: 'دليلك الشامل لتعلم التسويق عبر منصات التواصل الاجتماعي، وبناء خطط تسويقية ناجحة تضمن لعلامتك التجارية الوصول لأكبر عدد من الجمهور الحقيقي.',
        category: 'business',
        price: 15000,
        rating: 4.8,
        reviewsCount: '240',
        coverUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&q=80&w=400',
        tags: ['تسويق', 'مال وأعمال', 'نمو'],
        publisherName: 'علي الرافدي',
        publisherAvatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Ali',
        salesCount: 88,
        pagesCount: 140,
        content: [
          'الفصل الأول: أساسيات التسويق الرقمي الحديث.\nالتسويق الرقمي ليس مجرد إعلانات ممولة، بل هو فن وعلم يعتمد على فهم عميق لسلوك المستهلك الرقمي.',
          'الفصل الثاني: استهداف الجمهور الصحيح.\nتحديد العميل المثالي يوفر عليك ملايين الدنانير من الهدر الإعلاني ويضمن أعلى عائد على الاستثمار.'
        ]
      },
      {
        id: 'market-js-beginners',
        title: 'البرمجة بلغة جافاسكريبت للمبتدئين',
        author: 'د. أمير الكناني',
        description: 'تعلم لغة الويب الأكثر شعبية خطوة بخطوة من الصفر حتى كتابة أول تطبيق تفاعلي لك. الكتاب يتضمن تمارين عملية وتطبيقات واقعية ممتازة.',
        category: 'science',
        price: 8000,
        rating: 4.9,
        reviewsCount: '412',
        coverUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=400',
        tags: ['برمجة', 'ويب', 'تكنولوجيا'],
        publisherName: 'أكاديمية الويب العربية',
        publisherAvatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Amir',
        salesCount: 142,
        pagesCount: 195,
        content: [
          'الفصل الأول: مقدمة إلى عالم الويب والبرمجة.\nجافاسكريبت هي الروح التفاعلية للمواقع الإلكترونية، وبدونها يصبح الويب مجرد صفحات جامدة.',
          'الفصل الثاني: المتغيرات وأنواع البيانات الأساسية.\nالمتغيرات هي الحاويات التي نحفظ بها البيانات لنقوم بمعالجتها برمجياً لاحقاً.'
        ]
      },
      {
        id: 'market-financial-awareness',
        title: 'رحلة نحو الوعي المالي',
        author: 'مروة الجبوري',
        description: 'كيف تدير ميزانيتك الشخصية وتتخلص من الديون الاستهلاكية؟ خطوات تطبيقية مبسطة لبناء ثروتك الذاتية في البيئة الاقتصادية المعاصرة.',
        category: 'business',
        price: 12000,
        rating: 4.7,
        reviewsCount: '135',
        coverUrl: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&q=80&w=400',
        tags: ['وعي مالي', 'إدخار', 'استثمار'],
        publisherName: 'مروة الجبوري',
        publisherAvatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Marwa',
        salesCount: 54,
        pagesCount: 120,
        content: [
          'الفصل الأول: العقلية المالية السليمة.\nالوعي المالي يبدأ أولاً من تغيير نظرتك للمال من وسيلة للاستهلاك الفوري إلى وسيلة للحرية المستقبلية.',
          'الفصل الثاني: قاعدة الإدخار الذهبية (50-30-20).\nتقسيم دخلك بدقة يمنحك التوازن الكامل بين تلبية احتياجاتك، رغباتك، وبناء مستقبل مالي آمن.'
        ]
      },
      {
        id: 'market-baghdad-poems',
        title: 'قصائد من عاصمة الرشيد',
        author: 'الشاعر بدر الحلي',
        description: 'ديوان شعري كلاسيكي رائع يجمع بين حب بغداد، وعشق دجلة والفرات، مع نبضات غزلية رقيقة مكتوبة على بحور الشعر العربي الأصيل.',
        category: 'poetry',
        price: 4500,
        rating: 4.6,
        reviewsCount: '64',
        coverUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=400',
        tags: ['شعر', 'بغداد', 'أدب كلاسيكي'],
        publisherName: 'دار القلم العراقي',
        publisherAvatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Badr',
        salesCount: 31,
        pagesCount: 88,
        content: [
          'قصيدة: يا دجلة الخير الكحيلة.\nيا دجلة الخير كم تروي مدامعنا، وأنت تجري بفيض الحب والندمِ.\nتسقي النخيل على شريان عاصفةٍ، وفي جلالك سرّ العشقِ والقممِ.',
          'قصيدة: طقوس البغدادية القديمة.\nفي درابين الأعظمية تهمس الصورُ، والشوق في الكرخ يرويه المطرُ.'
        ]
      }
    ];
  });

  // Save market books list
  useEffect(() => {
    localStorage.setItem('market_books_list', JSON.stringify(marketBooks));
  }, [marketBooks]);

  // Track purchased books by this user to avoid buying twice
  const [purchasedBookIds, setPurchasedBookIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('purchased_book_ids');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('purchased_book_ids', JSON.stringify(purchasedBookIds));
  }, [purchasedBookIds]);

  // Platform Commission state (percentage that goes to you as the app owner)
  const [commissionRate, setCommissionRate] = useState<number>(() => {
    const saved = localStorage.getItem('app_platform_commission_rate');
    return saved ? parseInt(saved, 10) : 15; // default 15% commission
  });

  // Save commission rate
  useEffect(() => {
    localStorage.setItem('app_platform_commission_rate', commissionRate.toString());
  }, [commissionRate]);

  // Platform total earnings/revenue from commissions
  const [platformEarnings, setPlatformEarnings] = useState<number>(() => {
    const saved = localStorage.getItem('app_platform_earnings');
    return saved ? parseInt(saved, 10) : 148500; // starts with pre-populated simulated earnings
  });

  // Save platform earnings
  useEffect(() => {
    localStorage.setItem('app_platform_earnings', platformEarnings.toString());
  }, [platformEarnings]);

  // Publish Form States
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookDescription, setBookDescription] = useState('');
  const [bookCategory, setBookCategory] = useState('novels');
  const [bookPrice, setBookPrice] = useState<number>(0);
  const [bookTagsString, setBookTagsString] = useState('');
  const [bookContentRaw, setBookContentRaw] = useState('');
  
  // Custom design states
  const [selectedCoverStyle, setSelectedCoverStyle] = useState<number>(0);
  const [formError, setFormError] = useState('');
  const [publishSuccess, setPublishSuccess] = useState(false);

  // Active book detail modal
  const [selectedMarketBook, setSelectedMarketBook] = useState<MarketBook | null>(null);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  // Upgraded Bookstore states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  
  // Wallet Recharge states
  const [isRechargeOpen, setIsRechargeOpen] = useState(false);
  const [rechargeAmount, setRechargeAmount] = useState<number>(10000);
  const [rechargeMethod, setRechargeMethod] = useState<'ZAIN_CASH' | 'ASIA_HAWALA' | 'FAST_PAY' | 'QI_CARD' | 'KOREK' | 'APPLE_STORE'>('ZAIN_CASH');
  const [rechargeProcessing, setRechargeProcessing] = useState(false);

  // Custom reviews system synchronized with localStorage
  const [reviews, setReviews] = useState<Review[]>(() => {
    const saved = localStorage.getItem('market_books_reviews');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    // Default mock reviews
    return [
      {
        bookId: 'market-marketing-secrets',
        reviewerName: 'حسين البابلي',
        reviewerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Hussein',
        rating: 5,
        comment: 'كتاب خارق جداً ومبسط، استفدت منه كثيراً في حملتي التسويقية الأولى لمشروعي الصغير بغداد!',
        date: 'منذ يومين'
      },
      {
        bookId: 'market-marketing-secrets',
        reviewerName: 'نور الهدى',
        reviewerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Nour',
        rating: 4,
        comment: 'الشرح رائع والتطبيقات عملية جداً، يستحق كل دينار عراقي دفع فيه.',
        date: 'منذ ٥ أيام'
      },
      {
        bookId: 'market-js-beginners',
        reviewerName: 'أحمد التميمي',
        reviewerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmad',
        rating: 5,
        comment: 'أفضل مرجع عربي قرأته لشرح لغة الجافاسكريبت، الأمثلة سهلة الفهم للجميع.',
        date: 'منذ أسبوع'
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('market_books_reviews', JSON.stringify(reviews));
  }, [reviews]);

  // Adding a new review form state
  const [newReviewRating, setNewReviewRating] = useState<number>(5);
  const [newReviewComment, setNewReviewComment] = useState<string>('');

  const handleAddReview = (bookId: string) => {
    if (!newReviewComment.trim()) return;

    const newReview: Review = {
      bookId,
      reviewerName: 'أنت (القارئ)',
      reviewerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=You',
      rating: newReviewRating,
      comment: newReviewComment.trim(),
      date: 'الآن'
    };

    setReviews(prev => [newReview, ...prev]);
    setNewReviewComment('');
    triggerToast('⭐️ شكراً لك! تم نشر تقييمك للكتاب بنجاح.');

    // Recalculate book rating slightly for realism
    setMarketBooks(prev => 
      prev.map(b => b.id === bookId ? { ...b, rating: parseFloat(((b.rating * 9 + newReviewRating) / 10).toFixed(1)) } : b)
    );
  };

  const coverStyles = [
    { name: 'البنفسجي الإمبراطوري', class: 'from-indigo-900 via-[#8A2BE2] to-slate-900' },
    { name: 'الزمردي النبيل', class: 'from-emerald-950 via-teal-800 to-[#070b1a]' },
    { name: 'الغروب الناري', class: 'from-amber-950 via-red-900 to-slate-900' },
    { name: 'سديم النجوم العميق', class: 'from-[#1A0B2E] via-[#0D0C24] to-[#040817]' }
  ];

  // Handle Publishing
  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!bookTitle.trim()) return setFormError('الرجاء إدخال عنوان الكتاب');
    if (!bookAuthor.trim()) return setFormError('الرجاء إدخال اسم المؤلف أو الناشر');
    if (!bookDescription.trim()) return setFormError('الرجاء كتابة وصف بسيط وموجز للكتاب');
    if (!bookContentRaw.trim()) return setFormError('الرجاء كتابة محتوى الكتاب أو فصول منه');

    // Split text into pages
    const pages = splitTextIntoPages(bookContentRaw);
    if (pages.length === 0) {
      return setFormError('الرجاء كتابة محتوى كافٍ لإنشاء صفحات الكتاب');
    }

    const newBookId = `market-custom-${Date.now()}`;
    const tagsArray = bookTagsString
      ? bookTagsString.split(',').map(t => t.trim()).filter(Boolean)
      : ['روايات', 'نشر ذاتي'];

    // Construct MarketBook
    const newMarketBook: MarketBook = {
      id: newBookId,
      title: bookTitle,
      author: bookAuthor,
      description: bookDescription,
      category: bookCategory,
      price: bookPrice,
      rating: 5.0,
      reviewsCount: '1',
      coverUrl: '', // Using CSS custom cover background
      tags: tagsArray,
      publisherName: bookAuthor,
      publisherAvatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(bookAuthor)}`,
      salesCount: 0,
      pagesCount: pages.length,
      content: pages,
      isCustom: true
    };

    // Add to market list
    setMarketBooks(prev => [newMarketBook, ...prev]);

    // Also automatically register it in local library as "UPLOADED" or reader-accessible!
    const customBookToRead: Book = {
      id: newBookId,
      title: bookTitle,
      author: bookAuthor,
      rating: 5.0,
      reviewsCount: '1',
      coverUrl: '', // Use custom cover background
      description: bookDescription,
      category: bookCategory,
      tags: tagsArray,
      pagesCount: pages.length,
      content: pages,
      isPremium: bookPrice > 0
    };

    addCustomBook(customBookToRead);

    setPublishSuccess(true);
    triggerToast('🎉 تم نشر كتابك بنجاح في السوق والمكتبة!');

    // Reset Form
    setTimeout(() => {
      setBookTitle('');
      setBookAuthor('');
      setBookDescription('');
      setBookPrice(0);
      setBookTagsString('');
      setBookContentRaw('');
      setSelectedCoverStyle(0);
      setPublishSuccess(false);
      setActiveTab('MARKET');
    }, 2000);
  };

  const splitTextIntoPages = (text: string, charsPerPage = 1100): string[] => {
    if (!text.trim()) return [];
    const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
    const pages: string[] = [];
    let currentPageContent = '';

    paragraphs.forEach((p) => {
      if ((currentPageContent.length + p.length) > charsPerPage) {
        if (currentPageContent.trim()) {
          pages.push(currentPageContent.trim());
        }
        currentPageContent = p + '\n';
      } else {
        currentPageContent += p + '\n';
      }
    });

    if (currentPageContent.trim()) {
      pages.push(currentPageContent.trim());
    }

    return pages;
  };

  // Buy Book Handler
  const handleBuyBook = (book: MarketBook) => {
    if (purchasedBookIds.includes(book.id)) {
      triggerToast('لديك هذا الكتاب بالفعل في مكتبتك!');
      return;
    }

    if (walletBalance < book.price) {
      triggerToast('❌ رصيدك الحالي غير كافٍ لإتمام عملية الشراء!');
      return;
    }

    // Deduct balance
    setWalletBalance(prev => prev - book.price);

    // Calculate platform commission and add to platformEarnings
    const calculatedCommission = Math.round((book.price * commissionRate) / 100);
    setPlatformEarnings(prev => prev + calculatedCommission);
    
    // Mark as purchased
    setPurchasedBookIds(prev => [...prev, book.id]);

    // Inject book directly into the global BOOKS array/localStorage custom_books
    const boughtBook: Book = {
      id: book.id,
      title: book.title,
      author: book.author,
      rating: book.rating,
      reviewsCount: book.reviewsCount,
      coverUrl: book.coverUrl,
      description: book.description,
      category: book.category,
      tags: book.tags,
      pagesCount: book.pagesCount,
      content: book.content,
      isPremium: false // becomes unlocked for this user
    };

    addCustomBook(boughtBook);

    // Simulate sale count increment on market book
    setMarketBooks(prev => 
      prev.map(b => b.id === book.id ? { ...b, salesCount: b.salesCount + 1 } : b)
    );

    setPurchaseSuccess(true);
    triggerToast(`🎉 تم شراء "${book.title}" بنجاح وإضافته إلى مكتبتك!`);

    setTimeout(() => {
      setPurchaseSuccess(false);
      setSelectedMarketBook(null);
    }, 2500);
  };

  // Delete self-published book
  const handleDeletePublishedBook = (bookId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('هل أنت متأكد من رغبتك في حذف هذا الكتاب من السوق؟')) {
      setMarketBooks(prev => prev.filter(b => b.id !== bookId));
      triggerToast('تم سحب وحذف الكتاب من السوق بنجاح.');
    }
  };

  // User's self published stats
  const selfPublishedBooks = marketBooks.filter(b => b.isCustom);
  const totalSalesFromSelf = selfPublishedBooks.reduce((sum, b) => sum + (b.salesCount * b.price), 0);
  const totalBooksSoldFromSelf = selfPublishedBooks.reduce((sum, b) => sum + b.salesCount, 0);

  // Upgraded Bookstore filtering
  const filteredMarketBooks = marketBooks.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          book.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || book.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="absolute inset-0 bg-[#070b1a] flex flex-col text-white pb-16 overflow-hidden">
      {/* Top Header */}
      <div className="px-5 py-4 bg-[#070B1Ac0]/90 backdrop-blur-md border-b border-white/5 flex items-center justify-between sticky top-0 z-20 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#8A2BE2] to-[#3B82F6] flex items-center justify-center text-white shadow-lg shadow-purple-500/15">
            <Store className="w-4.5 h-4.5" />
          </div>
          <div className="text-right">
            <h1 className="text-sm font-black tracking-tight text-white">سوق الكتب والنشر الذاتي</h1>
            <p className="text-[9px] text-slate-400 font-bold">انشر، بيع، أو اشترِ روايات حصرية</p>
          </div>
        </div>

        {/* Elegant Wallet Indicator with Recharge Button */}
        <div 
          onClick={() => setIsRechargeOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-amber-500/10 to-amber-500/0 hover:from-amber-500/20 border border-amber-500/20 hover:border-amber-400/40 px-3 py-1.5 rounded-2xl cursor-pointer transition-all active:scale-95"
          title="اضغط لشحن رصيد محفظتك"
        >
          <div className="w-4.5 h-4.5 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400 animate-pulse">
            <Plus className="w-3 h-3" />
          </div>
          <div className="text-left">
            <span className="text-[10px] text-amber-400 font-bold block text-right leading-none">اضغط للشحن</span>
            <span className="text-xs text-amber-300 font-mono font-black tracking-tight">
              {walletBalance.toLocaleString()} <span className="text-[9px] text-amber-500">د.ع</span>
            </span>
          </div>
          <Wallet className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        </div>
      </div>

      {/* Internal Menu Tab Bar */}
      <div className="px-5 py-2.5 bg-white/5 border-b border-white/5 flex gap-2 overflow-x-auto shrink-0 scrollbar-none">
        <button
          onClick={() => setActiveTab('MARKET')}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'MARKET'
              ? 'bg-gradient-to-r from-[#8A2BE2] to-[#3B82F6] text-white shadow-md'
              : 'bg-white/5 text-slate-400 hover:text-white'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          سوق المجتمع
        </button>
        <button
          onClick={() => setActiveTab('PUBLISH_FORM')}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'PUBLISH_FORM'
              ? 'bg-gradient-to-r from-[#8A2BE2] to-[#3B82F6] text-white shadow-md'
              : 'bg-white/5 text-slate-400 hover:text-white'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          انشر كتابك
        </button>
        <button
          onClick={() => setActiveTab('DASHBOARD')}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'DASHBOARD'
              ? 'bg-gradient-to-r from-[#8A2BE2] to-[#3B82F6] text-white shadow-md'
              : 'bg-white/5 text-slate-400 hover:text-white'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          لوحة الأرباح
        </button>
      </div>

      {/* Screen Content Wrapper */}
      <div className="flex-1 overflow-y-auto px-5 py-4 scrollbar-none">
        <AnimatePresence mode="wait">
          {/* TAB 1: COMMUNITY MARKETPLACE */}
          {activeTab === 'MARKET' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Marketing Banner */}
              <div className="relative p-4 rounded-[22px] overflow-hidden border border-[#8A2BE2]/30 bg-gradient-to-r from-[#171031] to-[#040817] shadow-lg shadow-purple-500/5">
                <div className="absolute top-0 right-0 w-24 h-24 bg-[#8A2BE2]/10 rounded-full blur-2xl" />
                <div className="relative z-10 flex items-center justify-between">
                  <div className="text-right max-w-[70%]">
                    <span className="inline-block px-1.5 py-0.5 bg-[#8A2BE2]/20 border border-[#8A2BE2]/40 text-[#C084FC] text-[8px] font-bold rounded mb-1.5">
                      خدمة النشر المالي 💸
                    </span>
                    <h3 className="text-xs font-extrabold text-white">هل كتبت رواية أو كتاباً مميزاً؟</h3>
                    <p className="text-[10px] text-slate-300 mt-1 leading-relaxed">
                      اعرض كتابك الآن للبيع بالسعر الذي تحدده واحصل على {100 - commissionRate}% من الأرباح مباشرة إلى محفظتك الإلكترونية!
                    </p>
                  </div>
                  <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-[#C084FC]">
                    <Coins className="w-8 h-8 animate-bounce" />
                  </div>
                </div>
              </div>

              {/* Upgraded Search & Filters */}
              <div className="space-y-3 pt-1">
                {/* Search Bar */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="ابحث عن رواية، كتاب، أو مؤلف..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 pl-10 text-xs text-white focus:outline-none focus:border-[#8A2BE2] text-right font-medium placeholder:text-slate-500"
                  />
                  <Search className="w-4 h-4 text-slate-500 absolute left-4.5 top-3.5" />
                </div>

                {/* Categories Pills Horizontal List */}
                <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
                  {[
                    { id: 'ALL', label: 'الكل 📚' },
                    { id: 'novels', label: 'روايات وأدب 🎭' },
                    { id: 'science', label: 'علوم وتكنولوجيا 🧪' },
                    { id: 'business', label: 'مال وأعمال 💼' },
                    { id: 'poetry', label: 'شعر وأدب ✍️' },
                    { id: 'self-dev', label: 'تطوير الذات 🌱' }
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                        selectedCategory === cat.id
                          ? 'bg-[#8A2BE2] text-white border border-[#8A2BE2]/50 shadow-md shadow-purple-500/20'
                          : 'bg-white/5 text-slate-400 border border-transparent hover:bg-white/10'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Market Listings Title */}
              <div className="flex items-center justify-between pt-1">
                <h2 className="text-xs font-black text-slate-300">
                  {searchQuery || selectedCategory !== 'ALL' ? 'نتائج البحث والتصفية' : 'الكتب المتوفرة حالياً للشراء والقراءة'} ({filteredMarketBooks.length})
                </h2>
                <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-bold bg-white/5 px-2 py-1 rounded-lg">
                  <Sparkles className="w-3 h-3 text-[#C084FC]" />
                  محدّث بثوانٍ
                </div>
              </div>

              {filteredMarketBooks.length === 0 ? (
                <div className="p-10 border border-dashed border-white/10 rounded-[24px] text-center space-y-3.5 bg-white/2">
                  <Search className="w-10 h-10 text-slate-600 mx-auto" />
                  <div>
                    <h3 className="text-xs font-black text-white">لم نجد أي نتائج لـ "{searchQuery}"</h3>
                    <p className="text-[10px] text-slate-400 mt-1">تأكد من كتابة الكلمات بشكل صحيح أو جرّب تصنيفاً آخر</p>
                  </div>
                  <button
                    onClick={() => { setSearchQuery(''); setSelectedCategory('ALL'); }}
                    className="px-4 py-1.5 bg-[#8A2BE2]/20 border border-[#8A2BE2]/40 hover:bg-[#8A2BE2]/30 text-[#C084FC] text-[10px] font-bold rounded-xl transition-all cursor-pointer"
                  >
                    إعادة تعيين البحث
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3.5">
                  {filteredMarketBooks.map((book) => {
                    const isPurchased = purchasedBookIds.includes(book.id) || book.price === 0;
                    const isOwnBook = book.isCustom;
                    
                    return (
                      <div
                        key={book.id}
                        onClick={() => setSelectedMarketBook(book)}
                        className="group bg-gradient-to-b from-white/5 to-[#0b0f1e]/40 border border-white/5 hover:border-purple-500/30 rounded-[20px] p-2.5 flex flex-col justify-between transition-all hover:scale-[1.02] shadow-md cursor-pointer"
                      >
                        {/* Top status indicator inside card */}
                        <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden mb-2.5">
                        {book.coverUrl ? (
                          <img
                            src={book.coverUrl}
                            alt={book.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          // Fallback styled cover matching selection coverStyle
                          <div className="w-full h-full bg-gradient-to-tr from-[#1A0B2E] via-[#8A2BE2] to-[#040817] flex flex-col items-center justify-between p-2 text-center">
                            <BookOpen className="w-8 h-8 text-white/30 mt-4" />
                            <div className="space-y-1">
                              <h4 className="text-[10px] font-black text-white leading-tight px-1 line-clamp-2">{book.title}</h4>
                              <p className="text-[8px] text-purple-300 font-bold">{book.author}</p>
                            </div>
                            <span className="text-[7px] text-white/40 bg-black/40 px-1.5 py-0.5 rounded uppercase font-mono tracking-wider">نشر ذاتي</span>
                          </div>
                        )}

                        {/* Top float indicators */}
                        <div className="absolute top-1.5 right-1.5 flex flex-col gap-1">
                          {book.price === 0 ? (
                            <span className="bg-emerald-500/90 text-white text-[8px] font-black px-1.5 py-0.5 rounded-lg shadow-sm">
                              مجاني
                            </span>
                          ) : (
                            <span className="bg-amber-500 text-slate-900 text-[8px] font-black px-1.5 py-0.5 rounded-lg shadow-sm">
                              {book.price.toLocaleString()} د.ع
                            </span>
                          )}
                        </div>

                        {/* Purchased badge */}
                        {isPurchased && (
                          <div className="absolute inset-0 bg-[#070b1a]/70 backdrop-blur-[1px] flex flex-col items-center justify-center p-2 text-center">
                            <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400 mb-1">
                              <CheckCircle className="w-4 h-4" />
                            </div>
                            <span className="text-[9px] font-bold text-emerald-300">متاح للقراءة</span>
                          </div>
                        )}
                      </div>

                      {/* Card Info */}
                      <div className="text-right space-y-1">
                        <h3 className="text-xs font-black text-white group-hover:text-[#C084FC] transition-colors line-clamp-1">{book.title}</h3>
                        <p className="text-[9px] text-slate-400 font-medium line-clamp-1">{book.author}</p>
                        
                        {/* Tags or Category */}
                        <div className="flex flex-wrap gap-1 pt-1 overflow-hidden h-4.5">
                          {book.tags.slice(0, 1).map((t, i) => (
                            <span key={i} className="text-[8px] px-1 bg-white/5 text-slate-400 border border-white/5 rounded">
                              #{t}
                            </span>
                          ))}
                          <span className="text-[8px] px-1 bg-[#8A2BE2]/10 text-purple-300 border border-purple-500/10 rounded">
                            {book.salesCount} مبيعة
                          </span>
                        </div>

                        {/* Price or delete option if self published */}
                        <div className="pt-2 flex items-center justify-between border-t border-white/5 mt-1.5">
                          <div className="flex items-center gap-0.5">
                            <Star className="w-3 h-3 text-amber-400 fill-current" />
                            <span className="text-[9px] text-slate-300 font-bold font-mono">{book.rating}</span>
                          </div>
                          
                          {isOwnBook && (
                            <button
                              onClick={(e) => handleDeletePublishedBook(book.id, e)}
                              className="p-1 rounded bg-red-500/10 hover:bg-red-500/30 text-red-400 border border-red-500/20 transition-all cursor-pointer"
                              title="حذف كتابك من السوق"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              )}
            </motion.div>
          )}

          {/* TAB 2: PUBLISH NEW BOOK FORM */}
          {activeTab === 'PUBLISH_FORM' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-gradient-to-b from-white/5 to-[#0b0f1e]/40 border border-white/5 rounded-3xl p-5 space-y-4"
            >
              <div className="text-right border-b border-white/5 pb-3">
                <h2 className="text-sm font-black text-white">انشر روايتك للبيع الآن ✍️</h2>
                <p className="text-[10px] text-slate-400">عبّئ التفاصيل الكاملة وارفع الفصول ليراها آلاف القراء في الحال</p>
              </div>

              {formError && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-2 text-right">
                  <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
                  <p className="text-[10px] text-red-300 font-bold">{formError}</p>
                </div>
              )}

              {publishSuccess ? (
                <div className="p-6 text-center space-y-3">
                  <div className="w-12 h-12 bg-emerald-500/20 border border-emerald-500 text-emerald-400 rounded-full flex items-center justify-center mx-auto animate-bounce">
                    <Check className="w-6 h-6" />
                  </div>
                  <h3 className="text-xs font-black text-white">تم النشر بنجاح!</h3>
                  <p className="text-[10px] text-slate-400">لقد أصبح كتابك متاحاً في السوق وسيقوم القراء بشرائه الآن.</p>
                </div>
              ) : (
                <form onSubmit={handlePublish} className="space-y-4 text-right">
                  {/* Book Title */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-300 font-bold block">عنوان الكتاب أو الرواية <span className="text-red-400">*</span></label>
                    <input
                      type="text"
                      placeholder="أدخل اسماً جذاباً ومميزاً لكتابك"
                      value={bookTitle}
                      onChange={(e) => setBookTitle(e.target.value)}
                      className="w-full bg-[#070b1a] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#8A2BE2] text-right font-medium"
                    />
                  </div>

                  {/* Book Author */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-300 font-bold block">اسم المؤلف أو الاسم القلمي <span className="text-red-400">*</span></label>
                    <input
                      type="text"
                      placeholder="أدخل اسمك كما تفضل أن يظهر على الغلاف"
                      value={bookAuthor}
                      onChange={(e) => setBookAuthor(e.target.value)}
                      className="w-full bg-[#070b1a] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#8A2BE2] text-right font-medium"
                    />
                  </div>

                  {/* Pricing and Category Row */}
                  <div className="grid grid-cols-2 gap-3.5">
                    {/* Price */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-300 font-bold block">السعر المطلوب بالدينار العراقي</label>
                      <div className="relative">
                        <input
                          type="number"
                          placeholder="0 = مجاني"
                          value={bookPrice === 0 ? '' : bookPrice}
                          onChange={(e) => setBookPrice(Math.max(0, parseInt(e.target.value, 10) || 0))}
                          className="w-full bg-[#070b1a] border border-white/10 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-amber-300 font-mono focus:outline-none focus:border-[#8A2BE2] text-right"
                        />
                        <span className="absolute left-3.5 top-2.5 text-[9px] text-slate-500 font-bold">د.ع</span>
                      </div>
                      <p className="text-[8px] text-slate-500">اكتب 0 لتوزيع الكتاب مجاناً</p>
                    </div>

                    {/* Category */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-300 font-bold block">التصنيف الرئيسي للكتاب</label>
                      <select
                        value={bookCategory}
                        onChange={(e) => setBookCategory(e.target.value)}
                        className="w-full bg-[#070b1a] border border-white/10 rounded-2xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-[#8A2BE2] text-right cursor-pointer"
                      >
                        <option value="novels">روايات وأدب</option>
                        <option value="history">تاريخ وسير</option>
                        <option value="science">علوم ومعرفة</option>
                        <option value="self-dev">تطوير الذات</option>
                        <option value="religion">دين وفكر</option>
                        <option value="philosophy">فلسفة وحكمة</option>
                        <option value="poetry">شعر وأدب</option>
                        <option value="business">مال وأعمال</option>
                        <option value="mysteries">غموض وتشويق</option>
                        <option value="children">أطفال وعائلة</option>
                        <option value="love">حب ورومانسية</option>
                      </select>
                    </div>
                  </div>

                  {/* Cover style presets */}
                  <div className="space-y-2">
                    <label className="text-[10px] text-slate-300 font-bold block">اختر ثيم ولون غلاف الكتاب الفني</label>
                    <div className="grid grid-cols-4 gap-2">
                      {coverStyles.map((style, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedCoverStyle(idx)}
                          className={`aspect-[3/4.5] rounded-xl bg-gradient-to-tr p-1 flex flex-col justify-between items-center text-center transition-all relative overflow-hidden ${style.class} ${
                            selectedCoverStyle === idx
                              ? 'ring-2 ring-white scale-102 shadow-lg shadow-purple-500/20'
                              : 'opacity-70 hover:opacity-100 border border-white/5'
                          }`}
                        >
                          <span className="text-[7px] text-white/40 block mt-1 uppercase font-bold tracking-wider">نمط {idx+1}</span>
                          <BookOpen className="w-4 h-4 text-white/20 my-auto" />
                          <span className="text-[6px] font-black text-white/80 block pb-1 line-clamp-1 truncate w-full px-0.5">{style.name}</span>
                          {selectedCoverStyle === idx && (
                            <div className="absolute inset-0 bg-purple-600/15 flex items-center justify-center">
                              <Check className="w-4 h-4 text-white drop-shadow-md" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Book Description */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-300 font-bold block">الوصف الترويجي للكتاب <span className="text-red-400">*</span></label>
                    <textarea
                      placeholder="اكتب وصفاً جذاباً يشجع القراء على اقتناء هذا الكتاب وقراءته..."
                      rows={3}
                      value={bookDescription}
                      onChange={(e) => setBookDescription(e.target.value)}
                      className="w-full bg-[#070b1a] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#8A2BE2] text-right font-medium leading-relaxed resize-none"
                    />
                  </div>

                  {/* Tags */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-300 font-bold block">الوسوم والهاشتاغات (مفصولة بفاصلة)</label>
                    <input
                      type="text"
                      placeholder="مثال: رعب, غموض, تاريخ, أدب"
                      value={bookTagsString}
                      onChange={(e) => setBookTagsString(e.target.value)}
                      className="w-full bg-[#070b1a] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#8A2BE2] text-right font-medium"
                    />
                  </div>

                  {/* Book Content */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-300 font-bold block">محتوى الكتاب أو الفصول الكاملة للرواية <span className="text-red-400">*</span></label>
                    <textarea
                      placeholder="اكتب أو الصق محتوى الفصول هنا بالكامل. سيقوم النظام الذكي بتقسيم كتابك تلقائياً إلى صفحات أنيقة متناسقة لتسهيل القراءة..."
                      rows={6}
                      value={bookContentRaw}
                      onChange={(e) => setBookContentRaw(e.target.value)}
                      className="w-full bg-[#070b1a] border border-white/10 rounded-2xl px-4 py-3 text-xs text-white focus:outline-none focus:border-[#8A2BE2] text-right font-medium leading-relaxed resize-none font-sans"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-[#8A2BE2] to-[#3B82F6] hover:from-[#9c4cf5] hover:to-[#4e93ff] text-white text-xs font-black rounded-2xl active:scale-98 transition-all shadow-md shadow-purple-500/10 cursor-pointer"
                  >
                    نشر وإدراج الكتاب في سوق التطبيق 🚀
                  </button>
                </form>
              )}
            </motion.div>
          )}

          {/* TAB 3: EARNINGS & PUBLISHER DASHBOARD */}
          {activeTab === 'DASHBOARD' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-5"
            >
              {/* Earnings Overview */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="bg-gradient-to-br from-[#101935] to-[#040817] border border-[#3B82F6]/30 rounded-[22px] p-4 text-right">
                  <span className="text-[9px] text-slate-400 font-bold">إجمالي الأرباح 💰</span>
                  <p className="text-sm font-black font-mono mt-1 text-emerald-400">
                    {totalSalesFromSelf.toLocaleString()} <span className="text-[10px] font-sans">د.ع</span>
                  </p>
                  <p className="text-[8px] text-slate-500 mt-1">حوالات أرباح مباشرة</p>
                </div>

                <div className="bg-gradient-to-br from-[#1A0B2E] to-[#040817] border border-[#8A2BE2]/30 rounded-[22px] p-4 text-right">
                  <span className="text-[9px] text-slate-400 font-bold">النسخ المباعة 📈</span>
                  <p className="text-sm font-black font-mono mt-1 text-purple-300">
                    {totalBooksSoldFromSelf} <span className="text-[10px] font-sans">نسخة</span>
                  </p>
                  <p className="text-[8px] text-slate-500 mt-1">مبيعات قراء حقيقيين</p>
                </div>
              </div>

              {/* Publisher stats details */}
              <div className="bg-white/5 border border-white/5 rounded-2xl p-4 text-right space-y-3">
                <h3 className="text-xs font-black text-white">إحصائيات حساب الناشر الذاتي</h3>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 bg-white/5 rounded-xl border border-white/5 flex flex-col justify-center">
                    <span className="text-xs font-black text-amber-400 font-mono">{100 - commissionRate}%</span>
                    <span className="text-[7.5px] text-slate-400 block mt-0.5">نسبة الكاتب</span>
                  </div>
                  <div className="p-2 bg-white/5 rounded-xl border border-white/5 flex flex-col justify-center">
                    <span className="text-xs font-black text-purple-300 font-mono">{selfPublishedBooks.length}</span>
                    <span className="text-[7.5px] text-slate-400 block mt-0.5">كتبك النشطة</span>
                  </div>
                  <div className="p-2 bg-white/5 rounded-xl border border-white/5 flex flex-col justify-center">
                    <span className="text-xs font-black text-emerald-400 font-mono">{(totalSalesFromSelf * (100 - commissionRate) / 100).toLocaleString()}</span>
                    <span className="text-[7.5px] text-slate-400 block mt-0.5">صافي أرباحك د.ع</span>
                  </div>
                </div>
              </div>

              {/* Platform Owner Control Panel */}
              <div className="bg-gradient-to-r from-[#171031] to-[#040817] border border-[#8A2BE2]/40 rounded-[22px] p-4 text-right space-y-3 shadow-lg shadow-purple-500/5">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-[8px] bg-[#8A2BE2]/20 border border-[#8A2BE2]/40 text-[#C084FC] px-1.5 py-0.5 rounded font-black">تحكم المالك 👑</span>
                  <h3 className="text-xs font-black text-white">إعدادات وعمولات المنصة الخاصة بك</h3>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                    <span className="text-[9px] text-slate-400 block font-bold">إجمالي عمولاتك (أرباحك)</span>
                    <p className="text-xs font-black text-amber-300 font-mono mt-1">
                      {platformEarnings.toLocaleString()} <span className="text-[9px] font-sans text-amber-500">د.ع</span>
                    </p>
                  </div>
                  
                  <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                    <span className="text-[9px] text-slate-400 block font-bold">نسبة عمولتك الحالية</span>
                    <p className="text-xs font-black text-purple-300 font-mono mt-1">
                      {commissionRate}% <span className="text-[9px] font-sans text-purple-400">من كل مبيعة</span>
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between items-center text-[9px] font-bold text-slate-300">
                    <span>50% (كحد أقصى)</span>
                    <span className="text-[#C084FC]">تعديل نسبة عمولة المنصة: {commissionRate}%</span>
                    <span>0% (مجاني)</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    step="5"
                    value={commissionRate}
                    onChange={(e) => setCommissionRate(parseInt(e.target.value, 10))}
                    className="w-full accent-[#8A2BE2] bg-white/10 h-1.5 rounded-lg cursor-pointer"
                  />
                  <p className="text-[8.5px] text-slate-400 leading-normal mt-1 text-right">
                    💡 عندما يقوم أي مستخدم بنشر رواية أو كتاب وبيعه في التطبيق، ستحصل أنت (بصفتك مالك التطبيق) تلقائياً على نسبة <span className="text-amber-400 font-bold">{commissionRate}%</span> من قيمة الكتاب، وتذهب بقية الأرباح (<span className="text-purple-300 font-bold">{100 - commissionRate}%</span>) مباشرة كأرباح صافية للكاتب.
                  </p>
                </div>
              </div>

              {/* Self Published List */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-black text-slate-300">كتبي المنشورة والمعروضة للبيع ({selfPublishedBooks.length})</h3>
                
                {selfPublishedBooks.length === 0 ? (
                  <div className="p-10 border border-dashed border-white/10 rounded-[22px] text-center space-y-2.5">
                    <BookOpen className="w-10 h-10 text-slate-600 mx-auto" />
                    <p className="text-[11px] text-slate-400">لم تقم بنشر أي كتاب للبيع بعد في السوق.</p>
                    <button
                      onClick={() => setActiveTab('PUBLISH_FORM')}
                      className="px-4 py-1.5 bg-[#8A2BE2]/20 border border-[#8A2BE2]/40 hover:bg-[#8A2BE2]/30 text-[#C084FC] text-[10px] font-bold rounded-xl transition-all cursor-pointer"
                    >
                      ابدأ بنشر روايتك الأولى الآن
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {selfPublishedBooks.map((book) => (
                      <div
                        key={book.id}
                        className="p-3 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between text-right cursor-pointer hover:bg-white/10 transition-colors"
                        onClick={() => setSelectedMarketBook(book)}
                      >
                        <div className="flex items-center gap-3">
                          <button
                            onClick={(e) => handleDeletePublishedBook(book.id, e)}
                            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          
                          <div className="text-left">
                            <span className="text-xs font-black font-mono text-emerald-400">{(book.salesCount * book.price).toLocaleString()} د.ع</span>
                            <span className="text-[8px] text-slate-400 block">{book.salesCount} مبيعة</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <h4 className="text-xs font-black text-white">{book.title}</h4>
                            <div className="flex items-center gap-2 justify-end mt-0.5">
                              <span className="text-[8px] bg-amber-500/20 text-amber-300 font-bold px-1.5 rounded-md">
                                {book.price === 0 ? 'مجاني' : `${book.price.toLocaleString()} د.ع`}
                              </span>
                              <span className="text-[8px] text-slate-400 font-medium">#{book.category}</span>
                            </div>
                          </div>
                          
                          {/* Mini cover thumbnail */}
                          <div className="w-10 h-13 rounded-lg bg-gradient-to-tr from-[#1A0B2E] via-[#8A2BE2] to-[#040817] flex items-center justify-center text-[7px] text-white/50 text-center px-1 font-bold">
                            غلاف
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* DETAILED BOOK DIALOG MODAL */}
      <AnimatePresence>
        {selectedMarketBook && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#070b1a]/95 backdrop-blur-md z-50 flex flex-col justify-end"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="bg-[#0b0f24] border-t border-white/10 rounded-t-[32px] max-h-[85vh] flex flex-col overflow-hidden text-right shadow-2xl"
            >
              {/* Modal Header */}
              <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between sticky top-0 bg-[#0b0f24]/90 backdrop-blur-md z-10 shrink-0">
                <button
                  onClick={() => setSelectedMarketBook(null)}
                  className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5 text-xs font-black text-white">
                  <Tag className="w-4 h-4 text-[#C084FC]" />
                  تفاصيل رواية السوق
                </div>
              </div>

              {/* Modal Content */}
              <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 scrollbar-none pb-10">
                
                {/* Book cover, title, author showcase */}
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="w-36 aspect-[3/4.5] rounded-2xl overflow-hidden shadow-xl border border-white/10 relative">
                    {selectedMarketBook.coverUrl ? (
                      <img
                        src={selectedMarketBook.coverUrl}
                        alt={selectedMarketBook.title}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-tr from-[#1A0B2E] via-[#8A2BE2] to-[#040817] flex flex-col items-center justify-between p-3">
                        <BookOpen className="w-10 h-10 text-white/30 mt-6" />
                        <div>
                          <h4 className="text-xs font-black text-white leading-tight px-1 line-clamp-2">{selectedMarketBook.title}</h4>
                          <p className="text-[9px] text-purple-300 font-bold mt-1">{selectedMarketBook.author}</p>
                        </div>
                        <span className="text-[8px] text-white/40 bg-black/40 px-2 py-0.5 rounded uppercase font-mono tracking-wider">نشر ذاتي</span>
                      </div>
                    )}

                    {/* Price float inside preview */}
                    <span className="absolute top-2 right-2 bg-amber-500 text-slate-900 text-[9px] font-black px-2 py-0.5 rounded-lg shadow-md">
                      {selectedMarketBook.price === 0 ? 'مجاني' : `${selectedMarketBook.price.toLocaleString()} د.ع`}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="text-sm font-black text-white px-2 leading-snug">{selectedMarketBook.title}</h2>
                    <p className="text-xs text-[#C084FC] font-semibold">بأقلام: {selectedMarketBook.author}</p>
                  </div>
                </div>

                {/* Info row widgets */}
                <div className="grid grid-cols-3 gap-2 text-center bg-white/5 border border-white/5 p-3 rounded-2xl">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-black text-white font-mono">{selectedMarketBook.pagesCount}</span>
                    <span className="text-[8px] text-slate-400 block">صفحة</span>
                  </div>
                  <div className="space-y-0.5 border-x border-white/5">
                    <span className="text-[11px] font-black text-[#C084FC] font-mono">{selectedMarketBook.salesCount}</span>
                    <span className="text-[8px] text-slate-400 block">مقتني</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-black text-amber-400 font-mono">{selectedMarketBook.rating}</span>
                    <span className="text-[8px] text-slate-400 block">التقييم</span>
                  </div>
                </div>

                {/* About the publisher */}
                <div className="p-3 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between">
                  <div className="text-left">
                    <span className="text-[8px] bg-[#8A2BE2]/10 border border-[#8A2BE2]/20 text-[#C084FC] px-1.5 py-0.5 rounded-md font-bold">حساب موثق</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="text-right">
                      <h4 className="text-[10px] font-black text-slate-300">الناشر الذاتي</h4>
                      <p className="text-[9px] text-[#C084FC] font-bold">{selectedMarketBook.publisherName}</p>
                    </div>
                    <img
                      src={selectedMarketBook.publisherAvatar}
                      alt={selectedMarketBook.publisherName}
                      className="w-8 h-8 rounded-full border border-white/10"
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <h3 className="text-xs font-black text-slate-300">نبذة وتفاصيل الرواية</h3>
                  <p className="text-xs text-slate-300 leading-relaxed font-medium bg-white/5 p-3 rounded-2xl border border-white/5">
                    {selectedMarketBook.description}
                  </p>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 pt-1.5">
                  {selectedMarketBook.tags.map((t, idx) => (
                    <span key={idx} className="text-[9px] px-2.5 py-1 bg-[#8A2BE2]/10 text-purple-300 border border-purple-500/10 rounded-full font-bold">
                      #{t}
                    </span>
                  ))}
                </div>

                {/* Ratings & Reviews Section */}
                <div className="space-y-4 pt-3 border-t border-white/5">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] text-slate-500 font-mono">
                      {reviews.filter(r => r.bookId === selectedMarketBook.id).length} تقييمات
                    </span>
                    <h3 className="text-xs font-black text-slate-300 flex items-center gap-1.5 justify-end">
                      <MessageSquare className="w-3.5 h-3.5 text-[#C084FC]" />
                      آراء وتقييمات القراء
                    </h3>
                  </div>

                  {/* Add review form */}
                  <div className="bg-white/2 border border-white/5 rounded-2xl p-3 space-y-3">
                    <span className="text-[9px] text-slate-400 block font-bold">أضف تقييمك ورأيك في الكتاب</span>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => setNewReviewRating(star)}
                            className="p-0.5 focus:outline-none"
                          >
                            <Star 
                              className={`w-4 h-4 transition-all ${
                                star <= newReviewRating ? 'text-amber-400 fill-current' : 'text-slate-600'
                              }`} 
                            />
                          </button>
                        ))}
                      </div>
                      <span className="text-[9px] text-slate-400 font-bold">تقييمك: {newReviewRating} من 5</span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAddReview(selectedMarketBook.id)}
                        className="px-4 py-2 bg-[#8A2BE2] text-white text-[10px] font-black rounded-xl transition-all hover:bg-purple-600 active:scale-95 shrink-0"
                      >
                        إرسال التقييم
                      </button>
                      <input
                        type="text"
                        placeholder="ما هو انطباعك عن هذه الرواية؟ اكتبه هنا..."
                        value={newReviewComment}
                        onChange={(e) => setNewReviewComment(e.target.value)}
                        className="flex-1 bg-[#070b1a] border border-white/10 rounded-xl px-3 py-2 text-[10px] text-white focus:outline-none focus:border-[#8A2BE2] text-right font-medium"
                      />
                    </div>
                  </div>

                  {/* List of reviews */}
                  <div className="space-y-3 max-h-56 overflow-y-auto scrollbar-none pr-1">
                    {reviews.filter(r => r.bookId === selectedMarketBook.id).length === 0 ? (
                      <p className="text-[10px] text-slate-500 text-center py-4">كن أول من يكتب مراجعة وتقييماً لهذا الكتاب! ✍️</p>
                    ) : (
                      reviews
                        .filter(r => r.bookId === selectedMarketBook.id)
                        .map((review, idx) => (
                          <div key={idx} className="bg-white/5 border border-white/5 rounded-2xl p-3 space-y-1.5 text-right">
                            <div className="flex items-center justify-between">
                              <span className="text-[8px] text-slate-500 font-medium">{review.date}</span>
                              <div className="flex items-center gap-2">
                                <div className="text-right">
                                  <h4 className="text-[10px] font-black text-slate-300">{review.reviewerName}</h4>
                                  <div className="flex items-center gap-0.5 justify-end mt-0.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <Star 
                                        key={star} 
                                        className={`w-2.5 h-2.5 ${
                                          star <= review.rating ? 'text-amber-400 fill-current' : 'text-slate-600'
                                        }`} 
                                      />
                                    ))}
                                  </div>
                                </div>
                                <img 
                                  src={review.reviewerAvatar} 
                                  alt={review.reviewerName}
                                  className="w-6.5 h-6.5 rounded-full border border-white/10"
                                />
                              </div>
                            </div>
                            <p className="text-[10px] text-slate-300 leading-normal font-medium">{review.comment}</p>
                          </div>
                        ))
                    )}
                  </div>
                </div>

                {/* Direct action panel */}
                <div className="pt-4 border-t border-white/5 sticky bottom-0 bg-[#0b0f24] py-3">
                  {purchaseSuccess ? (
                    <div className="w-full py-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-center space-y-1">
                      <p className="text-xs font-black text-emerald-300">🎉 تهانينا! تم الشراء بنجاح</p>
                      <p className="text-[9px] text-slate-400">ستجد الكتاب فوراً في مكتبتك الذاتية.</p>
                    </div>
                  ) : purchasedBookIds.includes(selectedMarketBook.id) || selectedMarketBook.price === 0 ? (
                    <button
                      onClick={() => {
                        const globalBook = BOOKS.find(b => b.id === selectedMarketBook.id);
                        if (globalBook) {
                          onSelectBook(globalBook);
                          onNavigate('READING');
                        } else {
                          // Try getting from local memory
                          const fallbackBook: Book = {
                            id: selectedMarketBook.id,
                            title: selectedMarketBook.title,
                            author: selectedMarketBook.author,
                            rating: selectedMarketBook.rating,
                            reviewsCount: selectedMarketBook.reviewsCount,
                            coverUrl: selectedMarketBook.coverUrl,
                            description: selectedMarketBook.description,
                            category: selectedMarketBook.category,
                            tags: selectedMarketBook.tags,
                            pagesCount: selectedMarketBook.pagesCount,
                            content: selectedMarketBook.content,
                            isPremium: false
                          };
                          addCustomBook(fallbackBook);
                          onSelectBook(fallbackBook);
                          onNavigate('READING');
                        }
                        setSelectedMarketBook(null);
                      }}
                      className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-900 text-xs font-black rounded-2xl active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/15"
                    >
                      <BookOpenCheck className="w-4 h-4" />
                      ابدأ بقراءة الرواية الآن مجاناً
                    </button>
                  ) : (
                    <button
                      onClick={() => handleBuyBook(selectedMarketBook)}
                      className="w-full py-3.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 text-xs font-black rounded-2xl active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/15"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      شراء الرواية بقيمة {selectedMarketBook.price.toLocaleString()} د.ع
                    </button>
                  )}
                </div>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
 
      {/* WALLET RECHARGE MODAL */}
      <AnimatePresence>
        {isRechargeOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#070b1a]/95 backdrop-blur-md z-50 flex flex-col justify-end"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="bg-[#0b0f24] border-t border-white/10 rounded-t-[32px] max-h-[85vh] flex flex-col overflow-hidden text-right shadow-2xl"
            >
              {/* Modal Header */}
              <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between sticky top-0 bg-[#0b0f24]/90 backdrop-blur-md z-10 shrink-0">
                <button
                  onClick={() => setIsRechargeOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5 text-xs font-black text-white">
                  <Coins className="w-4 h-4 text-amber-400" />
                  شحن رصيد المحفظة الإلكترونية
                </div>
              </div>

              {/* Modal Content */}
              <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 scrollbar-none pb-10">
                
                {/* Visual Card Showcase */}
                <div className="p-4 rounded-3xl bg-gradient-to-tr from-amber-600/20 to-amber-500/5 border border-amber-500/25 text-center space-y-1">
                  <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider block">رصيد محفظتك الحالي</span>
                  <p className="text-xl font-black text-amber-300 font-mono tracking-tight">
                    {walletBalance.toLocaleString()} <span className="text-xs font-sans text-amber-500">د.ع</span>
                  </p>
                </div>

                {/* Choose Method */}
                <div className="space-y-2">
                  <h3 className="text-xs font-black text-slate-300">اختر طريقة الدفع المحلية في العراق</h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    {/* Zain Cash */}
                    <button
                      onClick={() => setRechargeMethod('ZAIN_CASH')}
                      className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                        rechargeMethod === 'ZAIN_CASH'
                          ? 'border-[#ff0000]/60 bg-[#ff0000]/10 text-white shadow-lg shadow-red-500/5'
                          : 'border-white/5 bg-white/5 text-slate-400 hover:border-white/10'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-red-500 text-xs font-black font-mono">
                        Z
                      </div>
                      <span className="text-[10px] font-black">زين كاش (Zain Cash)</span>
                    </button>

                    {/* AsiaHawala */}
                    <button
                      onClick={() => setRechargeMethod('ASIA_HAWALA')}
                      className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                        rechargeMethod === 'ASIA_HAWALA'
                          ? 'border-amber-500/60 bg-amber-500/10 text-white shadow-lg shadow-amber-500/5'
                          : 'border-white/5 bg-white/5 text-slate-400 hover:border-white/10'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-amber-500 text-xs font-black font-mono">
                        A
                      </div>
                      <span className="text-[10px] font-black">آسيا حوالة</span>
                    </button>

                    {/* FastPay */}
                    <button
                      onClick={() => setRechargeMethod('FAST_PAY')}
                      className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                        rechargeMethod === 'FAST_PAY'
                          ? 'border-emerald-500/60 bg-emerald-500/10 text-white shadow-lg shadow-emerald-500/5'
                          : 'border-white/5 bg-white/5 text-slate-400 hover:border-white/10'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-emerald-500 text-xs font-black font-mono">
                        F
                      </div>
                      <span className="text-[10px] font-black">فاست بي (FastPay)</span>
                    </button>

                    {/* Qi Card */}
                    <button
                      onClick={() => setRechargeMethod('QI_CARD')}
                      className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                        rechargeMethod === 'QI_CARD'
                          ? 'border-sky-500/60 bg-sky-500/10 text-white shadow-lg shadow-sky-500/5'
                          : 'border-white/5 bg-white/5 text-slate-400 hover:border-white/10'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sky-400 text-xs font-black font-mono">
                        Qi
                      </div>
                      <span className="text-[10px] font-black">بطاقة كي (Qi Card)</span>
                    </button>

                    {/* Korek Telecom */}
                    <button
                      onClick={() => setRechargeMethod('KOREK')}
                      className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                        rechargeMethod === 'KOREK'
                          ? 'border-yellow-500/60 bg-yellow-500/10 text-white shadow-lg shadow-yellow-500/5'
                          : 'border-white/5 bg-white/5 text-slate-400 hover:border-white/10'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-yellow-500 text-xs font-black font-mono">
                        K
                      </div>
                      <span className="text-[10px] font-black">كورك تليكوم (Korek)</span>
                    </button>

                    {/* Apple Store */}
                    <button
                      onClick={() => setRechargeMethod('APPLE_STORE')}
                      className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                        rechargeMethod === 'APPLE_STORE'
                          ? 'border-slate-300/60 bg-slate-300/10 text-white shadow-lg shadow-slate-300/5'
                          : 'border-white/5 bg-white/5 text-slate-400 hover:border-white/10'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white text-xs font-black font-mono">
                        
                      </div>
                      <span className="text-[10px] font-black">كارتات أبل (App Store)</span>
                    </button>
                  </div>
                </div>

                {/* Quick Recharge Amounts */}
                <div className="space-y-2">
                  <h3 className="text-xs font-black text-slate-300">حدد مبلغ الشحن (دينار عراقي)</h3>
                  <div className="grid grid-cols-4 gap-2 text-center">
                    {[5000, 10000, 25000, 50000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setRechargeAmount(amt)}
                        className={`py-2 rounded-xl text-xs font-black font-mono border cursor-pointer transition-all ${
                          rechargeAmount === amt
                            ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-md shadow-amber-500/15'
                            : 'bg-white/5 text-slate-300 border-white/5 hover:bg-white/10'
                        }`}
                      >
                        {amt.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Manual input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 font-bold block">مبلغ مخصص للشحن (د.ع)</label>
                  <input
                    type="number"
                    min="1000"
                    placeholder="أدخل قيمة مخصصة للشحن"
                    value={rechargeAmount || ''}
                    onChange={(e) => setRechargeAmount(Math.max(0, parseInt(e.target.value, 10) || 0))}
                    className="w-full bg-[#070b1a] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-amber-300 font-mono text-right focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Simulate Submit Button */}
                <div className="pt-4 border-t border-white/5">
                  <button
                    disabled={rechargeProcessing || rechargeAmount <= 0}
                    onClick={() => {
                      setRechargeProcessing(true);
                      setTimeout(() => {
                        setWalletBalance(prev => prev + rechargeAmount);
                        setRechargeProcessing(false);
                        setIsRechargeOpen(false);
                        triggerToast(`💰 تم شحن محفظتك بـ ${rechargeAmount.toLocaleString()} د.ع بنجاح!`);
                      }, 1500);
                    }}
                    className={`w-full py-3.5 rounded-2xl text-slate-950 text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
                      rechargeProcessing || rechargeAmount <= 0
                        ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 shadow-amber-500/15 active:scale-98'
                    }`}
                  >
                    {rechargeProcessing ? (
                      <div className="flex items-center gap-2">
                        <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                        <span>جاري الاتصال بـ بوابة الدفع...</span>
                      </div>
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4" />
                        <span>شحن المحفظة بـ {rechargeAmount.toLocaleString()} د.ع الآن</span>
                      </>
                    )}
                  </button>
                  <p className="text-[8.5px] text-slate-400 text-center leading-normal mt-2">
                    🔒 جميع المعاملات مشفرة وآمنة تماماً. هذه محاكاة تجريبية مفعمة بالتفاصيل لنظام الدفع العراقي.
                  </p>
                </div>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating notifications / Toasts */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-20 left-4 right-4 z-50 bg-[#0b0f1e]/95 border border-[#8A2BE2]/40 text-white rounded-2xl p-3 shadow-xl flex items-center justify-between text-right"
          >
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[#8A2BE2] animate-ping" />
              <p className="text-[10px] font-bold text-slate-200">{toastMessage}</p>
            </div>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

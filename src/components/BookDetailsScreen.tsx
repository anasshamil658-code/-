/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, Share2, Bookmark, Star, BookOpen, Clock, Download, 
  CheckCircle, Lock, ArrowLeft, MessageSquare, Send, ThumbsUp, User,
  Heart
} from 'lucide-react';
import { Book, ScreenType } from '../types';
import { BookCover } from './BookCover';
import { BookTeaserFeed } from './BookTeaserFeed';

interface ReviewItem {
  id: string;
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  date: string;
  likes: number;
}

const DEFAULT_REVIEWS_MAP: Record<string, ReviewItem[]> = {
  'atomic-habits': [
    {
      id: 'habits-1',
      userName: 'د. علي الفهد',
      userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ali',
      rating: 5,
      comment: 'هذا الكتاب غير مجرى حياتي اليومية بالكامل. الفكرة في أن التغييرات البسيطة جداً (الذرية) تراكمياً تصنع فارقاً مهولاً هي عبقرية بحد ذاتها. أنصح كل عراقي طموح بقراءته وتطبيقه.',
      date: 'منذ يومين',
      likes: 24
    },
    {
      id: 'habits-2',
      userName: 'مريم الجبوري',
      userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mariam',
      rating: 5,
      comment: 'الترجمة هنا ممتازة وواضحة جداً. أسلوب جيمس كلير في تبسيط علم السلوك البشري ممتع ومقنع للغاية. بدأت فعلاً بتطبيق قاعدة الدقيقتين ونجحت معي!',
      date: 'منذ أسبوع',
      likes: 18
    }
  ],
  'unshudat-al-matar': [
    {
      id: 'poetry-1',
      userName: 'سجاد السياب',
      userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sajjad',
      rating: 5,
      comment: 'ديوان خالد لرمز الشعر العراقي والحر بدر شاكر السياب. عندما تقرأ "عيناك غابتا نخيل ساعة السحر" تشعر بنبض البصرة والعراق يتدفق في عروقك. طبعة رائعة وتصميم مريح للعين.',
      date: 'منذ ٤ أيام',
      likes: 42
    },
    {
      id: 'poetry-2',
      userName: 'فاطمة الكعبي',
      userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Fatima',
      rating: 5,
      comment: 'أعظم ما كتب في الشعر العربي الحديث. السياب رسم لوحة الحزن العراقي بعبقرية قل نظيرها. القراءة هنا في التطبيق مع الموسيقى الهادئة تعطي تجربة خيالية.',
      date: 'منذ أسبوعين',
      likes: 15
    }
  ],
  'man-sold-shadow': [
    {
      id: 'shadow-1',
      userName: 'مصطفى البغدادي',
      userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mustafa',
      rating: 4,
      comment: 'رواية فلسفية عميقة جداً حول الإنسان وقيمة الأشياء المعنوية التي نتنازل عنها أحياناً لأجل المال أو الشهرة ثم نكتشف أننا فقدنا هويتنا وسعادتنا. حواراتها مدهشة.',
      date: 'منذ ٣ أيام',
      likes: 11
    }
  ],
  'al-ajniha-al-mutakassira': [
    {
      id: 'gibran-1',
      userName: 'أثير الحديثي',
      userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Atheer',
      rating: 5,
      comment: 'رائعة جبران الخالدة بجمالها وألمها وشاعريتها الساحرة. لغته تلامس الروح وألم الحب العذري يجعلك تعيش التجربة بكل حواسك. ممتازة جداً.',
      date: 'منذ يومين',
      likes: 8
    }
  ]
};

const GENERAL_FALLBACK_REVIEWS: ReviewItem[] = [
  {
    id: 'gen-1',
    userName: 'زينب الموسوي',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Zainab',
    rating: 5,
    comment: 'عمل أدبي ممتع ومؤثر للغاية. أسلوب الكتابة سلس ويجذب القارئ من الصفحة الأولى حتى الأخيرة. التطبيق رائع ويوفر تجربة قراءة مريحة للعين ليلاً وبدون إعلانات.',
    date: 'منذ يومين',
    likes: 9
  },
  {
    id: 'gen-2',
    userName: 'أحمد الرافدين',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmad',
    rating: 4,
    comment: 'محتوى قيم وثري يستحق القراءة والنقاش. استمتعت بكل فصول هذا الكتاب وأعتقد أنه يضيف عمقاً جديداً لفهم الموضوع. شكراً للناشرين على توفيره.',
    date: 'منذ ٥ أيام',
    likes: 6
  }
];

interface BookDetailsScreenProps {
  book: Book;
  onNavigate: (screen: ScreenType) => void;
  onStartReading: (book: Book) => void;
  isBookFavorite: boolean;
  onToggleFavorite: (bookId: string) => void;
  userIsPremium: boolean;
  onOpenSubscriptionModal: () => void;
  onGoBack?: () => void;
  downloadedBooks: string[];
  onDownloadComplete: (bookId: string) => void;
}

export default function BookDetailsScreen({
  book,
  onNavigate,
  onStartReading,
  isBookFavorite,
  onToggleFavorite,
  userIsPremium,
  onOpenSubscriptionModal,
  onGoBack,
  downloadedBooks,
  onDownloadComplete
}: BookDetailsScreenProps) {
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const isDownloaded = downloadedBooks.includes(book.id);
  const [showTeaser, setShowTeaser] = useState(false);

  // --- Dynamic Book Reviews & Ratings states ---
  const [reviewsList, setReviewsList] = useState<ReviewItem[]>([]);
  const [newComment, setNewComment] = useState('');
  const [userRating, setUserRating] = useState(5);
  const [displayedRating, setDisplayedRating] = useState(book.rating);
  const [displayedReviewsCount, setDisplayedReviewsCount] = useState(parseInt(book.reviewsCount) || 128);
  const [likedReviews, setLikedReviews] = useState<string[]>([]);
  const [reviewSubmitSuccess, setReviewSubmitSuccess] = useState(false);

  // --- Dynamic Book Likes / Hearts states ---
  const [isBookLiked, setIsBookLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);

  // Sync reviews when book changes
  useEffect(() => {
    const saved = localStorage.getItem(`book_reviews_data_${book.id}`);
    if (saved) {
      try {
        setReviewsList(JSON.parse(saved));
      } catch (e) {
        setReviewsList(DEFAULT_REVIEWS_MAP[book.id] || GENERAL_FALLBACK_REVIEWS);
      }
    } else {
      setReviewsList(DEFAULT_REVIEWS_MAP[book.id] || GENERAL_FALLBACK_REVIEWS);
    }
    
    // Also load rating & count overrides if saved
    const savedRating = localStorage.getItem(`book_rating_val_${book.id}`);
    const savedCount = localStorage.getItem(`book_rating_cnt_${book.id}`);
    setDisplayedRating(savedRating ? parseFloat(savedRating) : book.rating);
    setDisplayedReviewsCount(savedCount ? parseInt(savedCount, 10) : (parseInt(book.reviewsCount) || 128));
    
    // Load liked reviews list
    const savedLikes = localStorage.getItem('user_liked_reviews');
    if (savedLikes) {
      try { setLikedReviews(JSON.parse(savedLikes)); } catch (e) {}
    }

    // Load Book Likes status
    const likedSaved = localStorage.getItem(`user_liked_book_${book.id}`);
    setIsBookLiked(likedSaved === 'true');

    // Deterministic but custom default likes count based on title
    let codeSum = 0;
    for (let i = 0; i < book.title.length; i++) {
      codeSum += book.title.charCodeAt(i);
    }
    const defaultLikes = Math.floor((codeSum % 380) + 145);
    const likesSaved = localStorage.getItem(`book_likes_cnt_${book.id}`);
    setLikesCount(likesSaved ? parseInt(likesSaved, 10) : defaultLikes);

    setNewComment('');
    setUserRating(5);
    setReviewSubmitSuccess(false);
  }, [book]);

  const handleToggleLikeBook = () => {
    const nextState = !isBookLiked;
    setIsBookLiked(nextState);
    localStorage.setItem(`user_liked_book_${book.id}`, nextState ? 'true' : 'false');

    const nextCount = likesCount + (nextState ? 1 : -1);
    setLikesCount(nextCount);
    localStorage.setItem(`book_likes_cnt_${book.id}`, nextCount.toString());
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const newReview: ReviewItem = {
      id: `u-${Date.now()}`,
      userName: 'أنت (القارئ)',
      userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Reader' + Math.floor(Math.random() * 100),
      rating: userRating,
      comment: newComment.trim(),
      date: 'الآن',
      likes: 0
    };

    const updated = [newReview, ...reviewsList];
    setReviewsList(updated);
    localStorage.setItem(`book_reviews_data_${book.id}`, JSON.stringify(updated));

    // Dynamic math calculations for average ratings
    const newCount = displayedReviewsCount + 1;
    const newRating = parseFloat(((displayedRating * displayedReviewsCount + userRating) / newCount).toFixed(1));
    
    setDisplayedRating(newRating);
    setDisplayedReviewsCount(newCount);
    
    localStorage.setItem(`book_rating_val_${book.id}`, newRating.toString());
    localStorage.setItem(`book_rating_cnt_${book.id}`, newCount.toString());

    setNewComment('');
    setReviewSubmitSuccess(true);
    setTimeout(() => {
      setReviewSubmitSuccess(false);
    }, 4000);
  };

  const handleLikeReview = (reviewId: string) => {
    if (likedReviews.includes(reviewId)) return; // prevent multiple likes

    const updated = reviewsList.map(r => {
      if (r.id === reviewId) {
        return { ...r, likes: r.likes + 1 };
      }
      return r;
    });

    setReviewsList(updated);
    localStorage.setItem(`book_reviews_data_${book.id}`, JSON.stringify(updated));

    const newLikes = [...likedReviews, reviewId];
    setLikedReviews(newLikes);
    localStorage.setItem('user_liked_reviews', JSON.stringify(newLikes));
  };

  const handleDownloadClick = () => {
    if (isDownloaded || downloading) return;
    setDownloading(true);
    setDownloadProgress(0);
    
    const interval = setInterval(() => {
      setDownloadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setDownloading(false);
          onDownloadComplete(book.id);
          return 100;
        }
        return prev + 15;
      });
    }, 200);
  };

  const handleReadClick = () => {
    if (book.isPremium && !userIsPremium) {
      onOpenSubscriptionModal();
    } else {
      setShowTeaser(true);
    }
  };

  return (
    <div className="w-full h-full pb-20 overflow-y-auto bg-[#070B1A] select-none text-white scrollbar-none" dir="rtl">
      {/* Dynamic cover blurred background backdrop */}
      <div className="absolute top-0 left-0 right-0 h-[280px] overflow-hidden pointer-events-none opacity-20 filter blur-3xl">
        <img 
          src={book.coverUrl} 
          alt="" 
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          className="w-full h-full object-cover scale-150" 
        />
      </div>

      {/* Screen Header */}
      <div className="px-5 pt-6 pb-4 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <button 
            onClick={onGoBack || (() => onNavigate('HOME'))}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <span className="text-sm font-semibold text-slate-400">تفاصيل الكتاب</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Heart/Like Button */}
          <button 
            onClick={handleToggleLikeBook}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
            title="إعجاب بالكتاب"
          >
            <Heart className={`w-4 h-4 transition-all duration-300 ${isBookLiked ? 'text-rose-500 fill-rose-500 scale-110' : ''}`} />
          </button>

          {/* Share Button */}
          <button className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors">
            <Share2 className="w-4 h-4" />
          </button>
          
          {/* Favorite Button */}
          <button 
            onClick={() => onToggleFavorite(book.id)}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <Bookmark className={`w-4 h-4 ${isBookFavorite ? 'text-[#C084FC] fill-[#C084FC]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Book Cover and Aura Glow */}
      <div className="flex flex-col items-center justify-center px-6 mt-2 relative z-10">
        <div className="relative w-[160px] aspect-[3/4.4] rounded-[24px] overflow-hidden shadow-[0_15px_40px_rgba(0,0,0,0.7)] border border-white/10">
          
          {/* Glow backdrop backing */}
          <div className="absolute -inset-1 rounded-[24px] bg-gradient-to-tr from-[#8A2BE2]/40 via-[#C084FC]/35 to-[#3B82F6]/40 blur-md opacity-70 -z-10" />
          
          <BookCover book={book} />

          {book.isPremium && (
            <div className="absolute top-3 left-3 px-2 py-0.5 bg-[#8A2BE2] text-white text-[8px] font-bold rounded-md flex items-center gap-1 shadow-lg border border-white/10">
              <Lock className="w-2.5 h-2.5" />
              <span>حصرى مميز</span>
            </div>
          )}
        </div>

        {/* Book Title and Author */}
        <h1 className="mt-5 text-lg font-extrabold text-white text-center filter drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]">
          {book.title}
        </h1>
        <p className="mt-1 text-xs text-slate-400 text-center font-medium">
          الكاتب: {book.author}
        </p>

        {/* Ratings and reviews bar */}
        <div className="mt-4 flex items-center gap-3 px-3.5 py-2 bg-white/5 border border-white/5 rounded-2xl text-xs">
          <button 
            onClick={handleToggleLikeBook}
            className="flex items-center gap-1 text-slate-300 font-bold hover:text-rose-400 transition-colors cursor-pointer"
          >
            <Heart className={`w-3.5 h-3.5 transition-all ${isBookLiked ? 'text-rose-500 fill-rose-500 scale-110' : 'text-slate-400'}`} />
            <span className="font-mono">{likesCount.toLocaleString()}</span>
          </button>

          <div className="w-[1px] h-4 bg-white/10" />

          <div className="flex items-center gap-1 text-amber-400 font-bold">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            <span>{displayedRating}</span>
            <span className="text-[10px] text-slate-500 font-normal">({displayedReviewsCount.toLocaleString()})</span>
          </div>

          <div className="w-[1px] h-4 bg-white/10" />

          <div className="flex items-center gap-1 text-slate-300 font-medium font-mono">
            <BookOpen className="w-3.5 h-3.5 text-[#3B82F6]" />
            <span>{book.pagesCount} صفحة</span>
          </div>

          <div className="w-[1px] h-4 bg-white/10" />

          <div className="flex items-center gap-1 text-slate-300 font-medium">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            <span>عربي</span>
          </div>
        </div>

        {/* Category Tags */}
        <div className="mt-4 flex flex-wrap gap-2 justify-center">
          {book.tags.map((tag, idx) => (
            <span 
              key={idx} 
              className="px-3 py-1 bg-[#8A2BE2]/10 border border-[#8A2BE2]/35 text-[#C084FC] text-[10px] font-bold rounded-full shadow-[0_0_8px_rgba(138,43,226,0.1)]"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Book Description section */}
      <div className="px-5 mt-6 relative z-10">
        <h3 className="text-xs font-bold text-[#C084FC] mb-2 tracking-wide text-right">نبذة عن الكتاب</h3>
        <p className="text-xs text-slate-300 leading-relaxed text-right bg-white/5 border border-white/5 p-4 rounded-2xl shadow-inner font-normal">
          {book.description}
        </p>
      </div>

      {/* Core Action CTA buttons */}
      <div className="px-5 mt-6 space-y-3 relative z-10">
        {/* Main CTA: Read Now */}
        <button
          onClick={handleReadClick}
          className="w-full h-12 bg-gradient-to-r from-[#8A2BE2] via-[#C084FC] to-[#3B82F6] hover:opacity-90 active:scale-95 transition-all text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-[0_4px_20px_rgba(138,43,226,0.35)]"
        >
          {book.isPremium && !userIsPremium ? (
            <>
              <Lock className="w-4 h-4 text-white" />
              <span>اشترك في العضوية المميزة لفتح هذا الكتاب</span>
            </>
          ) : (
            <>
              <BookOpen className="w-4 h-4 text-white" />
              <span>اقرأ الآن مجانًا</span>
            </>
          )}
        </button>

        {/* Secondary layout action buttons */}
        <div className="grid grid-cols-2 gap-3">
          {/* Download button */}
          <button
            onClick={handleDownloadClick}
            disabled={downloading}
            className={`h-11 border rounded-2xl text-[11px] font-bold flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer ${
              isDownloaded 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            {downloading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-slate-500 border-t-[#C084FC] rounded-full animate-spin" />
                <span>جاري الحفظ {downloadProgress}%</span>
              </div>
            ) : isDownloaded ? (
              <>
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>جاهز أوفلاين</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>تنزيل للكتاب</span>
              </>
            )}
          </button>

          {/* Add to current reading shelf */}
          <button 
            onClick={() => onToggleFavorite(book.id)}
            className="h-11 bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 active:scale-95 transition-all rounded-2xl text-[11px] font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Bookmark className={`w-4 h-4 ${isBookFavorite ? 'text-[#C084FC] fill-[#C084FC]' : 'text-slate-400'}`} />
            <span>{isBookFavorite ? 'محفوظ بالمكتبة' : 'حفظ بالمفضلة'}</span>
          </button>
        </div>
      </div>

      {/* Dynamic comments & ratings section */}
      <div className="px-5 mt-8 pb-10 space-y-6 relative z-10" dir="rtl">
        {/* Header with icon & title */}
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#C084FC]" />
            <h3 className="text-sm font-black text-white">آراء وتقييمات القراء</h3>
          </div>
          <span className="text-[10px] text-slate-400 bg-white/5 px-2.5 py-1 rounded-full font-bold">
            {reviewsList.length} مراجعات
          </span>
        </div>

        {/* Rating details & statistics bar chart */}
        <div className="bg-gradient-to-b from-white/5 to-white/[0.01] border border-white/5 rounded-3xl p-5 flex flex-col md:flex-row gap-5 items-center justify-between">
          {/* Big rating score */}
          <div className="text-center md:border-l md:border-white/5 md:pl-6 shrink-0 space-y-1">
            <p className="text-4xl font-extrabold text-amber-400 font-mono leading-none">{displayedRating}</p>
            <div className="flex items-center gap-0.5 justify-center">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star 
                  key={s} 
                  className={`w-3.5 h-3.5 ${
                    s <= Math.round(displayedRating) ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
                  }`} 
                />
              ))}
            </div>
            <p className="text-[10px] text-slate-500 font-medium">التقييم العام للكتاب</p>
          </div>

          {/* Progress bar chart */}
          <div className="flex-1 w-full space-y-2">
            {[
              { label: '٥ نجوم', percentage: '82%', color: 'bg-amber-400' },
              { label: '٤ نجوم', percentage: '12%', color: 'bg-amber-400/80' },
              { label: '٣ نجوم', percentage: '4%', color: 'bg-amber-400/50' },
              { label: 'نجمتان', percentage: '1%', color: 'bg-amber-400/30' },
              { label: 'نجمة واحدة', percentage: '1%', color: 'bg-amber-400/10' },
            ].map((bar, i) => (
              <div key={i} className="flex items-center gap-2 text-[10px] font-bold">
                <span className="w-12 text-slate-400 text-right">{bar.label}</span>
                <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div className={`h-full ${bar.color} rounded-full`} style={{ width: bar.percentage }} />
                </div>
                <span className="w-8 text-slate-500 font-mono text-left">{bar.percentage}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Form to submit review */}
        <div className="bg-white/2 border border-white/5 rounded-3xl p-4.5 space-y-4">
          <div className="space-y-1">
            <h4 className="text-xs font-black text-slate-300">أضف تقييمك الخاص وتعليقك</h4>
            <p className="text-[9px] text-slate-400">شارك الآخرين رأيك الصادق في أسلوب الكاتب ومحتوى الرواية</p>
          </div>

          {/* Stars interactive selector */}
          <div className="flex items-center justify-between bg-white/5 px-3 py-2.5 rounded-2xl border border-white/5">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setUserRating(star)}
                  className="p-1 cursor-pointer transform hover:scale-125 transition-transform duration-100"
                >
                  <Star 
                    className={`w-5 h-5 transition-all duration-100 ${
                      star <= userRating 
                        ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_4px_rgba(251,191,36,0.3)]' 
                        : 'text-slate-600 hover:text-slate-400'
                    }`} 
                  />
                </button>
              ))}
            </div>
            <span className="text-[10px] font-black text-amber-300">
              {userRating === 5 ? 'ممتاز وأنصح به بشدة! 🔥' :
               userRating === 4 ? 'رائع جداً ويستحق القراءة 👍' :
               userRating === 3 ? 'جيد ومقبول 📚' :
               userRating === 2 ? 'متوسط وممل بعض الشيء ⚠️' :
               'لم يعجبني إطلاقاً 👎'}
            </span>
          </div>

          {/* Text comment form */}
          <form onSubmit={handleSubmitReview} className="space-y-3">
            <div className="relative">
              <textarea
                placeholder="ما هو انطباعك عن هذه الرواية؟ اكتبه هنا بالتفصيل ليقرأه غيرك..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={3}
                className="w-full bg-[#0b0f24]/50 border border-white/10 rounded-2xl px-4 py-3 text-xs text-white focus:outline-none focus:border-[#C084FC] text-right font-medium placeholder:text-slate-500 leading-relaxed resize-none"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[8.5px] text-slate-500 font-medium">
                * سيتم نشر تقييمك باسمك كـ "قارئ مجهول" أو "أنت (القارئ)"
              </span>
              
              <button
                type="submit"
                disabled={!newComment.trim()}
                className={`px-5 h-10 rounded-xl font-bold text-xs flex items-center gap-2 cursor-pointer transition-all ${
                  newComment.trim()
                    ? 'bg-[#8A2BE2] text-white hover:bg-purple-600 shadow-md shadow-purple-500/10 active:scale-95'
                    : 'bg-white/5 text-slate-500 cursor-not-allowed'
                }`}
              >
                <span>نشر التعليق</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>

          {/* Success submission banner */}
          <AnimatePresence>
            {reviewSubmitSuccess && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-2 text-[10px] font-bold text-emerald-400"
              >
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>شكرًا لك! تم نشر تقييمك بنجاح وتحديث معدل تقييم الكتاب في الحال.</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Comments/Reviews Feed List */}
        <div className="space-y-4">
          <h4 className="text-xs font-black text-slate-400 tracking-wide text-right">المراجعات والآراء المطروحة</h4>
          
          <div className="space-y-3">
            {reviewsList.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-white/5 rounded-3xl bg-white/1">
                <MessageSquare className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-[10px] text-slate-400">لا توجد مراجعات لهذا الكتاب بعد. كن أول من يكتب مراجعته!</p>
              </div>
            ) : (
              reviewsList.map((review) => {
                const hasLiked = likedReviews.includes(review.id);
                return (
                  <motion.div
                    key={review.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="bg-white/5 border border-white/5 hover:border-white/10 rounded-2xl p-4 space-y-2.5 transition-all text-right"
                  >
                    {/* Review Header */}
                    <div className="flex items-center justify-between">
                      {/* Left: Star rating and Date */}
                      <div className="flex flex-col items-start gap-1">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star 
                              key={star} 
                              className={`w-2.5 h-2.5 ${
                                star <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'
                              }`} 
                            />
                          ))}
                        </div>
                        <span className="text-[8px] text-slate-500 font-mono">{review.date}</span>
                      </div>

                      {/* Right: Avatar and Name */}
                      <div className="flex items-center gap-2.5">
                        <div className="text-right">
                          <h4 className="text-[11px] font-extrabold text-slate-200">{review.userName}</h4>
                          <span className="text-[9px] text-slate-500">قارئ موثق</span>
                        </div>
                        <img 
                          src={review.userAvatar} 
                          alt={review.userName}
                          className="w-8 h-8 rounded-full border border-white/10 bg-white/5"
                          onError={(e) => { (e.target as HTMLImageElement).src = 'https://api.dicebear.com/7.x/avataaars/svg?seed=Reader'; }}
                        />
                      </div>
                    </div>

                    {/* Review Body */}
                    <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
                      {review.comment}
                    </p>

                    {/* Review Footer: Like button */}
                    <div className="flex items-center justify-end pt-1 border-t border-white/5">
                      <button
                        onClick={() => handleLikeReview(review.id)}
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-bold cursor-pointer transition-all ${
                          hasLiked 
                            ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20' 
                            : 'bg-white/2 hover:bg-white/5 text-slate-400 border border-transparent'
                        }`}
                      >
                        <ThumbsUp className={`w-3 h-3 ${hasLiked ? 'fill-current' : ''}`} />
                        <span>مفيد ({review.likes})</span>
                      </button>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {showTeaser && (
        <BookTeaserFeed
          book={book}
          onClose={() => setShowTeaser(false)}
          onProceedToRead={() => {
            setShowTeaser(false);
            onStartReading(book);
          }}
        />
      )}
    </div>
  );
}

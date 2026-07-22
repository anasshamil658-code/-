/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Book, ScreenType, UserProfile, Track } from './types';
import { BOOKS } from './books';
import { getAllAudioFiles } from './utils/audioDb';
import { DEFAULT_TRACKS } from './utils/defaultTracks';
import { Play, Pause, SkipForward, SkipBack, X, Disc, Music, ChevronLeft, ChevronRight } from 'lucide-react';
import { secureGetItem, secureSetItem } from './utils/security';


// Components Imports
import SplashScreen from './components/SplashScreen';
import SubscriptionModal from './components/SubscriptionModal';
import NavigationTabBar from './components/NavigationTabBar';
import HomeScreen from './components/HomeScreen';
import CategoriesScreen from './components/CategoriesScreen';
import BookDetailsScreen from './components/BookDetailsScreen';
import ReadingScreen from './components/ReadingScreen';
import SearchScreen from './components/SearchScreen';
import LibraryScreen from './components/LibraryScreen';
import ProfileScreen from './components/ProfileScreen';
import MusicScreen from './components/MusicScreen';
import NotificationsCenter from './components/NotificationsCenter';
import DownloadsScreen from './components/DownloadsScreen';
import MobileFrame from './components/MobileFrame';
import PasscodeScreen from './components/PasscodeScreen';
import PublishScreen from './components/PublishScreen';

export default function App() {
  // Global Navigation State
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('SPLASH');
  const [screenHistory, setScreenHistory] = useState<ScreenType[]>([]);
  const [libraryAutoOpenUpload, setLibraryAutoOpenUpload] = useState(false);

  // --- Complete Security system integration ---
  const [isAppLocked, setIsAppLocked] = useState(() => {
    const isEnabled = localStorage.getItem('security_lock_enabled') === 'true';
    const hasPin = !!secureGetItem('security_lock_passcode');
    return isEnabled && hasPin;
  });

  const correctPasscode = secureGetItem('security_lock_passcode') || '';

  // Navigate to screen and save to history
  const handleNavigate = (screen: ScreenType, resetHistory = false) => {
    let finalScreen = screen;
    if (screen === 'LIBRARY_UPLOAD') {
      setLibraryAutoOpenUpload(true);
      finalScreen = 'LIBRARY';
    } else {
      setLibraryAutoOpenUpload(false);
    }

    if (resetHistory) {
      setScreenHistory([finalScreen]);
    } else {
      setScreenHistory((prev) => {
        if (currentScreen === 'SPLASH') return prev;
        if (prev[prev.length - 1] === currentScreen) return prev;
        return [...prev, currentScreen];
      });
    }
    setCurrentScreen(finalScreen);
  };

  // Smart go back
  const handleGoBack = () => {
    setScreenHistory((prev) => {
      if (prev.length > 0) {
        const previous = prev[prev.length - 1];
        setCurrentScreen(previous);
        return prev.slice(0, -1);
      } else {
        setCurrentScreen('HOME');
        return [];
      }
    });
  };
  
  // Selection states
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Toast State
  const [toastMessage, setToastMessage] = useState<string>('');
  const [toastTimer, setToastTimer] = useState<any>(null);

  const showToast = (msg: string) => {
    if (toastTimer) clearTimeout(toastTimer);
    setToastMessage(msg);
    const timer = setTimeout(() => {
      setToastMessage('');
    }, 3500);
    setToastTimer(timer);
  };

  // Bookmarks & Favorites State (Synchronized with localStorage)
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = secureGetItem('lib_favorites');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed to parse favorites from secure storage:", e);
    }
    return ['man-sold-shadow', 'atomic-habits'];
  });

  // Downloaded Books State (Synchronized with localStorage)
  const [downloadedBooks, setDownloadedBooks] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('lib_downloaded_books');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed to parse downloaded books from storage:", e);
    }
    return ['atomic-habits', 'unshudat-al-matar']; // Default initial offline downloads
  });

  useEffect(() => {
    localStorage.setItem('lib_downloaded_books', JSON.stringify(downloadedBooks));
  }, [downloadedBooks]);

  // Reading progress state: map of bookId -> page index (Synchronized with localStorage)
  const [readingProgress, setReadingProgress] = useState<{ [bookId: string]: number }>(() => {
    try {
      const saved = secureGetItem('lib_progress');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed to parse reading progress from secure storage:", e);
    }
    return { 'man-sold-shadow': 0 };
  });

  // User Profile state (Synchronized with localStorage)
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const defaultProfile: UserProfile = {
      name: 'أنس شامل',
      email: 'anasshamil658@gmail.com',
      avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent('أنس شامل')}&background=8A2BE2&color=fff&size=200&bold=true&rounded=true`,
      isPremium: false, // Default is free, user must pay $10 to unlock PRO
      stats: {
        booksRead: 128,
        readingHours: 356,
        collectionsCount: 24
      }
    };

    try {
      const savedProfile = secureGetItem('lib_user_profile');
      if (savedProfile) {
        const parsed = JSON.parse(savedProfile);
        return {
          ...defaultProfile,
          ...parsed,
          name: 'أنس شامل',
          email: 'anasshamil658@gmail.com',
          isPremium: false,
          stats: {
            ...defaultProfile.stats,
            ...(parsed.stats || {})
          }
        };
      }
    } catch (e) {
      console.error("Failed to parse user profile from secure storage:", e);
    }
    return defaultProfile;
  });

  // Modal display states
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);

  // --- Global Music Library States to preserve custom uploaded files across screen changes ---
  const [customTracks, setCustomTracks] = useState<Track[]>(() => {
    try {
      const saved = localStorage.getItem('music_custom_tracks_metadata');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [blobUrls, setBlobUrls] = useState<{ [trackId: string]: string }>({});

  const [mappedAudioUrls, setMappedAudioUrls] = useState<{ [trackId: string]: string }>(() => {
    try {
      const saved = localStorage.getItem('music_mapped_audio_urls_metadata');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [downloadedIds, setDownloadedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('music_downloaded_ids');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // --- Shared Audio Player States ---
  const [activeTrackId, setActiveTrackId] = useState<string>(() => {
    return DEFAULT_TRACKS.length > 0 ? DEFAULT_TRACKS[0].id : 'empty-placeholder';
  });
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [currentTimeText, setCurrentTimeText] = useState<string>('00:00');
  const [volume, setVolume] = useState<number>(0.8);

  // References for player controls from MusicScreen
  const playerControlsRef = useRef<{
    playNext: () => void;
    playPrev: () => void;
  } | null>(null);

  const DUMMY_TRACK: Track = {
    id: 'empty-placeholder',
    title: 'لا توجد أغاني حالياً',
    artist: 'قم بإضافة أغنيتك الخاصة للتشغيل',
    duration: '00:00',
    size: '0 MB',
    genre: 'فارغ',
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&auto=format&fit=crop&q=80',
    frequency: 0,
    type: 'sine' as any,
    audioUrl: ''
  };

  const allTracks = [
    ...customTracks.map(t => ({
      ...t,
      audioUrl: blobUrls[t.id] || t.audioUrl,
      isCustom: true
    })),
    ...DEFAULT_TRACKS.map(t => ({
      ...t,
      audioUrl: mappedAudioUrls[t.id] || t.audioUrl,
      isCustom: false
    }))
  ];

  const activeTrack = allTracks.find(t => t.id === activeTrackId) || allTracks[0] || DUMMY_TRACK;

  // Initialize the first track as active if there are tracks and none is active
  useEffect(() => {
    if (activeTrackId === 'empty-placeholder') {
      if (customTracks.length > 0) {
        setActiveTrackId(customTracks[0].id);
      } else if (DEFAULT_TRACKS.length > 0) {
        setActiveTrackId(DEFAULT_TRACKS[0].id);
      }
    }
  }, [customTracks, activeTrackId]);

  // Load and map stored files on initialization
  useEffect(() => {
    getAllAudioFiles().then((filesMap) => {
      const newBlobUrls: { [trackId: string]: string } = {};
      const newMappedUrls: { [trackId: string]: string } = {};
      const newDownloadedIds: string[] = [];

      Object.entries(filesMap).forEach(([id, blob]) => {
        try {
          const url = URL.createObjectURL(blob);
          newDownloadedIds.push(id);
          if (id.startsWith('custom-')) {
            newBlobUrls[id] = url;
          } else {
            newMappedUrls[id] = url;
          }
        } catch (err) {
          console.error(`Failed to create blob URL for ${id}:`, err);
        }
      });

      setBlobUrls(newBlobUrls);
      setMappedAudioUrls(newMappedUrls);
      setDownloadedIds(newDownloadedIds);
    }).catch(err => {
      console.error("Failed to restore files from IndexedDB globally:", err);
    });
  }, []);

  // --- Cyber Shield Security: Inactivity Locker & Inspection Protection ---
  useEffect(() => {
    let inactivityTimer: any;

    const resetInactivityTimer = () => {
      if (inactivityTimer) clearTimeout(inactivityTimer);

      const isLockEnabled = localStorage.getItem('security_lock_enabled') === 'true';
      const hasPin = !!localStorage.getItem('security_lock_passcode');

      if (isLockEnabled && hasPin) {
        // Auto-lock after 60 seconds of zero activity
        inactivityTimer = setTimeout(() => {
          setIsAppLocked(true);
          console.log("🔒 Security Alert: Session auto-locked due to 60 seconds of inactivity.");
        }, 60000); 
      }
    };

    // Listeners for human interaction
    const activityEvents = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];
    activityEvents.forEach(evt => window.addEventListener(evt, resetInactivityTimer));
    resetInactivityTimer();

    // DevTools & Key Combos Blockers for extreme security
    const handleKeyInterception = (e: KeyboardEvent) => {
      const copyProtectionActive = localStorage.getItem('security_copy_protection') === 'true';
      if (!copyProtectionActive) return;

      // Disable F12
      if (e.key === 'F12') {
        e.preventDefault();
        console.warn("🛡️ Security Guard: F12 Inspection option blocked.");
        return false;
      }

      // Disable Ctrl+Shift+I / Ctrl+Shift+C / Ctrl+Shift+J / Cmd+Alt+I
      if (
        (e.ctrlKey || e.metaKey) && 
        (e.shiftKey || e.altKey) && 
        ['i', 'c', 'j'].includes(e.key.toLowerCase())
      ) {
        e.preventDefault();
        console.warn("🛡️ Security Guard: DevTools Hotkeys blocked.");
        return false;
      }

      // Disable Ctrl+U / Cmd+U (View Source)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'u') {
        e.preventDefault();
        console.warn("🛡️ Security Guard: View Source blocked.");
        return false;
      }
    };

    window.addEventListener('keydown', handleKeyInterception);

    return () => {
      if (inactivityTimer) clearTimeout(inactivityTimer);
      activityEvents.forEach(evt => window.removeEventListener(evt, resetInactivityTimer));
      window.removeEventListener('keydown', handleKeyInterception);
    };
  }, [isAppLocked]);


  // Sync state mutations back to LocalStorage
  useEffect(() => {
    secureSetItem('lib_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    secureSetItem('lib_progress', JSON.stringify(readingProgress));
  }, [readingProgress]);

  useEffect(() => {
    secureSetItem('lib_user_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  // Handle bookmarks toggling
  const handleToggleFavorite = (bookId: string) => {
    setFavorites((prev) => {
      if (prev.includes(bookId)) {
        return prev.filter((id) => id !== bookId);
      } else {
        return [...prev, bookId];
      }
    });
  };

  // Handle reading progress updates
  const [lastIncognitoWarning, setLastIncognitoWarning] = useState<number>(0);
  const handleSaveProgress = (bookId: string, pageIndex: number) => {
    if (localStorage.getItem('security_incognito_mode') === 'true') {
      const now = Date.now();
      // Console log for developers, silent/no persist for users
      if (now - lastIncognitoWarning > 10000) {
        console.log("Incognito Mode Active: Reading progress is not being tracked.");
        setLastIncognitoWarning(now);
      }
      return; 
    }
    setReadingProgress((prev) => ({
      ...prev,
      [bookId]: pageIndex
    }));
  };

  // Triggered when subscription purchase succeeds
  const handleSubscriptionSuccess = () => {
    setUserProfile((prev) => ({
      ...prev,
      isPremium: true
    }));
  };

  // Triggered when user cancels subscription
  const handleCancelSubscription = () => {
    setUserProfile((prev) => ({
      ...prev,
      isPremium: false
    }));
  };

  // Triggered when user updates avatar
  const handleUpdateAvatar = (url: string) => {
    setUserProfile((prev) => ({
      ...prev,
      avatarUrl: url
    }));
  };

  // Reset local state to test from scratch
  const handleResetApp = () => {
    localStorage.clear();
    window.location.reload();
  };

  // Active Screen Renderer Coordinator
  const renderActiveScreen = () => {
    switch (currentScreen) {
      case 'SPLASH':
        return (
          <SplashScreen 
            onComplete={() => handleNavigate('HOME', true)} 
          />
        );
      
      case 'HOME':
        return (
          <HomeScreen
            onNavigate={(screen) => handleNavigate(screen)}
            onSelectBook={(book) => {
              setSelectedBook(book);
              handleNavigate('BOOK_DETAILS');
            }}
            onSelectCategory={(catId) => {
              setSelectedCategoryId(catId);
              handleNavigate('SEARCH'); // Search with category pre-selected
            }}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            userName={userProfile.name}
            onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
          />
        );

      case 'CATEGORIES':
        return (
          <CategoriesScreen
            onNavigate={(screen) => handleNavigate(screen)}
            onSelectCategory={(catId) => {
              setSelectedCategoryId(catId);
              handleNavigate('SEARCH');
            }}
            onGoBack={handleGoBack}
          />
        );

      case 'BOOK_DETAILS':
        if (!selectedBook) {
          handleNavigate('HOME', true);
          return null;
        }
        return (
          <BookDetailsScreen
            book={selectedBook}
            onNavigate={(screen) => handleNavigate(screen)}
            onStartReading={(book) => {
              setSelectedBook(book);
              handleNavigate('READING');
            }}
            isBookFavorite={favorites.includes(selectedBook.id)}
            onToggleFavorite={handleToggleFavorite}
            userIsPremium={userProfile.isPremium}
            onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
            onGoBack={handleGoBack}
            downloadedBooks={downloadedBooks}
            onDownloadComplete={(bookId) => {
              setDownloadedBooks(prev => {
                if (!prev.includes(bookId)) {
                  return [...prev, bookId];
                }
                return prev;
              });
              const bk = BOOKS.find(b => b.id === bookId);
              showToast(`🎉 تم تحميل كتاب "${bk?.title || ''}" وهو جاهز للمطالعة أوفلاين.`);
            }}
          />
        );

      case 'READING':
        if (!selectedBook) {
          handleNavigate('HOME', true);
          return null;
        }
        return (
          <ReadingScreen
            book={selectedBook}
            onNavigate={(screen) => handleNavigate(screen)}
            savedProgress={readingProgress[selectedBook.id] || 0}
            onSaveProgress={handleSaveProgress}
            onGoBack={handleGoBack}
          />
        );

      case 'SEARCH':
        return (
          <SearchScreen
            onNavigate={(screen) => handleNavigate(screen)}
            onSelectBook={(book) => {
              setSelectedBook(book);
              handleNavigate('BOOK_DETAILS');
            }}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            selectedCategory={selectedCategoryId}
            onSelectedCategoryChange={setSelectedCategoryId}
            onGoBack={handleGoBack}
          />
        );

      case 'LIBRARY':
        return (
          <LibraryScreen
            onNavigate={(screen) => handleNavigate(screen)}
            onSelectBook={(book) => {
              setSelectedBook(book);
              handleNavigate('BOOK_DETAILS');
            }}
            favorites={favorites}
            readingProgress={readingProgress}
            onToggleFavorite={handleToggleFavorite}
            onGoBack={handleGoBack}
            autoOpenUpload={libraryAutoOpenUpload}
            onCloseUpload={() => setLibraryAutoOpenUpload(false)}
          />
        );

      case 'PUBLISH':
        return (
          <PublishScreen
            onNavigate={(screen) => handleNavigate(screen)}
            onSelectBook={(book) => {
              setSelectedBook(book);
              handleNavigate('BOOK_DETAILS');
            }}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onGoBack={handleGoBack}
          />
        );

      case 'PROFILE':
        return (
          <ProfileScreen
            onNavigate={(screen) => handleNavigate(screen)}
            userProfile={userProfile}
            onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
            onCancelSubscription={handleCancelSubscription}
            onUpdateAvatar={handleUpdateAvatar}
          />
        );

      case 'MUSIC':
        return null;

      case 'NOTIFICATIONS':
        return (
          <NotificationsCenter
            onClose={handleGoBack}
            onSelectBook={(book) => {
              setSelectedBook(book);
              handleNavigate('BOOK_DETAILS');
            }}
            showToast={showToast}
            onNavigate={(screen) => handleNavigate(screen)}
          />
        );

      case 'DOWNLOADS':
        return (
          <DownloadsScreen
            onClose={handleGoBack}
            onSelectBook={(book) => {
              setSelectedBook(book);
              handleNavigate('BOOK_DETAILS');
            }}
            downloadedBooks={downloadedBooks}
            setDownloadedBooks={setDownloadedBooks}
            showToast={showToast}
          />
        );

      default:
        return (
          <HomeScreen
            onNavigate={(screen) => handleNavigate(screen)}
            onSelectBook={(book) => {
              setSelectedBook(book);
              handleNavigate('BOOK_DETAILS');
            }}
            onSelectCategory={(catId) => {
              setSelectedCategoryId(catId);
              handleNavigate('SEARCH');
            }}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            userName={userProfile.name}
          />
        );
    }
  };

  return (
    <MobileFrame 
      userIsPremium={userProfile.isPremium}
      onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
      onResetApp={handleResetApp}
    >
      {/* Absolute Passcode Lock Screen Overlay */}
      {isAppLocked && (
        <PasscodeScreen
          mode="unlock"
          correctPasscode={correctPasscode}
          onSuccess={() => setIsAppLocked(false)}
        />
      )}

      {/* Active Screen Rendering */}
      {currentScreen !== 'MUSIC' && renderActiveScreen()}

      {/* Persistent Always-Mounted MusicScreen */}
      <div className={currentScreen === 'MUSIC' ? "block w-full h-full relative" : "hidden"}>
        <MusicScreen
          activeTrackId={activeTrackId}
          setActiveTrackId={setActiveTrackId}
          isPlaying={isPlaying}
          setIsPlaying={setIsPlaying}
          progress={progress}
          setProgress={setProgress}
          currentTimeText={currentTimeText}
          setCurrentTimeText={setCurrentTimeText}
          volume={volume}
          setVolume={setVolume}
          registerPlayerControls={(controls) => {
            playerControlsRef.current = controls;
          }}
          onNavigate={(screen) => handleNavigate(screen)}
          onGoBack={handleGoBack}
          customTracks={customTracks}
          setCustomTracks={setCustomTracks}
          blobUrls={blobUrls}
          setBlobUrls={setBlobUrls}
          mappedAudioUrls={mappedAudioUrls}
          setMappedAudioUrls={setMappedAudioUrls}
          downloadedIds={downloadedIds}
          setDownloadedIds={setDownloadedIds}
        />
      </div>

      {/* Bottom Navigation Tab Bar (Hides during Splash & Reading full screen) */}
      {currentScreen !== 'SPLASH' && currentScreen !== 'READING' && (
        <NavigationTabBar
          currentScreen={libraryAutoOpenUpload ? 'LIBRARY_UPLOAD' : currentScreen}
          onNavigate={(screen) => handleNavigate(screen, true)}
          favoritesCount={favorites.length}
        />
      )}

      {/* Payment subscription drawer modal */}
      <SubscriptionModal
        isOpen={isSubscriptionModalOpen}
        onClose={() => setIsSubscriptionModalOpen(false)}
        onSuccess={handleSubscriptionSuccess}
      />

      {/* Global elegant toast feedback */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="absolute top-16 left-4 right-4 z-50 p-3 bg-gradient-to-r from-[#0a0f24] to-[#050816] border border-blue-500/30 rounded-xl shadow-[0_4px_25px_rgba(0,0,0,0.6)] text-center text-xs text-white flex items-center justify-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping" />
            <span className="font-sans font-bold leading-relaxed">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </MobileFrame>
  );
}

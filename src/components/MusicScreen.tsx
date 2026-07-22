import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Pause, Download, CheckCircle, Trash2, ArrowLeft, Volume2, 
  Music, Sparkles, FolderDown, RotateCcw, Search, Library, Radio, Disc, Upload, Plus, AlertCircle, PlayCircle,
  Shuffle, Repeat, SkipForward, SkipBack, Heart, Sliders, Clock
} from 'lucide-react';
import { ScreenType, Track } from '../types';
import { storeAudioFile, deleteAudioFile, getAllAudioFiles } from '../utils/audioDb';
import { DEFAULT_TRACKS, DUMMY_TRACK } from '../utils/defaultTracks';

interface MusicScreenProps {
  onGoBack: () => void;
  onNavigate: (screen: ScreenType) => void;
  customTracks: Track[];
  setCustomTracks: React.Dispatch<React.SetStateAction<Track[]>>;
  blobUrls: { [trackId: string]: string };
  setBlobUrls: React.Dispatch<React.SetStateAction<{ [trackId: string]: string }>>;
  mappedAudioUrls: { [trackId: string]: string };
  setMappedAudioUrls: React.Dispatch<React.SetStateAction<{ [trackId: string]: string }>>;
  downloadedIds: string[];
  setDownloadedIds: React.Dispatch<React.SetStateAction<string[]>>;

  // Shared audio states
  activeTrackId: string;
  setActiveTrackId: React.Dispatch<React.SetStateAction<string>>;
  isPlaying: boolean;
  setIsPlaying: React.Dispatch<React.SetStateAction<boolean>>;
  progress: number;
  setProgress: React.Dispatch<React.SetStateAction<number>>;
  currentTimeText: string;
  setCurrentTimeText: React.Dispatch<React.SetStateAction<string>>;
  volume: number;
  setVolume: React.Dispatch<React.SetStateAction<number>>;
  registerPlayerControls?: (controls: {
    playNext: () => void;
    playPrev: () => void;
  }) => void;
}

export default function MusicScreen({ 
  onGoBack, 
  onNavigate,
  customTracks,
  setCustomTracks,
  blobUrls,
  setBlobUrls,
  mappedAudioUrls,
  setMappedAudioUrls,
  downloadedIds,
  setDownloadedIds,

  // Shared audio states
  activeTrackId,
  setActiveTrackId,
  isPlaying,
  setIsPlaying,
  progress,
  setProgress,
  currentTimeText,
  setCurrentTimeText,
  volume,
  setVolume,
  registerPlayerControls
}: MusicScreenProps) {
  // Full merged tracks list
  const allTracks = [
    ...customTracks.map(t => ({
      ...t,
      audioUrl: blobUrls[t.id] || t.audioUrl
    })),
    ...DEFAULT_TRACKS.map(t => ({
      ...t,
      audioUrl: mappedAudioUrls[t.id] || t.audioUrl
    }))
  ];

  // Resolve the active track dynamically from the latest tracks list to support hot-swapping blob URLs
  const activeTrack = allTracks.find(t => t.id === activeTrackId) || allTracks[0] || DUMMY_TRACK;

  // Toast notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active playing states
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'ALL' | 'CUSTOM' | 'PRELOADED' | 'FAVORITES'>('ALL');

  // --- PREMIUM ADVANCED PLAYER STATES ---
  const [eqPreset, setEqPreset] = useState<'NORMAL' | 'TARAB' | 'BASS' | 'VOCAL' | 'POP'>('NORMAL');
  const [eqBands, setEqBands] = useState<number[]>([0, 0, 0, 0, 0]); // 60Hz, 230Hz, 910Hz, 4kHz, 14kHz
  const [sleepTimer, setSleepTimer] = useState<number | null>(null); // remaining seconds
  const [isSleepTimerActive, setIsSleepTimerActive] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [deckTab, setDeckTab] = useState<'EQ' | 'LYRICS' | 'TIMER'>('EQ');
  const [musicFavorites, setMusicFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('music_favorites_list');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const lyricsContainerRef = useRef<HTMLDivElement>(null);

  // --- LUXURY CANVAS WAVE VISUALIZER & VINYL HISS STATES/REFS ---
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isVinylHiss, setIsVinylHiss] = useState(false);
  const vinylAudioContextRef = useRef<AudioContext | null>(null);
  const vinylHissNodeRef = useRef<ScriptProcessorNode | null>(null);
  const vinylGainNodeRef = useRef<GainNode | null>(null);

  // Synchronize favorites in localStorage
  useEffect(() => {
    localStorage.setItem('music_favorites_list', JSON.stringify(musicFavorites));
  }, [musicFavorites]);

  const toggleMusicFavorite = (trackId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setMusicFavorites(prev => {
      const isFav = prev.includes(trackId);
      if (isFav) {
        showToast('💔 تم إزالة المعزوفة من مفضلتك');
        return prev.filter(id => id !== trackId);
      } else {
        showToast('❤️ تم إضافة المعزوفة لمفضلتك الخاصة');
        return [...prev, trackId];
      }
    });
  };

  const POETIC_INSIGHTS: { [trackId: string]: { desc: string; maqam: string } } = {
    'fairouz-nasam': {
      desc: 'تمثل الأغنية أيقونة المغتربين والارتباط بالأرض والوطن؛ صيغت بألحان الأخوين رحباني وصوت فيروز الملائكي لتصف الحنين الجارف لبيوت الطين الدافئة ونسمات جبال لبنان العصية.',
      maqam: 'مقام عجم (طبيعي مبهج)'
    },
    'umm-kulthum-leila': {
      desc: 'ملحمة غرامية خالدة وبديعة صاغها الموسيقار بليغ حمدي؛ تدمج بعبقرية بين آلات التخت الشرقي الكلاسيكية كالعود والقانون، والآلات الحديثة كالجيتار الكهربائي والأورج، لتصف سحر اللقاء وعظمة السهر والاتحاد الروحي.',
      maqam: 'مقام كرد (رومانسي عاطفي)'
    },
    'halim-qariat': {
      desc: 'تعاون أسطوري وثوري جمع بين العندليب الأسمر والشاعر الكبير نزار قباني والموسيقار محمد الموجي. تجسد الأغنية قمة التراجيديا والدراما الموسيقية العربية المعاصرة بصوت ينساب شجناً ليروي نبوءة الفنجان والقدر الحزين.',
      maqam: 'مقام حجاز كار (مهيب حزين)'
    },
    'warda-batwanes': {
      desc: 'تحفة دافئة ومبهجة صاغها العبقري بليغ حمدي لتغنيها وردة بأسلوب إيقاعي مرح يبعث على التفاؤل والبهجة؛ تعبر الكلمات بصدق ممتنع عن تلاشي الوحشة والملل بمجرد حضور المحبوب وأنس لقائه.',
      maqam: 'مقام نهاوند (مخملي رقيق)'
    },
    'kadim-zeedini': {
      desc: 'درة غنائية رومانسية للقيصر كاظم الساهر من كلمات نزار قباني وتوزيع أوركسترالي مهيب يحاكي جنون العشق والذوبان التام في عوالم المحبوب؛ تجسد الأغنية قمة الفخامة والرومانسية الفصحى الحية.',
      maqam: 'مقام نهاوند (شاعري راقي)'
    },
    'amr-diab-tamally': {
      desc: 'أيقونة عالمية حصدت جوائز مرموقة وجابت بلدان الأرض؛ تدمج بذكاء طابع جيتار الفلامنكو الإسباني الدافئ بمسحات شرقية رومانسية وبسيطة لتخلد شعور الحب الأبدي والملازمة الوجدانية الدائمة.',
      maqam: 'مقام نهاوند (حديث عاطفي)'
    }
  };

  const LYRICS_DATA: { [trackId: string]: { time: number; text: string }[] } = {
    'fairouz-nasam': [
      { time: 0, text: "🎵 عزف مقدمة موسيقية ساحرة..." },
      { time: 9, text: "نسّم علينا الهوى من مفرق الوادي" },
      { time: 17, text: "يا هوى دخل الهوى خذني على بلادي" },
      { time: 26, text: "نسّم علينا الهوى من مفرق الوادي" },
      { time: 34, text: "يا هوى دخل الهوى خذني على بلادي" },
      { time: 42, text: "يا نسيم اللي طاير على أرض الغيم" },
      { time: 48, text: "يا عصفور الصغير حامل هالبشارة" },
      { time: 54, text: "قلّن لبيوتنا وأهالينا العزاز" },
      { time: 61, text: "راجعين يا حبايب راجعين..." },
      { time: 70, text: "شو بدي بالبحر والسفن وبيروت" },
      { time: 78, text: "بدي ضيعتي وبيتي وأمّي وأبويّي" },
      { time: 86, text: "يا هوى دخل الهوى خذني على بلادي..." }
    ],
    'umm-kulthum-leila': [
      { time: 0, text: "🎵 مقدمة موسيقية كلاسيكية من عازفي الشرق..." },
      { time: 10, text: "يا حبيبي.. الليل وسماه.. ونجومه وقمره" },
      { time: 22, text: "وقمره وسهره.. وإنت وأنا.. يا حبيبي أنا" },
      { time: 33, text: "يا حياتي أنا.. كلنا في الحب سوا" },
      { time: 44, text: "والهوى.. آه من الهوى.. يا حبيبي" },
      { time: 54, text: "الحب كله.. حبيته فيك.. الحب كله" },
      { time: 64, text: "وزماني كله.. أنا عشته ليك.. زماني كله" }
    ],
    'halim-qariat': [
      { time: 0, text: "🎵 عزف كمنجات حزين وبداية قصيدة قارئة الفنجان..." },
      { time: 10, text: "جلست والخوف بعينيها.. تتأمل فنجاني المقلوب" },
      { time: 20, text: "قالت: يا ولدي لا تحزن.. فالحب عليك هو المكتوب" },
      { time: 32, text: "يا ولدي.. قد مات شهيداً من مات فداءً للمحبوب" },
      { time: 45, text: "بصرت.. ونجمت كثيراً.. لكني لم أقرأ أبداً" },
      { time: 55, text: "فنجاناً يشبه فنجانك.. لم أعرف أبداً يا ولدي" },
      { time: 65, text: "أحزاناً تشبه أحزانك..." }
    ],
    'warda-batwanes': [
      { time: 0, text: "🎵 عزف إيقاعي شرقي دافئ وجميل..." },
      { time: 8, text: "بتونس بيك.. وإنت معايا" },
      { time: 15, text: "بتونس بيك.. وبلاقي في قربك دنيايا" },
      { time: 24, text: "لما تقرب.. بدوب في هواك" },
      { time: 31, text: "ولما تبعد.. بستنى لقاك" },
      { time: 38, text: "بتونس بيك.. وإنت معايا..." }
    ],
    'kadim-zeedini': [
      { time: 0, text: "🎵 أوركسترا رومانسية راقية..." },
      { time: 8, text: "زيديني عشقاً زيديني.. يا أحلى نوبات جنوني" },
      { time: 16, text: "زيديني غرقاً يا سيدتي.. إن البحر يناديني" },
      { time: 24, text: "زيديني عشقاً زيديني.. يا أحلى نوبات جنوني" },
      { time: 32, text: "قولي.. قولي قولي.. قولي أي كلام" },
      { time: 38, text: "لا تظلي واقفة كالموت.. كوني العاصفة والبركان" }
    ],
    'amr-diab-tamally': [
      { time: 0, text: "🎵 لحن الجيتار الإسباني الساحر لعمرو دياب..." },
      { time: 9, text: "تملي معاك.. ولو حتى بعيد عني في قلبي هواك" },
      { time: 18, text: "تملي معاك.. تملي في بالي وفي قلبي ولا بنساك" },
      { time: 27, text: "تملي واحشني.. لو حتى بكون وياك" },
      { time: 36, text: "تملي معاك.. تملي في بالي وفي قلبي ولا بنساك..." }
    ]
  };

  const getCurrentLyricsIndex = () => {
    const lyrics = LYRICS_DATA[activeTrack.id];
    if (!lyrics) return -1;
    const parts = currentTimeText.split(':');
    const seconds = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
    
    let activeIndex = -1;
    for (let i = 0; i < lyrics.length; i++) {
      if (seconds >= lyrics[i].time) {
        activeIndex = i;
      } else {
        break;
      }
    }
    return activeIndex;
  };

  // Auto-scroll lyrics container to active line
  useEffect(() => {
    const idx = getCurrentLyricsIndex();
    if (idx !== -1 && lyricsContainerRef.current) {
      const activeLine = lyricsContainerRef.current.children[idx] as HTMLElement;
      if (activeLine) {
        lyricsContainerRef.current.scrollTo({
          top: activeLine.offsetTop - 80,
          behavior: 'smooth'
        });
      }
    }
  }, [currentTimeText, activeTrack.id]);

  // Shuffle and repeat modes
  const [isShuffle, setIsShuffle] = useState<boolean>(() => {
    return localStorage.getItem('music_shuffle') === 'true';
  });
  const [repeatMode, setRepeatMode] = useState<'OFF' | 'ONE' | 'ALL'>(() => {
    return (localStorage.getItem('music_repeat_mode') as 'OFF' | 'ONE' | 'ALL') || 'ALL';
  });

  useEffect(() => {
    localStorage.setItem('music_shuffle', isShuffle ? 'true' : 'false');
  }, [isShuffle]);

  useEffect(() => {
    localStorage.setItem('music_repeat_mode', repeatMode);
  }, [repeatMode]);

  // New track form modal/uploading state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newArtist, setNewArtist] = useState('');
  const [newGenre, setNewGenre] = useState('موسيقى عامة');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedCoverUrl, setSelectedCoverUrl] = useState('https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=400&q=80');

  const [showMiniPlayer, setShowMiniPlayer] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (containerRef.current) {
        setShowMiniPlayer(containerRef.current.scrollTop > 220);
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
    }
    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);

  // Preset cover options representing different singer portraits and musical moods
  const COVER_PRESETS = [
    {
      name: 'فنان طربي كلاسيكي',
      url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=400&q=80'
    },
    {
      name: 'فنانة طربية كلاسيكية',
      url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
    },
    {
      name: 'عازف هادئ',
      url: 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=400&q=80'
    },
    {
      name: 'ميكروفون عتيق',
      url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80'
    },
    {
      name: 'بيانو دافئ',
      url: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?auto=format&fit=crop&w=400&q=80'
    },
    {
      name: 'مسرح وحفل مضيء',
      url: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=400&q=80'
    }
  ];

  // HTML5 audio elements & synthesizers
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Keep state refs updated to avoid effect restarts on toggles
  const isShuffleRef = useRef(isShuffle);
  const repeatModeRef = useRef(repeatMode);
  const allTracksRef = useRef(allTracks);
  const activeTrackRef = useRef(activeTrack);

  useEffect(() => {
    isShuffleRef.current = isShuffle;
  }, [isShuffle]);

  useEffect(() => {
    repeatModeRef.current = repeatMode;
  }, [repeatMode]);

  useEffect(() => {
    allTracksRef.current = allTracks;
  }, [allTracks]);

  useEffect(() => {
    activeTrackRef.current = activeTrack;
  }, [activeTrack]);

  // Ensure IndexedDB blobs are fully mapped and synced on mount
  useEffect(() => {
    const restoreStoredAudioBlobs = async () => {
      try {
        const filesMap = await getAllAudioFiles();
        const newBlobUrls: { [trackId: string]: string } = {};
        const newMappedUrls: { [trackId: string]: string } = {};
        const newDownloadedIds: string[] = [];
        let hasChanges = false;

        Object.entries(filesMap).forEach(([id, blob]) => {
          try {
            const existingUrl = id.startsWith('custom-') ? blobUrls[id] : mappedAudioUrls[id];
            if (existingUrl && existingUrl.startsWith('blob:')) {
              if (id.startsWith('custom-')) {
                newBlobUrls[id] = existingUrl;
              } else {
                newMappedUrls[id] = existingUrl;
              }
              newDownloadedIds.push(id);
            } else {
              const url = URL.createObjectURL(blob);
              if (id.startsWith('custom-')) {
                newBlobUrls[id] = url;
              } else {
                newMappedUrls[id] = url;
              }
              newDownloadedIds.push(id);
              hasChanges = true;
            }
          } catch (err) {
            console.error(`Failed to map blob for ${id}:`, err);
          }
        });

        if (hasChanges) {
          setBlobUrls(prev => ({ ...prev, ...newBlobUrls }));
          setMappedAudioUrls(prev => ({ ...prev, ...newMappedUrls }));
          setDownloadedIds(prev => Array.from(new Set([...prev, ...newDownloadedIds])));
        }
      } catch (err) {
        console.error("Failed to restore audio blobs inside MusicScreen on mount:", err);
      }
    };

    restoreStoredAudioBlobs();
  }, []);

  // Show Toast Helper
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // --- PROCEDURAL VINTAGE VINYL HISS & CRACKLE GENERATOR ---
  const startVinylHiss = () => {
    try {
      if (!vinylAudioContextRef.current) {
        vinylAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = vinylAudioContextRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      
      const bufferSize = 4096;
      // createScriptProcessor is highly compatible and simple for procedural sound synthesis
      const scriptNode = ctx.createScriptProcessor(bufferSize, 1, 1);
      
      // Warm muffled filter to remove high frequencies from hiss, keeping it rich and dark
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(750, ctx.currentTime);
      
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0.045, ctx.currentTime);
      
      scriptNode.onaudioprocess = (e) => {
        const output = e.outputBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          // Subtle tape white/pink noise
          let noise = (Math.random() * 2 - 1) * 0.055;
          
          // Random dust popping/crackling sound
          if (Math.random() < 0.00028) {
            noise += (Math.random() > 0.55 ? 1 : -1) * 0.85; // vintage crackle spike
          }
          
          // Add a very low warm hum at 50Hz (ground loop retro style)
          noise += Math.sin(i * 0.002) * 0.012;
          
          output[i] = noise;
        }
      };
      
      scriptNode.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      vinylHissNodeRef.current = scriptNode;
      vinylGainNodeRef.current = gainNode;
    } catch (err) {
      console.warn("Procedural vinyl hiss startup failed:", err);
    }
  };

  const stopVinylHiss = () => {
    try {
      if (vinylHissNodeRef.current) {
        vinylHissNodeRef.current.disconnect();
        vinylHissNodeRef.current = null;
      }
      if (vinylGainNodeRef.current) {
        vinylGainNodeRef.current.disconnect();
        vinylGainNodeRef.current = null;
      }
    } catch {}
  };

  // Clean up vinyl sound on unmount
  useEffect(() => {
    return () => {
      try {
        if (vinylHissNodeRef.current) vinylHissNodeRef.current.disconnect();
        if (vinylGainNodeRef.current) vinylGainNodeRef.current.disconnect();
        if (vinylAudioContextRef.current && vinylAudioContextRef.current.state !== 'closed') {
          vinylAudioContextRef.current.close();
        }
      } catch {}
    };
  }, []);

  // --- LUXURY CANVAS CIRCULAR WAVE VISUALIZER EFFECT ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let animationId: number;
    let phase = 0;
    
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;
      const baseRadius = width * 0.36; // beautifully envelopes the central rotating disc
      
      if (isPlaying) {
        phase += 0.045; // Speed of propagation
        
        // Render 3 layered glowing acoustic waves
        for (let layer = 0; layer < 3; layer++) {
          ctx.beginPath();
          
          if (layer === 0) {
            ctx.strokeStyle = 'rgba(99, 102, 241, 0.45)';  // deep indigo
            ctx.shadowColor = '#6366f1';
          } else if (layer === 1) {
            ctx.strokeStyle = 'rgba(236, 72, 153, 0.35)'; // rich rose
            ctx.shadowColor = '#ec4899';
          } else {
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';   // cyan highlight
            ctx.shadowColor = '#38bdf8';
          }
          
          ctx.lineWidth = 1.6;
          ctx.shadowBlur = layer === 0 ? 12 : 6;
          
          const numPoints = 100;
          for (let i = 0; i <= numPoints; i++) {
            const angle = (i / numPoints) * Math.PI * 2;
            
            // Multiple harmonized sine frequencies to create a professional fluid soundwave look
            const wave1 = Math.sin(angle * 7 + phase + layer * 1.5) * 6.5;
            const wave2 = Math.cos(angle * 4 - phase * 1.2) * 3.5;
            const wave3 = Math.sin(angle * 12 + phase * 2.0) * 1.5;
            const displacement = wave1 + wave2 + wave3;
            
            const r = baseRadius + displacement;
            const x = centerX + Math.cos(angle) * r;
            const y = centerY + Math.sin(angle) * r;
            
            if (i === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.closePath();
          ctx.stroke();
        }
      } else {
        // Subtle dotted elegant dormant ring when paused
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
        ctx.lineWidth = 1;
        ctx.shadowBlur = 0;
        ctx.setLineDash([3, 5]);
        ctx.arc(centerX, centerY, baseRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      
      animationId = requestAnimationFrame(draw);
    };
    
    draw();
    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [isPlaying]);

  // Safe Web Audio synth trigger for secondary sound experience
  const playSynthNote = (freq: number, type: OscillatorType) => {
    try {
      if (oscillatorRef.current) {
        oscillatorRef.current.stop();
        oscillatorRef.current.disconnect();
      }
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(volume * 0.15, ctx.currentTime + 0.1);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();

      oscillatorRef.current = osc;
      gainNodeRef.current = gain;
    } catch (err) {
      console.warn("Synth error:", err);
    }
  };

  const stopSynth = () => {
    try {
      if (gainNodeRef.current && audioContextRef.current) {
        const ctx = audioContextRef.current;
        gainNodeRef.current.gain.setValueAtTime(gainNodeRef.current.gain.value, ctx.currentTime);
        gainNodeRef.current.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
        setTimeout(() => {
          if (oscillatorRef.current) {
            oscillatorRef.current.stop();
            oscillatorRef.current.disconnect();
            oscillatorRef.current = null;
          }
        }, 350);
      }
    } catch {}
  };

  // Synchronize dynamic volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
    if (gainNodeRef.current && audioContextRef.current) {
      gainNodeRef.current.gain.setValueAtTime(volume * 0.15, audioContextRef.current.currentTime);
    }
  }, [volume]);

  // Synchronize playback speed
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed, isPlaying, activeTrack.id]);

  // Sleep Timer countdown thread
  const sleepTimerRef = useRef<any>(null);
  useEffect(() => {
    if (isSleepTimerActive && sleepTimer !== null) {
      sleepTimerRef.current = setInterval(() => {
        setSleepTimer(prev => {
          if (prev === null || prev <= 1) {
            clearInterval(sleepTimerRef.current);
            setIsSleepTimerActive(false);

            // Smooth fade-out transition
            let curVol = volume;
            const fade = setInterval(() => {
              curVol = Math.max(0, curVol - 0.05);
              setVolume(curVol);
              if (curVol <= 0) {
                clearInterval(fade);
                setIsPlaying(false);
                setVolume(0.8); // reset volume
                showToast('⏱️ انتهى مؤقت النوم، تم إيقاف الموسيقى لتنام بهدوء.');
              }
            }, 100);

            return null;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (sleepTimerRef.current) {
        clearInterval(sleepTimerRef.current);
      }
    }
    return () => {
      if (sleepTimerRef.current) {
        clearInterval(sleepTimerRef.current);
      }
    };
  }, [isSleepTimerActive, sleepTimer, volume]);

  // Sync EQ presets to EQ bands
  useEffect(() => {
    let bands = [0, 0, 0, 0, 0];
    if (eqPreset === 'TARAB') bands = [3, 2, -1, 3, 4];
    else if (eqPreset === 'BASS') bands = [8, 5, 0, -2, -4];
    else if (eqPreset === 'VOCAL') bands = [-2, 1, 6, 4, 1];
    else if (eqPreset === 'POP') bands = [4, 2, -1, 3, 5];
    setEqBands(bands);
  }, [eqPreset]);

  // Track playback state controller with full ended/timeupdate event binding for native smoothness
  useEffect(() => {
    if (activeTrack.id === 'empty-placeholder') {
      setIsPlaying(false);
      return;
    }
    if (isPlaying) {
      // Setup HTML5 audio
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }

      audioRef.current.src = activeTrack.audioUrl;
      audioRef.current.volume = volume;

      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          // Playing real mp3 track successfully
        }).catch(err => {
          // If browser restricts or URL fails, fall back gracefully to beautiful ambient synthesized note
          console.log("HTML5 Audio playback restriction or error. Activating atmospheric synth fallback...", err);
          playSynthNote(activeTrack.frequency, activeTrack.type);
        });
      }

      // Handle song ending naturally
      const handleAudioEnded = () => {
        playNextTrack();
      };

      // Handle real time updates of audio track
      const handleAudioTimeUpdate = () => {
        if (audioRef.current && audioRef.current.duration) {
          const cur = audioRef.current.currentTime;
          const dur = audioRef.current.duration;
          setProgress((cur / dur) * 100);

          const min = Math.floor(cur / 60).toString().padStart(2, '0');
          const sec = Math.floor(cur % 60).toString().padStart(2, '0');
          setCurrentTimeText(`${min}:${sec}`);
        }
      };

      audioRef.current.addEventListener('ended', handleAudioEnded);
      audioRef.current.addEventListener('timeupdate', handleAudioTimeUpdate);

      // Sync progress interval fallback for synthesize player
      const progressTimer = setInterval(() => {
        // If we are relying on custom synthetic progression simulation
        if (audioRef.current && (audioRef.current.paused || isNaN(audioRef.current.duration))) {
          setProgress(prev => {
            if (prev >= 100) {
              playNextTrack();
              return 0;
            }
            const nextVal = prev + 0.5;
            // Generate elegant timeline text
            const totalSec = Math.floor((nextVal / 100) * 240);
            const m = Math.floor(totalSec / 60).toString().padStart(2, '0');
            const s = (totalSec % 60).toString().padStart(2, '0');
            setCurrentTimeText(`${m}:${s}`);
            return nextVal;
          });
        }
      }, 500);

      return () => {
        clearInterval(progressTimer);
        if (audioRef.current) {
          audioRef.current.removeEventListener('ended', handleAudioEnded);
          audioRef.current.removeEventListener('timeupdate', handleAudioTimeUpdate);
        }
      };
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      stopSynth();
    }
  }, [isPlaying, activeTrack.id, activeTrack.audioUrl]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      stopSynth();
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
    };
  }, []);

  // Playback control functions
  const handlePlayPause = () => {
    if (activeTrack.id === 'empty-placeholder') {
      showToast('⚠️ الرجاء إضافة أغنية خاصة بك أولاً لتشغيلها!');
      return;
    }
    setIsPlaying(!isPlaying);
  };

  const selectTrack = (track: Track) => {
    if (track.id === 'empty-placeholder') {
      showToast('⚠️ الرجاء إضافة أغنية خاصة بك أولاً لتشغيلها!');
      return;
    }
    if (activeTrack.id === track.id) {
      setIsPlaying(!isPlaying);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      stopSynth();
      setProgress(0);
      setCurrentTimeText('00:00');
      setActiveTrackId(track.id);
      setIsPlaying(true);
    }
  };

  const playNextTrack = () => {
    const tracks = allTracksRef.current;
    const mode = repeatModeRef.current;
    const shuffle = isShuffleRef.current;
    const currentTrack = activeTrackRef.current;

    if (tracks.length === 0) return;

    if (mode === 'ONE') {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
      setProgress(0);
      setCurrentTimeText('00:00');
      setIsPlaying(true);
      return;
    }

    if (shuffle) {
      const randomIndex = Math.floor(Math.random() * tracks.length);
      selectTrack(tracks[randomIndex]);
    } else {
      const currentIdx = tracks.findIndex(t => t.id === currentTrack.id);
      if (currentIdx !== -1 && currentIdx < tracks.length - 1) {
        selectTrack(tracks[currentIdx + 1]);
      } else {
        if (mode === 'ALL') {
          selectTrack(tracks[0]);
        } else {
          setIsPlaying(false);
          setProgress(0);
          setCurrentTimeText('00:00');
        }
      }
    }
  };

  const playPrevTrack = () => {
    const tracks = allTracksRef.current;
    const mode = repeatModeRef.current;
    const shuffle = isShuffleRef.current;
    const currentTrack = activeTrackRef.current;

    if (tracks.length === 0) return;

    if (shuffle) {
      const randomIndex = Math.floor(Math.random() * tracks.length);
      selectTrack(tracks[randomIndex]);
    } else {
      const currentIdx = tracks.findIndex(t => t.id === currentTrack.id);
      if (currentIdx > 0) {
        selectTrack(tracks[currentIdx - 1]);
      } else {
        if (mode === 'ALL') {
          selectTrack(tracks[tracks.length - 1]);
        } else {
          if (audioRef.current) {
            audioRef.current.currentTime = 0;
          }
          setProgress(0);
          setCurrentTimeText('00:00');
        }
      }
    }
  };

  const handleNextTrack = () => {
    playNextTrack();
  };

  const handlePrevTrack = () => {
    playPrevTrack();
  };

  // Keep refs up-to-date for listeners to prevent stale closures and infinite re-registrations
  const onNextRef = useRef(handleNextTrack);
  const onPrevRef = useRef(handlePrevTrack);
  const onPlayPauseRef = useRef(handlePlayPause);

  useEffect(() => {
    onNextRef.current = handleNextTrack;
    onPrevRef.current = handlePrevTrack;
    onPlayPauseRef.current = handlePlayPause;
  });

  // Register parent control hook to allow external skipping from the floating widget
  useEffect(() => {
    if (registerPlayerControls) {
      registerPlayerControls({
        playNext: () => {
          if (onNextRef.current) onNextRef.current();
        },
        playPrev: () => {
          if (onPrevRef.current) onPrevRef.current();
        }
      });
    }
  }, [registerPlayerControls]);

  // 1. Keyboard Shortcuts Integration
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        onPlayPauseRef.current();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        onNextRef.current();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        onPrevRef.current();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, []);

  // 2. MediaSession API Integration for native device media buttons
  useEffect(() => {
    if ('mediaSession' in navigator && activeTrack && activeTrack.id !== 'empty-placeholder') {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: activeTrack.title,
          artist: activeTrack.artist,
          album: activeTrack.genre || 'موسيقاي',
          artwork: [
            { src: activeTrack.coverUrl, sizes: '96x96', type: 'image/jpeg' },
            { src: activeTrack.coverUrl, sizes: '128x128', type: 'image/jpeg' },
            { src: activeTrack.coverUrl, sizes: '192x192', type: 'image/jpeg' },
            { src: activeTrack.coverUrl, sizes: '256x256', type: 'image/jpeg' },
            { src: activeTrack.coverUrl, sizes: '384x384', type: 'image/jpeg' },
            { src: activeTrack.coverUrl, sizes: '512x512', type: 'image/jpeg' },
          ]
        });

        navigator.mediaSession.setActionHandler('play', () => {
          onPlayPauseRef.current();
        });
        navigator.mediaSession.setActionHandler('pause', () => {
          onPlayPauseRef.current();
        });
        navigator.mediaSession.setActionHandler('previoustrack', () => {
          onPrevRef.current();
        });
        navigator.mediaSession.setActionHandler('nexttrack', () => {
          onNextRef.current();
        });
      } catch (err) {
        console.warn("MediaSession assignment warning:", err);
      }
    }
  }, [activeTrack]);

  // 3. Swipe Gestures for Player Card
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const touchEndY = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
    touchStartY.current = e.targetTouches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
    touchEndY.current = e.targetTouches[0].clientY;
  };

  const handleTouchEnd = () => {
    if (
      touchStartX.current === null || 
      touchEndX.current === null || 
      touchStartY.current === null || 
      touchEndY.current === null
    ) {
      return;
    }

    const diffX = touchStartX.current - touchEndX.current;
    const diffY = touchStartY.current - touchEndY.current;
    const minSwipeDistance = 50;

    // Check if vertical swipe is more prominent than horizontal swipe
    if (Math.abs(diffY) > Math.abs(diffX)) {
      if (diffY > minSwipeDistance) {
        // Swiped Up -> Play Next Track
        handleNextTrack();
      } else if (diffY < -minSwipeDistance) {
        // Swiped Down -> Play Prev Track
        handlePrevTrack();
      }
    } else {
      // Horizontal swipe
      if (diffX > minSwipeDistance) {
        // Swiped Left -> Play Next
        handleNextTrack();
      } else if (diffX < -minSwipeDistance) {
        // Swiped Right -> Play Prev
        handlePrevTrack();
      }
    }

    touchStartX.current = null;
    touchEndX.current = null;
    touchStartY.current = null;
    touchEndY.current = null;
  };

  // Handle local File Selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      // Try to auto-fill title from filename
      if (!newTitle) {
        const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
        setNewTitle(nameWithoutExt);
      }
    }
  };

  // Store & save custom user uploaded song
  const handleUploadSong = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !newTitle.trim()) {
      showToast('⚠️ يرجى اختيار ملف وإدخال عنوان للأغنية!');
      return;
    }

    setIsUploading(true);
    const trackId = `custom-${Date.now()}`;
    const formattedSize = `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB`;

    try {
      // 1. Persist audio file blob securely in IndexedDB
      await storeAudioFile(trackId, selectedFile);

      // 2. Generate a valid local streamable blob url for immediate playback
      const localUrl = URL.createObjectURL(selectedFile);
      setBlobUrls(prev => ({
        ...prev,
        [trackId]: localUrl
      }));

      // 3. Create track metadata
      const newTrack: Track = {
        id: trackId,
        title: newTitle.trim(),
        artist: newArtist.trim() || 'فنان غير معروف',
        duration: '04:00', // Mock initial duration
        size: formattedSize,
        genre: newGenre,
        coverUrl: selectedCoverUrl,
        frequency: 261.63 + (Math.random() * 200), // Random base synth freq
        type: 'sine',
        audioUrl: localUrl,
        isCustom: true
      };

      const updatedCustom = [newTrack, ...customTracks];
      setCustomTracks(updatedCustom);
      localStorage.setItem('music_custom_tracks_metadata', JSON.stringify(updatedCustom));

      // Update downloaded / local saved index
      const updatedDownloaded = [...downloadedIds, trackId];
      setDownloadedIds(updatedDownloaded);
      localStorage.setItem('music_downloaded_ids', JSON.stringify(updatedDownloaded));

      // Reset form states
      setNewTitle('');
      setNewArtist('');
      setSelectedFile(null);
      setIsAddModalOpen(false);
      setIsUploading(false);

      showToast(`✨ تم بنجاح إضافة أغنية "${newTrack.title}" إلى مكتبتك!`);
      // Play newly added track instantly
      selectTrack(newTrack);
    } catch (err) {
      console.error(err);
      setIsUploading(false);
      showToast('❌ عذراً، فشل تخزين الملف في ذاكرة المتصفح.');
    }
  };

  // Delete custom uploaded track
  const handleDeleteTrack = async (trackId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    try {
      await deleteAudioFile(trackId);
      
      // Remove blob URL from active list
      if (blobUrls[trackId]) {
        try { URL.revokeObjectURL(blobUrls[trackId]); } catch {}
        setBlobUrls(prev => {
          const copy = { ...prev };
          delete copy[trackId];
          return copy;
        });
      }

      const updatedCustom = customTracks.filter(t => t.id !== trackId);
      setCustomTracks(updatedCustom);
      localStorage.setItem('music_custom_tracks_metadata', JSON.stringify(updatedCustom));

      const updatedDownloaded = downloadedIds.filter(id => id !== trackId);
      setDownloadedIds(updatedDownloaded);
      localStorage.setItem('music_downloaded_ids', JSON.stringify(updatedDownloaded));

      if (activeTrack.id === trackId) {
        setIsPlaying(false);
        if (updatedCustom.length > 0) {
          setActiveTrackId(updatedCustom[0].id);
        } else {
          setActiveTrackId('empty-placeholder');
        }
      }

      showToast('🗑️ تم حذف الأغنية وملفها الصوتي بالكامل.');
    } catch (err) {
      console.error(err);
      showToast('❌ فشل حذف الملف.');
    }
  };

  // Filter track collections based on search & category tab
  const filteredTracks = allTracks.filter(track => {
    const matchesSearch = track.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          track.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          track.genre.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeTab === 'CUSTOM') return matchesSearch && track.isCustom;
    if (activeTab === 'PRELOADED') return matchesSearch && !track.isCustom;
    if (activeTab === 'FAVORITES') return matchesSearch && musicFavorites.includes(track.id);
    return matchesSearch;
  });

  return (
    <motion.div 
      id="music-screen-container" 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex flex-col h-full bg-[#070B19] text-white relative rtl font-sans overflow-hidden"
    >
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 left-4 right-4 z-50 p-4 bg-indigo-950/95 border border-indigo-500/30 rounded-xl shadow-[0_4px_25px_rgba(99,102,241,0.2)] flex items-center gap-3 backdrop-blur-md"
          >
            <Sparkles className="w-5 h-5 text-indigo-400 shrink-0" />
            <p className="text-sm font-medium text-indigo-100">{toastMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modern Header Section */}
      <div className="p-6 pb-2 flex items-center justify-between border-b border-white/5 bg-[#070B1A]/85 backdrop-blur-md sticky top-0 z-30">
        <button 
          onClick={onGoBack}
          className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <Disc className="w-5 h-5 text-indigo-400 animate-spin" style={{ animationDuration: '6s' }} />
          <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-200 via-indigo-400 to-indigo-200 bg-clip-text text-transparent">
            مركز الأغاني والموسيقى
          </h1>
        </div>

        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>أضف أغنية</span>
        </button>
      </div>

      {/* Scrollable Content Container */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto pb-32"
      >

      {/* Main Beautiful Rotating Vinyl & Audio Controller Display Card */}
      <div className="px-4 py-4 md:px-6 md:py-6">
        <div 
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-indigo-950/40 via-slate-900/40 to-[#070B19]/20 border border-white/5 p-4 md:p-6 backdrop-blur-xl select-none"
        >
          {/* Animated cosmic background glow */}
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-indigo-500/15 rounded-full blur-[60px]" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-pink-500/10 rounded-full blur-[60px]" />

          <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
            {/* Spinning Record Disk Cover */}
            <div className="relative group flex-shrink-0 z-10">
              <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-xl group-hover:bg-indigo-500/30 transition-all duration-500 z-0" />
              
              {/* Luxury circular canvas wave visualizer */}
              <canvas 
                ref={canvasRef} 
                width={260} 
                height={260} 
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[180px] h-[180px] md:w-[240px] md:h-[240px] pointer-events-none z-0" 
              />

              <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-black border-4 border-slate-800 flex items-center justify-center relative shadow-2xl overflow-hidden z-10">
                
                {/* Vinyl Grooves texture */}
                <div className="absolute inset-2 rounded-full border border-zinc-900/60" />
                <div className="absolute inset-5 rounded-full border border-zinc-900/60" />
                <div className="absolute inset-8 rounded-full border border-zinc-900/60" />
                <div className="absolute inset-12 rounded-full border border-zinc-900/60" />

                {/* Cover Image inside the vinyl */}
                <motion.img 
                  animate={{ rotate: isPlaying ? 360 : 0 }}
                  transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
                  src={activeTrack.coverUrl} 
                  alt={activeTrack.title} 
                  className="w-16 h-16 md:w-20 md:h-20 rounded-full object-cover border-2 border-slate-900 z-10"
                />
                
                {/* Center hole of vinyl record */}
                <div className="w-4 h-4 rounded-full bg-slate-950 border border-white/10 absolute z-20 shadow-inner flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#070B19]" />
                </div>

                {/* Overlaid quick skipping controllers for easy switching */}
                <div className="absolute inset-0 z-30 opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 flex items-center justify-between px-3">
                  <button 
                    onClick={(e) => { e.stopPropagation(); handlePrevTrack(); }}
                    className="w-8 h-8 rounded-full bg-black/80 hover:bg-indigo-600 hover:scale-110 flex items-center justify-center text-white border border-white/10 transition-all shadow cursor-pointer"
                    title="الأغنية السابقة"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleNextTrack(); }}
                    className="w-8 h-8 rounded-full bg-black/80 hover:bg-indigo-600 hover:scale-110 flex items-center justify-center text-white border border-white/10 transition-all shadow cursor-pointer"
                    title="الأغنية التالية"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Glowing play state indicator */}
              <div className="absolute -bottom-2 -left-2 w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center shadow-lg border border-indigo-400 z-40">
                {isPlaying ? <Music className="w-4 h-4 text-white animate-bounce" /> : <Play className="w-4 h-4 text-white fill-current" />}
              </div>
            </div>

            {/* Title, Backstory/Poetic Meaning & Active Track Controller Details */}
            <div className="flex-1 text-center md:text-right">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-[10px] font-bold uppercase tracking-wider">
                {activeTrack.genre}
              </span>
              <div className="flex items-center justify-center md:justify-start gap-2 mt-2">
                <h2 className="text-xl font-bold text-white line-clamp-1">{activeTrack.title}</h2>
                <button
                  onClick={(e) => toggleMusicFavorite(activeTrack.id, e)}
                  className={`p-1.5 rounded-full hover:bg-white/5 active:scale-95 transition-all cursor-pointer ${
                    musicFavorites.includes(activeTrack.id)
                      ? 'text-pink-500 fill-pink-500 bg-pink-500/10 hover:bg-pink-500/20 shadow-[0_0_8px_rgba(236,72,153,0.3)]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="إضافة للمفضلة"
                >
                  <Heart className="w-4 h-4" />
                </button>
              </div>
              <p className="text-slate-400 text-sm mt-0.5 font-medium">{activeTrack.artist}</p>

              {/* Backstory / poetic meaning description */}
              <div className="mt-3 py-2 px-3 bg-white/5 rounded-lg border border-white/5 text-[11px] text-slate-300 leading-relaxed max-w-md">
                <span className="font-semibold text-indigo-400 block mb-0.5">💡 حول هذه المعزوفة:</span>
                {activeTrack.meaning || 'معزوفة هادئة تنقلك لعمق الطمأنينة والتأمل لترتاح الروح وتبتعد عن ضغوطات الحياة اليومية.'}
              </div>

              {/* Quick Helper Guide Badges */}
              <div className="mt-3 flex flex-wrap items-center justify-center md:justify-start gap-1.5 text-[10px] text-slate-400 font-medium">
                <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/5">⌨️ مسافة: تشغيل</span>
                <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/5">➡️ التالي</span>
                <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/5">⬅️ السابق</span>
                <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/5">📱 اسحب لتغيير الأغنية</span>
              </div>

              {/* Beautiful Audio visualizer sound waves */}
              <div className="h-6 flex items-end justify-center md:justify-start gap-1 mt-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((bar) => {
                  const randomHeight = isPlaying ? Math.floor(Math.random() * 20) + 4 : 3;
                  return (
                    <motion.div 
                      key={bar}
                      animate={{ height: isPlaying ? [3, randomHeight, 3] : 3 }}
                      transition={{ 
                        repeat: Infinity, 
                        duration: 0.6 + (bar * 0.05), 
                        ease: "easeInOut" 
                      }}
                      className={`w-1 rounded-full ${isPlaying ? 'bg-indigo-400 shadow-[0_0_8px_rgba(99,102,241,0.5)]' : 'bg-slate-700'}`}
                      style={{ height: '3px' }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Player controls timelines */}
          <div className="mt-6 pt-4 border-t border-white/5">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-mono">
              <span>{currentTimeText}</span>
              <span>{activeTrack.duration}</span>
            </div>

            {/* Slider track line */}
            <div 
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const clickPos = (e.clientX - rect.left) / rect.width;
                setProgress(clickPos * 100);
                if (audioRef.current && audioRef.current.duration) {
                  audioRef.current.currentTime = clickPos * audioRef.current.duration;
                }
              }}
              className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden cursor-pointer relative group"
            >
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 to-indigo-300 rounded-full relative"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white opacity-0 group-hover:opacity-100 transition-opacity shadow" />
              </div>
            </div>

            {/* Controls panel buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-5 mt-5">
              {/* Main controls (Shuffle, SkipBack, Play/Pause, SkipForward, Repeat) */}
              <div className="flex items-center gap-3.5 md:gap-4.5 justify-center w-full sm:w-auto">
                {/* Shuffle Option Button */}
                <button 
                  onClick={() => {
                    setIsShuffle(!isShuffle);
                    showToast(!isShuffle ? '🔀 تم تفعيل الخلط العشوائي للأغاني' : '➡️ تم تفعيل التشغيل المتتالي');
                  }}
                  className={`p-2 rounded-full transition-all cursor-pointer ${
                    isShuffle 
                      ? 'text-indigo-400 bg-indigo-500/10 shadow-[0_0_10px_rgba(99,102,241,0.2)]' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title={isShuffle ? "إيقاف الخلط العشوائي" : "تفعيل الخلط العشوائي"}
                >
                  <Shuffle className="w-4 h-4" />
                </button>

                {/* Skip Prev Button */}
                <button 
                  onClick={handlePrevTrack}
                  className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
                  title="الأغنية السابقة"
                >
                  <SkipBack className="w-4 h-4" />
                </button>

                {/* Play / Pause button */}
                <button 
                  onClick={handlePlayPause}
                  className="w-14 h-14 rounded-full bg-gradient-to-r from-indigo-600 to-indigo-500 flex items-center justify-center text-white hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-indigo-600/30 cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6 fill-current" />
                  ) : (
                    <Play className="w-6 h-6 fill-current translate-x-[-1px]" />
                  )}
                </button>

                {/* Skip Next Button */}
                <button 
                  onClick={handleNextTrack}
                  className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
                  title="الأغنية التالية"
                >
                  <SkipForward className="w-4 h-4" />
                </button>

                {/* Repeat Mode Button */}
                <button 
                  onClick={() => {
                    setRepeatMode(prev => {
                      if (prev === 'OFF') {
                        showToast('🔁 تم تفعيل تكرار جميع الأغاني');
                        return 'ALL';
                      }
                      if (prev === 'ALL') {
                        showToast('🔂 تم تفعيل تكرار الأغنية الحالية');
                        return 'ONE';
                      }
                      showToast('➡️ تم إيقاف التكرار التلقائي');
                      return 'OFF';
                    });
                  }}
                  className={`p-2 rounded-full transition-all relative cursor-pointer ${
                    repeatMode !== 'OFF' 
                      ? repeatMode === 'ONE'
                        ? 'text-pink-400 bg-pink-500/10 shadow-[0_0_10px_rgba(244,114,182,0.2)]'
                        : 'text-indigo-400 bg-indigo-500/10 shadow-[0_0_10px_rgba(99,102,241,0.2)]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title={
                    repeatMode === 'OFF' 
                      ? "تكرار: مغلق" 
                      : repeatMode === 'ALL' 
                        ? "تكرار: الكل" 
                        : "تكرار: أغنية واحدة"
                  }
                >
                  <Repeat className="w-4 h-4" />
                  {repeatMode === 'ONE' && (
                    <span className="absolute -top-1 -right-1 bg-pink-500 text-[8px] text-white font-black w-3.5 h-3.5 rounded-full flex items-center justify-center scale-75 border border-slate-900">
                      1
                    </span>
                  )}
                </button>
              </div>

              {/* Volume Controller slider & Track properties */}
              <div className="flex items-center justify-between w-full sm:w-auto gap-4 border-t sm:border-t-0 border-white/5 pt-3 sm:pt-0 mt-1 sm:mt-0">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-slate-400" />
                  <input 
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    className="w-20 sm:w-24 accent-indigo-500 bg-slate-800 h-1.5 rounded-full cursor-pointer"
                  />
                </div>

                {/* Empty spacing placeholder or track properties */}
                <div className="text-[10px] text-slate-500 font-semibold uppercase">
                  {activeTrack.id !== 'empty-placeholder' ? 'أغنيتك الخاصة' : 'لا يوجد ملف'}
                </div>
              </div>
            </div>

            {/* --- PREMIUM ADVANCED DECK CONSOLE --- */}
            <div className="mt-6 pt-5 border-t border-white/5">
              {/* Tab selector buttons */}
              <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 mb-4">
                <button
                  onClick={() => setDeckTab('EQ')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    deckTab === 'EQ' 
                      ? 'bg-indigo-600/80 text-white shadow-md' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>معادل الصوت (EQ)</span>
                </button>
                <button
                  onClick={() => setDeckTab('LYRICS')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    deckTab === 'LYRICS' 
                      ? 'bg-indigo-600/80 text-white shadow-md' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Music className="w-3.5 h-3.5" />
                  <span>كلمات المعزوفة</span>
                </button>
                <button
                  onClick={() => setDeckTab('TIMER')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    deckTab === 'TIMER' 
                      ? 'bg-indigo-600/80 text-white shadow-md' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>المؤقت والسرعة</span>
                </button>
              </div>

              {/* Tab Contents */}
              <div className="min-h-[140px] bg-black/20 rounded-xl p-3.5 border border-white/5 relative overflow-hidden">
                
                {/* 1. Equalizer Tab */}
                {deckTab === 'EQ' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    className="flex flex-col gap-4"
                  >
                    {/* Preset selection chips */}
                    <div className="flex flex-wrap gap-1.5 justify-center">
                      {(['NORMAL', 'TARAB', 'BASS', 'VOCAL', 'POP'] as const).map(preset => {
                        const labels = { NORMAL: 'طبيعي', TARAB: 'طرب 🎻', BASS: 'باس عميق 🔊', VOCAL: 'صوت نقي 🎙️', POP: 'بوب حماسي ⚡' };
                        return (
                          <button
                            key={preset}
                            onClick={() => setEqPreset(preset)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all border cursor-pointer ${
                              eqPreset === preset
                                ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40 shadow-[0_0_8px_rgba(99,102,241,0.2)]'
                                : 'bg-white/5 text-slate-400 border-transparent hover:bg-white/10'
                            }`}
                          >
                            {labels[preset]}
                          </button>
                        );
                      })}
                    </div>

                    {/* Equalizer frequency band sliders */}
                    <div className="grid grid-cols-5 gap-2 pt-2">
                      {eqBands.map((val, idx) => {
                        const freqs = ['60Hz', '230Hz', '910Hz', '4kHz', '14kHz'];
                        return (
                          <div key={idx} className="flex flex-col items-center gap-1.5">
                            {/* Value tooltip */}
                            <span className="text-[9px] font-mono font-bold text-indigo-300">
                              {val > 0 ? `+${val}` : val}dB
                            </span>
                            
                            {/* Vertical slider */}
                            <div className="h-16 w-1.5 bg-slate-800 rounded-full relative flex items-center justify-center">
                              <input
                                type="range"
                                min="-12"
                                max="12"
                                step="1"
                                value={val}
                                onChange={(e) => {
                                  const newVal = parseInt(e.target.value, 10);
                                  setEqPreset('NORMAL'); // revert to normal preset to show it is a custom configuration
                                  setEqBands(prev => {
                                    const next = [...prev];
                                    next[idx] = newVal;
                                    return next;
                                  });
                                }}
                                className="absolute h-full w-full opacity-0 cursor-pointer"
                                style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                              />
                              <div 
                                className="absolute bottom-0 w-full rounded-full bg-gradient-to-t from-indigo-500 to-indigo-400"
                                style={{ height: `${((val + 12) / 24) * 100}%` }}
                              />
                              <div 
                                className="absolute w-3 h-3 rounded-full bg-white border-2 border-indigo-500 shadow"
                                style={{ bottom: `calc(${((val + 12) / 24) * 100}% - 6px)` }}
                              />
                            </div>

                            {/* Frequency Label */}
                            <span className="text-[9px] font-mono text-slate-500 font-bold">{freqs[idx]}</span>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {/* 2. Synced Lyrics Tab */}
                {deckTab === 'LYRICS' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }} 
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col h-full"
                  >
                    {!LYRICS_DATA[activeTrack.id] ? (
                      <div className="flex flex-col items-center justify-center py-6 text-center text-slate-400 gap-1.5">
                        <Music className="w-6 h-6 text-slate-500" />
                        <p className="text-xs">لا تتوفر كلمات مدمجة لهذه الأغنية حالياً.</p>
                        <p className="text-[10px] text-slate-500">الكلمات متاحة للأغاني الكلاسيكية المدمجة بالتطبيق.</p>
                      </div>
                    ) : (
                      <div 
                        ref={lyricsContainerRef}
                        className="h-32 overflow-y-auto pr-1 text-center scrollbar-thin scrollbar-thumb-indigo-500/20"
                        style={{ scrollSnapType: 'y mandatory' }}
                      >
                        {LYRICS_DATA[activeTrack.id].map((line, i) => {
                          const isActive = i === getCurrentLyricsIndex();
                          return (
                            <div 
                              key={i} 
                              className={`py-2 px-1 text-xs font-bold leading-relaxed transition-all duration-300 ${
                                isActive 
                                  ? 'text-indigo-300 text-sm scale-105 drop-shadow-[0_0_12px_rgba(99,102,241,0.5)] font-black' 
                                  : 'text-slate-500 opacity-60'
                              }`}
                              style={{ scrollSnapAlign: 'center' }}
                            >
                              {line.text}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Poetic & Cultural Insights Panel */}
                    {POETIC_INSIGHTS[activeTrack.id] && (
                      <div className="mt-3 pt-3 border-t border-white/5 text-right">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-[9px] font-mono font-bold">
                            {POETIC_INSIGHTS[activeTrack.id].maqam}
                          </span>
                          <h5 className="text-[10px] font-bold text-amber-400 flex items-center gap-1.5 justify-end">
                            <span>البُعد الفني والتفسير الشعري للمغزى 📜</span>
                          </h5>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                          {POETIC_INSIGHTS[activeTrack.id].desc}
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* 3. Sleep Timer & Playback Rate speed control Tab */}
                {deckTab === 'TIMER' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }} 
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col gap-4 text-right"
                  >
                    {/* Sleep Timer Settings Section */}
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5 justify-end">
                          <span>مؤقت النوم الذكي</span>
                          <Clock className="w-3.5 h-3.5 text-indigo-400" />
                        </h4>
                        <p className="text-[10px] text-slate-500 mt-0.5">سيتم إيقاف التشغيل بذكاء وتدريجياً عند انتهاء الوقت.</p>
                      </div>

                      {/* Display remaining time or trigger options */}
                      {isSleepTimerActive && sleepTimer !== null ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                            {Math.floor(sleepTimer / 60).toString().padStart(2, '0')}:{Math.floor(sleepTimer % 60).toString().padStart(2, '0')}
                          </span>
                          <button
                            onClick={() => {
                              setIsSleepTimerActive(false);
                              setSleepTimer(null);
                              showToast('⏱️ تم إلغاء مؤقت النوم بنجاح.');
                            }}
                            className="px-2 py-1 rounded bg-red-500/15 border border-red-500/30 text-red-400 text-[10px] font-bold cursor-pointer hover:bg-red-500/25"
                          >
                            إلغاء
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {([
                            { label: '30ث تجربة', val: 30 },
                            { label: '15 د', val: 900 },
                            { label: '30 د', val: 1800 },
                            { label: '60 د', val: 3600 }
                          ]).map((opt, i) => (
                            <button
                              key={i}
                              onClick={() => {
                                setSleepTimer(opt.val);
                                setIsSleepTimerActive(true);
                                showToast(`⏱️ تم ضبط مؤقت النوم على ${opt.label}.`);
                              }}
                              className="px-2 py-1 rounded bg-white/5 border border-white/5 text-slate-300 text-[9px] font-bold hover:bg-white/10 cursor-pointer hover:border-white/10"
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="border-t border-white/5 my-1" />

                    {/* Playback speed Selection Section */}
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5 justify-end">
                          <span>سرعة تشغيل الصوت</span>
                          <Sliders className="w-3.5 h-3.5 text-indigo-400" />
                        </h4>
                        <p className="text-[10px] text-slate-500 mt-0.5 font-medium">تسريع الصوت لتلخيص الاستماع أو إبطائه للتأمل.</p>
                      </div>

                      {/* Display speed rates */}
                      <div className="flex gap-1">
                        {([0.5, 0.75, 1.0, 1.25, 1.5, 2.0]).map((spd) => (
                          <button
                            key={spd}
                            onClick={() => {
                              setPlaybackSpeed(spd);
                              showToast(`⚡ تم تغيير سرعة التشغيل إلى ${spd}x`);
                            }}
                            className={`w-9 py-1 rounded text-[10px] font-mono font-bold transition-all border cursor-pointer ${
                              playbackSpeed === spd
                                ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40 shadow-[0_0_8px_rgba(99,102,241,0.2)]'
                                : 'bg-white/5 text-slate-400 border-transparent hover:bg-white/10'
                            }`}
                          >
                            {spd}x
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-white/5 my-1" />

                    {/* Vintage Vinyl Mode Toggle */}
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5 justify-end">
                          <span>فلتر الفينيل الكلاسيكي 📻</span>
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        </h4>
                        <p className="text-[10px] text-slate-500 mt-0.5">يُحاكي خرخشة وضوضاء الفينيل العتيق الدافئة لـ "جلسة طرب" دافئة.</p>
                      </div>

                      <button
                        onClick={() => {
                          if (isVinylHiss) {
                            stopVinylHiss();
                            setIsVinylHiss(false);
                            showToast('📻 تم إيقاف تأثير الفينيل الكلاسيكي.');
                          } else {
                            startVinylHiss();
                            setIsVinylHiss(true);
                            showToast('📻 تم تشغيل فلتر الفينيل الدافئ! استمع بأجواء كلاسيكية هادئة.');
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer flex items-center gap-1.5 ${
                          isVinylHiss
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-[0_0_10px_rgba(245,158,11,0.25)]'
                            : 'bg-white/5 text-slate-400 border-transparent hover:bg-white/10'
                        }`}
                      >
                        <Disc className={`w-3.5 h-3.5 ${isVinylHiss ? 'animate-spin' : ''}`} />
                        <span>{isVinylHiss ? 'مفعّل دافئ' : 'غير نشط'}</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Playlist and Search bar section */}
      <div className="px-4 md:px-6 flex-1">
        
        {/* Search Input & Info message bar */}
        <div className="flex flex-col gap-3 mb-5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              placeholder="ابحث باسم الأغنية، المغني أو اللحن..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm focus:border-indigo-500 focus:bg-white/10 focus:outline-none text-right transition-all"
            />
          </div>

          {/* Playlist category tabs group */}
          <div className="flex gap-1.5 p-1 bg-white/5 rounded-xl border border-white/5 my-1">
            <button
              onClick={() => setActiveTab('ALL')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all text-center cursor-pointer ${
                activeTab === 'ALL' 
                  ? 'bg-indigo-600/80 text-white shadow-md' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              الكل
            </button>
            <button
              onClick={() => setActiveTab('FAVORITES')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                activeTab === 'FAVORITES' 
                  ? 'bg-pink-600/85 text-white shadow-md' 
                  : 'text-slate-400 hover:text-pink-400'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>المفضلة</span>
            </button>
            <button
              onClick={() => setActiveTab('CUSTOM')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all text-center cursor-pointer ${
                activeTab === 'CUSTOM' 
                  ? 'bg-indigo-600/80 text-white shadow-md' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              أغانيّ الخاصة
            </button>
            <button
              onClick={() => setActiveTab('PRELOADED')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all text-center cursor-pointer ${
                activeTab === 'PRELOADED' 
                  ? 'bg-indigo-600/80 text-white shadow-md' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              المدمجة
            </button>
          </div>

          <div className="text-[11px] text-slate-400 text-right px-1">
            📂 تحتوي هذه القائمة على ملفاتك الصوتية وأغانيك الخاصة التي قمت بحفظها ({customTracks.length}).
          </div>
        </div>

        {/* Tracks List Display */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">الأغاني المتوفرة</h3>

          <AnimatePresence mode="popLayout">
            {filteredTracks.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="p-8 text-center bg-white/5 rounded-xl border border-dashed border-white/10"
              >
                <AlertCircle className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                <p className="text-sm text-slate-400">لم يتم العثور على أي أغاني مطابقة.</p>
                {activeTab === 'CUSTOM' && (
                  <button 
                    onClick={() => setIsAddModalOpen(true)}
                    className="mt-3 text-xs font-bold text-indigo-400 hover:underline cursor-pointer"
                  >
                    + انقر هنا لإضافة أغنيتك الأولى الآن!
                  </button>
                )}
              </motion.div>
            ) : (
              <div className="space-y-2">
                {filteredTracks.map((track) => {
                  const isCurrent = activeTrack.id === track.id;
                  return (
                    <motion.div 
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -15, scale: 0.95 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      key={track.id}
                      onClick={() => selectTrack(track)}
                      className={`group flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                        isCurrent 
                          ? 'bg-indigo-950/45 border-indigo-500/40 shadow-[0_4px_15px_rgba(99,102,241,0.15)] scale-[1.01]' 
                          : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10 hover:scale-[1.005]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {/* Small cover thumbnail with PlayCircle overlay */}
                        <div className="w-12 h-12 rounded-lg bg-slate-800 overflow-hidden relative flex-shrink-0">
                          <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
                          {isCurrent && isPlaying ? (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                              <Music className="w-5 h-5 text-indigo-400 animate-pulse" />
                            </div>
                          ) : (
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                              <Play className="w-4 h-4 text-white fill-current" />
                            </div>
                          )}
                        </div>

                        <div>
                          <h4 className={`text-sm font-bold leading-tight ${isCurrent ? 'text-indigo-300' : 'text-white'}`}>
                            {track.title}
                          </h4>
                          <p className="text-xs text-slate-400 mt-0.5">{track.artist}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 text-xs text-slate-400">
                        {/* Heart icon button to toggle favorites */}
                        <button
                          onClick={(e) => toggleMusicFavorite(track.id, e)}
                          className={`p-1.5 rounded-full hover:bg-white/5 active:scale-95 transition-all cursor-pointer ${
                            musicFavorites.includes(track.id)
                              ? 'text-pink-500 fill-pink-500 bg-pink-500/10 hover:bg-pink-500/20 shadow-[0_0_8px_rgba(236,72,153,0.3)]'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                          title="إضافة للمفضلة"
                        >
                          <Heart className="w-3.5 h-3.5" />
                        </button>

                        <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px]">
                          {track.genre}
                        </span>
                        <span className="font-mono">{track.duration}</span>
                        
                        {/* Delete option for user added custom songs */}
                        {track.isCustom ? (
                          <button 
                            onClick={(e) => handleDeleteTrack(track.id, e)}
                            className="p-1.5 rounded-md hover:bg-red-500/15 text-slate-400 hover:text-red-400 transition-colors"
                            title="حذف الأغنية"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded text-[9px] bg-indigo-500/10 text-indigo-400/80 border border-indigo-500/20">
                            مدمجة
                          </span>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>

      {/* Upload Song popup Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md rounded-2xl bg-slate-900 border border-white/10 p-6 shadow-2xl relative"
            >
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Upload className="w-5 h-5 text-indigo-400 animate-bounce" />
                <span>إضافة أغنية صوتية جديدة</span>
              </h3>

              <form onSubmit={handleUploadSong} className="space-y-4">
                {/* Drag-and-drop / select visual container */}
                <div className="border-2 border-dashed border-slate-700 hover:border-indigo-500/50 rounded-xl p-4 text-center transition-all bg-white/5 relative">
                  <input 
                    type="file" 
                    accept="audio/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  
                  <div className="flex flex-col items-center justify-center gap-2 pointer-events-none">
                    <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                      <Music className="w-5 h-5" />
                    </div>
                    {selectedFile ? (
                      <div className="text-xs">
                        <p className="font-semibold text-emerald-400 line-clamp-1">{selectedFile.name}</p>
                        <p className="text-slate-400 mt-1">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400">
                        <p className="font-semibold text-slate-300">انقر أو اسحب ملف الصوت هنا</p>
                        <p className="mt-1">يدعم صيغ MP3, WAV, M4A, AAC</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Title Input field */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 text-right">عنوان الأغنية / المعزوفة *</label>
                  <input 
                    type="text" 
                    placeholder="مثال: لحن الصباح الهادئ"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    required
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:border-indigo-500 focus:outline-none text-right"
                  />
                </div>

                {/* Artist Input field */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 text-right">اسم الفنان / العازف</label>
                  <input 
                    type="text" 
                    placeholder="مثال: معزوفة خاصة"
                    value={newArtist}
                    onChange={(e) => setNewArtist(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:border-indigo-500 focus:outline-none text-right"
                  />
                </div>

                {/* Genre Selector */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 text-right">تصنيف أو نوع المعزوفة</label>
                  <select 
                    value={newGenre}
                    onChange={(e) => setNewGenre(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm focus:border-indigo-500 focus:outline-none text-right text-slate-300"
                  >
                    <option value="موسيقى عامة">موسيقى عامة</option>
                    <option value="تأمل هادئ">تأمل هادئ</option>
                    <option value="كلاسيك عربي">كلاسيك عربي</option>
                    <option value="طرب أصيل">طرب أصيل</option>
                    <option value="شيلة / موروث">شيلة / موروث</option>
                    <option value="أخرى">أخرى</option>
                  </select>
                </div>

                {/* Artist Photo selector */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 text-right">اختر صورة المغني / الطابع الفني</label>
                  <div className="grid grid-cols-3 gap-2">
                    {COVER_PRESETS.map((preset, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setSelectedCoverUrl(preset.url)}
                        className={`relative rounded-lg overflow-hidden h-14 border transition-all cursor-pointer group ${
                          selectedCoverUrl === preset.url 
                            ? 'border-indigo-500 ring-2 ring-indigo-500/30' 
                            : 'border-slate-800 hover:border-slate-700'
                        }`}
                        title={preset.name}
                      >
                        <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all flex items-end justify-center pb-1">
                          <span className="text-[8px] text-white font-medium text-center line-clamp-1 px-1 bg-black/50 w-full">
                            {preset.name}
                          </span>
                        </div>
                        {selectedCoverUrl === preset.url && (
                          <div className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-indigo-500 flex items-center justify-center text-[8px] text-white font-bold">
                            ✓
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Action Submit Buttons */}
                <div className="flex gap-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => {
                      setIsAddModalOpen(false);
                      setSelectedFile(null);
                    }}
                    className="flex-1 py-2.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-semibold transition-all cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button 
                    type="submit"
                    disabled={isUploading}
                    className="flex-1 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isUploading ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>جاري الحفظ...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>إضافة وتخزين</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Sticky Mini-Player */}
      <AnimatePresence>
        {showMiniPlayer && activeTrack.id !== 'empty-placeholder' && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            onClick={() => {
              if (containerRef.current) {
                containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="absolute bottom-18 left-4 right-4 z-40 p-2.5 bg-[#0a0f24e0]/95 border border-indigo-500/30 rounded-xl shadow-[0_4px_25px_rgba(99,102,241,0.3)] backdrop-blur-md flex items-center justify-between gap-3 cursor-pointer group"
          >
            {/* Tiny progress bar at the very top of mini-player */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-slate-800 rounded-t-xl overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 to-indigo-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex items-center gap-3">
              {/* Spinning thumbnail cover */}
              <div className="relative w-10 h-10 rounded-full overflow-hidden border border-white/10 shrink-0 bg-slate-800">
                <motion.img 
                  animate={{ rotate: isPlaying ? 360 : 0 }}
                  transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
                  src={activeTrack.coverUrl} 
                  alt={activeTrack.title} 
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Title & Artist */}
              <div className="text-right">
                <h4 className="text-xs font-bold text-white line-clamp-1">{activeTrack.title}</h4>
                <p className="text-[10px] text-indigo-300 mt-0.5 font-medium line-clamp-1">{activeTrack.artist}</p>
              </div>
            </div>

            {/* Quick Controllers for Mini Player */}
            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
              <button 
                onClick={handlePrevTrack}
                className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
                title="السابق"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>

              <button 
                onClick={handlePlayPause}
                className="w-9 h-9 rounded-full bg-gradient-to-r from-indigo-600 to-indigo-500 flex items-center justify-center text-white hover:brightness-110 active:scale-95 transition-all shadow-md cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-4.5 h-4.5 fill-current" />
                ) : (
                  <Play className="w-4.5 h-4.5 fill-current translate-x-[-0.5px]" />
                )}
              </button>

              <button 
                onClick={handleNextTrack}
                className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
                title="التالي"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

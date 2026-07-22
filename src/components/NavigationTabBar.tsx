/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Home, Library, Search, User, Music, Upload, Store } from 'lucide-react';
import { ScreenType } from '../types';

interface NavigationTabBarProps {
  currentScreen: ScreenType;
  onNavigate: (screen: ScreenType) => void;
  favoritesCount?: number;
}

export default function NavigationTabBar({ currentScreen, onNavigate, favoritesCount = 0 }: NavigationTabBarProps) {
  const tabs: { id: ScreenType; label: string; icon: any; count?: number }[] = [
    { id: 'HOME' as ScreenType, label: 'الرئيسية', icon: Home },
    { id: 'SEARCH' as ScreenType, label: 'بحث', icon: Search },
    { id: 'PUBLISH' as ScreenType, label: 'نشر وبيع', icon: Store },
    { id: 'LIBRARY_UPLOAD' as ScreenType, label: 'رفع كتبك', icon: Upload },
    { id: 'LIBRARY' as ScreenType, label: 'المكتبة', icon: Library, count: favoritesCount },
    { id: 'MUSIC' as ScreenType, label: 'الأغاني', icon: Music },
    { id: 'PROFILE' as ScreenType, label: 'الشخصي', icon: User }
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#070B1Ac0]/90 backdrop-blur-md border-t border-white/5 flex items-center justify-around px-1 z-40 select-none">
      {tabs.map((tab, idx) => {
        const Icon = tab.icon;
        // Check if current screen is matching
        let isActive = currentScreen === tab.id;
        
        // Custom check since Library and Favorites might both route to library with different tabs
        if (tab.label === 'المفضلة' && currentScreen === 'LIBRARY') {
          // Keep active highlight if we want, or simple matches
          isActive = false; // Resolved in local handlers or simple view
        }

        return (
          <button
            key={idx}
            onClick={() => onNavigate(tab.id)}
            className="flex flex-col items-center justify-center w-12 h-12 relative group transition-transform active:scale-90 cursor-pointer"
          >
            {/* Active glowing aura backdrop */}
            {isActive && (
              <div className="absolute w-8 h-8 rounded-full bg-[#8A2BE2]/20 blur-md -top-1" />
            )}

            <div className="relative">
              <Icon 
                className={`w-5 h-5 transition-colors ${
                  isActive 
                    ? 'text-[#C084FC] filter drop-shadow-[0_0_5px_rgba(192,132,252,0.8)]' 
                    : 'text-slate-400 group-hover:text-slate-200'
                }`} 
              />
              {/* Heart/Favorite badging or notifications */}
              {tab.count !== undefined && tab.count > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#3B82F6] text-white text-[9px] font-bold rounded-full flex items-center justify-center border border-[#070B1A]">
                  {tab.count}
                </span>
              )}
            </div>

            <span className={`text-[9px] mt-1 font-medium transition-colors ${
              isActive ? 'text-[#C084FC]' : 'text-slate-500 group-hover:text-slate-300'
            }`}>
              {tab.label}
            </span>

            {/* Glowing active notch line at top */}
            {isActive && (
              <div className="absolute top-0 w-4 h-[2px] bg-[#C084FC] rounded-full shadow-[0_0_8px_#C084FC]" />
            )}
          </button>
        );
      })}
    </div>
  );
}

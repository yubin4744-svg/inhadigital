import React from 'react';
import { GraduationCap, Home, LayoutGrid, MessageSquare, Plus } from 'lucide-react';
import { AppScreen } from '../types/market';

interface BottomNavBarProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeScreen, onNavigate }) => {
  return (
    <nav
      aria-label="하단 메인 메뉴"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 h-16 px-2 grid grid-cols-5 items-center"
    >
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
          activeScreen === 'home' ? 'text-[#312783]' : 'text-slate-400 hover:text-slate-700'
        }`}
      >
        <Home className="w-5 h-5" />
        <span className="text-[10px] font-bold">홈</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('categories')}
        className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
          activeScreen === 'categories'
            ? 'text-[#312783]'
            : 'text-slate-400 hover:text-slate-700'
        }`}
      >
        <LayoutGrid className="w-5 h-5" />
        <span className="text-[10px] font-bold">카테고리</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('register')}
        className="flex flex-col items-center justify-center gap-0.5 h-full -mt-2"
      >
        <span className="w-12 h-9 rounded-full bg-[#F2542D] text-white flex items-center justify-center shadow-md shadow-[#F2542D]/30 active:scale-95 transition-transform">
          <Plus className="w-5 h-5 stroke-[2.6]" />
        </span>
        <span className="text-[10px] font-bold text-[#F2542D]">물품등록</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('chat')}
        className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
          activeScreen === 'chat' ? 'text-[#312783]' : 'text-slate-400 hover:text-slate-700'
        }`}
      >
        <MessageSquare className="w-5 h-5" />
        <span className="text-[10px] font-bold">채팅</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('profile')}
        className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
          activeScreen === 'profile' ? 'text-[#312783]' : 'text-slate-400 hover:text-slate-700'
        }`}
      >
        <GraduationCap className="w-5 h-5" />
        <span className="text-[10px] font-bold">마이캠퍼스</span>
      </button>
    </nav>
  );
};

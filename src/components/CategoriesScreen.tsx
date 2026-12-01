import React from 'react';
import {
  BookOpen,
  ChevronRight,
  GraduationCap,
  Home as HomeIcon,
  Laptop,
  Plane,
  Shirt,
  Sparkles,
} from 'lucide-react';
import { CampusCategory, Listing } from '../types/market';

interface CategoriesScreenProps {
  listings: Listing[];
  onPickCategory: (cat: CampusCategory) => void;
  onSelectItem: (listing: Listing) => void;
  onOpenOnboarding: () => void;
}

const CATEGORY_CARDS: Array<{
  id: CampusCategory;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  tint: string;
}> = [
  {
    id: '전공서적',
    title: '전공서적 · 교양',
    desc: '공업수학, C언어, 항공역학, 필기 없는 S급 교재',
    icon: BookOpen,
    tint: 'bg-[#EFEFFE] text-[#312783]',
  },
  {
    id: '실습/IT',
    title: '실습도구 · IT기기',
    desc: '3D CAD 마우스, 브레드보드, 공학용 계산기',
    icon: Laptop,
    tint: 'bg-[#FFF0EC] text-[#F2542D]',
  },
  {
    id: '항공·실습복',
    title: '항공 · 실습복',
    desc: '항공운항과 기내실습복, 작업복, 안전화',
    icon: Plane,
    tint: 'bg-[#EAF5FF] text-[#1D5EA8]',
  },
  {
    id: '원룸/자취',
    title: '원룸 · 자취생활',
    desc: '인하대 후문/정문 스탠드, 미니가전, 생활용품',
    icon: HomeIcon,
    tint: 'bg-[#EAFBF0] text-[#15693B]',
  },
  {
    id: '과잠/굿즈',
    title: '과잠 · 학과 굿즈',
    desc: '정품 과잠바, 돕바, 학과 점퍼 및 뱃지',
    icon: Shirt,
    tint: 'bg-[#F5F2FA] text-[#5B21B6]',
  },
];

const DEPARTMENTS = [
  '기계설계과',
  '기계공학과',
  '항공운항과',
  '항공기계과',
  '컴퓨터정보과',
  '전자공학과',
  '실내건축과',
  '화공환경과',
];

export const CategoriesScreen: React.FC<CategoriesScreenProps> = ({
  listings,
  onPickCategory,
  onSelectItem,
  onOpenOnboarding,
}) => {
  return (
    <div className="flex-1 bg-[#FAFAFC] pb-24">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100 px-4 h-14 flex items-center justify-between">
        <h1 className="text-[17px] font-extrabold text-[#18181B]">캠퍼스 카테고리</h1>
        <button
          type="button"
          onClick={onOpenOnboarding}
          className="px-3 py-1 rounded-full bg-[#EFEFFE] text-[#312783] text-[11px] font-bold"
        >
          재학생 인증
        </button>
      </header>

      <div className="px-4 pt-4 space-y-5">
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold text-slate-700">분야별 물품 찾기</h2>
            <button
              type="button"
              onClick={() => onPickCategory('전체보기')}
              className="text-[11px] font-bold text-[#312783]"
            >
              전체 {listings.length}개 보기
            </button>
          </div>

          <div className="space-y-2.5">
            {CATEGORY_CARDS.map((cat) => {
              const Icon = cat.icon;
              const count = listings.filter((l) => l.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onPickCategory(cat.id)}
                  className="w-full rounded-2xl bg-white border border-slate-100 p-3.5 flex items-center justify-between gap-3 hover:border-[#312783]/30 transition-colors text-left shadow-2xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${cat.tint}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#18181B]">{cat.title}</p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{cat.desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-xs font-extrabold text-[#312783] tabular-nums">
                      {count}개
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl bg-white border border-slate-100 p-4 space-y-3 shadow-2xs">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4.5 h-4.5 text-[#312783]" />
            <h2 className="text-sm font-extrabold text-[#18181B]">학과별 인기 물품</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => onPickCategory('전체보기')}
                className="px-3 py-1.5 rounded-full bg-[#F4F4FA] hover:bg-[#EFEFFE] hover:text-[#312783] text-xs font-bold text-slate-700 transition-colors"
              >
                #{dept}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-[#ECEBFA] p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#312783]">
            <Sparkles className="w-4 h-4" />
            지금 학우들이 가장 많이 찾는 물품
          </div>
          <div className="space-y-2">
            {listings.slice(0, 2).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectItem(item)}
                className="w-full rounded-2xl bg-white p-2.5 flex items-center justify-between text-left"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-11 h-11 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{item.title}</p>
                    <p className="text-[11px] font-extrabold text-[#F2542D] tabular-nums">
                      ₩{item.price_krw.toLocaleString('ko-KR')}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Flame,
  Heart,
  Home as HomeIcon,
  Laptop,
  MapPin,
  MessageSquare,
  Newspaper,
  Plane,
  Search,
  Shirt,
  X,
} from 'lucide-react';
import { ASSET_IMAGES } from '../data/seedData';
import { formatKrw, formatRelativeTime } from '../lib/format';
import { CampusCategory, Listing, SortOption } from '../types/market';

interface HomeScreenProps {
  listings: Listing[];
  likedIds: string[];
  selectedCategory: CampusCategory;
  onSelectCategory: (cat: CampusCategory) => void;
  onSelectItem: (listing: Listing) => void;
  onToggleLike: (listing: Listing) => void;
  onOpenOnboarding: () => void;
  onOpenProfile: () => void;
  onToast: (msg: string) => void;
}

const CAMPUS_ZONES = [
  '인하공업전문대학 7호관 인근',
  '인하공전 전체 캠퍼스',
  '학생회관 / 도서관 인근',
  '1호관 본관 / 3호관 인근',
  '인하대 후문가',
];

const TICKER_ITEMS = [
  { dept: '컴퓨터정보과 2학년', item: 'C언어 교재', action: '거래를 완료했어요' },
  { dept: '항공운항과 1학년', item: '기내실습복 풀세트', action: '예약을 요청했어요' },
  { dept: '기계설계과 2학년', item: '3D CAD 마우스', action: '관심 찜을 눌렀어요' },
];

const CATEGORIES: Array<{
  id: CampusCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: '전공서적', label: '전공서적', icon: BookOpen },
  { id: '실습/IT', label: '실습/IT', icon: Laptop },
  { id: '항공·실습복', label: '항공·실습복', icon: Plane },
  { id: '원룸/자취', label: '원룸/자취', icon: HomeIcon },
  { id: '과잠/굿즈', label: '과잠/굿즈', icon: Shirt },
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  listings,
  likedIds,
  selectedCategory,
  onSelectCategory,
  onSelectItem,
  onToggleLike,
  onOpenOnboarding,
  onOpenProfile,
}) => {
  const [selectedZone, setSelectedZone] = useState(CAMPUS_ZONES[0]);
  const [zoneMenuOpen, setZoneMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [sortOption, setSortOption] = useState<SortOption>('latest');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [campusOnly, setCampusOnly] = useState(true);
  const [priceBand, setPriceBand] = useState<'all' | 'under10' | '10to30' | 'over30' | 'free'>(
    'all'
  );
  const [priceMenuOpen, setPriceMenuOpen] = useState(false);
  const [tickerIdx, setTickerIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % TICKER_ITEMS.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, []);

  const filteredListings = listings
    .filter((item) => {
      if (selectedCategory !== '전체보기' && item.category !== selectedCategory) {
        return false;
      }
      if (campusOnly && item.campus_zone.includes('후문') && selectedZone.includes('7호관')) {
        // Keep campus-verified items when 교내 직거래만 is active unless user explicitly searches or switches to 후문
        return item.preferred_zones.some((z) => !z.includes('후문'));
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${item.title} ${item.department_tag} ${item.campus_zone} ${item.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (priceBand === 'free' && !item.is_free_share && item.price_krw > 0) return false;
      if (priceBand === 'under10' && item.price_krw > 10000) return false;
      if (priceBand === '10to30' && (item.price_krw < 10000 || item.price_krw > 30000)) {
        return false;
      }
      if (priceBand === 'over30' && item.price_krw < 30000) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortOption === 'price_asc') return a.price_krw - b.price_krw;
      if (sortOption === 'price_desc') return b.price_krw - a.price_krw;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const currentTicker = TICKER_ITEMS[tickerIdx];

  const sortLabel =
    sortOption === 'latest'
      ? '최신순'
      : sortOption === 'price_asc'
      ? '낮은가격순'
      : '높은가격순';

  return (
    <div className="flex-1 bg-[#FAFAFC] pb-24">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100 px-4 h-14 flex items-center justify-between">
        <div className="w-10" />
        <div className="flex items-center gap-2">
          <span className="text-[17px] font-extrabold text-[#18181B] tracking-tight">Home</span>
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="px-2.5 py-0.5 rounded-full bg-[#EFEFFE] text-[#312783] text-[11px] font-bold hover:bg-[#e3e1fb] transition-colors"
          >
            인하공전
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="알림 열기"
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 relative"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#F2542D]" />
          </button>
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="마이캠퍼스 프로필"
            className="w-8 h-8 rounded-full overflow-hidden border border-[#312783]/20"
          >
            <img
              src={ASSET_IMAGES.studentAvatar}
              alt="김인하 학우"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </button>
        </div>
      </header>

      <div className="px-4 pt-3 space-y-3.5">
        {/* Location Dropdown + Search + Alert Icons */}
        <div className="flex items-center justify-between gap-2 relative">
          <div className="relative flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setZoneMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-full bg-[#F1F1FA] text-[#18181B] text-xs font-bold max-w-full hover:bg-[#e7e6f7] transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-[#312783] shrink-0" />
              <span className="truncate">{selectedZone}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            </button>

            {zoneMenuOpen && (
              <div className="absolute left-0 top-11 z-40 w-64 rounded-2xl bg-white shadow-xl border border-slate-100 p-1.5">
                {CAMPUS_ZONES.map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => {
                      setSelectedZone(z);
                      setZoneMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between ${
                      selectedZone === z
                        ? 'bg-[#EFEFFE] text-[#312783]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{z}</span>
                    {selectedZone === z && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="검색"
              className={`w-10 h-10 rounded-full flex items-center justify-center border transition-colors ${
                searchOpen
                  ? 'bg-[#312783] text-white border-[#312783]'
                  : 'bg-white text-slate-700 border-slate-200/70'
              }`}
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="실시간 알림"
              className="w-10 h-10 rounded-full bg-white border border-slate-200/70 flex items-center justify-center text-slate-700 relative"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#F2542D]" />
            </button>
          </div>
        </div>

        {/* Search Bar Expandable */}
        {searchOpen && (
          <div className="flex items-center gap-2 bg-white rounded-2xl border border-[#312783]/25 px-3.5 h-11 shadow-xs">
            <Search className="w-4 h-4 text-[#312783] shrink-0" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="전공서적, 실습복, 과잠, 학과명 검색..."
              className="flex-1 text-xs font-medium text-slate-900 outline-none bg-transparent"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Notifications Panel */}
        {notifOpen && (
          <div className="rounded-2xl bg-white border border-slate-100 shadow-lg p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#312783]">캠퍼스 실시간 알림</span>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                className="text-[11px] font-semibold text-slate-400 hover:text-slate-700"
              >
                닫기
              </button>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="p-2.5 rounded-xl bg-[#F8F8FD] text-slate-700">
                <span className="font-bold text-[#312783]">공강 매칭 알림</span> · 항공기계 23학번
                민우님과 목요일 13:30 직거래가 확정되었어요.
              </div>
              <div className="p-2.5 rounded-xl bg-[#FFF4F0] text-slate-700">
                <span className="font-bold text-[#F2542D]">관심 물품</span> · 기계설계과 3D
                마우스에 4명의 학우가 관심을 보이고 있어요.
              </div>
            </div>
          </div>
        )}

        {/* Live Ticker */}
        <div className="rounded-2xl bg-[#F3F2FC] px-3 py-2.5 flex items-center gap-2.5 overflow-hidden">
          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-[#F2542D] text-[11px] font-bold shadow-2xs">
            <Flame className="w-3 h-3 fill-[#F2542D]" />
            실시간
          </span>
          <p
            key={tickerIdx}
            className="text-xs text-slate-700 font-medium truncate animate-ticker"
          >
            {currentTicker.dept} 학우가{' '}
            <span className="font-bold text-[#312783]">{currentTicker.item}</span>{' '}
            {currentTicker.action}
          </p>
        </div>

        {/* Categories */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-xs font-bold text-slate-700">캠퍼스 필수 카테고리</h2>
            <button
              type="button"
              onClick={() => onSelectCategory('전체보기')}
              className={`text-[11px] font-bold transition-colors ${
                selectedCategory === '전체보기' ? 'text-[#312783]' : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              전체보기
            </button>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    onSelectCategory(isActive ? '전체보기' : cat.id)
                  }
                  className="flex flex-col items-center gap-1.5 group"
                >
                  <div
                    className={`w-13 h-13 rounded-2xl flex flex-col items-center justify-center relative transition-all ${
                      isActive
                        ? 'bg-[#E9E7FA] text-[#312783] shadow-xs ring-1 ring-[#312783]/20'
                        : 'bg-white text-slate-600 border border-slate-100 group-hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#312783] mt-1" />
                    )}
                  </div>
                  <span
                    className={`text-[11px] font-bold whitespace-nowrap ${
                      isActive ? 'text-[#312783]' : 'text-slate-500'
                    }`}
                  >
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sort & Filter Bar */}
        <div className="flex items-center justify-between gap-1.5 pt-1 relative">
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Sort */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setSortMenuOpen((v) => !v);
                  setPriceMenuOpen(false);
                }}
                className="h-8 px-2.5 rounded-full bg-white border border-slate-200/80 text-[11px] font-bold text-slate-700 inline-flex items-center gap-1"
              >
                <span>{sortLabel}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
              {sortMenuOpen && (
                <div className="absolute left-0 top-9 z-40 w-28 rounded-xl bg-white shadow-xl border border-slate-100 p-1">
                  {(
                    [
                      ['latest', '최신순'],
                      ['price_asc', '낮은가격순'],
                      ['price_desc', '높은가격순'],
                    ] as Array<[SortOption, string]>
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setSortOption(val);
                        setSortMenuOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-semibold ${
                        sortOption === val
                          ? 'bg-[#EFEFFE] text-[#312783]'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Campus only toggle */}
            <button
              type="button"
              onClick={() => setCampusOnly((v) => !v)}
              className={`h-8 px-2.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 transition-colors ${
                campusOnly
                  ? 'bg-[#EFEFFE] text-[#312783] border border-[#312783]/20'
                  : 'bg-white text-slate-500 border border-slate-200/80'
              }`}
            >
              <CheckCircle2 className="w-3 h-3" />
              교내 직거래만
            </button>

            {/* Price Band */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setPriceMenuOpen((v) => !v);
                  setSortMenuOpen(false);
                }}
                className={`h-8 px-2.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 border ${
                  priceBand !== 'all'
                    ? 'bg-[#FFF0EC] text-[#F2542D] border-[#F2542D]/30'
                    : 'bg-white text-slate-600 border-slate-200/80'
                }`}
              >
                가격대 ₩
              </button>
              {priceMenuOpen && (
                <div className="absolute left-0 top-9 z-40 w-32 rounded-xl bg-white shadow-xl border border-slate-100 p-1">
                  {[
                    { id: 'all', label: '전체 가격' },
                    { id: 'free', label: '나눔 (₩0)' },
                    { id: 'under10', label: '1만원 이하' },
                    { id: '10to30', label: '1만 ~ 3만원' },
                    { id: 'over30', label: '3만원 이상' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setPriceBand(opt.id as typeof priceBand);
                        setPriceMenuOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-semibold ${
                        priceBand === opt.id
                          ? 'bg-[#EFEFFE] text-[#312783]'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <span className="text-[11px] font-bold text-slate-500 tabular-nums shrink-0">
            등록 <span className="text-slate-900">{filteredListings.length}</span>개
          </span>
        </div>

        {/* 2-Column Product Grid */}
        {filteredListings.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-100 py-14 px-6 text-center space-y-2">
            <p className="text-sm font-bold text-slate-700">조건에 맞는 물품이 없습니다</p>
            <p className="text-xs text-slate-400">
              필터를 초기화하거나 검색어를 변경해 보세요.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('전체보기');
                setSearchQuery('');
                setCampusOnly(false);
                setPriceBand('all');
              }}
              className="mt-2 px-4 py-2 rounded-xl bg-[#312783] text-white text-xs font-bold"
            >
              전체 물품 보기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredListings.map((item) => {
              const isLiked = likedIds.includes(item.id);
              const badgeColor =
                item.urgency_badge === '거래임박'
                  ? 'bg-[#F2542D] text-white'
                  : item.urgency_badge === '상태 S급'
                  ? 'bg-white/95 text-[#312783]'
                  : 'bg-[#18181B]/75 text-white';

              return (
                <article
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    {item.urgency_badge && (
                      <span
                        className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold shadow-xs ${badgeColor}`}
                      >
                        {item.urgency_badge}
                      </span>
                    )}
                    {item.status !== '판매중' && (
                      <span
                        className={`absolute bottom-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          item.status === '예약중'
                            ? 'bg-[#F2542D] text-white'
                            : 'bg-slate-800/85 text-white'
                        }`}
                      >
                        {item.status}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleLike(item);
                      }}
                      aria-label="관심 물품 찜하기"
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/85 backdrop-blur-xs flex items-center justify-center shadow-xs hover:scale-105 transition-transform"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isLiked ? 'fill-[#F2542D] text-[#F2542D]' : 'text-slate-600'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-2.5 flex-1 flex flex-col justify-between gap-1.5">
                    <div>
                      <h3 className="text-[12.5px] font-bold text-[#18181B] leading-snug line-clamp-2 mb-1">
                        {item.title}
                      </h3>
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-[15px] font-extrabold text-[#18181B] tabular-nums">
                          {formatKrw(item.price_krw)}
                        </span>
                        {item.original_price_krw && item.original_price_krw > item.price_krw && (
                          <span className="text-[11px] text-slate-400 line-through tabular-nums">
                            {formatKrw(item.original_price_krw)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-1 border-t border-slate-50 space-y-1">
                      <p className="text-[10.5px] font-semibold text-[#312783] flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{item.campus_zone}</span>
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 tabular-nums">
                        <span>{formatRelativeTime(item.created_at)}</span>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-0.5">
                            <Heart className="w-2.5 h-2.5" />
                            {item.likes_count}
                          </span>
                          <span className="inline-flex items-center gap-0.5">
                            <MessageSquare className="w-2.5 h-2.5" />
                            {item.chat_count}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Trust Banner */}
        <div className="rounded-2xl bg-white border border-slate-100 p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EFEFFE] text-[#312783] flex items-center justify-center shrink-0">
            <Newspaper className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-[#18181B]">
              100% 인하공전 학생 인증 마켓
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              학생증 인증 학우들만 참여하여 안전하게 교내 직거래합니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

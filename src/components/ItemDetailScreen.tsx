import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flag,
  Heart,
  Lock,
  MapPin,
  MessageSquare,
  Share2,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { ASSET_IMAGES } from '../data/seedData';
import { calcDiscountPercent, formatKrw, formatRelativeTime } from '../lib/format';
import { Listing } from '../types/market';

interface ItemDetailScreenProps {
  listing: Listing;
  isLiked: boolean;
  onBack: () => void;
  onToggleLike: (listing: Listing) => void;
  onStartChat: (listing: Listing) => void;
  onReserveItem: (listing: Listing) => Promise<void>;
  onOpenProfile: () => void;
  onToast: (msg: string) => void;
}

export const ItemDetailScreen: React.FC<ItemDetailScreenProps> = ({
  listing,
  isLiked,
  onBack,
  onToggleLike,
  onStartChat,
  onReserveItem,
  onOpenProfile,
  onToast,
}) => {
  const images =
    listing.image_urls && listing.image_urls.length > 0
      ? listing.image_urls
      : [listing.image_url];
  const [slideIdx, setSlideIdx] = useState(0);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [protectionOpen, setProtectionOpen] = useState(false);
  const [reserveModalOpen, setReserveModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [isReserving, setIsReserving] = useState(false);

  const discountPct = calcDiscountPercent(listing.price_krw, listing.original_price_krw);

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
      }
      onToast('상품 링크가 클립보드에 복사되었습니다.');
    } catch {
      onToast('공유 링크가 복사되었습니다.');
    }
  };

  const handleConfirmReserve = async () => {
    setIsReserving(true);
    try {
      await onReserveItem(listing);
      setReserveModalOpen(false);
    } finally {
      setIsReserving(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#FAFAFC] pb-24 flex flex-col">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100 px-4 h-14 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="w-10 h-10 rounded-full flex items-center justify-center text-slate-800 hover:bg-slate-100"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-[15px] font-bold text-[#18181B]">Item Detail</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleShare}
            aria-label="공유하기"
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100"
          >
            <Share2 className="w-4.5 h-4.5" />
          </button>
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="프로필"
            className="w-8 h-8 rounded-full overflow-hidden border border-[#312783]/20"
          >
            <img
              src={ASSET_IMAGES.studentAvatar}
              alt="내 프로필"
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      </header>

      {/* Image Carousel */}
      <div className="relative aspect-[4/3] bg-slate-900 overflow-hidden">
        <img
          src={images[slideIdx]}
          alt={`${listing.title} ${slideIdx + 1}`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />

        {/* Condition Badge */}
        <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[11px] font-bold text-slate-800 flex items-center gap-1.5 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          {listing.item_condition || '실습 S급 상태'}
        </div>

        {/* Left / Right Controls */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setSlideIdx((prev) => (prev - 1 + images.length) % images.length)}
              aria-label="이전 사진"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 backdrop-blur-xs flex items-center justify-center text-slate-800 shadow-md hover:bg-white"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setSlideIdx((prev) => (prev + 1) % images.length)}
              aria-label="다음 사진"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 backdrop-blur-xs flex items-center justify-center text-slate-800 shadow-md hover:bg-white"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Counter */}
        <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/65 text-white text-[11px] font-bold tabular-nums">
          {slideIdx + 1} / {images.length}
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 pt-3.5 space-y-3.5">
        {/* Seller Card */}
        <div className="rounded-2xl bg-white border border-slate-100 p-3.5 flex items-center justify-between gap-2 shadow-2xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative shrink-0">
              <img
                src={ASSET_IMAGES.studentAvatar}
                alt={listing.seller_name}
                className="w-11 h-11 rounded-full object-cover"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#312783] text-white flex items-center justify-center">
                <CheckCircle2 className="w-3 h-3" />
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#18181B] truncate">
                {listing.seller_name}
              </p>
              <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                <span className="px-2 py-0.5 rounded-full bg-[#EFEFFE] text-[#312783] text-[10px] font-bold">
                  재학생 인증완료 ✓
                </span>
                <span className="text-[10.5px] text-slate-500">번개응답 5분 이내</span>
              </div>
            </div>
          </div>

          <div className="shrink-0 px-3 py-1.5 rounded-2xl bg-[#EFEFFE] text-center">
            <p className="text-[10px] font-bold text-[#312783]">매너학점 A+</p>
            <p className="text-[11px] font-extrabold text-[#18181B] tabular-nums">
              {listing.seller_gpa.toFixed(2)} / 4.5
            </p>
          </div>
        </div>

        {/* Item Detail Main Card */}
        <div className="rounded-3xl bg-white border border-slate-100 p-4 space-y-3.5 shadow-2xs">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold text-[#312783]">
              [{listing.department_tag} · {listing.category}]
            </span>
            <span className="text-slate-400 tabular-nums">
              {formatRelativeTime(listing.created_at)} 등록
            </span>
          </div>

          <h1 className="text-[18px] font-extrabold text-[#18181B] leading-snug">
            {listing.title}
          </h1>

          {/* Price & Discount */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[24px] font-extrabold text-[#18181B] tabular-nums">
              {formatKrw(listing.price_krw)}
            </span>
            {listing.original_price_krw && listing.original_price_krw > listing.price_krw && (
              <span className="text-sm text-slate-400 line-through tabular-nums">
                {formatKrw(listing.original_price_krw)}
              </span>
            )}
            {discountPct && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0EC] text-[#F2542D] text-[11px] font-extrabold tabular-nums">
                {discountPct}% 절약
              </span>
            )}
            {listing.status !== '판매중' && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#312783] text-white text-[11px] font-bold">
                {listing.status}
              </span>
            )}
          </div>

          {/* Hot Interest Alert Box */}
          <div className="rounded-2xl bg-[#FFF3EF] p-3 flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-full bg-[#F2542D] text-white flex items-center justify-center shrink-0 mt-0.5">
              <Zap className="w-3.5 h-3.5 fill-white" />
            </div>
            <div className="text-[11.5px] leading-relaxed text-[#7c2812]">
              <p className="font-bold">
                현재 <span className="text-[#F2542D]">4명</span>의 같은 학과 학우가 이 물품을
                관심있게 보고 있습니다!
              </p>
              <p className="text-[11px] opacity-85">
                인기 교재 및 실습도구는 당일 예약 마감될 수 있습니다.
              </p>
            </div>
          </div>

          {/* 3-Column Spec Card */}
          <div className="grid grid-cols-3 rounded-2xl bg-[#F5F5FC] p-3 text-center divide-x divide-slate-200/70">
            <div className="px-1">
              <p className="text-[10px] text-slate-500 mb-0.5">사용 기간</p>
              <p className="text-xs font-extrabold text-[#18181B]">{listing.usage_period}</p>
            </div>
            <div className="px-1">
              <p className="text-[10px] text-slate-500 mb-0.5">구성품</p>
              <p className="text-xs font-extrabold text-[#18181B] truncate">
                {listing.components_text}
              </p>
            </div>
            <div className="px-1">
              <p className="text-[10px] text-slate-500 mb-0.5">작동 상태</p>
              <p className="text-xs font-extrabold text-emerald-700 truncate">
                {listing.function_status}
              </p>
            </div>
          </div>

          {/* Description */}
          <p className="text-[13px] text-slate-700 leading-relaxed whitespace-pre-line">
            {listing.description}
          </p>

          {/* Meta Footer */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
            <span>
              조회 <strong className="text-slate-700">{listing.views_count}</strong> · 찜{' '}
              <strong className="text-slate-700">{listing.likes_count}</strong> · 채팅{' '}
              <strong className="text-slate-700">{listing.chat_count}</strong>
            </span>
            <button
              type="button"
              onClick={() => setReportModalOpen(true)}
              className="inline-flex items-center gap-1 hover:text-slate-700"
            >
              <Flag className="w-3 h-3" />
              게시글 신고
            </button>
          </div>
        </div>

        {/* Campus Safe Trade Zone Map & Info */}
        <div className="rounded-3xl bg-white border border-slate-100 p-4 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4.5 h-4.5 text-[#312783]" />
              <h2 className="text-sm font-extrabold text-[#18181B]">교내 안심 직거래 존 안내</h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EFEFFE] text-[#312783] text-[10.5px] font-bold">
              인하공전 공식추천
            </span>
          </div>

          {/* Interactive InhaTC Campus Map Visual */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-200/70 bg-[#E5EEF7] h-40">
            <svg
              viewBox="0 0 400 180"
              className="w-full h-full"
              aria-label="인하공업전문대학 캠퍼스 지도"
            >
              <rect width="400" height="180" fill="#E8F1F8" />
              {/* Campus green blocks */}
              <rect x="28" y="20" width="90" height="55" rx="8" fill="#D4EAD9" />
              <rect x="255" y="18" width="120" height="62" rx="8" fill="#D4EAD9" />
              <rect x="140" y="95" width="110" height="60" rx="8" fill="#DCEBD9" />
              {/* Roads */}
              <path
                d="M0 86 L400 86 M130 0 L130 180 M250 0 L250 180"
                stroke="#FFFFFF"
                strokeWidth="8"
              />
              <path
                d="M0 86 L400 86 M130 0 L130 180"
                stroke="#CBD5E1"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              {/* Campus Buildings */}
              <rect x="150" y="24" width="76" height="44" rx="6" fill="#312783" opacity="0.14" />
              <text x="188" y="49" textAnchor="middle" fontSize="10" fontWeight="700" fill="#312783">
                1호관 본관
              </text>
              <rect x="44" y="102" width="72" height="42" rx="6" fill="#312783" opacity="0.16" />
              <text x="80" y="126" textAnchor="middle" fontSize="10" fontWeight="700" fill="#312783">
                학생회관
              </text>
              <rect x="272" y="104" width="96" height="46" rx="8" fill="#312783" />
              <text x="320" y="130" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
                7호관 종합관
              </text>
              {/* Active Zone Pin */}
              <circle cx="320" cy="96" r="10" fill="#F2542D" opacity="0.25" />
              <circle cx="320" cy="96" r="5" fill="#F2542D" stroke="#FFF" strokeWidth="2" />
              <text x="200" y="18" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">
                인천광역시 미추홀구 인하로 100 · 인하공업전문대학
              </text>
            </svg>

            <button
              type="button"
              onClick={() => setMapExpanded(true)}
              className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-white/95 text-[#312783] text-[10.5px] font-bold shadow-sm hover:bg-white"
            >
              지도 확대보기
            </button>
            <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/70 text-white text-[10.5px] font-semibold flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#F2542D]" />
              인하공업전문대학 {listing.campus_zone}
            </div>
          </div>

          {/* 7호관 CCTV 안심존 Card */}
          <div className="rounded-2xl bg-[#F4F3FC] p-3.5 space-y-1">
            <p className="text-xs font-extrabold text-[#18181B] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#312783]" />
              7호관 종합관 1층 로비 안내데스크 앞 (CCTV 안심존)
            </p>
            <p className="text-[11px] text-slate-600 pl-3.5 leading-relaxed">
              경비실 상주 및 24시간 고화질 CCTV 녹화 구역으로 대면거래 시 가장 안전합니다.
            </p>
          </div>

          {/* 비대면 사물함 Card */}
          <div className="rounded-2xl bg-[#F4F3FC] p-3.5 flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-full bg-white text-[#312783] flex items-center justify-center shrink-0">
              <Lock className="w-3.5 h-3.5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-extrabold text-[#18181B]">
                  수업 시간이 안 맞으신가요?
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white text-[#312783] text-[10px] font-bold">
                  비대면 안심
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                학생회관 2층 인하무인사물함에서 비대면 거래가 가능합니다. 예약 확정 시 무료
                비밀번호가 안전하게 발송됩니다.
              </p>
            </div>
          </div>
        </div>

        {/* Protection Accordion */}
        <div className="rounded-2xl bg-white border border-slate-100 overflow-hidden">
          <button
            type="button"
            onClick={() => setProtectionOpen((v) => !v)}
            className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-bold text-slate-800"
          >
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#312783]" />
              인하마켓 거래 보호 안내
            </span>
            {protectionOpen ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </button>
          {protectionOpen && (
            <div className="px-4 pb-4 text-[11.5px] text-slate-600 leading-relaxed border-t border-slate-50 pt-2.5">
              인하공전 마켓의 모든 거래는 웹메일/학생증 인증 학우 간에만 이루어지며, 안전거래 예약
              시 교내 안심존 및 무인 사물함 이용이 무료로 지원됩니다.
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-30 bg-white/95 backdrop-blur-md border-t border-slate-100 px-4 py-3 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => onToggleLike(listing)}
          aria-label="관심 찜하기"
          className="w-12 h-12 rounded-2xl border border-slate-200 flex flex-col items-center justify-center shrink-0 hover:bg-slate-50"
        >
          <Heart
            className={`w-4.5 h-4.5 ${
              isLiked ? 'fill-[#F2542D] text-[#F2542D]' : 'text-slate-600'
            }`}
          />
          <span className="text-[10px] font-bold text-slate-600 tabular-nums">
            {listing.likes_count}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onStartChat(listing)}
          className="h-12 px-4 rounded-2xl bg-[#EFEFFE] text-[#312783] font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-[#e5e3fc] transition-colors shrink-0"
        >
          <MessageSquare className="w-4 h-4" />
          채팅 문의
        </button>

        <button
          type="button"
          onClick={() => setReserveModalOpen(true)}
          disabled={listing.status === '거래완료'}
          className="flex-1 h-12 rounded-2xl bg-[#F2542D] hover:bg-[#e14923] text-white font-bold text-sm flex items-center justify-center gap-1.5 shadow-md shadow-[#F2542D]/25 active:scale-[0.98] transition-all disabled:opacity-50"
        >
          {listing.status === '예약중'
            ? '예약중 상태 확인'
            : listing.status === '거래완료'
            ? '거래 완료됨'
            : '안전거래 예약하기'}
        </button>
      </div>

      {/* Reserve Confirmation Modal */}
      {reserveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-5">
          <div className="w-full max-w-[360px] rounded-3xl bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#FFF0EC] text-[#F2542D] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">안전거래 예약 확정</h3>
                <p className="text-[11px] text-slate-500">교내 안심 직거래 예약으로 전환합니다</p>
              </div>
            </div>
            <div className="rounded-2xl bg-[#F7F7FC] p-3.5 text-xs space-y-1">
              <p className="font-bold text-slate-900">{listing.title}</p>
              <p className="text-[#312783] font-extrabold tabular-nums">
                {formatKrw(listing.price_krw)}
              </p>
              <p className="text-slate-500">희망 장소: {listing.campus_zone}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setReserveModalOpen(false)}
                className="flex-1 h-11 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleConfirmReserve}
                disabled={isReserving}
                className="flex-1 h-11 rounded-xl bg-[#F2542D] text-white text-xs font-bold"
              >
                {isReserving ? '처리 중...' : '예약 확정하기'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Expanded Map Modal */}
      {mapExpanded && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-5">
          <div className="w-full max-w-[390px] rounded-3xl bg-white p-4 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">
                인하공전 캠퍼스 안심존 지도
              </h3>
              <button
                type="button"
                onClick={() => setMapExpanded(false)}
                className="px-3 py-1 rounded-full bg-slate-100 text-xs font-bold text-slate-600"
              >
                닫기
              </button>
            </div>
            <div className="rounded-2xl bg-[#E8F1F8] p-4 space-y-2 text-xs">
              <p className="font-bold text-[#312783]">📍 추천 안심 직거래 스팟</p>
              <ul className="space-y-1.5 text-slate-700">
                <li>• 7호관 종합관 1층 로비 안내데스크 앞 (24시간 CCTV)</li>
                <li>• 학생회관 2층 무인 안심사물함 구역</li>
                <li>• 도서관 앞 정자 (주간 유동인구 최다)</li>
                <li>• 1호관 본관 앞 중앙광장</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {reportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-5">
          <div className="w-full max-w-[340px] rounded-3xl bg-white p-5 shadow-2xl space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">게시글 신고</h3>
            <p className="text-xs text-slate-600">
              허위 매물이나 비매너 행위가 의심되면 총학생회 마켓 관리팀이 즉시 검토합니다.
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="flex-1 h-10 rounded-xl bg-slate-100 text-xs font-bold text-slate-700"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => {
                  setReportModalOpen(false);
                  onToast('신고가 정상 접수되었습니다.');
                }}
                className="flex-1 h-10 rounded-xl bg-[#312783] text-xs font-bold text-white"
              >
                신고 접수
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

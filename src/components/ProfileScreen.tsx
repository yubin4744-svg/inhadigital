import React, { useState } from 'react';
import {
  Award,
  Bell,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Heart,
  HelpCircle,
  MapPin,
  Plus,
  QrCode,
  Settings,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { ASSET_IMAGES } from '../data/seedData';
import { buildQrMatrix, formatKrwWon, formatRelativeTime } from '../lib/format';
import { ComplimentKeyword, Listing, StudentVerification } from '../types/market';

interface ProfileScreenProps {
  verification: StudentVerification;
  listings: Listing[];
  likedIds: string[];
  compliments: ComplimentKeyword[];
  onIncrementCompliment: (keyword: ComplimentKeyword) => Promise<void>;
  onAddCompliment: (emoji: string, keyword: string) => Promise<void>;
  onUpdateListingStatus: (listing: Listing, nextStatus: string) => Promise<void>;
  onSelectItem: (listing: Listing) => void;
  onOpenOnboarding: () => void;
  onToast: (msg: string) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  verification,
  listings,
  likedIds,
  compliments,
  onIncrementCompliment,
  onAddCompliment,
  onUpdateListingStatus,
  onSelectItem,
  onOpenOnboarding,
  onToast,
}) => {
  const [subTab, setSubTab] = useState<'sales' | 'purchases' | 'likes'>('sales');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [addComplimentOpen, setAddComplimentOpen] = useState(false);
  const [newComplimentText, setNewComplimentText] = useState('');

  const mySales = listings.filter(
    (l) => l.seller_name === verification.student_name || l.seller_name.includes('김인하')
  );
  const myPurchases = listings.filter(
    (l) => l.status === '예약중' || l.status === '거래완료'
  );
  const myLikes = listings.filter((l) => likedIds.includes(l.id));

  const totalCompliments = compliments.reduce((sum, c) => sum + c.count, 0);
  const qrMatrix = buildQrMatrix(
    `${verification.student_id}-${verification.student_name}-${verification.valid_semester}`
  );

  // Circular SVG gauge calculation
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const rate = Math.min(100, Math.max(0, verification.manner_rate));
  const strokeOffset = circumference * (1 - rate / 100);

  return (
    <div className="flex-1 bg-[#FAFAFC] pb-24">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100 px-4 h-14 flex items-center justify-between">
        <h1 className="text-[17px] font-extrabold text-[#18181B]">Student Profile</h1>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="설정"
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100"
          >
            <Settings className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onOpenOnboarding}
            aria-label="재학생 인증 화면 열기"
            className="w-9 h-9 rounded-full bg-[#312783] text-white flex items-center justify-center"
          >
            <UserCheck className="w-4.5 h-4.5" />
          </button>
        </div>
      </header>

      <div className="px-4 pt-3.5 space-y-4">
        {/* Status Indicator Row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <span className="w-2 h-2 rounded-full bg-[#F2542D]" />
            인하공전 학생 인증 활성 상태
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToast('새로운 거래 알림이 없습니다.')}
              aria-label="알림"
              className="w-9 h-9 rounded-full bg-white border border-slate-100 flex items-center justify-center text-slate-700 shadow-2xs"
            >
              <Bell className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setQrModalOpen(true)}
              aria-label="QR 인증 확인"
              className="w-9 h-9 rounded-full bg-white border border-slate-100 flex items-center justify-center text-[#312783] shadow-2xs"
            >
              <QrCode className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Verified Student ID Card */}
        <div className="rounded-3xl bg-gradient-to-br from-[#2B2276] via-[#312783] to-[#4A3DB8] p-5 text-white shadow-lg shadow-[#312783]/25 relative overflow-hidden">
          <GraduationCap className="absolute right-4 top-4 w-8 h-8 text-white/15" />

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[10.5px] font-bold mb-4">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
            인하공업전문대학 총학생회 공인 인증 학우
          </div>

          <div className="flex items-center gap-3.5 mb-4">
            <div className="relative shrink-0">
              <img
                src={ASSET_IMAGES.studentAvatar}
                alt={verification.student_name}
                className="w-15 h-15 rounded-full object-cover ring-2 ring-white/40"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-emerald-400 text-[#18181B] flex items-center justify-center">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-extrabold">{verification.student_name} 학우</h2>
                <span className="px-2 py-0.5 rounded-full bg-white/20 text-[11px] font-bold tabular-nums">
                  {verification.student_id.slice(2, 4)}학번
                </span>
              </div>
              <p className="text-xs text-white/90 mt-0.5">
                {verification.department} ({verification.grade_status})
              </p>
              <p className="text-[11px] text-white/75 mt-1 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                인증 유효기간: <strong className="text-white">{verification.valid_semester}</strong>
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-white/15 flex items-center justify-between">
            <span className="text-[11px] text-white/85 flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-4 h-4 text-white/75" />
              캠퍼스 안심 직거래 패스
            </span>
            <button
              type="button"
              onClick={() => setQrModalOpen(true)}
              className="px-3.5 py-1.5 rounded-full bg-white text-[#312783] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm hover:bg-slate-50"
            >
              <QrCode className="w-3.5 h-3.5" />
              QR인증 확인
            </button>
          </div>
        </div>

        {/* Manner GPA Card */}
        <section className="rounded-3xl bg-white border border-slate-100 p-4 space-y-3.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold text-[#18181B] inline-flex items-center gap-1.5">
              매너학점 신뢰지수
              <HelpCircle className="w-4 h-4 text-slate-400" />
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#EFEFFE] text-[#312783] text-[11px] font-bold inline-flex items-center gap-1">
              <Award className="w-3 h-3" />
              최우수 등급
            </span>
          </div>

          <div className="rounded-2xl bg-[#F5F5FC] p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] text-slate-500 font-semibold">학우 누적 평점</p>
              <div className="flex items-baseline gap-1.5 mt-0.5 tabular-nums">
                <span className="text-2xl font-extrabold text-[#312783]">A+</span>
                <span className="text-2xl font-extrabold text-[#18181B]">
                  {verification.manner_gpa.toFixed(2)}
                </span>
                <span className="text-xs text-slate-400">/ 4.5</span>
              </div>
              <p className="text-[11px] font-bold text-[#F2542D] mt-1">
                상위 2% 모범 거래 학우예요 🎓
              </p>
            </div>

            {/* Circular Gauge */}
            <div className="relative w-21 h-21 flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  fill="none"
                  stroke="#E2E0F5"
                  strokeWidth="7"
                />
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  fill="none"
                  stroke="#312783"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                />
                <circle cx="40" cy="6" r="3.5" fill="#F2542D" />
              </svg>
              <div className="absolute text-center tabular-nums">
                <p className="text-xs font-extrabold text-[#18181B]">{verification.manner_rate}%</p>
                <p className="text-[9.5px] text-slate-500">신뢰율</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-[#F8F8FC] p-2.5">
              <p className="text-[10.5px] text-slate-500">거래 성공</p>
              <p className="text-base font-extrabold text-[#18181B] tabular-nums mt-0.5">
                {verification.trade_count}회
              </p>
              <p className="text-[10px] text-slate-400">캠퍼스 직거래</p>
            </div>
            <div className="rounded-2xl bg-[#F8F8FC] p-2.5">
              <p className="text-[10.5px] text-slate-500">시간 약속 준수</p>
              <p className="text-base font-extrabold text-[#F2542D] tabular-nums mt-0.5">
                {verification.punctuality_rate}%
              </p>
              <p className="text-[10px] text-slate-400">지각 0회</p>
            </div>
            <div className="rounded-2xl bg-[#F8F8FC] p-2.5">
              <p className="text-[10.5px] text-slate-500">응답 속도</p>
              <p className="text-base font-extrabold text-[#18181B] mt-0.5">
                {verification.response_time}
              </p>
              <p className="text-[10px] text-[#312783] font-bold">칼답 보장</p>
            </div>
          </div>
        </section>

        {/* Compliment Keywords */}
        <section className="rounded-3xl bg-white border border-slate-100 p-4 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#18181B]">학우들이 남긴 칭찬 키워드</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500 tabular-nums">
                총 <strong className="text-slate-900">{totalCompliments}</strong>개
              </span>
              <button
                type="button"
                onClick={() => setAddComplimentOpen(true)}
                className="px-2 py-1 rounded-lg bg-[#EFEFFE] text-[#312783] text-[10.5px] font-bold inline-flex items-center gap-0.5"
              >
                <Plus className="w-3 h-3" />
                칭찬하기
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {compliments.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onIncrementCompliment(c)}
                className={`w-full px-3.5 py-2.5 rounded-full flex items-center justify-between text-xs font-bold transition-transform active:scale-[0.98] ${
                  idx % 3 === 0
                    ? 'bg-[#FFF2EE] text-[#662413]'
                    : idx % 3 === 1
                    ? 'bg-[#EFEFFE] text-[#28206E]'
                    : 'bg-[#F5F5F9] text-slate-700'
                }`}
              >
                <span>
                  {c.emoji} {c.keyword}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold tabular-nums ${
                    idx % 3 === 0
                      ? 'bg-[#F2542D] text-white'
                      : idx % 3 === 1
                      ? 'bg-[#312783] text-white'
                      : 'bg-white text-slate-800'
                  }`}
                >
                  {c.count}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Sub Tabs: 판매 내역 / 구매 내역 / 찜한 물품 */}
        <div className="grid grid-cols-3 p-1 rounded-full bg-white border border-slate-100 shadow-2xs">
          <button
            type="button"
            onClick={() => setSubTab('sales')}
            className={`h-10 rounded-full text-xs font-bold transition-all tabular-nums ${
              subTab === 'sales' ? 'bg-[#312783] text-white shadow-xs' : 'text-slate-500'
            }`}
          >
            판매 내역 ({mySales.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('purchases')}
            className={`h-10 rounded-full text-xs font-bold transition-all tabular-nums ${
              subTab === 'purchases' ? 'bg-[#312783] text-white shadow-xs' : 'text-slate-500'
            }`}
          >
            구매 내역 ({myPurchases.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('likes')}
            className={`h-10 rounded-full text-xs font-bold transition-all tabular-nums ${
              subTab === 'likes' ? 'bg-[#312783] text-white shadow-xs' : 'text-slate-500'
            }`}
          >
            찜한 물품 ({myLikes.length})
          </button>
        </div>

        {/* Sub Tab Content */}
        {subTab === 'sales' && (
          <div className="space-y-3">
            {mySales.map((item) => (
              <div
                key={item.id}
                className="rounded-3xl bg-white border border-slate-100 p-3.5 space-y-3 shadow-2xs"
              >
                <div
                  onClick={() => onSelectItem(item)}
                  className="flex items-start gap-3 cursor-pointer"
                >
                  <div className="relative w-22 h-22 rounded-2xl overflow-hidden bg-slate-100 shrink-0">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className={`absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.status === '거래완료'
                          ? 'bg-slate-800 text-white'
                          : item.status === '예약중'
                          ? 'bg-[#F2542D] text-white'
                          : 'bg-[#115E34] text-white'
                      }`}
                    >
                      {item.status === '판매중' ? '거래중' : item.status}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] text-slate-400">
                      {item.department_tag} • {formatRelativeTime(item.created_at)}
                    </p>
                    <h4 className="text-sm font-extrabold text-[#18181B] leading-snug line-clamp-2 mt-0.5">
                      {item.title}
                    </h4>
                    <p className="text-base font-extrabold text-[#18181B] tabular-nums mt-1">
                      {formatKrwWon(item.price_krw)}
                    </p>
                    <p className="text-[11px] text-[#312783] font-semibold flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" />
                      {item.campus_zone}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateListingStatus(
                        item,
                        item.status === '예약중' ? '판매중' : '예약중'
                      )
                    }
                    className="h-10 rounded-full bg-[#EFEFFE] text-[#312783] text-xs font-bold hover:bg-[#e3e2fc]"
                  >
                    {item.status === '예약중' ? '판매중으로 변경' : '예약중 상태 변경'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateListingStatus(item, '거래완료')}
                    disabled={item.status === '거래완료'}
                    className="h-10 rounded-full bg-[#F2542D] text-white text-xs font-bold flex items-center justify-center gap-1 hover:bg-[#e14923] disabled:opacity-45"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {item.status === '거래완료' ? '거래완료 됨' : '거래완료로 변경'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {subTab === 'purchases' && (
          <div className="space-y-2.5">
            {myPurchases.length === 0 ? (
              <div className="rounded-3xl bg-white p-8 text-center text-xs text-slate-400">
                진행 중인 구매 내역이 없습니다.
              </div>
            ) : (
              myPurchases.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className="rounded-2xl bg-white border border-slate-100 p-3 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{item.title}</p>
                      <p className="text-xs font-extrabold text-[#312783] tabular-nums mt-0.5">
                        {formatKrwWon(item.price_krw)} · {item.campus_zone}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#F4F4FA] text-slate-600 text-[11px] font-bold shrink-0">
                    {item.status}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {subTab === 'likes' && (
          <div className="space-y-2.5">
            {myLikes.length === 0 ? (
              <div className="rounded-3xl bg-white p-8 text-center text-xs text-slate-400">
                찜한 물품이 아직 없습니다. 홈 피드에서 하트를 눌러보세요.
              </div>
            ) : (
              myLikes.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className="rounded-2xl bg-white border border-slate-100 p-3 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{item.title}</p>
                      <p className="text-xs font-extrabold text-[#18181B] tabular-nums mt-0.5">
                        {formatKrwWon(item.price_krw)}
                      </p>
                    </div>
                  </div>
                  <Heart className="w-4.5 h-4.5 fill-[#F2542D] text-[#F2542D] shrink-0" />
                </div>
              ))
            )}
          </div>
        )}

        {/* Verification Policy Footer */}
        <div className="rounded-3xl bg-[#F3F2FC] p-4 flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-white text-[#312783] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4.5 h-4.5" />
          </div>
          <div className="text-[11px] text-slate-600 leading-relaxed">
            <p className="font-extrabold text-[#18181B] mb-0.5">
              인하공전 학생증 신뢰 인증 제도 안내
            </p>
            교내 웹메일(@itc.ac.kr) 및 학생증 인증을 완료한 학우만 거래에 참여하여 비매너 사기
            행위를 철저히 예방합니다.
          </div>
        </div>
      </div>

      {/* QR Pass Modal */}
      {qrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-5">
          <div className="w-full max-w-[340px] rounded-3xl bg-white p-5 shadow-2xl text-center space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#312783]">
                캠퍼스 직거래 안심 패스
              </span>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 rounded-2xl bg-[#F8F8FD] border border-slate-100 inline-block">
              <div
                className="grid gap-[2px] bg-white p-2 rounded-xl"
                style={{ gridTemplateColumns: `repeat(${qrMatrix.length}, 8px)` }}
              >
                {qrMatrix.flatMap((row, rIdx) =>
                  row.map((on, cIdx) => (
                    <span
                      key={`${rIdx}-${cIdx}`}
                      className={`w-2 h-2 rounded-[1px] ${on ? 'bg-[#312783]' : 'bg-white'}`}
                    />
                  ))
                )}
              </div>
            </div>
            <div className="space-y-0.5">
              <p className="text-sm font-extrabold text-slate-900">
                {verification.student_name} · {verification.department}
              </p>
              <p className="text-xs text-slate-500 tabular-nums">
                학번 {verification.student_id} · {verification.valid_semester}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="w-full h-11 rounded-xl bg-[#EFEFFE] text-[#312783] text-xs font-bold"
            >
              재학생 인증 정보 수정 / 재인증
            </button>
          </div>
        </div>
      )}

      {/* Add Compliment Modal */}
      {addComplimentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-5">
          <div className="w-full max-w-[340px] rounded-3xl bg-white p-5 shadow-2xl space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">학우 칭찬 키워드 남기기</h3>
            <input
              type="text"
              value={newComplimentText}
              onChange={(e) => setNewComplimentText(e.target.value)}
              placeholder="예: 설명한 그대로 상태가 정말 좋아요"
              className="w-full h-11 px-3 rounded-xl bg-[#F5F5FC] border border-slate-200 text-xs font-medium outline-none focus:border-[#312783]"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAddComplimentOpen(false)}
                className="flex-1 h-10 rounded-xl bg-slate-100 text-xs font-bold text-slate-700"
              >
                취소
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!newComplimentText.trim()) return;
                  await onAddCompliment('🌟', newComplimentText.trim());
                  setNewComplimentText('');
                  setAddComplimentOpen(false);
                }}
                className="flex-1 h-10 rounded-xl bg-[#312783] text-xs font-bold text-white"
              >
                등록하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-5">
          <div className="w-full max-w-[340px] rounded-3xl bg-white p-5 shadow-2xl space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">마이캠퍼스 설정</h3>
            <div className="space-y-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  onOpenOnboarding();
                }}
                className="w-full p-3 rounded-xl bg-[#F5F5FC] text-left font-bold text-[#312783]"
              >
                재학생 웹메일 / 학생증 재인증하기
              </button>
              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  onToast('공강 시간표 자동 매칭 알림이 켜져 있습니다.');
                }}
                className="w-full p-3 rounded-xl bg-slate-50 text-left font-semibold text-slate-700"
              >
                공강 매칭 푸시 알림 설정 (활성)
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="w-full h-10 rounded-xl bg-slate-900 text-white text-xs font-bold"
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

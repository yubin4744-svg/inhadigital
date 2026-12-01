import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  Bell,
  Calendar,
  Camera,
  CheckCircle2,
  Handshake,
  ImagePlus,
  Lightbulb,
  Lock,
  MapPin,
  MoreVertical,
  Phone,
  Plus,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { ASSET_IMAGES } from '../data/seedData';
import { formatChatTime, formatKrw } from '../lib/format';
import { uploadItemImage } from '../lib/supabase';
import { ChatMessage, Listing } from '../types/market';
import { CameraCaptureModal } from './CameraCaptureModal';

interface ChatSchedulerScreenProps {
  activeListing: Listing;
  listings: Listing[];
  messages: ChatMessage[];
  buyerName: string;
  onSelectListing: (listing: Listing) => void;
  onSendMessage: (
    payload: Omit<ChatMessage, 'id' | 'created_at'>
  ) => Promise<void>;
  onBack: () => void;
  onOpenProfile: () => void;
  onToast: (msg: string) => void;
}

const WEEK_SLOTS = [
  { day: '월', date: '21', label: '수업', match: false, time: '10:00' },
  { day: '화', date: '22', label: '30분', match: false, time: '12:00' },
  { day: '수', date: '23', label: '실습', match: false, time: '15:00' },
  { day: '목', date: '24', label: '공강 90m', match: true, time: '13:30' },
  { day: '금', date: '25', label: '수업', match: false, time: '16:00' },
];

export const ChatSchedulerScreen: React.FC<ChatSchedulerScreenProps> = ({
  activeListing,
  listings,
  messages,
  buyerName,
  onSelectListing,
  onSendMessage,
  onBack,
  onOpenProfile,
  onToast,
}) => {
  const [inputText, setInputText] = useState('');
  const [selectedSlotDay, setSelectedSlotDay] = useState('목');
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [lockerModalOpen, setLockerModalOpen] = useState(false);
  const [lockerCode, setLockerCode] = useState<{ box: string; pin: string } | null>(null);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [roomSwitcherOpen, setRoomSwitcherOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  const roomMessages = messages.filter((m) => m.listing_id === activeListing.id);
  const currentSlot = WEEK_SLOTS.find((s) => s.day === selectedSlotDay) || WEEK_SLOTS[3];

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [roomMessages.length]);

  const handleSendText = async () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    setInputText('');
    await onSendMessage({
      listing_id: activeListing.id,
      sender_name: buyerName,
      sender_role: 'buyer',
      message_text: trimmed,
      image_attachment_url: null,
      scheduled_time: null,
      scheduled_location: null,
      is_confirmed: false,
    });
  };

  const handleConfirmSchedule = async () => {
    const scheduledLabel = `${currentSlot.day}요일 ${currentSlot.time}`;
    const zoneLabel = activeListing.campus_zone || '7호관 1층 로비 안심존';
    await onSendMessage({
      listing_id: activeListing.id,
      sender_name: '시스템',
      sender_role: 'system',
      message_text: `${scheduledLabel} · ${zoneLabel} 직거래 약속이 시스템에 등록되었습니다. 거래 완료 후 매너평가가 활성화됩니다.`,
      image_attachment_url: null,
      scheduled_time: scheduledLabel,
      scheduled_location: zoneLabel,
      is_confirmed: true,
    });
    onToast(`${scheduledLabel} 직거래 약속이 확정되었습니다.`);
  };

  const handleQuickProposal = async (proposalText: string) => {
    await onSendMessage({
      listing_id: activeListing.id,
      sender_name: buyerName,
      sender_role: 'buyer',
      message_text: `${proposalText} 직거래 가능하신가요?`,
      image_attachment_url: null,
      scheduled_time: null,
      scheduled_location: null,
      is_confirmed: false,
    });
  };

  const handleImageAttachment = async (blob: Blob) => {
    onToast('사진을 전송하고 있습니다...');
    const { url } = await uploadItemImage(blob, 'chat');
    await onSendMessage({
      listing_id: activeListing.id,
      sender_name: buyerName,
      sender_role: 'buyer',
      message_text: '사진을 보냈습니다.',
      image_attachment_url: url,
      scheduled_time: null,
      scheduled_location: null,
      is_confirmed: false,
    });
  };

  const generateLockerNumber = async () => {
    const box = `2호관 1층 #B-${Math.floor(10 + Math.random() * 80)}`;
    const pin = String(Math.floor(100000 + Math.random() * 900000));
    setLockerCode({ box, pin });
    setLockerModalOpen(true);
    await onSendMessage({
      listing_id: activeListing.id,
      sender_name: '시스템',
      sender_role: 'system',
      message_text: `무인 안심택배함(${box})이 발급되었습니다. 비대면 보관 완료 시 개방 비밀번호가 전송됩니다.`,
      image_attachment_url: null,
      scheduled_time: '비대면 상시',
      scheduled_location: box,
      is_confirmed: true,
    });
  };

  return (
    <div className="min-h-dvh bg-[#F6F6FA] pb-40 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-100 px-4 h-14 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="w-10 h-10 rounded-full flex items-center justify-center text-slate-800 hover:bg-slate-100"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => setRoomSwitcherOpen((v) => !v)}
          className="text-[15px] font-bold text-[#18181B] flex items-center gap-1"
        >
          Chat Scheduler
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#EFEFFE] text-[#312783]">
            전환
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenProfile}
          aria-label="프로필"
          className="w-9 h-9 rounded-full bg-[#312783] text-white flex items-center justify-center"
        >
          <UserCheck className="w-4.5 h-4.5" />
        </button>
      </header>

      {/* Optional Room Switcher */}
      {roomSwitcherOpen && (
        <div className="bg-white border-b border-slate-100 px-4 py-2.5 space-y-1.5 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400">대화 중인 물품 선택</p>
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {listings.slice(0, 6).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectListing(item);
                  setRoomSwitcherOpen(false);
                }}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-bold border ${
                  item.id === activeListing.id
                    ? 'bg-[#312783] text-white border-[#312783]'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                {item.title.slice(0, 14)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Seller Profile Bar */}
      <div className="bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative shrink-0">
            <img
              src={ASSET_IMAGES.studentAvatar}
              alt={activeListing.seller_name}
              className="w-11 h-11 rounded-full object-cover"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
              <CheckCircle2 className="w-3 h-3" />
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-sm font-extrabold text-[#18181B] truncate">
                {activeListing.seller_name}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#EFEFFE] text-[#312783] text-[10px] font-bold tabular-nums">
                ★ 매너학점 A ({activeListing.seller_gpa.toFixed(2)})
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              인하공전 학생증 인증 완료 · 응답 빠름
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onToast('안심번호 교내 통화 연결은 예약 확정 후 지원됩니다.')}
            aria-label="안심 통화"
            className="w-9 h-9 rounded-full bg-[#F5F5FA] text-[#312783] flex items-center justify-center"
          >
            <Phone className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setRoomSwitcherOpen((v) => !v)}
            aria-label="대화방 옵션"
            className="w-9 h-9 rounded-full text-slate-500 flex items-center justify-center"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Item Mini Card */}
      <div className="bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0">
            <img
              src={activeListing.image_url}
              alt={activeListing.title}
              className="w-full h-full object-cover"
            />
            <span className="absolute top-0.5 left-0.5 px-1 py-0.5 rounded bg-[#F2542D] text-white text-[9px] font-bold">
              전공
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="px-1.5 py-0.5 rounded bg-[#FFF0EC] text-[#F2542D] text-[10px] font-bold shrink-0">
                {activeListing.status}
              </span>
              <p className="text-xs font-bold text-[#18181B] truncate">{activeListing.title}</p>
            </div>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-sm font-extrabold text-[#18181B] tabular-nums">
                {formatKrw(activeListing.price_krw)}
              </span>
              {activeListing.original_price_krw && (
                <span className="text-[11px] text-slate-400 line-through tabular-nums">
                  정가 {activeListing.original_price_krw.toLocaleString('ko-KR')}원
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setTransferModalOpen(true)}
          className="shrink-0 h-9 px-3 rounded-full bg-[#312783] text-white text-[11px] font-bold flex items-center gap-1 hover:bg-[#271f6b]"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          안전 송금요청
        </button>
      </div>

      {/* Quick Recommended Chips */}
      <div className="bg-white border-b border-slate-100 px-4 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-[#312783]">
          <Lightbulb className="w-3.5 h-3.5" />
          학우 추천:
        </span>
        <button
          type="button"
          onClick={() => handleQuickProposal('화 12:00 도서관 앞')}
          className="shrink-0 px-2.5 py-1 rounded-full bg-[#F4F4FA] hover:bg-[#EAE8FA] text-[11px] font-bold text-slate-700"
        >
          화 12:00 <span className="font-normal text-slate-500">도서관 앞</span>
        </button>
        <button
          type="button"
          onClick={() => handleQuickProposal('수 15:00 7호관 카페')}
          className="shrink-0 px-2.5 py-1 rounded-full bg-[#F4F4FA] hover:bg-[#EAE8FA] text-[11px] font-bold text-slate-700"
        >
          수 15:00 <span className="font-normal text-slate-500">7호관 카페</span>
        </button>
      </div>

      {/* Chat & Timetable Content */}
      <div className="px-4 pt-4 space-y-4 flex-1">
        <div className="text-center">
          <span className="px-3 py-1 rounded-full bg-white text-[11px] font-bold text-slate-500 shadow-2xs">
            2024년 10월 24일 목요일
          </span>
        </div>

        {/* First Seller Message */}
        {roomMessages.slice(0, 1).map((msg) => (
          <div key={msg.id} className="flex items-end gap-2">
            <img
              src={ASSET_IMAGES.studentAvatar}
              alt={msg.sender_name}
              className="w-8 h-8 rounded-full object-cover shrink-0"
            />
            <div className="max-w-[75%] space-y-1">
              <p className="text-[10.5px] font-semibold text-slate-500">{msg.sender_name}</p>
              <div className="rounded-2xl rounded-tl-xs bg-white p-3.5 text-xs text-slate-800 leading-relaxed shadow-2xs">
                {msg.message_text}
              </div>
            </div>
            <span className="text-[10px] text-slate-400 tabular-nums shrink-0">
              {formatChatTime(msg.created_at)}
            </span>
          </div>
        ))}

        {/* Embedded Timetable Free-Time Matching Card */}
        <div className="rounded-3xl bg-white p-4 shadow-sm border border-slate-100 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-[#EFEFFE] text-[#312783] flex items-center justify-center shrink-0">
                <Calendar className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-xs font-extrabold text-[#18181B]">
                  인하공전 시간표 연동 공강 매칭
                </h3>
                <p className="text-[10.5px] text-slate-500">
                  에브리타임 & 학사일정 자동 중첩 분석
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#155E3A] text-white text-[10px] font-bold tabular-nums shrink-0">
              • 90분 일치
            </span>
          </div>

          {/* Mon-Fri Timetable Grid */}
          <div className="grid grid-cols-5 gap-1.5 text-center">
            {WEEK_SLOTS.map((slot) => {
              const isSelected = selectedSlotDay === slot.day;
              return (
                <button
                  key={slot.day}
                  type="button"
                  onClick={() => setSelectedSlotDay(slot.day)}
                  className="flex flex-col items-center gap-1.5"
                >
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      isSelected ? 'bg-[#EFEFFE] text-[#312783]' : 'text-slate-500'
                    }`}
                  >
                    {slot.day} <span className="tabular-nums">({slot.date})</span>
                  </span>
                  <div
                    className={`w-full h-24 rounded-2xl p-1.5 flex flex-col items-center justify-center text-[10.5px] font-bold transition-all ${
                      slot.match || isSelected
                        ? 'bg-[#D6F5E3] text-[#115E34] ring-2 ring-emerald-500/40'
                        : 'bg-[#F4F5FA] text-slate-500'
                    }`}
                  >
                    {(slot.match || isSelected) && (
                      <Handshake className="w-3.5 h-3.5 mb-1 text-emerald-700" />
                    )}
                    <span>{slot.label}</span>
                    {(slot.match || isSelected) && (
                      <span className="text-[9.5px] font-extrabold mt-0.5 tabular-nums">
                        {slot.time}~
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Recommended Location */}
          <div className="rounded-2xl bg-[#F5F5FC] p-3 flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-[#F2542D] shrink-0" />
            <div className="text-[11px]">
              <p className="font-bold text-slate-800">
                추천 장소: {activeListing.campus_zone || '7호관 1층 로비 안심존'}
              </p>
              <p className="text-slate-500">CCTV 녹화 구역 · 학과 사무실 바로 앞</p>
            </div>
          </div>

          {/* Coral Schedule Button */}
          <button
            type="button"
            onClick={handleConfirmSchedule}
            className="w-full h-12 rounded-2xl bg-[#F2542D] hover:bg-[#e14923] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-[#F2542D]/25 active:scale-[0.98] transition-all"
          >
            <Calendar className="w-4 h-4" />
            이 시간({currentSlot.time})으로 직거래 약속 잡기
          </button>
        </div>

        {/* Remaining Messages */}
        {roomMessages.slice(1).map((msg) => {
          if (msg.sender_role === 'system') {
            return (
              <div
                key={msg.id}
                className="rounded-3xl bg-[#ECEBFA] p-4 flex items-start gap-2.5 border border-[#312783]/10"
              >
                <div className="w-8 h-8 rounded-full bg-white text-[#312783] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-extrabold text-[#312783]">
                      🔒 캠퍼스 안심거래 약속 확정
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#D6F5E3] text-[#115E34] text-[10px] font-bold">
                      상호 수락
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{msg.message_text}</p>
                  <div className="flex items-center gap-3 pt-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => onToast('직거래 약속 15분 전 푸시 알림이 설정되어 있습니다.')}
                      className="text-[#312783] inline-flex items-center gap-1"
                    >
                      <Bell className="w-3 h-3" />
                      알림 설정됨
                    </button>
                    <button
                      type="button"
                      onClick={() => onToast('상단 시간표에서 다른 시간대를 선택해 재요청할 수 있어요.')}
                      className="text-slate-500 inline-flex items-center gap-1"
                    >
                      <Calendar className="w-3 h-3" />
                      변경 요청
                    </button>
                  </div>
                </div>
              </div>
            );
          }

          if (msg.sender_role === 'buyer') {
            return (
              <div key={msg.id} className="flex items-end justify-end gap-2">
                <div className="text-right text-[10px] text-slate-400 tabular-nums shrink-0">
                  <p className="text-[#F2542D] font-bold">1</p>
                  <span>{formatChatTime(msg.created_at)}</span>
                </div>
                <div className="max-w-[72%] rounded-2xl rounded-br-xs bg-[#312783] text-white p-3.5 text-xs leading-relaxed shadow-sm space-y-2">
                  {msg.image_attachment_url && (
                    <img
                      src={msg.image_attachment_url}
                      alt="첨부 이미지"
                      className="rounded-xl w-full max-h-48 object-cover"
                    />
                  )}
                  <p>{msg.message_text}</p>
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex items-end gap-2">
              <img
                src={ASSET_IMAGES.studentAvatar}
                alt={msg.sender_name}
                className="w-8 h-8 rounded-full object-cover shrink-0"
              />
              <div className="max-w-[75%] rounded-2xl rounded-tl-xs bg-white p-3.5 text-xs text-slate-800 leading-relaxed shadow-2xs space-y-2">
                {msg.image_attachment_url && (
                  <img
                    src={msg.image_attachment_url}
                    alt="첨부 이미지"
                    className="rounded-xl w-full max-h-48 object-cover"
                  />
                )}
                <p>{msg.message_text}</p>
              </div>
              <span className="text-[10px] text-slate-400 tabular-nums shrink-0">
                {formatChatTime(msg.created_at)}
              </span>
            </div>
          );
        })}

        {/* Unmanned Locker Support Card */}
        <div className="rounded-2xl bg-white p-3.5 border border-slate-100 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#EFEFFE] text-[#312783] flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#18181B]">
                인하 무인 안심택배함 보관도 지원됩니다
              </p>
              <p className="text-[10.5px] text-slate-500">
                시간이 어긋나면 2호관 1층 보관함을 이용해 보세요.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={generateLockerNumber}
            className="shrink-0 h-9 px-3 rounded-xl bg-[#EFEFFE] text-[#312783] text-[11px] font-bold hover:bg-[#e3e2fc]"
          >
            함 번호 발급
          </button>
        </div>

        <div ref={feedEndRef} />
      </div>

      {/* Hidden Chat Image Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleImageAttachment(f);
          e.target.value = '';
        }}
      />

      {/* Sticky Chat Input Bar (above Bottom Nav) */}
      <div className="fixed bottom-16 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-30 bg-white/95 backdrop-blur-md border-t border-slate-100 px-3 py-2.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setAttachMenuOpen((v) => !v)}
          aria-label="사진 또는 파일 첨부"
          className="w-10 h-10 rounded-full bg-[#F4F4FA] text-slate-700 flex items-center justify-center shrink-0 hover:bg-[#EAE8FA]"
        >
          <Plus className="w-5 h-5" />
        </button>

        <div className="flex-1 h-10 rounded-full bg-[#F4F4FA] px-3.5 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendText();
            }}
            placeholder="메시지를 입력하세요..."
            className="flex-1 bg-transparent text-xs font-medium text-slate-900 outline-none"
          />
          <button
            type="button"
            onClick={handleConfirmSchedule}
            aria-label="약속 시간 빠르게 잡기"
            className="text-slate-500 hover:text-[#312783]"
          >
            <Calendar className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleSendText}
          aria-label="메시지 전송"
          className="w-10 h-10 rounded-full bg-[#312783] text-white flex items-center justify-center shrink-0 hover:bg-[#271f6b]"
        >
          <ArrowUp className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Attachment Quick Menu */}
      {attachMenuOpen && (
        <div className="fixed bottom-32 left-1/2 -translate-x-1/2 w-full max-w-[440px] px-4 z-40">
          <div className="rounded-2xl bg-white shadow-xl border border-slate-100 p-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setAttachMenuOpen(false);
                setCameraModalOpen(true);
              }}
              className="h-11 rounded-xl bg-[#312783] text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Camera className="w-4 h-4" />
              카메라 촬영 전송
            </button>
            <button
              type="button"
              onClick={() => {
                setAttachMenuOpen(false);
                fileInputRef.current?.click();
              }}
              className="h-11 rounded-xl bg-[#F4F4FA] text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <ImagePlus className="w-4 h-4" />
              앨범 사진 전송
            </button>
          </div>
        </div>
      )}

      {/* Safe Transfer Modal */}
      {transferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-5">
          <div className="w-full max-w-[360px] rounded-3xl bg-white p-5 shadow-2xl space-y-3.5">
            <h3 className="text-base font-extrabold text-slate-900">인하 안심페이 송금 요청</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              직거래 현장에서 물품 확인 후 정산 버튼 클릭 시 판매자에게 즉시 입금되는 에스크로
              안심결제입니다.
            </p>
            <div className="rounded-2xl bg-[#F5F5FC] p-3 text-xs space-y-1">
              <p className="font-bold text-slate-900">{activeListing.title}</p>
              <p className="text-[#312783] font-extrabold text-sm tabular-nums">
                결제 예정 금액: {formatKrw(activeListing.price_krw)}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTransferModalOpen(false)}
                className="flex-1 h-11 rounded-xl bg-slate-100 text-xs font-bold text-slate-700"
              >
                닫기
              </button>
              <button
                type="button"
                onClick={async () => {
                  setTransferModalOpen(false);
                  await onSendMessage({
                    listing_id: activeListing.id,
                    sender_name: '시스템',
                    sender_role: 'system',
                    message_text: `인하 안심페이(${formatKrw(
                      activeListing.price_krw
                    )}) 안전 송금 요청이 생성되었습니다.`,
                    image_attachment_url: null,
                    scheduled_time: null,
                    scheduled_location: activeListing.campus_zone,
                    is_confirmed: true,
                  });
                  onToast('안전 송금요청 카드가 채팅방에 전송되었습니다.');
                }}
                className="flex-1 h-11 rounded-xl bg-[#312783] text-xs font-bold text-white"
              >
                요청 보내기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Locker Modal */}
      {lockerModalOpen && lockerCode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-5">
          <div className="w-full max-w-[340px] rounded-3xl bg-white p-5 shadow-2xl space-y-3 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#EFEFFE] text-[#312783] mx-auto flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900">무인 안심택배함 발급 완료</h3>
            <div className="rounded-2xl bg-[#F5F5FC] p-3.5 space-y-1">
              <p className="text-xs font-bold text-slate-600">{lockerCode.box}</p>
              <p className="text-xl font-extrabold text-[#312783] tabular-nums tracking-widest">
                PIN {lockerCode.pin}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLockerModalOpen(false)}
              className="w-full h-11 rounded-xl bg-[#312783] text-white text-xs font-bold"
            >
              확인
            </button>
          </div>
        </div>
      )}

      <CameraCaptureModal
        isOpen={cameraModalOpen}
        title="채팅 사진 촬영 전송"
        onClose={() => setCameraModalOpen(false)}
        onCapture={handleImageAttachment}
        onFallbackFilePick={() => fileInputRef.current?.click()}
      />
    </div>
  );
};

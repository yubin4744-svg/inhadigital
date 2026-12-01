import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  GraduationCap,
  ImagePlus,
  Lightbulb,
  Lock,
  MapPin,
  MessageSquare,
  Sparkles,
  Tag,
  UserCheck,
  X,
} from 'lucide-react';
import { uploadItemImage } from '../lib/supabase';
import { CampusCategory, Listing } from '../types/market';
import { CameraCaptureModal } from './CameraCaptureModal';

interface RegisterItemScreenProps {
  sellerName: string;
  sellerGpa: number;
  defaultDepartment: string;
  onBack: () => void;
  onOpenProfile: () => void;
  onSubmitListing: (
    payload: Omit<Listing, 'id' | 'created_at' | 'likes_count' | 'chat_count' | 'views_count'>
  ) => Promise<void>;
  onToast: (msg: string) => void;
}

const DRAFT_KEY = 'inhatc_market_register_draft_v1';

const AVAILABLE_TAGS = [
  '#기계설계과',
  '#항공운항과',
  '#컴퓨터정보과',
  '#실습도구',
  '#전공필수교재',
];

const CATEGORIES: Array<Exclude<CampusCategory, '전체보기'>> = [
  '전공서적',
  '실습/IT',
  '항공·실습복',
  '원룸/자취',
  '과잠/굿즈',
];

const TRADE_ZONES = [
  { id: '도서관 앞 정자', icon: 'check' },
  { id: '학생회관 로비', icon: 'check' },
  { id: '7호관 / 종합관', icon: 'check' },
  { id: '인하대 후문가', icon: 'pin' },
  { id: '비대면 사물함', icon: 'lock' },
];

export const RegisterItemScreen: React.FC<RegisterItemScreenProps> = ({
  sellerName,
  sellerGpa,
  defaultDepartment,
  onBack,
  onOpenProfile,
  onSubmitListing,
  onToast,
}) => {
  const [photos, setPhotos] = useState<string[]>([]);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);

  const [category, setCategory] = useState<Exclude<CampusCategory, '전체보기'>>('전공서적');
  const [selectedTags, setSelectedTags] = useState<string[]>(['#기계설계과', '#실습도구']);
  const [title, setTitle] = useState('');
  const [priceText, setPriceText] = useState('');
  const [isFreeShare, setIsFreeShare] = useState(false);
  const [acceptPriceOffer, setAcceptPriceOffer] = useState(true);
  const [description, setDescription] = useState('');
  const [selectedZones, setSelectedZones] = useState<string[]>([
    '도서관 앞 정자',
    '학생회관 로비',
    '7호관 / 종합관',
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const albumInputRef = useRef<HTMLInputElement | null>(null);
  const mobileCameraInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw);
        if (draft.title) setTitle(draft.title);
        if (draft.priceText) setPriceText(draft.priceText);
        if (draft.description) setDescription(draft.description);
        if (Array.isArray(draft.selectedTags)) setSelectedTags(draft.selectedTags);
        if (Array.isArray(draft.selectedZones)) setSelectedZones(draft.selectedZones);
        if (draft.category) setCategory(draft.category);
      }
    } catch {
      // ignore corrupted draft
    }
  }, []);

  const handleProcessBlobs = async (blobs: Blob[]) => {
    if (photos.length >= 10) {
      onToast('사진은 최대 10장까지 등록할 수 있습니다.');
      return;
    }
    const availableSlots = 10 - photos.length;
    const targets = blobs.slice(0, availableSlots);
    if (targets.length === 0) return;

    setIsUploadingPhoto(true);
    try {
      const uploadedUrls: string[] = [];
      let anySynced = false;
      for (const blob of targets) {
        const res = await uploadItemImage(blob, 'listing');
        uploadedUrls.push(res.url);
        if (res.storageSynced) anySynced = true;
      }
      setPhotos((prev) => [...prev, ...uploadedUrls]);
      onToast(
        anySynced
          ? `${uploadedUrls.length}장의 사진이 스토리지에 업로드되었습니다.`
          : `${uploadedUrls.length}장의 사진이 추가되었습니다.`
      );
    } catch {
      onToast('사진을 처리하는 중 오류가 발생했습니다.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    e.target.value = '';
    await handleProcessBlobs(files);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const toggleZone = (zone: string) => {
    setSelectedZones((prev) =>
      prev.includes(zone) ? prev.filter((z) => z !== zone) : [...prev, zone]
    );
  };

  const handleAiAutoRecommend = () => {
    const t = title.toLowerCase();
    const nextTags = new Set<string>();
    if (t.includes('항공') || category === '항공·실습복') nextTags.add('#항공운항과');
    if (t.includes('기계') || t.includes('공업수학') || t.includes('버니어')) {
      nextTags.add('#기계설계과');
    }
    if (t.includes('컴퓨터') || t.includes('c언어') || t.includes('파이썬')) {
      nextTags.add('#컴퓨터정보과');
    }
    if (category === '실습/IT' || t.includes('실습') || t.includes('마우스') || t.includes('계산기')) {
      nextTags.add('#실습도구');
    }
    if (category === '전공서적' || t.includes('교재') || t.includes('책')) {
      nextTags.add('#전공필수교재');
    }
    if (nextTags.size === 0) {
      nextTags.add('#실습도구');
      nextTags.add('#전공필수교재');
    }
    setSelectedTags(Array.from(nextTags));

    if (!description.trim() || description.length < 20) {
      const subject = title.trim() || `${category} 물품`;
      setDescription(
        `지난 학기 정규 수업에서 A+ 받으며 깔끔하게 사용한 ${subject}입니다. 필기나 오염 없이 상태 아주 양호하며, ${
          selectedZones[0] || '7호관 1층 로비'
        }에서 수업 전후로 빠르게 직거래 가능합니다!`
      );
    }
    onToast('제목과 카테고리를 분석해 추천 태그와 설명을 자동 작성했어요.');
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          title,
          priceText,
          description,
          selectedTags,
          selectedZones,
          category,
        })
      );
      onToast('작성 중인 물품 정보가 임시저장되었습니다.');
    } catch {
      onToast('임시저장에 실패했습니다.');
    }
  };

  const handleResetForm = () => {
    setPhotos([]);
    setTitle('');
    setPriceText('');
    setIsFreeShare(false);
    setDescription('');
    localStorage.removeItem(DRAFT_KEY);
    onBack();
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      onToast('글 제목을 입력해 주세요.');
      return;
    }
    const numericPrice = isFreeShare ? 0 : Number(priceText.replace(/[^0-9]/g, '')) || 0;
    if (!isFreeShare && numericPrice <= 0) {
      onToast('판매 가격을 입력하거나 나눔(₩0)을 선택해 주세요.');
      return;
    }
    if (selectedZones.length === 0) {
      onToast('희망 직거래 장소를 최소 1곳 선택해 주세요.');
      return;
    }

    const fallbackPhoto =
      category === '전공서적'
        ? '/src/assets/images/engineering_textbook_1796113004165.jpg'
        : category === '항공·실습복'
        ? '/src/assets/images/aviation_uniform_set_1796113002451.jpg'
        : category === '과잠/굿즈'
        ? '/src/assets/images/varsity_jacket_inatc_1796113004797.jpg'
        : '/src/assets/images/cad_3d_mouse_1796113006207.jpg';

    const finalPhotos = photos.length > 0 ? photos : [fallbackPhoto];
    const deptFromTag =
      selectedTags.find((t) => t.endsWith('과'))?.replace('#', '') || defaultDepartment;

    setIsSubmitting(true);
    try {
      await onSubmitListing({
        title: title.trim(),
        price_krw: numericPrice,
        original_price_krw: numericPrice > 0 ? Math.round(numericPrice * 1.8) : null,
        is_free_share: isFreeShare || numericPrice === 0,
        accept_price_offer: acceptPriceOffer,
        category,
        department_tag: deptFromTag,
        tags: selectedTags,
        item_condition: '상태 S급',
        usage_period: '1학기 사용',
        components_text: '실물 풀구성',
        function_status: '정상 작동',
        description:
          description.trim() ||
          `${title.trim()} 교내 안전 직거래로 판매합니다. 편하게 채팅 주세요!`,
        seller_name: sellerName,
        seller_gpa: sellerGpa,
        campus_zone: selectedZones[0],
        preferred_zones: selectedZones,
        urgency_badge: isFreeShare || numericPrice === 0 ? '무료나눔' : '상태 S급',
        status: '판매중',
        image_url: finalPhotos[0],
        image_urls: finalPhotos,
      });
      localStorage.removeItem(DRAFT_KEY);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#FAFAFC] pb-28 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100 px-4 h-14 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="w-10 h-10 rounded-full flex items-center justify-center text-slate-800 hover:bg-slate-100"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-[15px] font-bold text-[#18181B]">Register Item</span>
        <button
          type="button"
          onClick={onOpenProfile}
          aria-label="프로필"
          className="w-9 h-9 rounded-full bg-[#312783] text-white flex items-center justify-center"
        >
          <UserCheck className="w-4.5 h-4.5" />
        </button>
      </header>

      {/* Sub Header */}
      <div className="bg-white border-b border-slate-100 px-4 h-12 flex items-center justify-between">
        <button
          type="button"
          onClick={handleResetForm}
          className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-1 py-1"
        >
          취소
        </button>
        <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#18181B]">
          <span className="w-2 h-2 rounded-full bg-[#F2542D]" />
          캠퍼스 물품 등록
        </div>
        <button
          type="button"
          onClick={handleSaveDraft}
          className="px-3 py-1 rounded-full bg-[#EFEFFE] text-[#312783] text-[11px] font-bold hover:bg-[#e3e2fc]"
        >
          임시저장
        </button>
      </div>

      {/* Hidden File Inputs */}
      <input
        ref={albumInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFilesSelected}
      />
      <input
        ref={mobileCameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        className="hidden"
        onChange={handleFilesSelected}
      />

      <div className="px-4 pt-4 space-y-4">
        {/* Photo Upload & Camera Section */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">
              물품 사진 <span className="text-[#F2542D]">*</span>
            </span>
            <span className="text-[11px] text-slate-400">
              최대 <strong className="text-slate-700">10</strong>장까지 등록 가능
            </span>
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {/* Add Photo Tile */}
            <button
              type="button"
              onClick={() => setPhotoMenuOpen(true)}
              disabled={isUploadingPhoto || photos.length >= 10}
              className="w-21 h-21 rounded-2xl border-2 border-dashed border-[#312783]/25 bg-white hover:bg-[#F7F6FE] flex flex-col items-center justify-center gap-1 shrink-0 transition-colors"
            >
              <Camera className="w-5.5 h-5.5 text-[#312783]" />
              <span className="text-[11px] font-bold text-[#312783]">
                {isUploadingPhoto ? '업로드 중' : '사진 등록'}
              </span>
              <span className="text-[11px] font-extrabold tabular-nums text-[#F2542D]">
                {photos.length} / 10
              </span>
            </button>

            {/* Uploaded Thumbnails */}
            {photos.map((url, idx) => (
              <div
                key={`${url.slice(0, 32)}-${idx}`}
                onClick={() => {
                  if (idx === 0) return;
                  setPhotos((prev) => {
                    const copy = [...prev];
                    const [picked] = copy.splice(idx, 1);
                    return [picked, ...copy];
                  });
                  onToast('대표 사진이 변경되었습니다.');
                }}
                className="relative w-21 h-21 rounded-2xl overflow-hidden bg-slate-200 shrink-0 cursor-pointer border border-slate-200/70 group"
              >
                <img
                  src={url}
                  alt={`등록 사진 ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                {idx === 0 ? (
                  <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-[#F2542D] text-white text-[10px] font-bold shadow-xs">
                    대표
                  </span>
                ) : (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-black/60 text-white text-[9px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    대표로 지정
                  </span>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPhotos((prev) => prev.filter((_, i) => i !== idx));
                  }}
                  aria-label="사진 삭제"
                  className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          {/* Direct Quick Buttons for Camera & Album */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setCameraModalOpen(true)}
              className="h-10 rounded-xl bg-[#EFEFFE] text-[#312783] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#e5e3fc] transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              카메라로 직접 찍기
            </button>
            <button
              type="button"
              onClick={() => albumInputRef.current?.click()}
              className="h-10 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-slate-50 transition-colors"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              앨범/파일에서 선택
            </button>
          </div>
        </section>

        {/* Department & Recommended Tags */}
        <section className="rounded-3xl bg-white border border-slate-100 p-4 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#18181B]">
              <Tag className="w-4 h-4 text-[#312783]" />
              학과 및 추천 태그
            </div>
            <button
              type="button"
              onClick={handleAiAutoRecommend}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#312783] hover:underline"
            >
              <Sparkles className="w-3 h-3" />
              AI 자동 추천
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {AVAILABLE_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`h-9 px-3 rounded-full text-xs font-bold inline-flex items-center gap-1 transition-all ${
                    active
                      ? 'bg-[#312783] text-white shadow-xs'
                      : 'bg-[#F4F4FA] text-slate-600 hover:bg-[#EAE9F8]'
                  }`}
                >
                  <span>{tag}</span>
                  {active && <Check className="w-3 h-3" />}
                </button>
              );
            })}
          </div>

          <div className="pt-1">
            <p className="text-[11px] font-bold text-slate-500 mb-1.5">카테고리 선택</p>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                    category === cat
                      ? 'bg-[#FFF0EC] text-[#F2542D] ring-1 ring-[#F2542D]/30'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Title, Price, Description Card */}
        <section className="rounded-3xl bg-white border border-slate-100 p-4 space-y-4 shadow-2xs">
          <div>
            <label
              htmlFor="register-title"
              className="block text-xs font-bold text-slate-800 mb-1.5"
            >
              글 제목
            </label>
            <input
              id="register-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="[기계설계] 1학년 2학기 공업수학 교재 + 버니어캘리퍼스"
              className="w-full h-12 px-3.5 rounded-2xl bg-[#F6F6FB] border border-slate-200/60 text-sm font-semibold text-slate-900 outline-none focus:border-[#312783]"
            />
          </div>

          <div>
            <label
              htmlFor="register-price"
              className="block text-xs font-bold text-slate-800 mb-1.5"
            >
              판매 가격
            </label>
            <div className="flex items-center h-12 px-3.5 rounded-2xl bg-[#F6F6FB] border border-slate-200/60 focus-within:border-[#312783]">
              <span className="text-sm font-extrabold text-[#312783] mr-2">₩</span>
              <input
                id="register-price"
                type="text"
                inputMode="numeric"
                value={isFreeShare ? '0' : priceText}
                onChange={(e) => {
                  setIsFreeShare(false);
                  setPriceText(e.target.value.replace(/[^0-9]/g, ''));
                }}
                placeholder="18000"
                className="flex-1 bg-transparent text-base font-extrabold text-slate-900 tabular-nums outline-none"
              />
            </div>

            <div className="flex items-center gap-2 mt-2.5">
              <button
                type="button"
                onClick={() => {
                  setIsFreeShare((prev) => {
                    const next = !prev;
                    if (next) setPriceText('0');
                    else setPriceText('');
                    return next;
                  });
                }}
                className={`h-9 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1 transition-colors ${
                  isFreeShare
                    ? 'bg-[#F2542D] text-white'
                    : 'bg-[#F4F4FA] text-slate-700 hover:bg-[#EAE9F8]'
                }`}
              >
                🤝 나눔 (₩0)
              </button>
              <button
                type="button"
                onClick={() => setAcceptPriceOffer((v) => !v)}
                className={`h-9 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1 transition-colors ${
                  acceptPriceOffer
                    ? 'bg-[#E5E3FA] text-[#312783]'
                    : 'bg-[#F4F4FA] text-slate-500'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                가격 제안 받기 {acceptPriceOffer ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="register-desc" className="text-xs font-bold text-slate-800">
                상세 설명
              </label>
              <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                {description.length} / 1000
              </span>
            </div>
            <textarea
              id="register-desc"
              rows={4}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="지난 학기 전공 수업에서 사용한 상태 좋은 교재/실습도구입니다. 사용감, 구성품, 직거래 가능 시간대를 적어주세요."
              className="w-full p-3.5 rounded-2xl bg-[#F6F6FB] border border-slate-200/60 text-xs leading-relaxed text-slate-800 outline-none focus:border-[#312783] resize-none"
            />
          </div>
        </section>

        {/* Preferred Trade Zones */}
        <section className="rounded-3xl bg-white border border-slate-100 p-4 space-y-3 shadow-2xs">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#EAFBF0] text-emerald-600 flex items-center justify-center shrink-0">
              <Check className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#18181B]">희망 직거래 장소</h3>
              <p className="text-[11px] text-slate-500">
                캠퍼스 내 안심 직거래 스팟 <strong className="text-slate-700">(복수 선택)</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {TRADE_ZONES.map((z) => {
              const active = selectedZones.includes(z.id);
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => toggleZone(z.id)}
                  className={`h-9 px-3 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                    active
                      ? 'bg-[#312783] text-white shadow-xs'
                      : 'bg-[#F4F4FA] text-slate-600 hover:bg-[#EAE9F8]'
                  }`}
                >
                  {z.icon === 'pin' ? (
                    <MapPin className="w-3.5 h-3.5" />
                  ) : z.icon === 'lock' ? (
                    <Lock className="w-3.5 h-3.5" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>{z.id}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl bg-[#F5F5FC] p-3 flex items-start gap-2 text-[11px] text-slate-600">
            <Lightbulb className="w-4 h-4 text-[#312783] shrink-0 mt-0.5" />
            <span>
              직거래 장소를 <strong className="text-[#312783]">2곳 이상</strong> 선택하면 학우들의
              예약 성사율이 <strong className="text-[#F2542D]">2.4배</strong> 높아집니다.
            </span>
          </div>
        </section>

        {/* Verification Trust Banner */}
        <div className="rounded-2xl bg-white border border-slate-100 p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EFEFFE] text-[#312783] flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-[#18181B]">
                인하공업전문대학 학생 인증 완료
              </p>
              <p className="text-[11px] text-slate-500">
                학번 인증 학우 간 <strong>100%</strong> 매너 거래
              </p>
            </div>
          </div>
          <span className="text-emerald-600 text-xs font-bold">VERIFIED</span>
        </div>
      </div>

      {/* Floating Bottom CTA */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-30 p-4 bg-gradient-to-t from-[#FAFAFC] via-[#FAFAFC] to-transparent">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full h-14 rounded-full bg-[#312783] hover:bg-[#271f6b] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xl shadow-[#312783]/30 active:scale-[0.98] transition-all disabled:opacity-60"
        >
          <span className="w-2 h-2 rounded-full bg-[#F2542D]" />
          <span>{isSubmitting ? '마켓에 등록 중...' : '인하공전 마켓에 등록하기'}</span>
          <ArrowRight className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Photo Source Action Sheet */}
      {photoMenuOpen && (
        <div
          onClick={() => setPhotoMenuOpen(false)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-t-3xl bg-white p-5 space-y-2.5 shadow-2xl"
          >
            <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mb-2" />
            <h3 className="text-sm font-extrabold text-slate-900 mb-2">물품 사진 추가 방법</h3>
            <button
              type="button"
              onClick={() => {
                setPhotoMenuOpen(false);
                setCameraModalOpen(true);
              }}
              className="w-full h-12 rounded-2xl bg-[#312783] text-white text-xs font-bold flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" />
              실시간 카메라로 직접 찍기 (웹캠/후면카메라)
            </button>
            <button
              type="button"
              onClick={() => {
                setPhotoMenuOpen(false);
                mobileCameraInputRef.current?.click();
              }}
              className="w-full h-12 rounded-2xl bg-[#FFF0EC] text-[#F2542D] text-xs font-bold flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" />
              모바일 기본 카메라 앱으로 촬영
            </button>
            <button
              type="button"
              onClick={() => {
                setPhotoMenuOpen(false);
                albumInputRef.current?.click();
              }}
              className="w-full h-12 rounded-2xl bg-[#F4F4FA] text-slate-800 text-xs font-bold flex items-center justify-center gap-2"
            >
              <ImagePlus className="w-4 h-4" />
              앨범 / 파일에서 선택 (다중 선택 가능)
            </button>
          </div>
        </div>
      )}

      {/* Live WebRTC Camera Modal */}
      <CameraCaptureModal
        isOpen={cameraModalOpen}
        title="물품 사진 직접 촬영"
        onClose={() => setCameraModalOpen(false)}
        onCapture={(blob) => handleProcessBlobs([blob])}
        onFallbackFilePick={() => albumInputRef.current?.click()}
      />
    </div>
  );
};

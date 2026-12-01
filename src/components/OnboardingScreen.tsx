import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  CreditCard,
  Headphones,
  Info,
  Mail,
  Shield,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import { StudentVerification } from '../types/market';
import { CameraCaptureModal } from './CameraCaptureModal';

interface OnboardingScreenProps {
  currentVerification: StudentVerification;
  canGoBack: boolean;
  onBack: () => void;
  onCompleteVerification: (payload: Partial<StudentVerification>) => Promise<void>;
  onToast: (msg: string) => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  currentVerification,
  canGoBack,
  onBack,
  onCompleteVerification,
  onToast,
}) => {
  const [authTab, setAuthTab] = useState<'email' | 'ocr'>('email');
  const [portalId, setPortalId] = useState(
    currentVerification.email.split('@')[0] || '2024student'
  );
  const [otpDigits, setOtpDigits] = useState<string[]>(['4', '8', '2', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(168); // 02:48
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);

  // OCR state
  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrDone, setOcrDone] = useState(false);
  const [ocrPreviewUrl, setOcrPreviewUrl] = useState<string | null>(null);
  const [studentIdInput, setStudentIdInput] = useState(currentVerification.student_id);
  const [studentNameInput, setStudentNameInput] = useState(currentVerification.student_name);
  const [departmentInput, setDepartmentInput] = useState(currentVerification.department);
  const [cameraOpen, setCameraOpen] = useState(false);

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const ocrFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const formatTimer = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleResendOtp = () => {
    setSecondsLeft(180);
    setOtpDigits(['4', '8', '2', '9', '1', '5']);
    onToast(`${portalId || '2024student'}@itc.ac.kr 메일함으로 인증번호가 발송되었습니다.`);
  };

  const handleOtpChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = cleaned;
    setOtpDigits(next);
    if (cleaned && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const runOcrSimulation = (previewUrl?: string) => {
    if (previewUrl) setOcrPreviewUrl(previewUrl);
    setOcrScanning(true);
    setOcrDone(false);
    window.setTimeout(() => {
      setOcrScanning(false);
      setOcrDone(true);
      setStudentIdInput('202245019');
      setStudentNameInput('김인하');
      setDepartmentInput('컴퓨터정보과');
      onToast('모바일 학생증 OCR 인식이 완료되었습니다.');
    }, 900);
  };

  const handleOcrBlob = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    runOcrSimulation(url);
  };

  const handleOcrFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleOcrBlob(file);
    }
    e.target.value = '';
  };

  const handleSubmit = async () => {
    if (authTab === 'email') {
      if (!portalId.trim()) {
        onToast('인하공전 포털 ID를 입력해 주세요.');
        return;
      }
      const filledCount = otpDigits.filter((d) => d.trim() !== '').length;
      if (filledCount < 3) {
        onToast('인증번호 6자리를 입력해 주세요.');
        return;
      }
    } else {
      if (!studentIdInput.trim() || !studentNameInput.trim()) {
        onToast('학생증 촬영 또는 학번/이름을 확인해 주세요.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const cleanId = portalId.trim() || studentIdInput.trim() || '202245019';
      await onCompleteVerification({
        student_id: authTab === 'ocr' ? studentIdInput.trim() : currentVerification.student_id,
        student_name:
          authTab === 'ocr' ? studentNameInput.trim() : currentVerification.student_name,
        email: `${cleanId}@itc.ac.kr`,
        department:
          authTab === 'ocr' ? departmentInput.trim() : currentVerification.department,
        is_verified: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#FAFAFC] flex flex-col px-5 pt-4 pb-8">
      {/* Top Row */}
      <div className="flex items-center justify-between mb-6">
        <button
          type="button"
          onClick={() => {
            if (canGoBack) onBack();
            else onToast('재학생 인증을 완료하면 마켓을 이용할 수 있습니다.');
          }}
          aria-label="뒤로 가기"
          className="w-11 h-11 rounded-full bg-white border border-slate-100 shadow-sm flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EFEFFE] text-[#312783] text-xs font-bold tracking-tight tabular-nums">
          <span className="w-2 h-2 rounded-full bg-[#312783]" />
          STEP 1/2
        </div>

        <div className="w-11" />
      </div>

      {/* Title Block */}
      <div className="mb-5">
        <p className="text-[11px] font-bold tracking-wider text-[#312783] uppercase mb-1">
          CAMPUS SECURITY ONBOARDING
        </p>
        <h1 className="text-[24px] font-extrabold text-[#18181B] tracking-tight">
          인하공전 재학생 인증
        </h1>
      </div>

      {/* Hero Info Card */}
      <div className="rounded-3xl bg-[#ECEBFA] p-5 mb-5 flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-[#312783] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#312783]/20">
          <ShieldCheck className="w-7 h-7" />
        </div>
        <div className="flex-1 min-w-0">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-white text-[#312783] text-[11px] font-bold mb-2">
            재학생 100% 안심존
          </span>
          <h2 className="text-[17px] font-bold text-[#18181B] leading-snug mb-1.5">
            오직 6,000 인하공전 학우들만의 안전한 캠퍼스 마켓
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            외부인과 사기 거래를 원천 차단하기 위해 웹메일 또는 모바일 학생증 확인이 필요합니다.
          </p>
        </div>
      </div>

      {/* Verification Form Card */}
      <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-100 mb-6 flex-1">
        {/* Tabs */}
        <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#F4F4FA] mb-5">
          <button
            type="button"
            onClick={() => setAuthTab('email')}
            className={`h-11 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              authTab === 'email'
                ? 'bg-[#312783] text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            웹메일(@itc.ac.kr)
          </button>
          <button
            type="button"
            onClick={() => setAuthTab('ocr')}
            className={`h-11 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              authTab === 'ocr'
                ? 'bg-[#312783] text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            학생증 OCR
          </button>
        </div>

        {authTab === 'email' ? (
          <div className="space-y-4">
            {/* Webmail Account */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="portal-id-input"
                  className="text-xs font-bold text-slate-800"
                >
                  인하공전 웹메일 계정
                </label>
                <span className="text-[11px] font-medium text-slate-400">포털 ID 입력</span>
              </div>
              <div className="flex items-stretch gap-2">
                <div className="flex-1 flex items-center rounded-xl bg-[#F6F6FB] border border-slate-200/70 px-3 h-12 focus-within:border-[#312783] transition-colors">
                  <input
                    id="portal-id-input"
                    type="text"
                    value={portalId}
                    onChange={(e) => setPortalId(e.target.value)}
                    placeholder="2024student"
                    className="w-full bg-transparent text-sm font-semibold text-slate-900 outline-none min-w-0"
                  />
                  <span className="shrink-0 ml-1 px-2 py-0.5 rounded-lg bg-[#E9E8FA] text-[#312783] text-[11px] font-bold">
                    @itc.ac.kr
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  className="shrink-0 h-12 px-3.5 rounded-xl bg-[#111322] hover:bg-[#1e2238] text-white text-xs font-bold transition-colors whitespace-nowrap"
                >
                  인증번호 재전송
                </button>
              </div>
            </div>

            {/* 6-digit OTP */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-800">인증번호 6자리</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF0EC] text-[#F2542D] text-[11px] font-bold tabular-nums">
                  <Clock className="w-3 h-3" />
                  {formatTimer(secondsLeft)} 남음
                </span>
              </div>

              <div className="grid grid-cols-6 gap-2 mb-3">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    placeholder="•"
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    aria-label={`인증번호 ${idx + 1}번째 자리`}
                    className={`h-13 rounded-xl text-center text-lg font-extrabold tabular-nums outline-none transition-all ${
                      digit
                        ? 'bg-[#ECEBFA] text-[#312783] border-2 border-[#312783]/25'
                        : 'bg-[#F4F5FA] text-slate-400 border border-slate-200/70 focus:border-[#312783]'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-start gap-2 text-[11px] text-slate-500 leading-relaxed">
                <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  인하공전 포털 웹메일함으로 발송되었습니다. 도착하지 않을 경우 스팸메일함을 반드시
                  확인해 주세요.
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <input
              ref={ocrFileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleOcrFileChange}
            />

            <div className="rounded-2xl border-2 border-dashed border-[#312783]/25 bg-[#F8F8FD] p-4 text-center">
              {ocrPreviewUrl ? (
                <div className="relative rounded-xl overflow-hidden mb-3 aspect-[16/10] bg-slate-900">
                  <img
                    src={ocrPreviewUrl}
                    alt="촬영된 학생증"
                    className="w-full h-full object-cover"
                  />
                  {ocrScanning && (
                    <div className="absolute inset-0 bg-[#312783]/70 flex flex-col items-center justify-center text-white text-xs font-bold gap-2">
                      <Sparkles className="w-5 h-5 animate-spin" />
                      학번/학과 자동 인식 중...
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#ECEBFA] text-[#312783] mx-auto flex items-center justify-center mb-2">
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-bold text-slate-800 mb-1">
                    실물 또는 모바일 학생증을 스캔하세요
                  </p>
                  <p className="text-[11px] text-slate-500">
                    카메라 촬영 또는 이미지 업로드 시 학번·학과가 자동 입력됩니다.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setCameraOpen(true)}
                  className="h-11 rounded-xl bg-[#312783] text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#271f6b] transition-colors"
                >
                  <Camera className="w-4 h-4" />
                  카메라 촬영
                </button>
                <button
                  type="button"
                  onClick={() => ocrFileInputRef.current?.click()}
                  className="h-11 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-slate-50 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  사진 업로드
                </button>
              </div>
              <button
                type="button"
                onClick={() => runOcrSimulation()}
                className="mt-2 w-full h-9 rounded-xl bg-[#EFEFFE] text-[#312783] text-[11px] font-bold hover:bg-[#e3e2fc] transition-colors"
              >
                샘플 모바일 학생증으로 즉시 인식 체험하기
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">학번</label>
                <input
                  type="text"
                  value={studentIdInput}
                  onChange={(e) => setStudentIdInput(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-[#F6F6FB] border border-slate-200/70 text-xs font-bold text-slate-900 tabular-nums outline-none focus:border-[#312783]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">이름</label>
                <input
                  type="text"
                  value={studentNameInput}
                  onChange={(e) => setStudentNameInput(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-[#F6F6FB] border border-slate-200/70 text-xs font-bold text-slate-900 outline-none focus:border-[#312783]"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">소속 학과</label>
              <input
                type="text"
                value={departmentInput}
                onChange={(e) => setDepartmentInput(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#F6F6FB] border border-slate-200/70 text-xs font-bold text-slate-900 outline-none focus:border-[#312783]"
              />
            </div>

            {ocrDone && (
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                <CheckCircle2 className="w-4 h-4" />
                인하공업전문대학 재학생 명부 대조 완료
              </div>
            )}
          </div>
        )}

        {/* Privacy Notice */}
        <div className="mt-5 rounded-2xl bg-[#F5F5FC] p-3.5 flex items-start gap-2.5">
          <Shield className="w-4 h-4 text-[#312783] shrink-0 mt-0.5" />
          <p className="text-[11px] text-slate-600 leading-relaxed">
            학생증 및 개인정보는 암호화 검증 후 즉시 파기되며 절대 외부에 노출되지 않습니다. 오직
            안전한 학우 인증용으로만 활용됩니다.
          </p>
        </div>
      </div>

      {/* Primary Coral CTA */}
      <button
        type="button"
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="w-full h-14 rounded-full bg-[#F2542D] hover:bg-[#e14923] text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-[#F2542D]/30 active:scale-[0.98] transition-all disabled:opacity-60"
      >
        <span>{isSubmitting ? '재학생 인증 처리 중...' : '인증 완료하고 시작하기'}</span>
        <ArrowRight className="w-5 h-5" />
      </button>

      {/* Support Link */}
      <button
        type="button"
        onClick={() => setShowSupportModal(true)}
        className="mt-4 mx-auto inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 py-2"
      >
        <Headphones className="w-3.5 h-3.5" />
        <span>인증 오류 발생 시 학과 사무실 또는 총학생회 문의 &gt;</span>
      </button>

      <CameraCaptureModal
        isOpen={cameraOpen}
        title="학생증 OCR 카메라 촬영"
        onClose={() => setCameraOpen(false)}
        onCapture={handleOcrBlob}
        onFallbackFilePick={() => ocrFileInputRef.current?.click()}
      />

      {showSupportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-5">
          <div className="w-full max-w-[360px] rounded-3xl bg-white p-5 shadow-2xl space-y-3">
            <h3 className="text-base font-bold text-slate-900">인하공전 학생 인증 고객센터</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              신입생·복학생 포털 ID 연동이 지연되는 경우 학생증 OCR 탭에서 모바일 학생증을
              촬영하시면 즉시 인증됩니다.
            </p>
            <div className="rounded-2xl bg-[#F5F5FC] p-3 text-xs text-slate-700 space-y-1">
              <p className="font-bold text-[#312783]">총학생회 마켓 지원실</p>
              <p>위치: 학생회관 2층 204호 (평일 09:00 ~ 18:00)</p>
              <p>이메일: market-help@itc.ac.kr</p>
            </div>
            <button
              type="button"
              onClick={() => setShowSupportModal(false)}
              className="w-full h-11 rounded-xl bg-[#312783] text-white text-xs font-bold"
            >
              확인
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

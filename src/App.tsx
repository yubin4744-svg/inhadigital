import { useCallback, useEffect, useState } from 'react';
import { BottomNavBar } from './components/BottomNavBar';
import { CategoriesScreen } from './components/CategoriesScreen';
import { ChatSchedulerScreen } from './components/ChatSchedulerScreen';
import { HomeScreen } from './components/HomeScreen';
import { ItemDetailScreen } from './components/ItemDetailScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { RegisterItemScreen } from './components/RegisterItemScreen';
import {
  INITIAL_CHAT_MESSAGES,
  INITIAL_COMPLIMENTS,
  INITIAL_LISTINGS,
  INITIAL_VERIFICATION,
} from './data/seedData';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import {
  AppScreen,
  CampusCategory,
  ChatMessage,
  ComplimentKeyword,
  Listing,
  StudentVerification,
} from './types/market';

const STORAGE_KEYS = {
  listings: 'inhatc_listings_v1',
  verification: 'inhatc_verification_v1',
  messages: 'inhatc_chat_messages_v1',
  compliments: 'inhatc_compliments_v1',
  likedIds: 'inhatc_liked_ids_v1',
  onboarded: 'inhatc_onboarded_v1',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>(() => {
    const alreadyOnboarded = readLocal<boolean>(STORAGE_KEYS.onboarded, false);
    return alreadyOnboarded ? 'home' : 'onboarding';
  });
  const [previousScreen, setPreviousScreen] = useState<AppScreen>('home');

  const [listings, setListings] = useState<Listing[]>(() =>
    readLocal<Listing[]>(STORAGE_KEYS.listings, INITIAL_LISTINGS)
  );
  const [verification, setVerification] = useState<StudentVerification>(() =>
    readLocal<StudentVerification>(STORAGE_KEYS.verification, INITIAL_VERIFICATION)
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    readLocal<ChatMessage[]>(STORAGE_KEYS.messages, INITIAL_CHAT_MESSAGES)
  );
  const [compliments, setCompliments] = useState<ComplimentKeyword[]>(() =>
    readLocal<ComplimentKeyword[]>(STORAGE_KEYS.compliments, INITIAL_COMPLIMENTS)
  );
  const [likedIds, setLikedIds] = useState<string[]>(() =>
    readLocal<string[]>(STORAGE_KEYS.likedIds, [
      'listing-cad-mouse',
      'listing-aviation-uniform',
    ])
  );

  const [selectedCategory, setSelectedCategory] = useState<CampusCategory>('전체보기');
  const [selectedListingId, setSelectedListingId] = useState<string>(
    INITIAL_LISTINGS[4].id
  );
  const [chatListingId, setChatListingId] = useState<string>(INITIAL_LISTINGS[5].id);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  // Persist local fallback state smoothly
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.listings, JSON.stringify(listings));
    } catch {
      // ignore quota limits when base64 images are large
    }
  }, [listings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.verification, JSON.stringify(verification));
      localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(chatMessages));
      localStorage.setItem(STORAGE_KEYS.compliments, JSON.stringify(compliments));
      localStorage.setItem(STORAGE_KEYS.likedIds, JSON.stringify(likedIds));
    } catch {
      // ignore
    }
  }, [verification, chatMessages, compliments, likedIds]);

  // Initial Supabase Sync + Realtime Subscription
  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    let cancelled = false;

    const loadRemoteData = async () => {
      try {
        const [listingsRes, verifRes, msgRes, compRes] = await Promise.all([
          supabase
            .from('listings')
            .select(
              'id, title, price_krw, original_price_krw, is_free_share, accept_price_offer, category, department_tag, tags, item_condition, usage_period, components_text, function_status, description, seller_name, seller_gpa, campus_zone, preferred_zones, urgency_badge, status, image_url, image_urls, likes_count, chat_count, views_count, created_at'
            )
            .order('created_at', { ascending: false }),
          supabase
            .from('student_verifications')
            .select(
              'id, student_id, student_name, email, department, grade_status, valid_semester, manner_gpa, manner_rate, trade_count, punctuality_rate, response_time, is_verified, created_at'
            )
            .order('created_at', { ascending: false })
            .limit(1),
          supabase
            .from('chat_messages')
            .select(
              'id, listing_id, sender_name, sender_role, message_text, image_attachment_url, scheduled_time, scheduled_location, is_confirmed, created_at'
            )
            .order('created_at', { ascending: true }),
          supabase
            .from('compliment_keywords')
            .select('id, target_student_name, emoji, keyword, count, created_at')
            .order('count', { ascending: false }),
        ]);

        if (cancelled) return;

        if (!listingsRes.error && listingsRes.data && listingsRes.data.length > 0) {
          setListings(listingsRes.data as Listing[]);
        }
        if (!verifRes.error && verifRes.data && verifRes.data.length > 0) {
          setVerification(verifRes.data[0] as StudentVerification);
        }
        if (!msgRes.error && msgRes.data && msgRes.data.length > 0) {
          setChatMessages(msgRes.data as ChatMessage[]);
        }
        if (!compRes.error && compRes.data && compRes.data.length > 0) {
          setCompliments(compRes.data as ComplimentKeyword[]);
        }
      } catch {
        // Fallback to local state cleanly
      }
    };

    loadRemoteData();

    const channel = supabase
      .channel('inhatc-market-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'listings' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const inserted = payload.new as Listing;
            setListings((prev) =>
              prev.some((l) => l.id === inserted.id) ? prev : [inserted, ...prev]
            );
          } else if (payload.eventType === 'UPDATE') {
            const updated = payload.new as Listing;
            setListings((prev) =>
              prev.map((l) => (l.id === updated.id ? updated : l))
            );
          } else if (payload.eventType === 'DELETE') {
            const deletedId = (payload.old as { id?: string }).id;
            if (deletedId) {
              setListings((prev) => prev.filter((l) => l.id !== deletedId));
            }
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_messages' },
        (payload) => {
          const inserted = payload.new as ChatMessage;
          setChatMessages((prev) =>
            prev.some((m) => m.id === inserted.id) ? prev : [...prev, inserted]
          );
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'compliment_keywords' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const inserted = payload.new as ComplimentKeyword;
            setCompliments((prev) =>
              prev.some((c) => c.id === inserted.id) ? prev : [...prev, inserted]
            );
          } else if (payload.eventType === 'UPDATE') {
            const updated = payload.new as ComplimentKeyword;
            setCompliments((prev) =>
              prev.map((c) => (c.id === updated.id ? updated : c))
            );
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'student_verifications' },
        (payload) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            setVerification(payload.new as StudentVerification);
          }
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, []);

  const navigateTo = (next: AppScreen) => {
    if (next !== screen) {
      setPreviousScreen(screen);
      setScreen(next);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  // Screen 1: Complete Verification
  const handleCompleteVerification = async (
    payload: Partial<StudentVerification>
  ) => {
    const nextVerification: StudentVerification = {
      ...verification,
      ...payload,
      is_verified: true,
    };
    setVerification(nextVerification);
    localStorage.setItem(STORAGE_KEYS.onboarded, 'true');

    if (isSupabaseConfigured()) {
      try {
        const {
          student_id,
          student_name,
          email,
          department,
          grade_status,
          valid_semester,
          manner_gpa,
          manner_rate,
          trade_count,
          punctuality_rate,
          response_time,
          is_verified,
        } = nextVerification;

        const { data, error } = await supabase
          .from('student_verifications')
          .insert([
            {
              student_id,
              student_name,
              email,
              department,
              grade_status,
              valid_semester,
              manner_gpa,
              manner_rate,
              trade_count,
              punctuality_rate,
              response_time,
              is_verified,
            },
          ])
          .select()
          .single();

        if (!error && data) {
          setVerification(data as StudentVerification);
        }
      } catch {
        // local state already updated
      }
    }

    showToast(`${nextVerification.student_name} 학우님, 재학생 인증이 완료되었습니다!`);
    navigateTo('home');
  };

  // Toggle Like
  const handleToggleLike = async (listing: Listing) => {
    const isLiked = likedIds.includes(listing.id);
    const nextLikesCount = Math.max(0, listing.likes_count + (isLiked ? -1 : 1));

    setLikedIds((prev) =>
      isLiked ? prev.filter((id) => id !== listing.id) : [...prev, listing.id]
    );
    setListings((prev) =>
      prev.map((l) => (l.id === listing.id ? { ...l, likes_count: nextLikesCount } : l))
    );

    if (isSupabaseConfigured()) {
      try {
        await supabase
          .from('listings')
          .update({ likes_count: nextLikesCount })
          .eq('id', listing.id);
      } catch {
        // ignore fallback
      }
    }
  };

  // Select Item Detail & increment views_count
  const handleSelectItem = async (listing: Listing) => {
    setSelectedListingId(listing.id);
    navigateTo('detail');

    const nextViews = listing.views_count + 1;
    setListings((prev) =>
      prev.map((l) => (l.id === listing.id ? { ...l, views_count: nextViews } : l))
    );

    if (isSupabaseConfigured()) {
      try {
        await supabase
          .from('listings')
          .update({ views_count: nextViews })
          .eq('id', listing.id);
      } catch {
        // ignore
      }
    }
  };

  // Reserve or Update Status
  const handleUpdateListingStatus = async (listing: Listing, nextStatus: string) => {
    setListings((prev) =>
      prev.map((l) => (l.id === listing.id ? { ...l, status: nextStatus } : l))
    );

    if (isSupabaseConfigured()) {
      try {
        await supabase
          .from('listings')
          .update({ status: nextStatus })
          .eq('id', listing.id);
      } catch {
        // ignore
      }
    }

    showToast(`상품 상태가 '${nextStatus}'(으)로 변경되었습니다.`);
  };

  // Register New Listing
  const handleSubmitListing = async (
    payload: Omit<Listing, 'id' | 'created_at' | 'likes_count' | 'chat_count' | 'views_count'>
  ) => {
    const tempId = `listing-${Date.now()}`;
    const optimistic: Listing = {
      ...payload,
      id: tempId,
      likes_count: 0,
      chat_count: 0,
      views_count: 1,
      created_at: new Date().toISOString(),
    };

    setListings((prev) => [optimistic, ...prev]);

    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase
          .from('listings')
          .insert([
            {
              ...payload,
              likes_count: 0,
              chat_count: 0,
              views_count: 1,
            },
          ])
          .select()
          .single();

        if (!error && data) {
          const saved = data as Listing;
          setListings((prev) => prev.map((l) => (l.id === tempId ? saved : l)));
        }
      } catch {
        // optimistic state remains
      }
    }

    setSelectedCategory('전체보기');
    showToast('인하공전 마켓에 물품이 등록되었습니다!');
    navigateTo('home');
  };

  // Send Chat Message
  const handleSendMessage = async (
    payload: Omit<ChatMessage, 'id' | 'created_at'>
  ) => {
    const tempId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const optimistic: ChatMessage = {
      ...payload,
      id: tempId,
      created_at: new Date().toISOString(),
    };

    setChatMessages((prev) => [...prev, optimistic]);

    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase
          .from('chat_messages')
          .insert([payload])
          .select()
          .single();

        if (!error && data) {
          const saved = data as ChatMessage;
          setChatMessages((prev) => prev.map((m) => (m.id === tempId ? saved : m)));
        }
      } catch {
        // optimistic remains
      }
    }
  };

  // Increment Compliment Keyword
  const handleIncrementCompliment = async (keyword: ComplimentKeyword) => {
    const nextCount = keyword.count + 1;
    setCompliments((prev) =>
      prev.map((c) => (c.id === keyword.id ? { ...c, count: nextCount } : c))
    );

    if (isSupabaseConfigured()) {
      try {
        await supabase
          .from('compliment_keywords')
          .update({ count: nextCount })
          .eq('id', keyword.id);
      } catch {
        // ignore
      }
    }

    showToast(`'${keyword.keyword}' 칭찬이 추가되었습니다!`);
  };

  // Add New Compliment Keyword
  const handleAddCompliment = async (emoji: string, keyword: string) => {
    const tempId = `comp-${Date.now()}`;
    const optimistic: ComplimentKeyword = {
      id: tempId,
      target_student_name: verification.student_name,
      emoji,
      keyword,
      count: 1,
      created_at: new Date().toISOString(),
    };
    setCompliments((prev) => [optimistic, ...prev]);

    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase
          .from('compliment_keywords')
          .insert([
            {
              target_student_name: verification.student_name,
              emoji,
              keyword,
              count: 1,
            },
          ])
          .select()
          .single();

        if (!error && data) {
          const saved = data as ComplimentKeyword;
          setCompliments((prev) => prev.map((c) => (c.id === tempId ? saved : c)));
        }
      } catch {
        // ignore
      }
    }

    showToast('새로운 칭찬 키워드가 등록되었습니다.');
  };

  const selectedListing =
    listings.find((l) => l.id === selectedListingId) || listings[0];
  const activeChatListing =
    listings.find((l) => l.id === chatListingId) || listings[0];

  const showBottomNav =
    screen === 'home' ||
    screen === 'categories' ||
    screen === 'chat' ||
    screen === 'profile';

  return (
    <div className="min-h-dvh bg-[#F4F5F9] flex justify-center">
      <div className="w-full max-w-[440px] min-h-dvh bg-[#FAFAFC] shadow-2xl shadow-indigo-950/10 relative flex flex-col">
        {screen === 'onboarding' && (
          <OnboardingScreen
            currentVerification={verification}
            canGoBack={readLocal<boolean>(STORAGE_KEYS.onboarded, false)}
            onBack={() => navigateTo('home')}
            onCompleteVerification={handleCompleteVerification}
            onToast={showToast}
          />
        )}

        {screen === 'home' && (
          <HomeScreen
            listings={listings}
            likedIds={likedIds}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onSelectItem={handleSelectItem}
            onToggleLike={handleToggleLike}
            onOpenOnboarding={() => navigateTo('onboarding')}
            onOpenProfile={() => navigateTo('profile')}
            onToast={showToast}
          />
        )}

        {screen === 'categories' && (
          <CategoriesScreen
            listings={listings}
            onPickCategory={(cat) => {
              setSelectedCategory(cat);
              navigateTo('home');
            }}
            onSelectItem={handleSelectItem}
            onOpenOnboarding={() => navigateTo('onboarding')}
          />
        )}

        {screen === 'detail' && selectedListing && (
          <ItemDetailScreen
            listing={selectedListing}
            isLiked={likedIds.includes(selectedListing.id)}
            onBack={() =>
              navigateTo(
                previousScreen === 'detail' || previousScreen === 'register'
                  ? 'home'
                  : previousScreen
              )
            }
            onToggleLike={handleToggleLike}
            onStartChat={(item) => {
              setChatListingId(item.id);
              navigateTo('chat');
            }}
            onReserveItem={(item) => handleUpdateListingStatus(item, '예약중')}
            onOpenProfile={() => navigateTo('profile')}
            onToast={showToast}
          />
        )}

        {screen === 'register' && (
          <RegisterItemScreen
            sellerName={verification.student_name}
            sellerGpa={verification.manner_gpa}
            defaultDepartment={verification.department}
            onBack={() => navigateTo('home')}
            onOpenProfile={() => navigateTo('profile')}
            onSubmitListing={handleSubmitListing}
            onToast={showToast}
          />
        )}

        {screen === 'chat' && activeChatListing && (
          <ChatSchedulerScreen
            activeListing={activeChatListing}
            listings={listings}
            messages={chatMessages}
            buyerName={verification.student_name}
            onSelectListing={(item) => setChatListingId(item.id)}
            onSendMessage={handleSendMessage}
            onBack={() => navigateTo('home')}
            onOpenProfile={() => navigateTo('profile')}
            onToast={showToast}
          />
        )}

        {screen === 'profile' && (
          <ProfileScreen
            verification={verification}
            listings={listings}
            likedIds={likedIds}
            compliments={compliments}
            onIncrementCompliment={handleIncrementCompliment}
            onAddCompliment={handleAddCompliment}
            onUpdateListingStatus={handleUpdateListingStatus}
            onSelectItem={handleSelectItem}
            onOpenOnboarding={() => navigateTo('onboarding')}
            onToast={showToast}
          />
        )}

        {showBottomNav && (
          <BottomNavBar activeScreen={screen} onNavigate={navigateTo} />
        )}

        {/* Toast Feedback */}
        {toastMessage && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-max max-w-[380px] px-4 py-2.5 rounded-full bg-[#18181B]/92 backdrop-blur-md text-white text-xs font-bold shadow-xl pointer-events-none text-center">
            {toastMessage}
          </div>
        )}
      </div>
    </div>
  );
}

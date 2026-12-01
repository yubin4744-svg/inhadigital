export type AppScreen =
  | 'onboarding'
  | 'home'
  | 'categories'
  | 'detail'
  | 'register'
  | 'chat'
  | 'profile';

export type SortOption = 'latest' | 'price_asc' | 'price_desc';

export type CampusCategory =
  | '전체보기'
  | '전공서적'
  | '실습/IT'
  | '항공·실습복'
  | '원룸/자취'
  | '과잠/굿즈';

export interface Listing {
  id: string;
  title: string;
  price_krw: number;
  original_price_krw: number | null;
  is_free_share: boolean;
  accept_price_offer: boolean;
  category: string;
  department_tag: string;
  tags: string[];
  item_condition: string;
  usage_period: string;
  components_text: string;
  function_status: string;
  description: string;
  seller_name: string;
  seller_gpa: number;
  campus_zone: string;
  preferred_zones: string[];
  urgency_badge: string | null;
  status: string; // '판매중' | '예약중' | '거래완료'
  image_url: string;
  image_urls: string[];
  likes_count: number;
  chat_count: number;
  views_count: number;
  created_at: string;
}

export interface StudentVerification {
  id: string;
  student_id: string;
  student_name: string;
  email: string;
  department: string;
  grade_status: string;
  valid_semester: string;
  manner_gpa: number;
  manner_rate: number;
  trade_count: number;
  punctuality_rate: number;
  response_time: string;
  is_verified: boolean;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  listing_id: string;
  sender_name: string;
  sender_role: 'seller' | 'buyer' | 'system';
  message_text: string;
  image_attachment_url: string | null;
  scheduled_time: string | null;
  scheduled_location: string | null;
  is_confirmed: boolean;
  created_at: string;
}

export interface ComplimentKeyword {
  id: string;
  target_student_name: string;
  emoji: string;
  keyword: string;
  count: number;
  created_at: string;
}

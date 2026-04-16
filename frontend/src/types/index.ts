export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'talent' | 'admin' | 'sponsor';
  phone?: string;
  bio?: string;
  avatar_url?: string;
  active: boolean;
  verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Talent {
  id: number;
  user_id: number;
  stage_name: string;
  category: 'music' | 'comedy' | 'theater' | 'dance' | 'spoken_word' | 'other';
  bio: string;
  phone?: string;
  social_links?: Record<string, string>;
  booking_rate?: number;
  availability?: string[];
  verified: boolean; // Legacy field
  verification_status: 'unverified' | 'pending' | 'verified' | 'rejected';
  id_document_url?: string;
  verification_notes?: string;
  verified_at?: string;
  youtube_url?: string;
  instagram_url?: string;
  twitter_url?: string;
  followers_count: number;
  rating: number;
  events_count: number;
  created_at: string;
  updated_at: string;
  user?: User;
}

export interface Venue {
  id: number;
  name: string;
  address: string;
  city: 'akwa_ibom' | 'ibadan' | 'lagos' | 'port_harcourt';
  capacity: number;
  facilities?: string[];
  contact_info?: string;
  rental_rate_per_hour?: number;
  amenities?: string[];
  active: boolean;
  description?: string;
  image_url?: string;
  latitude?: number;
  longitude?: number;
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: number;
  title: string;
  description: string;
  venue_id: number;
  organizer_id: number;
  start_time: string;
  end_time: string;
  city: 'akwa_ibom' | 'ibadan' | 'lagos' | 'port_harcourt';
  ticket_price?: number;
  max_attendees: number;
  current_attendees: number;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  image_url?: string;
  talent_ids?: number[];
  requirements?: string;
  featured: boolean;
  revenue: number;
  costs: number;
  created_at: string;
  updated_at: string;
  venue?: Venue;
  organizer?: User;
  talents?: Talent[];
}

export interface Ticket {
  id: number;
  event_id: number;
  user_id: number;
  quantity: number;
  total_price: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'refunded';
  payment_status: 'unpaid' | 'paid' | 'failed';
  payment_gateway?: 'paystack' | 'flutterwave' | 'stripe' | 'manual';
  payment_reference?: string;
  purchase_date: string;
  qr_code?: string;
  checked_in: boolean;
  check_in_time?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  event?: Event;
  user?: User;
}

export interface Sponsor {
  id: number;
  company_name: string;
  contact_email: string;
  contact_phone?: string;
  sponsorship_level: 'platinum' | 'gold' | 'silver' | 'bronze';
  logo_url?: string;
  website?: string;
  description?: string;
  sponsorship_amount?: number;
  active: boolean;
  contract_start?: string;
  contract_end?: string;
  benefits?: string[];
  created_at: string;
  updated_at: string;
}

export interface Phase {
  id: number;
  name: string;
  description: string;
  order: number;
  status: 'not_started' | 'in_progress' | 'completed' | 'blocked';
  start_date?: string;
  end_date?: string;
  go_criteria?: string;
  no_go_criteria?: string;
  risks?: string;
  mitigations?: string;
  deliverables?: Deliverable[];
  created_at: string;
  updated_at: string;
}

export interface Deliverable {
  id: number;
  phase_id: number;
  title: string;
  description: string;
  completed: boolean;
  completed_date?: string;
  notes?: string;
  document_url?: string;
  priority: 'high' | 'medium' | 'low';
  due_date?: string;
  assigned_to?: number;
  created_at: string;
  updated_at: string;
}

export interface PhaseProgress {
  phase_id: number;
  deliverable_id: number;
  completed: boolean;
  notes?: string;
  updated_at: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirmPassword?: string;
  terms?: boolean;
  role?: 'user' | 'talent' | 'admin' | 'sponsor';
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface CreateTalentData {
  stage_name: string;
  category: 'music' | 'comedy' | 'theater' | 'dance' | 'spoken_word' | 'other';
  bio: string;
  phone?: string;
  social_links?: Record<string, string>;
  booking_rate?: number;
  availability?: string[];
}

export interface CreateEventData {
  title: string;
  description: string;
  venue_id: number;
  start_time: string;
  end_time: string;
  city: 'akwa_ibom' | 'ibadan' | 'lagos' | 'port_harcourt';
  ticket_price?: number;
  max_attendees: number;
  image_url?: string;
  talent_ids?: number[];
  requirements?: string;
  featured?: boolean;
  status?: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  revenue?: number;
  costs?: number;
}

export interface CreateSponsorData {
  company_name: string;
  contact_email: string;
  contact_phone?: string;
  sponsorship_level: 'platinum' | 'gold' | 'silver' | 'bronze';
  logo_url?: string;
  website?: string;
  description?: string;
  sponsorship_amount?: number;
}

export interface CityData {
  id: string;
  name: string;
  population: number;
  feasibility_score: number;
  advantages: string[];
  challenges: string[];
  estimated_setup_cost: number;
  projected_monthly_revenue: number;
  target_capacity: number;
  strategy: string;
  status: string;
}

export interface FinanceSummary {
  emergency_fund: { current: number; target: number; currency: string; percent: number };
  venue_fund: { current: number; target: number; currency: string; percent: number };
  monthly_income: number;
  monthly_expenses: number;
  monthly_savings: number;
  savings_rate: number;
  projections: { month: number; projected_savings: number }[];
}

export interface Document {
  id: number;
  name: string;
  category: string;
  path: string;
  size: string;
}

export interface Payment {
  id: number;
  ticket_id: number;
  amount: number;
  currency: string;
  reference: string;
  gateway_response?: any;
  created_at: string;
}

// ── Phase 2 Types ─────────────────────────────────────────────────────────────

export interface Review {
  id: number;
  user_id: number;
  reviewer_name?: string;
  reviewable_type: 'event' | 'talent' | 'venue';
  reviewable_id: number;
  rating: number;
  comment?: string;
  verified: boolean;
  approved: boolean;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: number;
  sender_id: number;
  receiver_id: number;
  sender_name?: string;
  content: string;
  type: 'text' | 'image' | 'file';
  read: boolean;
  read_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  user_id: number;
  user_name: string;
  last_message_at: string;
  unread_count: number;
}

export interface AdminOverview {
  users:    { total: number; admins: number; talents: number; sponsors: number; regular: number; active: number };
  talents:  { total: number; verified: number };
  events:   { total: number; upcoming: number; completed: number; revenue: number };
  sponsors: { total: number; active: number; platinum: number; gold: number };
  tickets:  { total: number; confirmed: number; revenue: number };
  reviews:  { total: number; approved: number; avg_rating: number };
}

export interface RevenueReport {
  monthly_income:   number;
  monthly_expenses: number;
  monthly_savings:  number;
  emergency_fund:   number;
  venue_fund:       number;
  event_revenue:    number;
  ticket_revenue:   number;
  total_sponsors:   number;
  sponsor_value:    number;
}

// ── Phase 2: Partner & Advisory Board Types ───────────────────────────────────

export interface Partner {
  id: number;
  company_name: string;
  contact_name: string;
  contact_email: string;
  contact_phone?: string;
  type: 'anchor' | 'strategic' | 'media' | 'technology' | 'financial' | 'community';
  status: 'prospect' | 'contacted' | 'negotiating' | 'loi_sent' | 'loi_signed' | 'active' | 'inactive';
  description?: string;
  deal_value?: number;
  website?: string;
  loi_sent_date?: string;
  loi_signed_date?: string;
  contract_start?: string;
  contract_end?: string;
  notes?: string;
  created_by: number;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

export interface AdvisoryMember {
  id: number;
  name: string;
  title: string;
  email?: string;
  phone?: string;
  expertise: 'business' | 'legal' | 'finance' | 'technology' | 'entertainment' | 'marketing' | 'operations' | 'community';
  status: 'invited' | 'confirmed' | 'active' | 'inactive';
  bio?: string;
  linkedin_url?: string;
  joined_date?: string;
  contributions?: string;
  created_at: string;
  updated_at: string;
}

// ── Phase 3 Types ─────────────────────────────────────────────────────────────

export interface VenueSite {
  id: number;
  name: string;
  address: string;
  city: 'akwa_ibom' | 'ibadan' | 'lagos' | 'port_harcourt';
  status: 'identified' | 'visited' | 'shortlisted' | 'negotiating' | 'acquired' | 'rejected' | 'operational';
  estimated_cost?: number;
  estimated_investment?: number;
  asking_price?: number;
  capacity?: number;
  description?: string;
  location?: string;
  planned_opening_date?: string;
  pros?: string;
  cons?: string;
  score?: number;
  visit_date?: string;
  contact_name?: string;
  contact_phone?: string;
  notes?: string;
  created_by: number;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

export interface FinancingLOI {
  id: number;
  institution_name: string;
  contact_name?: string;
  contact_email?: string;
  contact_phone?: string;
  type: 'bank_loan' | 'investor' | 'grant' | 'crowdfunding' | 'personal' | 'other';
  status: 'prospect' | 'contacted' | 'application_submitted' | 'pre_approved' | 'approved' | 'rejected' | 'withdrawn';
  amount_requested?: number;
  amount_approved?: number;
  interest_rate?: number;
  term_months?: number;
  application_date?: string;
  decision_date?: string;
  notes?: string;
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface Phase3Summary {
  emergency_fund: { current: number; target: number; percent: number; months_remaining: number | null };
  venue_fund:     { current: number; target: number; percent: number; months_remaining: number | null };
  monthly_savings: number;
  financing: { total: number; total_requested: number; total_approved: number; pre_approved: number; approved: number };
  sites:     { total: number; shortlisted: number; visited: number; acquired: number };
  gate3_ready: boolean;
}

// ── Phase 4 Types ─────────────────────────────────────────────────────────────

export interface TermSheet {
  id: number;
  title: string;
  venue_site_id?: number;
  site_name?: string;
  site_city?: string;
  type: 'purchase' | 'lease' | 'lease_to_own' | 'joint_venture';
  status: 'draft' | 'sent' | 'under_review' | 'negotiating' | 'signed' | 'rejected' | 'expired';
  deal_value?: number;
  deposit_amount?: number;
  counterparty_name?: string;
  counterparty_email?: string;
  counterparty_phone?: string;
  sent_date?: string;
  signed_date?: string;
  expiry_date?: string;
  key_terms?: string;
  notes?: string;
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface RenovationMilestone {
  id: number;
  title: string;
  description?: string;
  venue_site_id?: number;
  site_name?: string;
  category: 'planning' | 'permits' | 'demolition' | 'construction' | 'fit_out' | 'equipment' | 'testing' | 'launch';
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  estimated_cost?: number;
  actual_cost?: number;
  planned_start?: string;
  planned_end?: string;
  actual_end?: string;
  order: number;
  notes?: string;
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface Phase4Summary {
  term_sheets: { total: number; signed: number; negotiating: number; total_value: number };
  renovation:  { total: number; completed: number; in_progress: number; total_cost: number; progress_pct: number };
  events:      { total: number; upcoming: number; revenue: number };
  revenue_streams: { total: number; active: number; revenue_generating: number; monthly_projection: number; annual_projection: number };
  gate4_ready: boolean;
}

export interface GovernanceItem {
  id: number;
  title: string;
  category?: 'structure' | 'policies' | 'roles' | 'compliance' | 'education' | 'community' | 'charter' | 'board' | 'audit' | 'expansion';
  status: 'draft' | 'approved' | 'implemented';
  description?: string;
  priority?: number;
  target_date?: string;
  completed_date?: string;
  notes?: string;
  created_by?: number;
  created_at: string;
  updated_at: string;
}

export interface Phase5Summary {
  governance: {
    total: number;
    active: number;
    approved: number;
    charter: number;
    education: number;
    expansion: number;
  };
  scale: {
    venues: number;
    talents: number;
    events: number;
    revenue: number;
  };
  gate5_ready: boolean;
}

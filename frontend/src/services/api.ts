import axios from 'axios';
import toast from 'react-hot-toast';
import { notificationBus } from '../components/premium/NotificationCenter';
import {
  User,
  Talent,
  Event,
  Ticket,
  Sponsor,
  Phase,
  Deliverable,
  LoginCredentials,
  RegisterData,
  AuthResponse,
  CreateTalentData,
  CreateEventData,
  CreateSponsorData,
  PhaseProgress,
  PaginatedResponse,
  FinanceSummary,
  CityData,
  Document,
  Review,
  Message,
  Conversation,
  AdminOverview,
  RevenueReport,
} from '../types';

const API_BASE_URL = (() => {
  // If an explicit API URL is set via env, use it
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl && envUrl !== 'http://localhost:8000/api/v1') return envUrl;

  // In production builds served to mobile/network devices:
  // Use the same host that served the page, but on port 8000
  // This means: if the page loaded from http://192.168.1.114:3001,
  // the API will be at http://192.168.1.114:8000/api/v1
  if (typeof window !== 'undefined') {
    const { hostname, protocol } = window.location;
    // If accessed via network IP (not localhost), use that IP for API too
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
      return `${protocol}//${hostname}:8000/api/v1`;
    }
  }

  return envUrl || 'http://localhost:8000/api/v1';
})();

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000, // 15 second timeout — prevents hanging on slow mobile connections
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isLoginRoute  = window.location.pathname === '/login';
      const isAuthEndpoint = error.config?.url?.includes('/auth/');
      if (!isLoginRoute && !isAuthEndpoint) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        toast.error('Session expired. Please login again.');
        notificationBus.emit({ type: 'warning', title: 'Session Expired', message: 'Your session has expired. Please log in again.' });
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login:    async (credentials: LoginCredentials): Promise<AuthResponse> => (await api.post('/auth/login', credentials)).data,
  register: async (data: RegisterData): Promise<AuthResponse>            => (await api.post('/auth/register', data)).data,
  logout:   async (): Promise<void>                                       => { await api.post('/auth/logout'); },
  me:       async (): Promise<User>                                       => (await api.get('/users/me')).data,
};

export const talentApi = {
  getTalents: async (params?: { page?: number; limit?: number; search?: string; category?: string; verified?: boolean }): Promise<PaginatedResponse<Talent>> =>
    (await api.get('/talents', { params })).data,
  getTalent:    async (id: number): Promise<Talent>                          => (await api.get(`/talents/${id}`)).data,
  createTalent: async (data: CreateTalentData): Promise<Talent>              => (await api.post('/talents', data)).data,
  updateTalent: async (id: number, data: Partial<CreateTalentData>): Promise<Talent> => (await api.put(`/talents/${id}`, data)).data,
  deleteTalent: async (id: number): Promise<void>                            => { await api.delete(`/talents/${id}`); },
};

export const eventApi = {
  getEvents: async (params?: { page?: number; limit?: number; search?: string; city?: string; status?: string; featured?: boolean }): Promise<PaginatedResponse<Event>> =>
    (await api.get('/events', { params })).data,
  getEvent:    async (id: number): Promise<Event>                          => (await api.get(`/events/${id}`)).data,
  createEvent: async (data: CreateEventData): Promise<Event>               => (await api.post('/events', data)).data,
  updateEvent: async (id: number, data: Partial<CreateEventData>): Promise<Event> => (await api.put(`/events/${id}`, data)).data,
  deleteEvent: async (id: number): Promise<void>                           => { await api.delete(`/events/${id}`); },
};

export const ticketApi = {
  getEventTickets: async (eventId: number): Promise<Ticket[]>              => (await api.get(`/events/${eventId}/tickets`)).data.data,
  purchaseTicket:  async (eventId: number, quantity: number): Promise<Ticket> => (await api.post(`/events/${eventId}/tickets`, { quantity })).data,
  getTicket:       async (id: number): Promise<Ticket>                     => (await api.get(`/tickets/${id}`)).data,
  checkInTicket:   async (id: number): Promise<Ticket>                     => (await api.put(`/tickets/${id}/check-in`)).data,
};

export const sponsorApi = {
  getSponsors: async (params?: { sponsorship_level?: string; search?: string }): Promise<Sponsor[]> =>
    (await api.get('/sponsors', { params })).data.data,
  getSponsor:    async (id: number): Promise<Sponsor>                          => (await api.get(`/sponsors/${id}`)).data,
  createSponsor: async (data: CreateSponsorData): Promise<Sponsor>             => (await api.post('/sponsors', data)).data,
  updateSponsor: async (id: number, data: Partial<CreateSponsorData>): Promise<Sponsor> => (await api.put(`/sponsors/${id}`, data)).data,
  deleteSponsor: async (id: number): Promise<void>                             => { await api.delete(`/sponsors/${id}`); },
};

export const phaseApi = {
  getPhases:      async (): Promise<Phase[]>                                   => (await api.get('/phases')).data.data,
  getPhase:       async (id: number): Promise<Phase>                           => (await api.get(`/phases/${id}`)).data,
  updateProgress: async (phaseId: number, deliverableId: number, completed: boolean, notes?: string): Promise<PhaseProgress> =>
    (await api.post(`/phases/${phaseId}/progress`, { deliverable_id: deliverableId, completed, notes })).data,
  getDeliverables: async (phaseId: number): Promise<Deliverable[]>             => (await api.get(`/phases/${phaseId}/deliverables`)).data,
};

export const getPhases           = phaseApi.getPhases;
export const updatePhaseProgress = phaseApi.updateProgress;

export const financeApi = {
  getSummary: async (): Promise<FinanceSummary> => (await api.get('/finance/summary')).data,
  update:     async (data: Record<string, number>): Promise<FinanceSummary> => (await api.put('/finance/summary', data)).data,
};

export const documentApi = {
  getDocuments: async (): Promise<{ data: Document[]; meta: { total: number } }> => (await api.get('/documents')).data,
};

export const cityApi = {
  getCities: async (): Promise<{ data: CityData[]; meta: { total: number } }> => (await api.get('/cities')).data,
  getCity:   async (id: string): Promise<CityData>                            => (await api.get(`/cities/${id}`)).data,
};

export const venueApi = {
  getVenues: async (): Promise<{ data: any[]; meta: { total: number } }> => (await api.get('/venues')).data,
  getVenue:  async (id: number): Promise<any>                            => (await api.get(`/venues/${id}`)).data,
};

export interface SystemStats {
  users: number;
  talents: number;
  events: number;
  sponsors: number;
  phases: number;
  memory_usage: number;
  peak_memory: number;
  uptime: { uptime: string; timestamp: string };
  disk_usage: { total: string; free: string; used: string; percentage: number };
  php_version: string;
  laravel_version: string;
}

export const systemApi = {
  getStats: async (): Promise<{ success: boolean; data: SystemStats }> => (await api.get('/system/stats')).data,
};

// ── Phase 2 API Services ──────────────────────────────────────────────────────

export const reviewApi = {
  getReviews: async (type: string, id: number): Promise<{ data: Review[]; meta: any }> =>
    (await api.get('/reviews', { params: { type, id } })).data,
  createReview: async (data: { reviewable_type: string; reviewable_id: number; rating: number; comment?: string }): Promise<Review> =>
    (await api.post('/reviews', data)).data,
  deleteReview: async (id: number): Promise<void> => { await api.delete(`/reviews/${id}`); },
};

export const messageApi = {
  getConversations: async (): Promise<{ data: Conversation[] }> =>
    (await api.get('/messages/conversations')).data,
  getThread: async (userId: number): Promise<{ data: Message[] }> =>
    (await api.get(`/messages/${userId}`)).data,
  sendMessage: async (receiverId: number, content: string): Promise<Message> =>
    (await api.post('/messages', { receiver_id: receiverId, content })).data,
  getUnreadCount: async (): Promise<{ unread_count: number }> =>
    (await api.get('/messages/unread')).data,
};

export const adminApi = {
  getOverview:      async (): Promise<AdminOverview>   => (await api.get('/admin/overview')).data,
  getUsers:         async (params?: any): Promise<any> => (await api.get('/admin/users', { params })).data,
  toggleUser:       async (id: number): Promise<any>   => (await api.put(`/admin/users/${id}/toggle`)).data,
  verifyTalent:     async (id: number): Promise<any>   => (await api.put(`/admin/talents/${id}/verify`)).data,
  moderateReview:   async (id: number, approved: boolean): Promise<any> =>
    (await api.put(`/admin/reviews/${id}/moderate`, { approved })).data,
  getRevenueReport: async (): Promise<RevenueReport>   => (await api.get('/admin/revenue')).data,
};

export default api;

// ── Partner & Advisory Board API ──────────────────────────────────────────────

import type { Partner, AdvisoryMember } from '../types';

export const partnerApi = {
  getAll:   async (): Promise<{ data: Partner[]; meta: any }> => (await api.get('/partners')).data,
  getOne:   async (id: number): Promise<Partner>              => (await api.get(`/partners/${id}`)).data,
  create:   async (data: Partial<Partner>): Promise<Partner>  => (await api.post('/partners', data)).data,
  update:   async (id: number, data: Partial<Partner>): Promise<Partner> => (await api.put(`/partners/${id}`, data)).data,
  remove:   async (id: number): Promise<void>                 => { await api.delete(`/partners/${id}`); },
  sendLOI:  async (id: number): Promise<Partner>              => (await api.post(`/partners/${id}/loi/send`)).data,
  signLOI:  async (id: number): Promise<Partner>              => (await api.post(`/partners/${id}/loi/sign`)).data,
};

export const advisoryApi = {
  getAll:  async (): Promise<{ data: AdvisoryMember[]; meta: any }> => (await api.get('/advisory-board')).data,
  create:  async (data: Partial<AdvisoryMember>): Promise<AdvisoryMember> => (await api.post('/advisory-board', data)).data,
  update:  async (id: number, data: Partial<AdvisoryMember>): Promise<AdvisoryMember> => (await api.put(`/advisory-board/${id}`, data)).data,
  remove:  async (id: number): Promise<void> => { await api.delete(`/advisory-board/${id}`); },
};

// ── Payment API ───────────────────────────────────────────────────────────────

export const paymentApi = {
  initiate: async (eventId: number, quantity: number): Promise<{
    ticket_id: number;
    reference: string;
    authorization_url: string;
    access_code: string;
    amount: number;
    public_key: string;
    free?: boolean;
    ticket?: any;
    message?: string;
  }> => (await api.post(`/payments/initiate/${eventId}`, { quantity })).data,

  verify: async (reference: string): Promise<{ message: string; ticket: any }> =>
    (await api.post('/payments/verify', { reference })).data,

  myTickets: async (): Promise<{ data: any[] }> =>
    (await api.get('/payments/my-tickets')).data,
};

// ── Phase 3 API ───────────────────────────────────────────────────────────────

import type { VenueSite, FinancingLOI, Phase3Summary } from '../types';

export const venueSiteApi = {
  getAll:  async (): Promise<{ data: VenueSite[]; meta: any }> => (await api.get('/venue-sites')).data,
  getOne:  async (id: number): Promise<VenueSite>              => (await api.get(`/venue-sites/${id}`)).data,
  create:  async (data: Partial<VenueSite>): Promise<VenueSite>=> (await api.post('/venue-sites', data)).data,
  update:  async (id: number, data: Partial<VenueSite>): Promise<VenueSite> => (await api.put(`/venue-sites/${id}`, data)).data,
  remove:  async (id: number): Promise<void>                   => { await api.delete(`/venue-sites/${id}`); },
};

export const financingApi = {
  getAll:  async (): Promise<{ data: FinancingLOI[]; meta: any }> => (await api.get('/financing')).data,
  create:  async (data: Partial<FinancingLOI>): Promise<FinancingLOI> => (await api.post('/financing', data)).data,
  update:  async (id: number, data: Partial<FinancingLOI>): Promise<FinancingLOI> => (await api.put(`/financing/${id}`, data)).data,
  remove:  async (id: number): Promise<void> => { await api.delete(`/financing/${id}`); },
  getPhase3Summary: async (): Promise<Phase3Summary> => (await api.get('/phase3/summary')).data,
};

// ── Phase 4 API ───────────────────────────────────────────────────────────────

import type { TermSheet, RenovationMilestone, Phase4Summary } from '../types';

export const termSheetApi = {
  getAll:  async (): Promise<{ data: TermSheet[]; meta: any }> => (await api.get('/term-sheets')).data,
  create:  async (data: Partial<TermSheet>): Promise<TermSheet> => (await api.post('/term-sheets', data)).data,
  update:  async (id: number, data: Partial<TermSheet>): Promise<TermSheet> => (await api.put(`/term-sheets/${id}`, data)).data,
  remove:  async (id: number): Promise<void> => { await api.delete(`/term-sheets/${id}`); },
};

export const renovationApi = {
  getAll:  async (): Promise<{ data: RenovationMilestone[]; meta: any }> => (await api.get('/renovation')).data,
  create:  async (data: Partial<RenovationMilestone>): Promise<RenovationMilestone> => (await api.post('/renovation', data)).data,
  update:  async (id: number, data: Partial<RenovationMilestone>): Promise<RenovationMilestone> => (await api.put(`/renovation/${id}`, data)).data,
  remove:  async (id: number): Promise<void> => { await api.delete(`/renovation/${id}`); },
  getPhase4Summary: async (): Promise<Phase4Summary> => (await api.get('/phase4/summary')).data,
};

// ── Phase 5 API ───────────────────────────────────────────────────────────────

import type { GovernanceItem, Phase5Summary } from '../types';

export const governanceApi = {
  getAll:  async (): Promise<{ data: GovernanceItem[]; meta: any }> => (await api.get('/governance')).data,
  create:  async (data: Partial<GovernanceItem>): Promise<GovernanceItem> => (await api.post('/governance', data)).data,
  update:  async (id: number, data: Partial<GovernanceItem>): Promise<GovernanceItem> => (await api.put(`/governance/${id}`, data)).data,
  remove:  async (id: number): Promise<void> => { await api.delete(`/governance/${id}`); },
  getPhase5Summary: async (): Promise<Phase5Summary> => (await api.get('/phase5/summary')).data,
};

// ── Revenue Streams API ────────────────────────────────────────────────────────

export interface RevenueStream {
  id: number;
  name: string;
  source: 'ticketing' | 'fbb' | 'venue-rental' | 'merchandise' | 'sponsorship' | 'other';
  monthly_projection: number;
  annual_projection: number;
  status: 'inactive' | 'active' | 'revenue_generating';
  description: string | null;
  owner: string | null;
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface RevenueStreamSummary {
  total_streams: number;
  active_streams: number;
  revenue_generating: number;
  inactive_streams: number;
  monthly_projection: number;
  annual_projection: number;
  by_source: Record<string, number>;
}

export const revenueStreamApi = {
  getAll: async (): Promise<{ data: RevenueStream[]; meta: any }> => (await api.get('/revenue-streams')).data,
  getOne: async (id: number): Promise<RevenueStream> => (await api.get(`/revenue-streams/${id}`)).data,
  create: async (data: Partial<RevenueStream>): Promise<RevenueStream> => (await api.post('/revenue-streams', data)).data,
  update: async (id: number, data: Partial<RevenueStream>): Promise<RevenueStream> => (await api.put(`/revenue-streams/${id}`, data)).data,
  remove: async (id: number): Promise<void> => { await api.delete(`/revenue-streams/${id}`); },
  getSummary: async (): Promise<RevenueStreamSummary> => (await api.get('/revenue-streams/summary')).data,
};

// ── Education API (Education Fund) ─────────────────────────────────────────────

export const educationApi = {
  getAll: async (): Promise<{ data: GovernanceItem[]; meta: any }> => {
    const response = await governanceApi.getAll();
    return {
      data: response.data.filter(item => item.category === 'education'),
      meta: response.meta,
    };
  },
  create: async (data: Partial<GovernanceItem>): Promise<GovernanceItem> => 
    governanceApi.create({ ...data, category: 'education' } as Partial<GovernanceItem>),
  update: async (id: number, data: Partial<GovernanceItem>): Promise<GovernanceItem> =>
    governanceApi.update(id, { ...data, category: 'education' } as Partial<GovernanceItem>),
  remove: async (id: number): Promise<void> => governanceApi.remove(id),
};

// ── Life OS — Tasks API ────────────────────────────────────────────────────────

export interface Task {
  id: number;
  user_id: number;
  title: string;
  description?: string;
  category: 'daily' | 'weekly' | 'project' | 'habit' | 'goal' | 'career' | 'trading' | 'roar_arena' | 'personal' | 'family';
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'deferred';
  due_date?: string;
  completed_at?: string;
  recurring: boolean;
  recurrence?: 'daily' | 'weekly' | 'monthly';
  streak: number;
  notes?: string;
  order: number;
  created_at: string;
  updated_at: string;
}

export const taskApi = {
  getAll:       async (params?: any): Promise<{ data: Task[]; meta: any }> => (await api.get('/tasks', { params })).data,
  create:       async (data: Partial<Task>): Promise<Task>                 => (await api.post('/tasks', data)).data,
  update:       async (id: number, data: Partial<Task>): Promise<Task>     => (await api.put(`/tasks/${id}`, data)).data,
  remove:       async (id: number): Promise<void>                          => { await api.delete(`/tasks/${id}`); },
  todaySummary: async (): Promise<any>                                     => (await api.get('/tasks/today')).data,
};

// ── Life OS — Habits API ───────────────────────────────────────────────────────

export interface Habit {
  id: number;
  user_id: number;
  title: string;
  description?: string;
  category: 'health' | 'discipline' | 'learning' | 'finance' | 'career' | 'family' | 'spiritual';
  frequency: 'daily' | 'weekly';
  icon?: string;
  color: string;
  target_streak: number;
  current_streak: number;
  longest_streak: number;
  total_completions: number;
  last_completed?: string;
  active: boolean;
  reminder_time?: string;
  created_at: string;
  updated_at: string;
}

export const habitApi = {
  getAll:   async (): Promise<{ data: Habit[]; completed_today: number[]; meta: any }> => (await api.get('/habits')).data,
  create:   async (data: Partial<Habit>): Promise<Habit>                               => (await api.post('/habits', data)).data,
  update:   async (id: number, data: Partial<Habit>): Promise<Habit>                   => (await api.put(`/habits/${id}`, data)).data,
  remove:   async (id: number): Promise<void>                                           => { await api.delete(`/habits/${id}`); },
  toggle:   async (id: number): Promise<{ completed: boolean; streak: number }>        => (await api.post(`/habits/${id}/toggle`)).data,
  history:  async (id: number): Promise<{ dates: string[] }>                           => (await api.get(`/habits/${id}/history`)).data,
};

// ── Life OS — Goals API ────────────────────────────────────────────────────────

export interface LifeGoal {
  id: number;
  user_id: number;
  title: string;
  description?: string;
  category: 'financial' | 'career' | 'health' | 'family' | 'education' | 'roar_arena' | 'trading' | 'personal' | 'spiritual';
  timeframe: '1_month' | '3_months' | '6_months' | '1_year' | '3_years' | '5_years' | '10_years';
  status: 'not_started' | 'in_progress' | 'completed' | 'paused';
  progress_pct: number;
  target_value?: number;
  current_value?: number;
  unit?: string;
  target_date?: string;
  completed_date?: string;
  milestones?: string;
  notes?: string;
  order: number;
  created_at: string;
  updated_at: string;
}

export const lifeGoalApi = {
  getAll:  async (params?: any): Promise<{ data: LifeGoal[]; meta: any }> => (await api.get('/life-goals', { params })).data,
  create:  async (data: Partial<LifeGoal>): Promise<LifeGoal>             => (await api.post('/life-goals', data)).data,
  update:  async (id: number, data: Partial<LifeGoal>): Promise<LifeGoal> => (await api.put(`/life-goals/${id}`, data)).data,
  remove:  async (id: number): Promise<void>                              => { await api.delete(`/life-goals/${id}`); },
};

// ── Trading Journal API ────────────────────────────────────────────────────────

export interface TradeEntry {
  id: number;
  user_id: number;
  trade_date: string;
  pair: string;
  direction: 'long' | 'short';
  session?: 'london' | 'new_york' | 'asian' | 'overlap';
  entry_price: number;
  stop_loss: number;
  take_profit?: number;
  exit_price?: number;
  lot_size?: number;
  risk_amount?: number;
  pnl?: number;
  pnl_pips?: number;
  rr_ratio?: number;
  result: 'win' | 'loss' | 'breakeven' | 'open';
  strategy: 'trend_follow' | 'breakout' | 'reversal' | 'scalp' | 'swing' | 'other';
  setup_notes?: string;
  review_notes?: string;
  screenshot_url?: string;
  followed_plan: boolean;
  emotion_score?: number;
  created_at: string;
  updated_at: string;
}

export interface TradingStats {
  total_trades: number;
  wins: number;
  losses: number;
  breakeven: number;
  open: number;
  win_rate: number;
  total_pnl: number;
  avg_rr: number;
  best_trade: number;
  worst_trade: number;
  followed_plan: number;
}

export const tradingApi = {
  getAll:    async (params?: any): Promise<{ data: TradeEntry[]; stats: TradingStats }> => (await api.get('/trading', { params })).data,
  create:    async (data: Partial<TradeEntry>): Promise<TradeEntry>                     => (await api.post('/trading', data)).data,
  update:    async (id: number, data: Partial<TradeEntry>): Promise<TradeEntry>         => (await api.put(`/trading/${id}`, data)).data,
  remove:    async (id: number): Promise<void>                                          => { await api.delete(`/trading/${id}`); },
  riskCalc:  async (params: { account_balance: number; risk_pct?: number; entry: number; stop_loss: number }): Promise<any> =>
    (await api.post('/trading/risk-calc', params)).data,
};

// ── Career Tracker API ─────────────────────────────────────────────────────────

export interface CareerApplication {
  id: number;
  user_id: number;
  company: string;
  position: string;
  type: 'marine' | 'tech' | 'trading' | 'other';
  status: 'draft' | 'applied' | 'interview' | 'offer' | 'rejected' | 'withdrawn' | 'accepted';
  applied_date?: string;
  follow_up_date?: string;
  interview_date?: string;
  salary_offered?: number;
  currency: string;
  location?: string;
  contact_name?: string;
  contact_email?: string;
  source?: string;
  notes?: string;
  cv_version?: string;
  created_at: string;
  updated_at: string;
}

export const careerApi = {
  getAll:  async (params?: any): Promise<{ data: CareerApplication[]; meta: any }> => (await api.get('/career', { params })).data,
  create:  async (data: Partial<CareerApplication>): Promise<CareerApplication>    => (await api.post('/career', data)).data,
  update:  async (id: number, data: Partial<CareerApplication>): Promise<CareerApplication> => (await api.put(`/career/${id}`, data)).data,
  remove:  async (id: number): Promise<void>                                       => { await api.delete(`/career/${id}`); },
};

import { useState, useEffect, useCallback } from 'react';
import { talentApi, eventApi, sponsorApi, phaseApi, financeApi, documentApi, cityApi, systemApi, reviewApi, messageApi, adminApi, SystemStats } from '../services/api';
import api from '../services/api';
import type { PaginatedResponse, Talent, Event, Sponsor, Phase, FinanceSummary, CityData, Document, Review, Message, Conversation, AdminOverview, RevenueReport } from '../types';

// Simple cache implementation
const cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function getCachedData(key: string): any | null {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < cached.ttl) {
    return cached.data;
  }
  return null;
}

function setCachedData(key: string, data: any): void {
  cache.set(key, { data, timestamp: Date.now(), ttl: CACHE_TTL });
}

/** Call this after any mutation to force the next fetch to hit the server */
export function clearCache(keyPrefix?: string): void {
  if (!keyPrefix) {
    cache.clear();
    return;
  }
  for (const key of cache.keys()) {
    if (key.startsWith(keyPrefix)) cache.delete(key);
  }
}

// Generic API hook with caching
export function useApi<T>(
  apiCall: () => Promise<T>,
  dependencies: any[] = [],
  cacheKey?: string
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trigger, setTrigger] = useState(0);

  const refetch = useCallback(() => setTrigger(t => t + 1), []);

  useEffect(() => {
    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        if (cacheKey) {
          const cachedData = getCachedData(cacheKey);
          if (cachedData) {
            if (!cancelled) {
              setData(cachedData);
              setLoading(false);
            }
            return;
          }
        }

        // Add 8 second timeout for API calls
        timeoutId = setTimeout(() => {
          if (!cancelled) {
            setError('Connection timeout');
            setLoading(false);
          }
        }, 8000);

        const result = await apiCall();
        if (timeoutId) clearTimeout(timeoutId);
        
        if (!cancelled) {
          setData(result);
          if (cacheKey) setCachedData(cacheKey, result);
        }
      } catch (err) {
        if (timeoutId) clearTimeout(timeoutId);
        if (!cancelled) setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
        if (!cancelled) setLoading(false);
      }
    };
    fetchData();
    return () => {
      cancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencies, trigger]);

  return { data, loading, error, refetch };
}

export function useTalents(params?: { page?: number; limit?: number }) {
  const cacheKey = `talents_${JSON.stringify(params)}`;
  return useApi<PaginatedResponse<Talent>>(() => talentApi.getTalents(params), [params?.page, params?.limit], cacheKey);
}

export function useTalent(id: number) {
  return useApi<Talent>(() => talentApi.getTalent(id), [id]);
}

export function useEvents(params?: { page?: number; limit?: number }) {
  const cacheKey = `events_${JSON.stringify(params)}`;
  return useApi<PaginatedResponse<Event>>(() => eventApi.getEvents(params), [params?.page, params?.limit], cacheKey);
}

export function useEvent(id: number) {
  return useApi<Event>(() => eventApi.getEvent(id), [id]);
}

export function useSponsors() {
  const result = useApi<Sponsor[]>(() => sponsorApi.getSponsors(), [], 'sponsors_all');
  return { ...result, data: result.data ?? [] as Sponsor[] };
}

export function useSponsor(id: number) {
  return useApi<Sponsor>(() => sponsorApi.getSponsor(id), [id]);
}

export function usePhases() {
  return useApi<Phase[]>(() => phaseApi.getPhases(), [], 'phases_all');
}

export function usePhase(id: number) {
  return useApi<Phase>(() => phaseApi.getPhase(id), [id]);
}

export function useFinance() {
  return useApi<FinanceSummary>(() => financeApi.getSummary(), [], 'finance_summary');
}

export function useDocuments() {
  return useApi<{ data: Document[]; meta: { total: number } }>(() => documentApi.getDocuments(), [], 'documents');
}

export function useCities() {
  return useApi<{ data: CityData[]; meta: { total: number } }>(() => cityApi.getCities(), [], 'cities');
}

export function useVenues(city?: string) {
  const cacheKey = `venues_${city || 'all'}`;
  return useApi<{ data: any[]; meta: { total: number } }>(
    () => api.get('/venues', { params: city ? { city } : {} }).then(r => r.data),
    [city],
    cacheKey
  );
}

export function useSystemStats() {
  return useApi<{ success: boolean; data: SystemStats }>(() => systemApi.getStats(), [], 'system_stats');
}

// ── Phase 2 Hooks ─────────────────────────────────────────────────────────────

export function useReviews(type: string, id: number) {
  return useApi<{ data: Review[]; meta: any }>(
    () => reviewApi.getReviews(type, id),
    [type, id],
    `reviews_${type}_${id}`
  );
}

export function useConversations() {
  return useApi<{ data: Conversation[] }>(() => messageApi.getConversations(), [], 'conversations');
}

export function useMessageThread(userId: number) {
  return useApi<{ data: Message[] }>(() => messageApi.getThread(userId), [userId]);
}

export function useAdminOverview() {
  return useApi<AdminOverview>(() => adminApi.getOverview(), [], 'admin_overview');
}

export function useRevenueReport() {
  return useApi<RevenueReport>(() => adminApi.getRevenueReport(), [], 'revenue_report');
}

// ── Partner & Advisory Board Hooks ────────────────────────────────────────────

import { partnerApi, advisoryApi } from '../services/api';
import type { Partner, AdvisoryMember } from '../types';

export function usePartners() {
  return useApi<{ data: Partner[]; meta: any }>(() => partnerApi.getAll(), [], 'partners_all');
}

export function useAdvisoryBoard() {
  return useApi<{ data: AdvisoryMember[]; meta: any }>(() => advisoryApi.getAll(), [], 'advisory_board');
}

// ── Phase 3 Hooks ─────────────────────────────────────────────────────────────

import { venueSiteApi, financingApi } from '../services/api';
import type { VenueSite, FinancingLOI, Phase3Summary } from '../types';

export function useVenueSites() {
  return useApi<{ data: VenueSite[]; meta: any }>(() => venueSiteApi.getAll(), [], 'venue_sites');
}

export function useFinancingLOIs() {
  return useApi<{ data: FinancingLOI[]; meta: any }>(() => financingApi.getAll(), [], 'financing_lois');
}

export function usePhase3Summary() {
  return useApi<Phase3Summary>(() => financingApi.getPhase3Summary(), [], 'phase3_summary');
}

// ── Phase 4 Hooks ─────────────────────────────────────────────────────────────

import { termSheetApi, renovationApi } from '../services/api';
import type { TermSheet, RenovationMilestone, Phase4Summary } from '../types';

export function useTermSheets() {
  return useApi<{ data: TermSheet[]; meta: any }>(() => termSheetApi.getAll(), [], 'term_sheets');
}

export function useRenovationMilestones() {
  return useApi<{ data: RenovationMilestone[]; meta: any }>(() => renovationApi.getAll(), [], 'renovation');
}

export function usePhase4Summary() {
  return useApi<Phase4Summary>(() => renovationApi.getPhase4Summary(), [], 'phase4_summary');
}

// ── Phase 5 Hooks ─────────────────────────────────────────────────────────────

import { governanceApi, revenueStreamApi } from '../services/api';
import type { GovernanceItem, Phase5Summary } from '../types';
import type { RevenueStream, RevenueStreamSummary } from '../services/api';

export function useGovernanceItems() {
  return useApi<{ data: GovernanceItem[]; meta: any }>(() => governanceApi.getAll(), [], 'governance_all');
}

export function usePhase5Summary() {
  return useApi<Phase5Summary>(() => governanceApi.getPhase5Summary(), [], 'phase5_summary');
}

export function useRevenueStreams() {
  return useApi<{ data: RevenueStream[]; meta: any }>(() => revenueStreamApi.getAll(), [], 'revenue_streams_all');
}

export function useRevenueStreamSummary() {
  return useApi<RevenueStreamSummary>(() => revenueStreamApi.getSummary(), [], 'revenue_streams_summary');
}

// ── Life OS Hooks ─────────────────────────────────────────────────────────────

import { taskApi, habitApi, lifeGoalApi, tradingApi, careerApi } from '../services/api';
import type { Task, Habit, LifeGoal, TradeEntry, CareerApplication } from '../services/api';

export function useTasks(params?: any) {
  return useApi<{ data: Task[]; meta: any }>(() => taskApi.getAll(params), [JSON.stringify(params)], `tasks_${JSON.stringify(params)}`);
}

export function useTodaySummary() {
  return useApi<any>(() => taskApi.todaySummary(), [], 'today_summary');
}

export function useHabits() {
  return useApi<{ data: Habit[]; completed_today: number[]; meta: any }>(() => habitApi.getAll(), [], 'habits_all');
}

export function useLifeGoals(params?: any) {
  return useApi<{ data: LifeGoal[]; meta: any }>(() => lifeGoalApi.getAll(params), [JSON.stringify(params)], `life_goals_${JSON.stringify(params)}`);
}

export function useTrades(params?: any) {
  return useApi<{ data: TradeEntry[]; stats: any }>(() => tradingApi.getAll(params), [JSON.stringify(params)], `trades_${JSON.stringify(params)}`);
}

export function useCareerApplications(params?: any) {
  return useApi<{ data: CareerApplication[]; meta: any }>(() => careerApi.getAll(params), [JSON.stringify(params)], `career_${JSON.stringify(params)}`);
}

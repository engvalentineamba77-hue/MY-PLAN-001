import React, { useState, useMemo, lazy, Suspense } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { cn } from './utils/cn';
import Card, { CardBody, CardFooter } from './components/premium/Card';
import Button from './components/premium/Button';
import Sidebar from './components/premium/Sidebar';
import Navbar from './components/premium/Navbar';
import PageLayout from './components/premium/PageLayout';
import LifePlanStrategy from './components/premium/LifePlanStrategy';
import EnhancedDashboard from './components/premium/EnhancedDashboard';
import Documents from './components/premium/Documents';
import NotificationCenter from './components/premium/NotificationCenter';
import AnalyticsDashboard from './components/premium/AnalyticsDashboard';
import PerformanceMonitor from './components/premium/PerformanceMonitor';
import DashboardSummary from './components/DashboardSummary';
import PersonnelRegistry from './components/PersonnelRegistry';
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const MessagesPage = lazy(() => import('./pages/MessagesPage'));
const CityFeasibilityPage = lazy(() => import('./pages/CityFeasibilityPage'));
const MonetizationPage = lazy(() => import('./pages/MonetizationPage'));
const ExportPage = lazy(() => import('./pages/ExportPage'));
const PartnerPage = lazy(() => import('./pages/PartnerPage'));
const AdvisoryBoardPage = lazy(() => import('./pages/AdvisoryBoardPage'));
const MyTicketsPage = lazy(() => import('./pages/MyTicketsPage'));
const Phase3Dashboard = lazy(() => import('./pages/Phase3Dashboard'));
const VenueSitesPage = lazy(() => import('./pages/VenueSitesPage'));
const FinancingPage = lazy(() => import('./pages/FinancingPage'));
const VenueOpsPlaybook = lazy(() => import('./pages/VenueOpsPlaybook'));
const VenueFundPlan = lazy(() => import('./pages/VenueFundPlan'));
const Phase4Dashboard = lazy(() => import('./pages/Phase4Dashboard'));
const TermSheetsPage = lazy(() => import('./pages/TermSheetsPage'));
const RenovationPage = lazy(() => import('./pages/RenovationPage'));
const DueDiligencePage = lazy(() => import('./pages/DueDiligencePage'));
// Phase 5
const Phase5Dashboard = lazy(() => import('./pages/Phase5Dashboard'));
const GovernanceCharter = lazy(() => import('./pages/GovernanceCharter'));
const ScalingBlueprintPage = lazy(() => import('./pages/ScalingBlueprintPage'));
const EducationFundPage = lazy(() => import('./pages/EducationFundPage'));
const RevenueStreamPage = lazy(() => import('./pages/RevenueStreamPage'));
const FinancialAuditsPage = lazy(() => import('./pages/FinancialAuditsPage'));
// Life OS
const TradingJournalPage = lazy(() => import('./pages/TradingJournalPage'));
const DailyRoutinePage = lazy(() => import('./pages/DailyRoutinePage'));
const WeeklyReviewPage = lazy(() => import('./pages/WeeklyReviewPage'));
const LifeOSPage = lazy(() => import('./pages/LifeOSPage'));
const LifeGoalsPage = lazy(() => import('./pages/LifeGoalsPage'));
const HabitsPage = lazy(() => import('./pages/HabitsPage'));
const CareerTrackerPage = lazy(() => import('./pages/CareerTrackerPage'));
import { useTalents, useEvents, useSponsors, useFinance, useCities, useSystemStats } from './hooks/useApi';
import './styles/premium.css';

interface SidebarItem {
  id: string;
  name: string;
  icon: string;
  description: string;
}

interface PremiumValionAppProps {
  formPage?: React.ReactNode;
}

const PremiumValionApp: React.FC<PremiumValionAppProps> = ({ formPage }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeSection = useMemo(
    () => location.pathname.split('/').filter(Boolean)[0] || 'dashboard',
    [location.pathname]
  );

  // Read search param from URL (set by Navbar search)
  const searchParam = useMemo(
    () => new URLSearchParams(location.search).get('search')?.toLowerCase() || '',
    [location.search]
  );

  const { data: talentsData,  loading: talentsLoading,  error: talentsError,  refetch: refetchTalents  } = useTalents();
  const { data: eventsData,   loading: eventsLoading,   error: eventsError,   refetch: refetchEvents   } = useEvents();
  const { data: sponsorsData, loading: sponsorsLoading, error: sponsorsError, refetch: refetchSponsors } = useSponsors();
  const { data: financeData,  loading: financeLoading  } = useFinance();
  const { data: citiesData   } = useCities();
  const { data: systemStats  } = useSystemStats();

  // Client-side filtered views
  const filteredTalents = useMemo(() => {
    const list = talentsData?.data || [];
    if (!searchParam) return list;
    return list.filter((t: any) =>
      t.stage_name?.toLowerCase().includes(searchParam) ||
      t.category?.toLowerCase().includes(searchParam) ||
      t.bio?.toLowerCase().includes(searchParam)
    );
  }, [talentsData, searchParam]);

  const filteredEvents = useMemo(() => {
    const list = [...(eventsData?.data || [])].sort((a: any, b: any) => {
      // Upcoming first, then by start_time ascending
      const order = ['upcoming', 'ongoing', 'completed', 'cancelled'];
      const diff = order.indexOf(a.status) - order.indexOf(b.status);
      if (diff !== 0) return diff;
      return new Date(a.start_time).getTime() - new Date(b.start_time).getTime();
    });
    if (!searchParam) return list;
    return list.filter((e: any) =>
      e.title?.toLowerCase().includes(searchParam) ||
      e.city?.toLowerCase().includes(searchParam) ||
      e.description?.toLowerCase().includes(searchParam)
    );
  }, [eventsData, searchParam]);

  const filteredSponsors = useMemo(() => {
    const list = sponsorsData || [];
    if (!searchParam) return list;
    return list.filter((s: any) =>
      s.company_name?.toLowerCase().includes(searchParam) ||
      s.sponsorship_level?.toLowerCase().includes(searchParam) ||
      s.description?.toLowerCase().includes(searchParam)
    );
  }, [sponsorsData, searchParam]);

  const navigation: SidebarItem[] = [
    { id: 'dashboard',    name: 'Strategy Dashboard', icon: 'fas fa-tachometer-alt', description: 'Overview of all phases and progress' },
    { id: 'summary',      name: 'Quick Summary',      icon: 'fas fa-bolt',           description: 'Tactical intel at a glance' },
    { id: 'analytics',    name: 'Analytics',          icon: 'fas fa-chart-bar',      description: 'Platform performance metrics' },
    { id: 'talents',      name: 'Talent Management',  icon: 'fas fa-users',          description: 'Manage and track talent profiles' },
    { id: 'registry',     name: 'Personnel Registry', icon: 'fas fa-id-card',        description: 'Quick talent registry view' },
    { id: 'events',       name: 'Events',             icon: 'fas fa-calendar-alt',   description: 'Organize and manage events' },
    { id: 'sponsors',     name: 'Sponsors',           icon: 'fas fa-handshake',      description: 'Manage sponsor relationships' },
    { id: 'phases',       name: 'Phase Tracker',      icon: 'fas fa-road',           description: 'Track development phases' },
    { id: 'finance',      name: 'Finance Console',    icon: 'fas fa-chart-line',     description: 'Monitor financial metrics' },
    { id: 'documents',    name: 'Document Hub',       icon: 'fas fa-folder',         description: 'Access all documents' },
    // ── Phase 2 ──────────────────────────────────────────────────────────────
    { id: 'cities',       name: 'City Feasibility',   icon: 'fas fa-map-marked-alt', description: 'Market analysis for venue expansion' },
    { id: 'monetization', name: 'Monetization',       icon: 'fas fa-dollar-sign',    description: 'Revenue strategy & projections' },
    { id: 'messages',     name: 'Messages',           icon: 'fas fa-comments',       description: 'Direct messaging' },
    { id: 'export',         name: 'Export & Reports',   icon: 'fas fa-download',       description: 'Download data in CSV/JSON/TXT' },
    { id: 'partners',       name: 'Partner Tracker',    icon: 'fas fa-handshake',      description: 'LOI pipeline & anchor partners' },
    { id: 'advisory-board', name: 'Advisory Board',     icon: 'fas fa-user-tie',       description: 'Governance & expert advisors' },
    { id: 'my-tickets',     name: 'My Tickets',         icon: 'fas fa-ticket-alt',     description: 'Your event tickets & RSVPs' },
    // ── Phase 3 ──────────────────────────────────────────────────────────────
    { id: 'phase3',         name: 'Phase 3 Dashboard',  icon: 'fas fa-landmark',       description: 'Financial readiness overview' },
    { id: 'venue-sites',    name: 'Venue Scouting',     icon: 'fas fa-map-marker-alt', description: 'Track potential venue locations' },
    { id: 'financing',      name: 'Financing Tracker',  icon: 'fas fa-university',     description: 'LOIs and pre-approvals' },
    { id: 'venue-ops',      name: 'Ops Playbook',       icon: 'fas fa-book-open',      description: 'Venue operations procedures' },
    { id: 'venue-fund',     name: 'Venue Fund Plan',    icon: 'fas fa-piggy-bank',     description: 'Fund milestones and strategy' },
    // ── Phase 4 ──────────────────────────────────────────────────────────────
    { id: 'phase4',         name: 'Phase 4 Dashboard',  icon: 'fas fa-building',       description: 'Acquisition & build-out overview' },
    { id: 'term-sheets',    name: 'Term Sheets',        icon: 'fas fa-file-contract',  description: 'Acquisition agreements' },
    { id: 'renovation',     name: 'Renovation Plan',    icon: 'fas fa-hard-hat',       description: 'Build-out milestones' },
    { id: 'due-diligence',  name: 'Due Diligence',      icon: 'fas fa-search',         description: 'Acquisition checklist' },
    // ── Phase 5 ──────────────────────────────────────────────────────────────
    { id: 'phase5',         name: 'Phase 5 Dashboard',  icon: 'fas fa-balance-scale',  description: 'Governance & scaling overview' },
    { id: 'governance',     name: 'Governance Charter', icon: 'fas fa-gavel',          description: 'Corporate governance framework' },
    { id: 'scaling',        name: 'Scaling Blueprint',  icon: 'fas fa-expand-arrows-alt', description: 'Multi-site expansion plan' },
    { id: 'education',      name: 'Education Fund',     icon: 'fas fa-graduation-cap', description: 'Community programs tracker' },
    { id: 'revenue-streams',name: 'Revenue Streams',    icon: 'fas fa-chart-line',     description: 'Revenue implementation tracker' },
    { id: 'financial-audits',name:'Financial Audits',   icon: 'fas fa-shield-check',   description: 'Audit & compliance framework' },
    { id: 'admin',          name: 'Admin Panel',        icon: 'fas fa-shield-alt',     description: 'Platform management' },
    // ── Life OS ──────────────────────────────────────────────────────────────
    { id: 'life-os',        name: 'Life OS Dashboard',  icon: 'fas fa-sun',            description: 'Today\'s tasks, habits & overview' },
    { id: 'life-goals',     name: 'Life Goals',         icon: 'fas fa-bullseye',       description: '10-year vision & milestone tracker' },
    { id: 'habits',         name: 'Habits',             icon: 'fas fa-fire',           description: 'Daily habit streaks & discipline' },
    { id: 'daily-routine',  name: 'Daily Routine',      icon: 'fas fa-list-check',     description: 'Daily execution engine & checklist' },
    { id: 'trading-journal',name: 'Trading Journal',    icon: 'fas fa-chart-line',     description: 'Trade log, P&L & discipline tracker' },
    { id: 'career-tracker', name: 'Career Tracker',     icon: 'fas fa-anchor',         description: 'Marine & tech job applications' },
    { id: 'weekly-review',  name: 'Weekly Review',      icon: 'fas fa-calendar-check', description: 'Sunday review & planning system' },
  ];

  const handleNavigation = (item: SidebarItem) => {
    navigate(`/${item.id}`);
  };

  const renderFooter = () => (
    <div className="bg-gradient-to-br from-black via-gray-900 to-black border-t-2 border-yellow-500 rounded-t-3xl p-8 mt-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <div>
          <h3 className="text-2xl font-black text-yellow-500 mb-4">VALION</h3>
          <p className="text-gray-400 text-sm">10-Year Phase-Gated Development Strategy Platform</p>
          <div className="flex items-center space-x-2 mt-4">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-green-500 text-sm font-semibold">System Operational</span>
          </div>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4">Quick Links</h4>
          <div className="space-y-2">
            {[
              { label: 'Dashboard',        path: '/dashboard' },
              { label: 'Talent Management',path: '/talents' },
              { label: 'Events',           path: '/events' },
              { label: 'Phases',           path: '/phases' },
            ].map(({ label, path }) => (
              <div key={label} onClick={() => navigate(path)}
                className="text-gray-400 text-sm hover:text-yellow-500 cursor-pointer transition-colors">{label}</div>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4">Resources</h4>
          <div className="space-y-2">
            {[
              { label: 'Documentation', path: '/documents' },
              { label: 'Master Plan',   path: '/phases' },
              { label: 'Finance',       path: '/finance' },
              { label: 'Analytics',     path: '/analytics' },
            ].map(({ label, path }) => (
              <div key={label} onClick={() => navigate(path)}
                className="text-gray-400 text-sm hover:text-yellow-500 cursor-pointer transition-colors">{label}</div>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4">System Status</h4>
          <div className="space-y-3">
            {[['Backend', 'Online'], ['Database', 'Connected'], ['API', 'Active']].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between">
                <span className="text-gray-400 text-sm">{k}</span>
                <span className="text-green-500 text-sm font-semibold">{v}</span>
              </div>
            ))}
            {systemStats?.data && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400 text-sm">PHP</span>
                  <span className="text-yellow-500 text-sm font-semibold">{systemStats.data.php_version}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400 text-sm">Disk</span>
                  <span className="text-yellow-500 text-sm font-semibold">{systemStats.data.disk_usage?.percentage}% used</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row items-center justify-between">
        <div className="text-gray-400 text-sm mb-4 md:mb-0">© 2026 VALION LIFE STRATEGY. All rights reserved.</div>
        <div className="flex items-center space-x-6">
          {['Privacy Policy','Terms of Service','Contact'].map(l => (
            <div key={l} className="text-gray-400 text-sm hover:text-yellow-500 cursor-pointer transition-colors">{l}</div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderErrorCard = (msg: string, onRetry: () => void) => (
    <Card variant="elevated">
      <CardBody>
        <div className="text-center py-8">
          <i className="fas fa-exclamation-triangle text-red-500 text-4xl mb-4"></i>
          <h3 className="text-lg font-bold text-red-600 mb-2">Error Loading Data</h3>
          <p className="text-gray-600 mb-4">{msg}</p>
          <Button variant="primary" onClick={onRetry}>
            <i className="fas fa-sync mr-2"></i>Retry
          </Button>
        </div>
      </CardBody>
    </Card>
  );

  const renderTalents = () => (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-black">Talent Management</h2>
          <p className="text-gray-600 mt-2">
            {searchParam ? `Results for "${searchParam}" — ${filteredTalents.length} found` : 'Manage and track talent profiles'}
          </p>
        </div>
        <Button variant="accent" size="lg" onClick={() => navigate('/talents/add')}>
          <i className="fas fa-plus mr-2"></i>Add Talent
        </Button>
      </div>

      {talentsError ? renderErrorCard(talentsError, refetchTalents) : talentsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <Card key={i} variant="elevated"><CardBody>
              <div className="animate-pulse space-y-4">
                <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </CardBody></Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTalents.length === 0 && (
            <p className="text-gray-500 col-span-3 text-center py-12">
              {searchParam ? `No talents match "${searchParam}"` : 'No talents yet. Add your first talent!'}
            </p>
          )}
          {filteredTalents.map((talent: any) => (
            <Card key={talent.id} variant="elevated" clickable onClick={() => navigate(`/talents/${talent.id}`)}>
              <CardBody>
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center">
                    <span className="text-black text-xl font-bold">{talent.stage_name?.charAt(0)?.toUpperCase() || 'T'}</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-black text-lg">{talent.stage_name}</h3>
                    <p className="text-gray-600 text-sm capitalize">{talent.category?.replace('_', ' ') || 'Performer'}</p>
                  </div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Status:</span>
                  <span className={cn('px-2 py-1 rounded-full text-xs font-medium', talent.verified ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800')}>
                    {talent.verified ? 'Verified' : 'Pending'}
                  </span>
                </div>
                {talent.bio && <p className="text-xs text-gray-500 mt-2 line-clamp-2">{talent.bio}</p>}
              </CardBody>
              <CardFooter>
                <Button variant="outline" size="sm" className="w-full">View Profile</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

  const renderEvents = () => (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-black">Events</h2>
          <p className="text-gray-600 mt-2">
            {searchParam ? `Results for "${searchParam}" — ${filteredEvents.length} found` : 'Manage and organize your events'}
          </p>
        </div>
        <Button variant="accent" size="lg" onClick={() => navigate('/events/add')}>
          <i className="fas fa-plus mr-2"></i>Create Event
        </Button>
      </div>

      {eventsError ? renderErrorCard(eventsError, refetchEvents) : eventsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1,2,3,4].map(i => (
            <Card key={i} variant="elevated"><CardBody>
              <div className="animate-pulse space-y-4">
                <div className="h-32 bg-gray-200 rounded-xl"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </CardBody></Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredEvents.length === 0 && (
            <p className="text-gray-500 col-span-2 text-center py-12">
              {searchParam ? `No events match "${searchParam}"` : 'No events yet. Create your first event!'}
            </p>
          )}
          {filteredEvents.map((event: any) => (
            <Card key={event.id} variant="elevated" clickable onClick={() => navigate(`/events/${event.id}`)}>
              <CardBody>
                <div className="h-32 bg-gradient-to-br from-black to-gray-800 rounded-xl mb-4 flex items-center justify-center relative overflow-hidden">
                  <i className="fas fa-calendar-alt text-yellow-500 text-4xl"></i>
                  <span className={cn(
                    'absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-bold capitalize',
                    event.status === 'upcoming'  ? 'bg-blue-500 text-white' :
                    event.status === 'ongoing'   ? 'bg-green-500 text-white' :
                    event.status === 'completed' ? 'bg-gray-500 text-white' :
                    'bg-red-500 text-white'
                  )}>{event.status}</span>
                </div>
                <h3 className="font-bold text-black text-lg mb-2">{event.title}</h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{event.description}</p>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center text-gray-600">
                    <i className="fas fa-calendar mr-2 w-4"></i>
                    {event.start_time ? new Date(event.start_time).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBD'}
                  </div>
                  <div className="flex items-center text-gray-600">
                    <i className="fas fa-map-marker-alt mr-2 w-4"></i>
                    {event.city?.replace(/_/g, ' ') || 'TBD'}
                  </div>
                  <div className="flex items-center text-gray-600">
                    <i className="fas fa-users mr-2 w-4"></i>
                    {event.current_attendees || 0} / {event.max_attendees || 0} attending
                  </div>
                  <div className="flex items-center text-gray-600">
                    <i className="fas fa-ticket-alt mr-2 w-4"></i>
                    {event.ticket_price ? `₦${Number(event.ticket_price).toLocaleString()}` : 'Free'}
                  </div>
                </div>
              </CardBody>
              <CardFooter>
                <Button variant="primary" size="sm" className="w-full">View Details</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

  const renderSponsors = () => (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-black">Sponsors</h2>
          <p className="text-gray-600 mt-2">
            {searchParam ? `Results for "${searchParam}" — ${filteredSponsors.length} found` : 'Manage sponsor relationships and partnerships'}
          </p>
        </div>
        <Button variant="accent" size="lg" onClick={() => navigate('/sponsors/add')}>
          <i className="fas fa-plus mr-2"></i>Add Sponsor
        </Button>
      </div>

      {sponsorsError ? renderErrorCard(sponsorsError, refetchSponsors) : sponsorsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => (
            <Card key={i} variant="elevated"><CardBody>
              <div className="animate-pulse space-y-4">
                <div className="h-24 bg-gray-200 rounded-xl"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </CardBody></Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSponsors.length === 0 && (
            <p className="text-gray-500 col-span-3 text-center py-12">
              {searchParam ? `No sponsors match "${searchParam}"` : 'No sponsors yet.'}
            </p>
          )}
          {filteredSponsors.map((sponsor: any) => (
            <Card key={sponsor.id} variant="elevated" clickable onClick={() => navigate(`/sponsors/${sponsor.id}`)}>
              <CardBody>
                <div className="flex items-center justify-center h-24 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-xl mb-4">
                  <i className="fas fa-building text-black text-3xl"></i>
                </div>
                <h3 className="font-bold text-black text-lg mb-1">{sponsor.company_name}</h3>
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">{sponsor.description}</p>
                <div className="flex justify-between items-center">
                  <span className={cn('px-2 py-1 rounded-full text-xs font-medium capitalize',
                    sponsor.sponsorship_level === 'platinum' ? 'bg-purple-100 text-purple-800' :
                    sponsor.sponsorship_level === 'gold'     ? 'bg-yellow-100 text-yellow-800' :
                    sponsor.sponsorship_level === 'silver'   ? 'bg-gray-100 text-gray-800' :
                    'bg-orange-100 text-orange-800'
                  )}>{sponsor.sponsorship_level}</span>
                  <span className="text-xs text-gray-500 truncate ml-2">{sponsor.contact_email}</span>
                </div>
              </CardBody>
              <CardFooter>
                <Button variant="outline" size="sm" className="w-full">View Details</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

  const renderFinance = () => (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-black">Finance Console</h2>
          <p className="text-gray-600 mt-2">Monitor financial metrics and budget</p>
        </div>
        <Button variant="accent" size="lg" onClick={() => navigate('/finance/update')}>
          <i className="fas fa-edit mr-2"></i>Update Figures
        </Button>
      </div>

      {financeLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500"></div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Monthly Income',   value: `₦${(financeData?.monthly_income || 0).toLocaleString()}`,   color: 'text-green-600', bg: 'from-green-500 to-green-600', icon: 'fas fa-wallet' },
              { label: 'Monthly Expenses', value: `₦${(financeData?.monthly_expenses || 0).toLocaleString()}`, color: 'text-red-600',   bg: 'from-red-500 to-red-600',     icon: 'fas fa-credit-card' },
              { label: 'Monthly Savings',  value: `₦${(financeData?.monthly_savings || 0).toLocaleString()}`,  color: 'text-yellow-500',bg: 'from-yellow-500 to-yellow-600',icon: 'fas fa-piggy-bank' },
              { label: 'Savings Rate',     value: `${financeData?.savings_rate || 0}%`,                        color: 'text-blue-600',  bg: 'from-blue-500 to-blue-600',   icon: 'fas fa-chart-pie' },
            ].map(({ label, value, color, bg, icon }) => (
              <Card key={label} variant="elevated">
                <CardBody>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 bg-gradient-to-br ${bg} rounded-xl flex items-center justify-center`}>
                      <i className={`${icon} text-white text-xl`}></i>
                    </div>
                    <div className="text-right">
                      <span className={`text-2xl font-bold ${color}`}>{value}</span>
                    </div>
                  </div>
                  <h3 className="font-bold text-black text-lg">{label}</h3>
                </CardBody>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[
              { label: 'Emergency Fund', current: financeData?.emergency_fund?.current || 0, target: financeData?.emergency_fund?.target || 500000, percent: financeData?.emergency_fund?.percent || 0, barColor: 'bg-green-500' },
              { label: 'Venue Fund',     current: financeData?.venue_fund?.current || 0,     target: financeData?.venue_fund?.target || 5000000,   percent: financeData?.venue_fund?.percent || 0,     barColor: 'bg-yellow-500' },
            ].map(({ label, current, target, percent, barColor }) => (
              <Card key={label} variant="elevated">
                <CardBody>
                  <h3 className="font-bold text-black text-lg mb-4">{label}</h3>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-medium">₦{current.toLocaleString()} / ₦{target.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                    <div className={`${barColor} h-3 rounded-full transition-all`} style={{ width: `${percent}%` }}></div>
                  </div>
                  <p className="text-xs text-gray-500">{percent}% complete</p>
                </CardBody>
              </Card>
            ))}
          </div>

          {citiesData?.data && (
            <Card variant="elevated">
              <CardBody>
                <h3 className="font-bold text-black text-lg mb-4">City Feasibility</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {citiesData.data.map((city: any) => (
                    <div key={city.id} className="p-4 border border-gray-200 rounded-xl">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-semibold text-black">{city.name}</h4>
                        <span className="text-2xl font-bold text-yellow-500">{city.feasibility_score}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                        <div className="bg-yellow-500 h-2 rounded-full" style={{ width: `${city.feasibility_score}%` }}></div>
                      </div>
                      <p className="text-xs text-gray-500">Est. setup: ₦{(city.estimated_setup_cost || 0).toLocaleString()}</p>
                      <p className="text-xs text-gray-500">Projected revenue: ₦{(city.projected_monthly_revenue || 0).toLocaleString()}/mo</p>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}
        </>
      )}
    </div>
  );

  const renderContent = () => {
    if (formPage) return formPage;
    switch (activeSection) {
      case 'dashboard':  return <EnhancedDashboard />;
      case 'summary':    return <DashboardSummary />;
      case 'analytics':  return <AnalyticsDashboard />;
      case 'talents':    return renderTalents();
      case 'registry':   return <PersonnelRegistry />;
      case 'events':     return renderEvents();
      case 'sponsors':   return renderSponsors();
      case 'phases':     return <LifePlanStrategy />;
      case 'finance':    return renderFinance();
      case 'documents':    return <Documents />;
      case 'admin':        return <AdminDashboard />;
      case 'cities':       return <CityFeasibilityPage />;
      case 'monetization': return <MonetizationPage />;
      case 'messages':     return <MessagesPage />;
      case 'export':          return <ExportPage />;
      case 'partners':        return <PartnerPage />;
      case 'advisory-board':  return <AdvisoryBoardPage />;
      case 'my-tickets':      return <MyTicketsPage />;
      case 'phase3':          return <Phase3Dashboard />;
      case 'venue-sites':     return <VenueSitesPage />;
      case 'financing':       return <FinancingPage />;
      case 'venue-ops':       return <VenueOpsPlaybook />;
      case 'venue-fund':      return <VenueFundPlan />;
      case 'phase4':          return <Phase4Dashboard />;
      case 'term-sheets':     return <TermSheetsPage />;
      case 'renovation':      return <RenovationPage />;
      case 'due-diligence':   return <DueDiligencePage />;
      // Phase 5
      case 'phase5':          return <Phase5Dashboard />;
      case 'governance':      return <GovernanceCharter />;
      case 'scaling':         return <ScalingBlueprintPage />;
      case 'education':       return <EducationFundPage />;
      case 'revenue-streams': return <RevenueStreamPage />;
      case 'financial-audits':return <FinancialAuditsPage />;
      // Life OS
      case 'life-os':         return <LifeOSPage />;
      case 'life-goals':      return <LifeGoalsPage />;
      case 'habits':          return <HabitsPage />;
      case 'daily-routine':   return <DailyRoutinePage />;
      case 'trading-journal': return <TradingJournalPage />;
      case 'career-tracker':  return <CareerTrackerPage />;
      case 'weekly-review':   return <WeeklyReviewPage />;
      // Legacy routes (keep for backward compat)
      case 'job-tracker':     return <CareerTrackerPage />;
      default:           return <EnhancedDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar brand="VALION">
        <NotificationCenter />
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Toggle navigation menu"
        >
          <i className={`fas ${sidebarOpen ? 'fa-times' : 'fa-bars'} text-black text-xl`}></i>
        </button>
      </Navbar>

      <div className="flex relative">
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <div className={cn(
          'fixed top-16 left-0 h-[calc(100vh-4rem)] bg-white border-r border-gray-100 overflow-y-auto z-40 transition-transform duration-300 w-64',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        )}>
          <Sidebar items={navigation} onItemClick={(item) => { handleNavigation(item); setSidebarOpen(false); }} />
        </div>

        <main className="flex-1 md:ml-64 min-h-screen">
          <PageLayout maxWidth="full" className="transition-opacity duration-500 ease-out">
            <Suspense fallback={<div className="p-8 text-center text-gray-600">Loading page...</div>}>
              {renderContent()}
            </Suspense>
            {renderFooter()}
          </PageLayout>
        </main>
      </div>
      <PerformanceMonitor />
    </div>
  );
};

export default PremiumValionApp;

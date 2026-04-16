import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import PremiumValionApp from '../PremiumValionApp';
import ProtectedRoute from './ProtectedRoute';
import { AuthProvider } from '../contexts/AuthContext';

const LoginPage = lazy(() => import('../pages/LoginPage'));
const Register = lazy(() => import('./Register'));
const ForgotPassword = lazy(() => import('./ForgotPassword'));
const ResetPassword = lazy(() => import('./ResetPassword'));

// Phase 1
const AddTalent = lazy(() => import('../pages/AddTalent'));
const AddEvent = lazy(() => import('../pages/AddEvent'));
const AddSponsor = lazy(() => import('../pages/AddSponsor'));
const TalentDetail = lazy(() => import('../pages/TalentDetail'));
const EventDetail = lazy(() => import('../pages/EventDetail'));
const SponsorDetail = lazy(() => import('../pages/SponsorDetail'));
const FinanceUpdate = lazy(() => import('../pages/FinanceUpdate'));
const EditTalent = lazy(() => import('../pages/EditTalent'));
const EditEvent = lazy(() => import('../pages/EditEvent'));
const EditSponsor = lazy(() => import('../pages/EditSponsor'));

// Phase 2
const AdminDashboard = lazy(() => import('../pages/AdminDashboard'));
const MessagesPage = lazy(() => import('../pages/MessagesPage'));
const CityFeasibilityPage = lazy(() => import('../pages/CityFeasibilityPage'));
const MonetizationPage = lazy(() => import('../pages/MonetizationPage'));
const ExportPage = lazy(() => import('../pages/ExportPage'));
const PartnerPage = lazy(() => import('../pages/PartnerPage'));
const AdvisoryBoardPage = lazy(() => import('../pages/AdvisoryBoardPage'));
const MyTicketsPage = lazy(() => import('../pages/MyTicketsPage'));

// Phase 3
const Phase3Dashboard = lazy(() => import('../pages/Phase3Dashboard'));
const VenueSitesPage = lazy(() => import('../pages/VenueSitesPage'));
const FinancingPage = lazy(() => import('../pages/FinancingPage'));
const VenueOpsPlaybook = lazy(() => import('../pages/VenueOpsPlaybook'));
const VenueFundPlan = lazy(() => import('../pages/VenueFundPlan'));

// Phase 4
const Phase4Dashboard = lazy(() => import('../pages/Phase4Dashboard'));
const TermSheetsPage = lazy(() => import('../pages/TermSheetsPage'));
const RenovationPage = lazy(() => import('../pages/RenovationPage'));
const DueDiligencePage = lazy(() => import('../pages/DueDiligencePage'));
const RevenueStreamPage = lazy(() => import('../pages/RevenueStreamPage'));

// Phase 5
const Phase5Dashboard = lazy(() => import('../pages/Phase5Dashboard'));
const GovernanceCharter = lazy(() => import('../pages/GovernanceCharter'));
const ScalingBlueprintPage = lazy(() => import('../pages/ScalingBlueprintPage'));
const EducationFundPage = lazy(() => import('../pages/EducationFundPage'));
const FinancialAuditsPage = lazy(() => import('../pages/FinancialAuditsPage'));

// Life OS
const TradingJournalPage = lazy(() => import('../pages/TradingJournalPage'));
const DailyRoutinePage = lazy(() => import('../pages/DailyRoutinePage'));
const JobTrackerPage = lazy(() => import('../pages/CareerTrackerPage')); // alias → CareerTrackerPage
const WeeklyReviewPage = lazy(() => import('../pages/WeeklyReviewPage'));
const LifeOSPage = lazy(() => import('../pages/LifeOSPage'));
const LifeGoalsPage = lazy(() => import('../pages/LifeGoalsPage'));
const HabitsPage = lazy(() => import('../pages/HabitsPage'));
const CareerTrackerPage = lazy(() => import('../pages/CareerTrackerPage'));

const wrap = (page: React.ReactNode) => (
  <ProtectedRoute><PremiumValionApp formPage={page} /></ProtectedRoute>
);

const AppRouter = () => (
  <Router>
    <AuthProvider>
      <Suspense fallback={
        <div className="flex items-center justify-center h-screen bg-slate-950 text-white">
          Loading application...
        </div>
      }>
        <Routes>
          {/* Public */}
          <Route path="/login"          element={<LoginPage />} />
          <Route path="/register"       element={<Register />} />
          <Route path="/forgot-password"element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

        {/* Phase 1 — CRUD */}
        <Route path="/talents/add"       element={wrap(<AddTalent />)} />
        <Route path="/events/add"        element={wrap(<AddEvent />)} />
        <Route path="/sponsors/add"      element={wrap(<AddSponsor />)} />
        <Route path="/talents/:id"       element={wrap(<TalentDetail />)} />
        <Route path="/talents/:id/edit"  element={wrap(<EditTalent />)} />
        <Route path="/events/:id"        element={wrap(<EventDetail />)} />
        <Route path="/events/:id/edit"   element={wrap(<EditEvent />)} />
        <Route path="/sponsors/:id"      element={wrap(<SponsorDetail />)} />
        <Route path="/sponsors/:id/edit" element={wrap(<EditSponsor />)} />
        <Route path="/finance/update"    element={wrap(<FinanceUpdate />)} />

        {/* Phase 2 */}
        <Route path="/admin"          element={wrap(<AdminDashboard />)} />
        <Route path="/messages"       element={wrap(<MessagesPage />)} />
        <Route path="/cities"         element={wrap(<CityFeasibilityPage />)} />
        <Route path="/monetization"   element={wrap(<MonetizationPage />)} />
        <Route path="/export"         element={wrap(<ExportPage />)} />
        <Route path="/partners"       element={wrap(<PartnerPage />)} />
        <Route path="/advisory-board" element={wrap(<AdvisoryBoardPage />)} />
        <Route path="/my-tickets"     element={wrap(<MyTicketsPage />)} />

        {/* Phase 3 */}
        <Route path="/phase3"       element={wrap(<Phase3Dashboard />)} />
        <Route path="/venue-sites"  element={wrap(<VenueSitesPage />)} />
        <Route path="/financing"    element={wrap(<FinancingPage />)} />
        <Route path="/venue-ops"    element={wrap(<VenueOpsPlaybook />)} />
        <Route path="/venue-fund"   element={wrap(<VenueFundPlan />)} />

        {/* Phase 4 */}
        <Route path="/phase4"         element={wrap(<Phase4Dashboard />)} />
        <Route path="/term-sheets"    element={wrap(<TermSheetsPage />)} />
        <Route path="/renovation"     element={wrap(<RenovationPage />)} />
        <Route path="/due-diligence"  element={wrap(<DueDiligencePage />)} />
        <Route path="/revenue-streams"element={wrap(<RevenueStreamPage />)} />

        {/* Phase 5 */}
        <Route path="/phase5"           element={wrap(<Phase5Dashboard />)} />
        <Route path="/governance"       element={wrap(<GovernanceCharter />)} />
        <Route path="/scaling"          element={wrap(<ScalingBlueprintPage />)} />
        <Route path="/education"        element={wrap(<EducationFundPage />)} />
        <Route path="/financial-audits" element={wrap(<FinancialAuditsPage />)} />

        {/* Life OS */}
        <Route path="/trading-journal"  element={wrap(<TradingJournalPage />)} />
        <Route path="/daily-routine"    element={wrap(<DailyRoutinePage />)} />
        <Route path="/job-tracker"      element={wrap(<JobTrackerPage />)} />
        <Route path="/weekly-review"    element={wrap(<WeeklyReviewPage />)} />
        <Route path="/life-os"          element={wrap(<LifeOSPage />)} />
        <Route path="/life-goals"       element={wrap(<LifeGoalsPage />)} />
        <Route path="/habits"           element={wrap(<HabitsPage />)} />
        <Route path="/career-tracker"   element={wrap(<CareerTrackerPage />)} />

        {/* Dashboard entry points */}
        <Route path="/dashboard" element={wrap(<PremiumValionApp />)} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Catch-all */}
        <Route path="/*" element={<ProtectedRoute><PremiumValionApp /></ProtectedRoute>} />
      </Routes>
      </Suspense>
    </AuthProvider>
  </Router>
);

export default AppRouter;

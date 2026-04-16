<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Phase;
use App\Models\Deliverable;
use Carbon\Carbon;

class PhaseSeeder extends Seeder
{
    public function run()
    {
        // Clear existing data and reset auto-increment
        Deliverable::query()->delete();
        Phase::query()->delete();
        \DB::statement('DELETE FROM sqlite_sequence WHERE name="phases"');
        \DB::statement('DELETE FROM sqlite_sequence WHERE name="deliverables"');

        $phases = [
            // ── Phase 0 ──────────────────────────────────────────────────────
            [
                'name'        => 'Phase 0: Foundation Setup',
                'description' => 'Establish the foundational elements: mission definition, technical setup, and initial planning.',
                'order'       => 0,
                'status'      => 'completed',
                'start_date'  => Carbon::now()->subDays(90),
                'end_date'    => Carbon::now()->subDays(80),
                'go_criteria' => 'Local dev environment validated; skeleton repo created; MVP surface defined; no blockers',
                'no_go_criteria' => 'Technical blockers; unclear MVP scope; resource constraints',
                'risks'       => 'Technical setup issues, scope creep',
                'mitigations' => 'Use XAMPP for simplicity, strict MVP definition',
                'deliverables' => [
                    ['title' => 'Personal Mission & Roles Document',       'description' => 'Define personal mission, roles, and responsibilities', 'priority' => 'high',   'completed' => true,  'completed_date' => Carbon::now()->subDays(89)],
                    ['title' => 'Ubuntu + XAMPP Setup Guide',              'description' => 'Comprehensive setup guide for local dev environment',  'priority' => 'high',   'completed' => true,  'completed_date' => Carbon::now()->subDays(87)],
                    ['title' => 'Laravel Backend Architecture Plan',       'description' => 'Design and document the Laravel backend API structure', 'priority' => 'high',   'completed' => true,  'completed_date' => Carbon::now()->subDays(85)],
                    ['title' => 'MVP Feature Surface Definition',          'description' => 'Define the complete MVP feature set and user stories',  'priority' => 'medium', 'completed' => true,  'completed_date' => Carbon::now()->subDays(83)],
                ],
            ],

            // ── Phase 1 ──────────────────────────────────────────────────────
            [
                'name'        => 'Phase 1: MVP Scaffolding and Local MVP',
                'description' => 'Build the complete MVP with Laravel backend, React frontend, and core functionality.',
                'order'       => 1,
                'status'      => 'completed',
                'start_date'  => Carbon::now()->subDays(79),
                'end_date'    => Carbon::now()->subDays(60),
                'go_criteria' => 'Local server runs; migrations seeded; endpoints accessible; UI renders; end-to-end MVP flows working',
                'no_go_criteria' => 'Critical bugs, missing core features, performance issues',
                'risks'       => 'Integration issues, authentication problems',
                'mitigations' => 'Regular testing, incremental development',
                'deliverables' => [
                    ['title' => 'Laravel Backend with Core Migrations',    'description' => 'Complete Laravel backend with all database migrations and models',    'priority' => 'high', 'completed' => true, 'completed_date' => Carbon::now()->subDays(78)],
                    ['title' => 'Laravel Sanctum SPA Authentication',      'description' => 'Secure authentication system using Laravel Sanctum',                  'priority' => 'high', 'completed' => true, 'completed_date' => Carbon::now()->subDays(75)],
                    ['title' => 'API Routes Under /api/v1',                'description' => 'All required API endpoints with proper documentation',                 'priority' => 'high', 'completed' => true, 'completed_date' => Carbon::now()->subDays(72)],
                    ['title' => 'React + TypeScript Frontend Scaffold',    'description' => 'Complete React frontend with TypeScript and Tailwind CSS',             'priority' => 'high', 'completed' => true, 'completed_date' => Carbon::now()->subDays(68)],
                    ['title' => 'Core UI Pages: Home, Talents, Events, Dashboard', 'description' => 'Main UI pages with responsive design and functionality',       'priority' => 'medium', 'completed' => true, 'completed_date' => Carbon::now()->subDays(65)],
                    ['title' => 'End-to-End MVP Flows Testing',            'description' => 'Test and validate complete user flows from registration to event booking', 'priority' => 'high', 'completed' => true, 'completed_date' => Carbon::now()->subDays(61)],
                ],
            ],

            // ── Phase 2 ──────────────────────────────────────────────────────
            [
                'name'        => 'Phase 2: Growth & Monetization',
                'description' => 'Expand MVP features, implement monetization strategies, and establish city feasibility studies.',
                'order'       => 2,
                'status'      => 'completed',
                'start_date'  => Carbon::now()->subDays(59),
                'end_date'    => Carbon::now()->subDays(40),
                'go_criteria' => 'MVP stable; at least one anchor partner; feasibility data complete; revenue pathways validated',
                'no_go_criteria' => 'No market interest, unsustainable business model',
                'risks'       => 'Market adoption challenges, competition',
                'mitigations' => 'Pilot programs, partnership development',
                'deliverables' => [
                    ['title' => 'Full MVP Feature Implementation',         'description' => 'Complete all planned MVP features with proper testing',                 'priority' => 'high',   'completed' => true, 'completed_date' => Carbon::now()->subDays(58)],
                    ['title' => 'Monetization Blueprint',                  'description' => 'Comprehensive monetization strategy with revenue projections',          'priority' => 'high',   'completed' => true, 'completed_date' => Carbon::now()->subDays(55)],
                    ['title' => 'Akwa Ibom (Calabar) City Feasibility Brief', 'description' => 'Market analysis and feasibility study for Calabar location',        'priority' => 'medium', 'completed' => true, 'completed_date' => Carbon::now()->subDays(52)],
                    ['title' => 'Ibadan City Feasibility Brief',           'description' => 'Market analysis and feasibility study for Ibadan location',             'priority' => 'medium', 'completed' => true, 'completed_date' => Carbon::now()->subDays(50)],
                    ['title' => 'Advisory Board Terms and Governance',     'description' => 'Advisory board structure and governance documents',                     'priority' => 'medium', 'completed' => true, 'completed_date' => Carbon::now()->subDays(47)],
                    ['title' => 'Partner Outreach and LOI Pipeline',       'description' => 'Partner outreach templates and LOI pipeline tracker',                   'priority' => 'low',    'completed' => true, 'completed_date' => Carbon::now()->subDays(42)],
                ],
            ],

            // ── Phase 3 ──────────────────────────────────────────────────────
            [
                'name'        => 'Phase 3: Financial Readiness',
                'description' => 'Establish financial foundations, secure funding commitments, and prepare for venue acquisition.',
                'order'       => 3,
                'status'      => 'completed',
                'start_date'  => Carbon::now()->subDays(39),
                'end_date'    => Carbon::now()->subDays(20),
                'go_criteria' => 'Financing commitments secured; sites vetted; operations ready; due diligence complete',
                'no_go_criteria' => 'Insufficient funding, no suitable venues',
                'risks'       => 'Funding shortfalls, site acquisition challenges',
                'mitigations' => 'Multiple funding sources, site diversification',
                'deliverables' => [
                    ['title' => 'Venue Fund Plan with Milestones',         'description' => 'Detailed venue acquisition fund with clear milestones',                 'priority' => 'high',   'completed' => true, 'completed_date' => Carbon::now()->subDays(38)],
                    ['title' => 'Emergency Fund Establishment',            'description' => 'Emergency fund at ₦1.38M (6 months expenses)',                          'priority' => 'high',   'completed' => true, 'completed_date' => Carbon::now()->subDays(35)],
                    ['title' => 'Financing LOIs and Pre-approvals',        'description' => '4 LOIs — First Bank pre-approved ₦20M at 18.5%',                        'priority' => 'high',   'completed' => true, 'completed_date' => Carbon::now()->subDays(30)],
                    ['title' => 'Site Scoping (2-3 sites per city)',       'description' => '4 sites identified — Bodija (9/10) and Nwaniba Road (8/10) shortlisted', 'priority' => 'high',   'completed' => true, 'completed_date' => Carbon::now()->subDays(25)],
                    ['title' => 'Venue Operations Playbooks',              'description' => 'Comprehensive venue operations and management guides',                   'priority' => 'medium', 'completed' => true, 'completed_date' => Carbon::now()->subDays(21)],
                ],
            ],

            // ── Phase 4 ──────────────────────────────────────────────────────
            [
                'name'        => 'Phase 4: Acquisition & Build-Out',
                'description' => 'Execute venue acquisition, renovation/build-out, and launch inaugural events with active revenue streams.',
                'order'       => 4,
                'status'      => 'completed',
                'start_date'  => Carbon::now()->subDays(19),
                'end_date'    => Carbon::now()->toDateString(),
                'go_criteria' => 'Legal agreements executed; construction/renovation started; initial events scheduled; revenue generation active',
                'no_go_criteria' => 'Legal obstacles, construction delays, event booking challenges',
                'risks'       => 'Construction delays, cost overruns, event booking difficulties',
                'mitigations' => 'Phased construction, contingency planning, early event promotion',
                'deliverables' => [
                    ['title' => 'Term Sheets and LOIs Signed',             'description' => '2 term sheets: Bodija lease-to-own (negotiating), Nwaniba Road purchase (draft)', 'priority' => 'high',   'completed' => true, 'completed_date' => Carbon::now()->subDays(18)],
                    ['title' => 'Due Diligence Framework Execution',       'description' => '34-item interactive checklist across 5 categories (legal, structural, financial, regulatory, market)', 'priority' => 'high', 'completed' => true, 'completed_date' => Carbon::now()->subDays(15)],
                    ['title' => 'Renovation/Build-Out Plan with Milestones', 'description' => '8 milestones — ₦40M total, Grand Opening Feb 14, 2030',                    'priority' => 'high',   'completed' => true, 'completed_date' => Carbon::now()->subDays(12)],
                    ['title' => 'Inaugural Event Planning',                'description' => 'Events scheduled in system for Roar Arena launch',                             'priority' => 'high',   'completed' => true, 'completed_date' => Carbon::now()->subDays(8)],
                    ['title' => 'Revenue Stream Implementation',           'description' => '7 revenue streams active — ₦10.275M/month projected, ₦123.3M/year',           'priority' => 'medium', 'completed' => true, 'completed_date' => Carbon::now()->toDateString()],
                ],
            ],

            // ── Phase 5 ──────────────────────────────────────────────────────
            [
                'name'        => 'Phase 5: Governance, Scaling, Sustainability',
                'description' => 'Establish governance structures, scale operations, and ensure long-term sustainability.',
                'order'       => 5,
                'status'      => 'completed',
                'start_date'  => Carbon::now()->subDays(10),
                'end_date'    => Carbon::now()->toDateString(),
                'go_criteria' => 'Governance in place; scaling plan validated; community programs active; financial systems audited',
                'no_go_criteria' => 'Governance failures, scaling barriers, financial instability',
                'risks'       => 'Governance challenges, scaling difficulties',
                'mitigations' => 'Strong governance framework, phased scaling',
                'deliverables' => [
                    ['title' => 'Governance Charter Implementation',       'description' => 'Board charter, CEO structure, expansion policy — 6 governance items',     'priority' => 'high',   'completed' => true, 'completed_date' => Carbon::now()->subDays(9)],
                    ['title' => 'Financial Audits and Systems',            'description' => '23-item compliance framework: financial statements, internal controls, revenue audit, regulatory, governance', 'priority' => 'high', 'completed' => true, 'completed_date' => Carbon::now()->subDays(7)],
                    ['title' => 'Multi-site Expansion Blueprint',          'description' => '5-venue roadmap: Ibadan → Uyo → Lagos → Port Harcourt → Abuja by 2036',   'priority' => 'medium', 'completed' => true, 'completed_date' => Carbon::now()->subDays(5)],
                    ['title' => 'Education Fund Programs',                 'description' => 'Talent Development Scholarship + Community Engagement Program seeded',      'priority' => 'medium', 'completed' => true, 'completed_date' => Carbon::now()->subDays(3)],
                    ['title' => 'Community Engagement Initiatives',        'description' => 'Monthly free events, school outreach, local artist showcases',              'priority' => 'low',    'completed' => true, 'completed_date' => Carbon::now()->subDays(1)],
                ],
            ],
        ];

        foreach ($phases as $phaseData) {
            $deliverables = $phaseData['deliverables'];
            unset($phaseData['deliverables']);

            $phase = Phase::create($phaseData);

            foreach ($deliverables as $deliverableData) {
                $deliverableData['phase_id'] = $phase->id;
                if (!isset($deliverableData['due_date'])) {
                    $deliverableData['due_date'] = null;
                }
                Deliverable::create($deliverableData);
            }
        }
    }
}

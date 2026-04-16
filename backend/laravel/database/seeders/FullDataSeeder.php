<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FullDataSeeder extends Seeder
{
    public function run(): void
    {
        $adminId = DB::table('users')->where('email', 'valentine@valionstrategy.com')->value('id') ?? 2;

        // ── Partners ─────────────────────────────────────────────────────────
        if (DB::table('partners')->count() === 0) {
            DB::table('partners')->insert([
                ['company_name'=>'Calabar Tourism Board','contact_name'=>'Dr. Emeka Okafor','contact_email'=>'partnerships@calabartourism.gov.ng','contact_phone'=>'+234-87-123-4567','type'=>'anchor','status'=>'loi_signed','description'=>'Official tourism board of Cross River State. Key partner for Calabar Carnival integration.','deal_value'=>5000000,'website'=>'https://calabartourism.gov.ng','loi_sent_date'=>'2026-03-15','loi_signed_date'=>'2026-04-01','created_by'=>$adminId,'created_at'=>now()->subDays(30),'updated_at'=>now()->subDays(10)],
                ['company_name'=>'MTN Nigeria','contact_name'=>'Adaeze Nwosu','contact_email'=>'sponsorships@mtn.com.ng','contact_phone'=>'+234-803-000-0000','type'=>'strategic','status'=>'negotiating','description'=>'Telecom giant interested in naming rights and digital ticketing partnership.','deal_value'=>15000000,'website'=>'https://mtn.com.ng','loi_sent_date'=>null,'loi_signed_date'=>null,'created_by'=>$adminId,'created_at'=>now()->subDays(20),'updated_at'=>now()->subDays(5)],
                ['company_name'=>'Channels TV','contact_name'=>'Bola Adeyemi','contact_email'=>'partnerships@channelstv.com','contact_phone'=>'+234-1-271-0000','type'=>'media','status'=>'loi_sent','description'=>'Media coverage and live streaming partnership for all Roar Arena events.','deal_value'=>2500000,'website'=>'https://channelstv.com','loi_sent_date'=>'2026-04-01','loi_signed_date'=>null,'created_by'=>$adminId,'created_at'=>now()->subDays(15),'updated_at'=>now()->subDays(2)],
                ['company_name'=>'First Bank Nigeria','contact_name'=>'Chukwuemeka Eze','contact_email'=>'corporate@firstbanknigeria.com','contact_phone'=>'+234-1-905-0000','type'=>'financial','status'=>'contacted','description'=>'Potential banking partner for venue financing and payment infrastructure.','deal_value'=>25000000,'website'=>'https://firstbanknigeria.com','loi_sent_date'=>null,'loi_signed_date'=>null,'created_by'=>$adminId,'created_at'=>now()->subDays(10),'updated_at'=>now()->subDays(3)],
                ['company_name'=>'Paystack','contact_name'=>'Tunde Afolabi','contact_email'=>'partnerships@paystack.com','contact_phone'=>'+234-1-888-0000','type'=>'technology','status'=>'prospect','description'=>'Payment processing partner for ticket sales and venue transactions.','deal_value'=>0,'website'=>'https://paystack.com','loi_sent_date'=>null,'loi_signed_date'=>null,'created_by'=>$adminId,'created_at'=>now()->subDays(5),'updated_at'=>now()->subDays(1)],
            ]);
            $this->command->info('Partners seeded: ' . DB::table('partners')->count());
        }

        // ── Advisory Board ───────────────────────────────────────────────────
        if (DB::table('advisory_board')->count() === 0) {
            DB::table('advisory_board')->insert([
                ['name'=>'Prof. Ngozi Adeyemi','title'=>'Entertainment Industry Consultant','email'=>'ngozi.adeyemi@gmail.com','expertise'=>'entertainment','status'=>'active','bio'=>'Former Director of the National Theatre Lagos with 25 years in entertainment venue management across West Africa.','joined_date'=>'2026-03-01','created_at'=>now()->subDays(45),'updated_at'=>now()->subDays(45)],
                ['name'=>'Barrister Emeka Obi','title'=>'Corporate & Entertainment Lawyer','email'=>'emeka.obi@obilaw.ng','expertise'=>'legal','status'=>'confirmed','bio'=>'Specialist in entertainment law, venue licensing, and corporate governance. Has advised 15+ entertainment companies.','joined_date'=>'2026-03-15','created_at'=>now()->subDays(30),'updated_at'=>now()->subDays(30)],
                ['name'=>'Mrs. Funke Adesanya','title'=>'Financial Strategist','email'=>'funke.adesanya@capitalng.com','expertise'=>'finance','status'=>'active','bio'=>'CFO with 20 years experience in SME financing and venue development projects across Nigeria.','joined_date'=>'2026-02-15','created_at'=>now()->subDays(60),'updated_at'=>now()->subDays(60)],
                ['name'=>'Mr. Chidi Okonkwo','title'=>'Tech & Digital Strategy','email'=>'chidi@techbridge.ng','expertise'=>'technology','status'=>'invited','bio'=>'CTO of TechBridge Nigeria. Expert in digital ticketing, live streaming infrastructure, and venue tech.','joined_date'=>null,'created_at'=>now()->subDays(7),'updated_at'=>now()->subDays(7)],
            ]);
            $this->command->info('Advisory board seeded: ' . DB::table('advisory_board')->count());
        }

        // ── Venue Sites ──────────────────────────────────────────────────────
        if (DB::table('venue_sites')->count() === 0) {
            DB::table('venue_sites')->insert([
                ['name'=>'Nwaniba Road Property','address'=>'12 Nwaniba Road, Uyo, Akwa Ibom State','city'=>'akwa_ibom','status'=>'shortlisted','estimated_cost'=>45000000,'asking_price'=>52000000,'capacity'=>600,'description'=>'Former warehouse near the waterfront. Excellent access and parking.','pros'=>'Great location, large footprint, near hotels','cons'=>'Needs full renovation, high asking price','score'=>8,'visit_date'=>'2026-03-20','contact_name'=>'Mr. Bassey Effiong','contact_phone'=>'+234-803-111-0001','created_by'=>$adminId,'created_at'=>now()->subDays(30),'updated_at'=>now()->subDays(10)],
                ['name'=>'Calabar Cultural District','address'=>'5 Marian Road, Calabar, Cross River','city'=>'akwa_ibom','status'=>'visited','estimated_cost'=>38000000,'asking_price'=>42000000,'capacity'=>500,'description'=>'Commercial space in the cultural district, close to the Calabar Carnival route.','pros'=>'Prime cultural location, good foot traffic','cons'=>'Smaller than ideal, parking limited','score'=>7,'visit_date'=>'2026-04-01','contact_name'=>'Mrs. Eno Bassey','contact_phone'=>'+234-807-222-0002','created_by'=>$adminId,'created_at'=>now()->subDays(20),'updated_at'=>now()->subDays(5)],
                ['name'=>'Bodija Commercial Complex','address'=>'22 Bodija Market Road, Ibadan','city'=>'ibadan','status'=>'shortlisted','estimated_cost'=>35000000,'asking_price'=>40000000,'capacity'=>750,'description'=>'Large commercial complex near UI. High student traffic, excellent transport links.','pros'=>'Near universities, affordable, large space','cons'=>'Noisy area, needs soundproofing','score'=>9,'visit_date'=>'2026-03-15','contact_name'=>'Alhaji Rasheed Afolabi','contact_phone'=>'+234-805-333-0003','created_by'=>$adminId,'created_at'=>now()->subDays(35),'updated_at'=>now()->subDays(8)],
                ['name'=>'Ring Road Entertainment Hub','address'=>'8 Ring Road, Ibadan, Oyo State','city'=>'ibadan','status'=>'identified','estimated_cost'=>42000000,'asking_price'=>48000000,'capacity'=>800,'description'=>'Existing entertainment complex on Ring Road. Could be acquired or leased.','pros'=>'Already entertainment-zoned, good infrastructure','cons'=>'High competition nearby, expensive','score'=>6,'visit_date'=>null,'contact_name'=>'Mr. Tunde Okafor','contact_phone'=>'+234-809-444-0004','created_by'=>$adminId,'created_at'=>now()->subDays(15),'updated_at'=>now()->subDays(3)],
            ]);
            $this->command->info('Venue sites seeded: ' . DB::table('venue_sites')->count());
        }

        // ── Financing LOIs ───────────────────────────────────────────────────
        if (DB::table('financing_lois')->count() === 0) {
            DB::table('financing_lois')->insert([
                ['institution_name'=>'First Bank Nigeria','contact_name'=>'Chukwuemeka Eze','contact_email'=>'corporate@firstbanknigeria.com','type'=>'bank_loan','status'=>'pre_approved','amount_requested'=>25000000,'amount_approved'=>20000000,'interest_rate'=>18.5,'term_months'=>60,'application_date'=>'2026-03-01','notes'=>'Pre-approval received for NGN 20M at 18.5% over 5 years.','created_by'=>$adminId,'created_at'=>now()->subDays(45),'updated_at'=>now()->subDays(5)],
                ['institution_name'=>'BOI (Bank of Industry)','contact_name'=>'Amaka Okonkwo','contact_email'=>'sme@boi.ng','type'=>'bank_loan','status'=>'application_submitted','amount_requested'=>15000000,'amount_approved'=>null,'interest_rate'=>9.0,'term_months'=>84,'application_date'=>'2026-04-01','notes'=>'BOI SME loan at 9% — very favorable rate. Application submitted.','created_by'=>$adminId,'created_at'=>now()->subDays(14),'updated_at'=>now()->subDays(2)],
                ['institution_name'=>'Angel Investor — Lagos','contact_name'=>'Mr. Emeka Nwosu','contact_email'=>'emeka.nwosu@ventures.ng','type'=>'investor','status'=>'contacted','amount_requested'=>10000000,'amount_approved'=>null,'interest_rate'=>null,'term_months'=>null,'application_date'=>null,'notes'=>'Lagos-based angel investor interested in entertainment sector.','created_by'=>$adminId,'created_at'=>now()->subDays(10),'updated_at'=>now()->subDays(1)],
                ['institution_name'=>'SMEDAN Grant','contact_name'=>'SMEDAN Office','contact_email'=>'grants@smedan.gov.ng','type'=>'grant','status'=>'prospect','amount_requested'=>5000000,'amount_approved'=>null,'interest_rate'=>0,'term_months'=>null,'application_date'=>null,'notes'=>'SMEDAN entertainment sector grant. Eligibility criteria being reviewed.','created_by'=>$adminId,'created_at'=>now()->subDays(7),'updated_at'=>now()->subDays(1)],
            ]);
            $this->command->info('Financing LOIs seeded: ' . DB::table('financing_lois')->count());
        }

        // ── Term Sheets ──────────────────────────────────────────────────────
        if (DB::table('term_sheets')->count() === 0) {
            $bodija = DB::table('venue_sites')->where('name', 'Bodija Commercial Complex')->value('id');
            $nwaniba = DB::table('venue_sites')->where('name', 'Nwaniba Road Property')->value('id');
            DB::table('term_sheets')->insert([
                ['title'=>'Bodija Commercial Complex — Lease to Own','venue_site_id'=>$bodija,'type'=>'lease_to_own','status'=>'negotiating','deal_value'=>40000000,'deposit_amount'=>4000000,'counterparty_name'=>'Alhaji Rasheed Afolabi','counterparty_email'=>'rasheed@bodija.ng','key_terms'=>'5-year lease with option to purchase. Monthly rent ₦500k. Purchase price locked at ₦40M.','notes'=>'Preferred site — score 9/10. Negotiating deposit reduction.','created_by'=>$adminId,'created_at'=>now()->subDays(10),'updated_at'=>now()->subDays(2)],
                ['title'=>'Nwaniba Road Property — Purchase','venue_site_id'=>$nwaniba,'type'=>'purchase','status'=>'draft','deal_value'=>52000000,'deposit_amount'=>5200000,'counterparty_name'=>'Mr. Bassey Effiong','counterparty_email'=>'bassey@nwaniba.ng','key_terms'=>'Outright purchase. 10% deposit on signing. Balance within 90 days.','notes'=>'Backup option if Bodija deal falls through.','created_by'=>$adminId,'created_at'=>now()->subDays(5),'updated_at'=>now()->subDays(1)],
            ]);
            $this->command->info('Term sheets seeded: ' . DB::table('term_sheets')->count());
        }

        // ── Renovation Milestones ────────────────────────────────────────────
        if (DB::table('renovation_milestones')->count() === 0) {
            $bodija = DB::table('venue_sites')->where('name', 'Bodija Commercial Complex')->value('id');
            $milestones = [
                ['title'=>'Architectural Design & Planning','description'=>'Engage architect for venue layout, stage design, and capacity optimization','category'=>'planning','status'=>'pending','estimated_cost'=>2500000,'planned_start'=>'2029-03-01','planned_end'=>'2029-04-30','order'=>1],
                ['title'=>'Building Permits & Approvals','description'=>'Obtain all required permits from Oyo State Ministry of Works','category'=>'permits','status'=>'pending','estimated_cost'=>500000,'planned_start'=>'2029-04-01','planned_end'=>'2029-05-31','order'=>2],
                ['title'=>'Structural Assessment & Demolition','description'=>'Structural engineer assessment. Remove non-load-bearing walls.','category'=>'demolition','status'=>'pending','estimated_cost'=>3000000,'planned_start'=>'2029-06-01','planned_end'=>'2029-07-15','order'=>3],
                ['title'=>'Main Construction Phase','description'=>'Stage construction, acoustic treatment, electrical rewiring, plumbing','category'=>'construction','status'=>'pending','estimated_cost'=>15000000,'planned_start'=>'2029-07-15','planned_end'=>'2029-10-31','order'=>4],
                ['title'=>'Fit-Out & Interior Design','description'=>'Flooring, wall finishes, lighting design, bar installation, seating','category'=>'fit_out','status'=>'pending','estimated_cost'=>8000000,'planned_start'=>'2029-11-01','planned_end'=>'2029-12-15','order'=>5],
                ['title'=>'AV & Technical Equipment','description'=>'PA system, lighting rig, stage monitors, projection, CCTV, ticketing kiosks','category'=>'equipment','status'=>'pending','estimated_cost'=>6000000,'planned_start'=>'2029-12-01','planned_end'=>'2029-12-31','order'=>6],
                ['title'=>'Testing & Soft Launch','description'=>'Technical rehearsals, staff training, soft launch event (invite only)','category'=>'testing','status'=>'pending','estimated_cost'=>1500000,'planned_start'=>'2030-01-01','planned_end'=>'2030-01-31','order'=>7],
                ['title'=>'Grand Opening — Roar Arena Ibadan','description'=>'Inaugural public event. Target 600+ attendance. Full media coverage.','category'=>'launch','status'=>'pending','estimated_cost'=>3500000,'planned_start'=>'2030-02-14','planned_end'=>'2030-02-14','order'=>8],
            ];
            foreach ($milestones as $m) {
                DB::table('renovation_milestones')->insert(array_merge($m, ['venue_site_id'=>$bodija,'notes'=>null,'created_by'=>$adminId,'created_at'=>now(),'updated_at'=>now()]));
            }
            $this->command->info('Renovation milestones seeded: ' . DB::table('renovation_milestones')->count());
        }

        // ── Reviews ──────────────────────────────────────────────────────────
        if (DB::table('reviews')->count() === 0) {
            $users = DB::table('users')->pluck('id')->toArray();
            $u1 = $users[0]; // valentine
            $u2 = $users[1]; // test
            $u3 = $users[2] ?? $users[0]; // valentineamba77 or fallback
            $events = DB::table('events')->pluck('id')->toArray();
            $talents = DB::table('talents')->pluck('id')->toArray();
            if (count($events) >= 2 && count($talents) >= 3) {
                DB::table('reviews')->insert([
                    ['user_id'=>$u2,'reviewable_type'=>'event','reviewable_id'=>$events[0],'rating'=>5,'comment'=>'Incredible opening night! The energy was electric.','verified'=>1,'approved'=>1,'created_at'=>now()->subDays(2),'updated_at'=>now()->subDays(2)],
                    ['user_id'=>$u3,'reviewable_type'=>'event','reviewable_id'=>$events[0],'rating'=>4,'comment'=>'Great event, well organized. Would have loved more seating options.','verified'=>0,'approved'=>1,'created_at'=>now()->subDays(1),'updated_at'=>now()->subDays(1)],
                    ['user_id'=>$u2,'reviewable_type'=>'event','reviewable_id'=>$events[1],'rating'=>5,'comment'=>'Laughter King absolutely killed it! Best comedy night in Calabar.','verified'=>1,'approved'=>1,'created_at'=>now()->subDays(3),'updated_at'=>now()->subDays(3)],
                    ['user_id'=>$u2,'reviewable_type'=>'talent','reviewable_id'=>$talents[0],'rating'=>5,'comment'=>'DJ Roar is phenomenal. Kept the crowd going for 4 hours straight.','verified'=>1,'approved'=>1,'created_at'=>now()->subDays(5),'updated_at'=>now()->subDays(5)],
                    ['user_id'=>$u3,'reviewable_type'=>'talent','reviewable_id'=>$talents[1],'rating'=>5,'comment'=>'Laughter King is hilarious and very professional. Highly recommend.','verified'=>1,'approved'=>1,'created_at'=>now()->subDays(4),'updated_at'=>now()->subDays(4)],
                    ['user_id'=>$u2,'reviewable_type'=>'talent','reviewable_id'=>$talents[2],'rating'=>5,'comment'=>'Afro Moves brought the house down. Stunning choreography.','verified'=>1,'approved'=>1,'created_at'=>now()->subDays(3),'updated_at'=>now()->subDays(3)],
                ]);
                DB::table('talents')->where('id', $talents[0])->update(['rating' => 5.0]);
                DB::table('talents')->where('id', $talents[1])->update(['rating' => 5.0]);
                DB::table('talents')->where('id', $talents[2])->update(['rating' => 5.0]);
            }
            $this->command->info('Reviews seeded: ' . DB::table('reviews')->count());
        }

        // ── Messages ─────────────────────────────────────────────────────────
        if (DB::table('messages')->count() === 0) {
            $users = DB::table('users')->pluck('id')->toArray();
            $u1 = $users[0]; $u2 = $users[1]; $u3 = $users[2] ?? $users[0];
            DB::table('messages')->insert([
                ['sender_id'=>$u1,'receiver_id'=>$u2,'content'=>'Hi! Welcome to VALION STRATEGY. Let me know if you need any help getting started.','type'=>'text','read'=>1,'created_at'=>now()->subDays(2),'updated_at'=>now()->subDays(2)],
                ['sender_id'=>$u2,'receiver_id'=>$u1,'content'=>'Thanks! I am interested in booking DJ Roar for an event. How do I proceed?','type'=>'text','read'=>1,'created_at'=>now()->subDays(2)->addHour(),'updated_at'=>now()->subDays(2)->addHour()],
                ['sender_id'=>$u1,'receiver_id'=>$u2,'content'=>'Great! Go to the Talent Management section, find DJ Roar, and use the booking rate listed.','type'=>'text','read'=>1,'created_at'=>now()->subDays(1),'updated_at'=>now()->subDays(1)],
                ['sender_id'=>$u1,'receiver_id'=>$u3,'content'=>'Hello! Your account has been set up. You can now explore all platform features.','type'=>'text','read'=>0,'created_at'=>now()->subDays(1),'updated_at'=>now()->subDays(1)],
            ]);
            $this->command->info('Messages seeded: ' . DB::table('messages')->count());
        }

        // ── Tickets ──────────────────────────────────────────────────────────
        if (DB::table('tickets')->count() === 0) {
            $events = DB::table('events')->where('status', 'upcoming')->pluck('id')->toArray();
            $users = DB::table('users')->pluck('id')->toArray();
            $u1 = $users[0]; $u2 = $users[1];
            if (count($events) > 0) {
                $eventId = $events[0];
                $event = DB::table('events')->find($eventId);
                DB::table('tickets')->insert([
                    ['event_id'=>$eventId,'user_id'=>$u2,'quantity'=>2,'total_price'=>($event->ticket_price ?? 5000) * 2,'status'=>'confirmed','purchase_date'=>now()->subDays(5),'created_at'=>now()->subDays(5),'updated_at'=>now()->subDays(5)],
                    ['event_id'=>$eventId,'user_id'=>$u1,'quantity'=>1,'total_price'=>$event->ticket_price ?? 5000,'status'=>'confirmed','purchase_date'=>now()->subDays(3),'created_at'=>now()->subDays(3),'updated_at'=>now()->subDays(3)],
                ]);
                DB::table('events')->where('id', $eventId)->increment('current_attendees', 3);
            }
            $this->command->info('Tickets seeded: ' . DB::table('tickets')->count());
        }

        // ── Settings (Finance) ───────────────────────────────────────────────────
        if (DB::table('settings')->count() === 0) {
            DB::table('settings')->insert([
                ['key' => 'monthly_income',          'value' => '450000',  'type' => 'number', 'public' => true,  'created_at' => now(), 'updated_at' => now()],
                ['key' => 'monthly_expenses',        'value' => '230000',  'type' => 'number', 'public' => true,  'created_at' => now(), 'updated_at' => now()],
                ['key' => 'emergency_fund_current',  'value' => '1380000', 'type' => 'number', 'public' => true,  'created_at' => now(), 'updated_at' => now()],
                ['key' => 'venue_fund_current',      'value' => '300000',  'type' => 'number', 'public' => true,  'created_at' => now(), 'updated_at' => now()],
                ['key' => 'emergency_fund_target',   'value' => '1380000', 'type' => 'number', 'public' => true,  'created_at' => now(), 'updated_at' => now()],
                ['key' => 'venue_fund_target',       'value' => '15000000','type' => 'number', 'public' => true,  'created_at' => now(), 'updated_at' => now()],
                ['key' => 'app_name',                'value' => 'VALION STRATEGY', 'type' => 'string', 'public' => true, 'created_at' => now(), 'updated_at' => now()],
                ['key' => 'currency',                'value' => 'NGN',     'type' => 'string', 'public' => true,  'created_at' => now(), 'updated_at' => now()],
            ]);
            $this->command->info('Settings seeded: ' . DB::table('settings')->count());
        }
        if (DB::table('governance_items')->count() === 0) {
            DB::table('governance_items')->insert([
                ['title'=>'Board of Directors Charter','description'=>'Establish a 5-member board: CEO, CFO, Legal Counsel, Entertainment Director, Community Rep.','category'=>'charter','status'=>'approved','priority'=>1,'target_date'=>'2031-06-01','notes'=>'Board charter approved by founding members.','created_by'=>$adminId,'created_at'=>now()->subDays(30),'updated_at'=>now()->subDays(10)],
                ['title'=>'CEO Succession Policy','description'=>'Define succession criteria, interim leadership protocol, and board approval process.','category'=>'roles','status'=>'draft','priority'=>2,'target_date'=>'2031-12-01','notes'=>'Draft under review by legal counsel.','created_by'=>$adminId,'created_at'=>now()->subDays(25),'updated_at'=>now()->subDays(5)],
                ['title'=>'Multi-Site Expansion Policy','description'=>'Governance framework for approving new venue acquisitions and franchise agreements.','category'=>'expansion','status'=>'draft','priority'=>2,'target_date'=>'2032-01-01','notes'=>'Requires board approval before any new site acquisition.','created_by'=>$adminId,'created_at'=>now()->subDays(20),'updated_at'=>now()->subDays(3)],
                ['title'=>'Financial Controls & Audit Policy','description'=>'Annual external audit, quarterly management accounts, dual authorization for payments > ₦500k.','category'=>'audit','status'=>'approved','priority'=>1,'target_date'=>'2031-03-01','notes'=>'Aligned with ICAN standards.','created_by'=>$adminId,'created_at'=>now()->subDays(15),'updated_at'=>now()->subDays(2)],
                ['title'=>'Talent Development Scholarship','description'=>'Annual scholarship fund for 10 emerging artists — covering training, equipment, and mentorship.','category'=>'education','status'=>'approved','priority'=>2,'target_date'=>'2031-09-01','notes'=>'First cohort target: September 2031.','created_by'=>$adminId,'created_at'=>now()->subDays(10),'updated_at'=>now()->subDays(1)],
                ['title'=>'Community Engagement Program','description'=>'Monthly free community events, school outreach, and local artist showcases.','category'=>'community','status'=>'draft','priority'=>3,'target_date'=>'2031-06-01','notes'=>'Partner with local schools and NGOs.','created_by'=>$adminId,'created_at'=>now()->subDays(7),'updated_at'=>now()->subDays(1)],
            ]);
            $this->command->info('Governance items seeded: ' . DB::table('governance_items')->count());
        }

        // ── Revenue Streams (Phase 4/5) ───────────────────────────────────────
        if (DB::table('revenue_streams')->count() === 0) {
            DB::table('revenue_streams')->insert([
                ['name'=>'Event Ticketing','source'=>'ticketing','monthly_projection'=>3600000,'annual_projection'=>43200000,'status'=>'revenue_generating','description'=>'Concert, comedy, theater, and private event ticket sales via Paystack.','owner'=>'Valentine Amba','created_by'=>$adminId,'created_at'=>now()->subDays(20),'updated_at'=>now()->subDays(5)],
                ['name'=>'F&B Operations','source'=>'fbb','monthly_projection'=>3000000,'annual_projection'=>36000000,'status'=>'revenue_generating','description'=>'Concessions, bar, and catering during events. Target 20% of ticket revenue.','owner'=>'Operations Manager','created_by'=>$adminId,'created_at'=>now()->subDays(20),'updated_at'=>now()->subDays(5)],
                ['name'=>'Venue Rentals','source'=>'venue-rental','monthly_projection'=>2000000,'annual_projection'=>24000000,'status'=>'revenue_generating','description'=>'Corporate events, weddings, product launches, and film shoots.','owner'=>'Valentine Amba','created_by'=>$adminId,'created_at'=>now()->subDays(18),'updated_at'=>now()->subDays(4)],
                ['name'=>'Sponsorships & Partnerships','source'=>'sponsorship','monthly_projection'=>500000,'annual_projection'=>6000000,'status'=>'revenue_generating','description'=>'Venue naming rights and event sponsorship deals.','owner'=>'Valentine Amba','created_by'=>$adminId,'created_at'=>now()->subDays(12),'updated_at'=>now()->subDays(2)],
                ['name'=>'Merchandise','source'=>'merchandise','monthly_projection'=>250000,'annual_projection'=>3000000,'status'=>'revenue_generating','description'=>'Roar Arena branded merchandise: T-shirts, caps, programs, artist merch.','owner'=>'Marketing Manager','created_by'=>$adminId,'created_at'=>now()->subDays(15),'updated_at'=>now()->subDays(3)],
                ['name'=>'Digital & Live Streaming','source'=>'other','monthly_projection'=>300000,'annual_projection'=>3600000,'status'=>'revenue_generating','description'=>'Pay-per-view live streams, content licensing, and digital ticketing platform fees.','owner'=>'Tech Manager','created_by'=>$adminId,'created_at'=>now()->subDays(10),'updated_at'=>now()->subDays(1)],
                ['name'=>'Franchise Fees (Year 8+)','source'=>'other','monthly_projection'=>625000,'annual_projection'=>7500000,'status'=>'active','description'=>'Franchise fees from 3 licensed Roar Arena locations at ₦2.5M each.','owner'=>'Valentine Amba','created_by'=>$adminId,'created_at'=>now()->subDays(5),'updated_at'=>now()->subDays(1)],
            ]);
            $this->command->info('Revenue streams seeded: ' . DB::table('revenue_streams')->count());
        }

        // ── Life OS: Habits ───────────────────────────────────────────────────
        if (DB::table('habits')->count() === 0) {
            DB::table('habits')->insert([
                ['user_id'=>$adminId,'title'=>'Morning Exercise (30 min)','category'=>'health','frequency'=>'daily','icon'=>'💪','color'=>'#22c55e','target_streak'=>30,'current_streak'=>0,'longest_streak'=>0,'total_completions'=>0,'active'=>1,'created_at'=>now(),'updated_at'=>now()],
                ['user_id'=>$adminId,'title'=>'Job Application Sent','category'=>'career','frequency'=>'daily','icon'=>'📋','color'=>'#3b82f6','target_streak'=>30,'current_streak'=>0,'longest_streak'=>0,'total_completions'=>0,'active'=>1,'created_at'=>now(),'updated_at'=>now()],
                ['user_id'=>$adminId,'title'=>'Trade Journaled','category'=>'discipline','frequency'=>'daily','icon'=>'📈','color'=>'#eab308','target_streak'=>30,'current_streak'=>0,'longest_streak'=>0,'total_completions'=>0,'active'=>1,'created_at'=>now(),'updated_at'=>now()],
                ['user_id'=>$adminId,'title'=>'Roar Arena Work (1hr+)','category'=>'career','frequency'=>'daily','icon'=>'🦁','color'=>'#f97316','target_streak'=>30,'current_streak'=>0,'longest_streak'=>0,'total_completions'=>0,'active'=>1,'created_at'=>now(),'updated_at'=>now()],
                ['user_id'=>$adminId,'title'=>'Read 30 Minutes','category'=>'learning','frequency'=>'daily','icon'=>'📚','color'=>'#8b5cf6','target_streak'=>30,'current_streak'=>0,'longest_streak'=>0,'total_completions'=>0,'active'=>1,'created_at'=>now(),'updated_at'=>now()],
                ['user_id'=>$adminId,'title'=>'No Social Media Before 8am','category'=>'discipline','frequency'=>'daily','icon'=>'📵','color'=>'#ef4444','target_streak'=>30,'current_streak'=>0,'longest_streak'=>0,'total_completions'=>0,'active'=>1,'created_at'=>now(),'updated_at'=>now()],
                ['user_id'=>$adminId,'title'=>'Savings Transfer','category'=>'finance','frequency'=>'weekly','icon'=>'💰','color'=>'#10b981','target_streak'=>12,'current_streak'=>0,'longest_streak'=>0,'total_completions'=>0,'active'=>1,'created_at'=>now(),'updated_at'=>now()],
            ]);
            $this->command->info('Habits seeded: ' . DB::table('habits')->count());
        }

        // ── Life OS: Life Goals ───────────────────────────────────────────────
        if (DB::table('life_goals')->count() === 0) {
            DB::table('life_goals')->insert([
                ['user_id'=>$adminId,'title'=>'Secure Marine Engineering Job (Oiler/OS)','description'=>'Get hired as Oiler or Ordinary Seaman on a vessel','category'=>'career','timeframe'=>'6_months','status'=>'in_progress','progress_pct'=>20,'target_value'=>1,'current_value'=>0,'unit'=>'job','target_date'=>'2026-10-14','notes'=>'Apply to 5 companies per week. Focus on NLNG, Stolt-Nielsen, Maersk.','order'=>1,'created_at'=>now(),'updated_at'=>now()],
                ['user_id'=>$adminId,'title'=>'Build Trading Capital to ₦500,000','description'=>'Grow trading account from ₦200k to ₦500k through disciplined trading','category'=>'trading','timeframe'=>'1_year','status'=>'in_progress','progress_pct'=>40,'target_value'=>500000,'current_value'=>200000,'unit'=>'₦','target_date'=>'2027-04-14','notes'=>'1% risk per trade. Target 55% win rate. Compound monthly.','order'=>2,'created_at'=>now(),'updated_at'=>now()],
                ['user_id'=>$adminId,'title'=>'Grow Venue Fund to ₦3,000,000','description'=>'Save ₦3M towards Roar Arena venue acquisition','category'=>'financial','timeframe'=>'1_year','status'=>'in_progress','progress_pct'=>10,'target_value'=>3000000,'current_value'=>300000,'unit'=>'₦','target_date'=>'2027-04-14','notes'=>'₦105k/month once marine salary secured.','order'=>3,'created_at'=>now(),'updated_at'=>now()],
                ['user_id'=>$adminId,'title'=>'Launch Roar Arena School Pilot','description'=>'Run first talent showcase in 1 secondary school','category'=>'roar_arena','timeframe'=>'6_months','status'=>'in_progress','progress_pct'=>30,'target_value'=>1,'current_value'=>0,'unit'=>'school','target_date'=>'2026-10-14','notes'=>'Contact 5 school principals. Offer free event.','order'=>4,'created_at'=>now(),'updated_at'=>now()],
                ['user_id'=>$adminId,'title'=>'Achieve Financial Independence','description'=>'Monthly passive income exceeds monthly expenses','category'=>'financial','timeframe'=>'10_years','status'=>'not_started','progress_pct'=>5,'target_value'=>500000,'current_value'=>50000,'unit'=>'₦/mo passive','target_date'=>'2036-04-14','notes'=>'Roar Arena + trading + platform subscriptions.','order'=>5,'created_at'=>now(),'updated_at'=>now()],
                ['user_id'=>$adminId,'title'=>'Daughter Education Fund ₦5,000,000','description'=>'Build education fund for daughter by her 18th birthday','category'=>'family','timeframe'=>'10_years','status'=>'not_started','progress_pct'=>0,'target_value'=>5000000,'current_value'=>0,'unit'=>'₦','target_date'=>'2036-04-14','notes'=>'₦20k/month starting from marine salary.','order'=>6,'created_at'=>now(),'updated_at'=>now()],
            ]);
            $this->command->info('Life goals seeded: ' . DB::table('life_goals')->count());
        }

        // ── Life OS: Today's Tasks ────────────────────────────────────────────
        if (DB::table('tasks')->count() === 0) {
            $today = now()->toDateString();
            DB::table('tasks')->insert([
                ['user_id'=>$adminId,'title'=>'Apply to 1 marine engineering company','category'=>'career','priority'=>'high','status'=>'pending','due_date'=>$today,'notes'=>'Check Stolt-Nielsen, NLNG, Maersk careers pages','order'=>1,'created_at'=>now(),'updated_at'=>now()],
                ['user_id'=>$adminId,'title'=>'Review trading charts (pre-market)','category'=>'trading','priority'=>'high','status'=>'pending','due_date'=>$today,'notes'=>'EUR/USD, GBP/USD H4 analysis','order'=>2,'created_at'=>now(),'updated_at'=>now()],
                ['user_id'=>$adminId,'title'=>'Work on Roar Arena feature','category'=>'roar_arena','priority'=>'high','status'=>'pending','due_date'=>$today,'notes'=>'Life OS pages implementation','order'=>3,'created_at'=>now(),'updated_at'=>now()],
                ['user_id'=>$adminId,'title'=>'Update finance figures in VALION','category'=>'daily','priority'=>'medium','status'=>'pending','due_date'=>$today,'notes'=>'Monthly income, expenses, savings','order'=>4,'created_at'=>now(),'updated_at'=>now()],
                ['user_id'=>$adminId,'title'=>'Read 30 minutes','category'=>'personal','priority'=>'low','status'=>'pending','due_date'=>$today,'notes'=>'','order'=>5,'created_at'=>now(),'updated_at'=>now()],
            ]);
            $this->command->info('Tasks seeded: ' . DB::table('tasks')->count());
        }

        $this->command->info('Full data seeding complete!');
    }
}

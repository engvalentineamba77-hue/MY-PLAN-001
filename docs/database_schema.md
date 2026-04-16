# VALION STRATEGY — Database Schema

**Database**: SQLite (dev) / MySQL 8.x (production)  
**ORM**: Laravel Eloquent  
**Total Tables**: 26  
**Last Updated**: April 14, 2026

---

## Core Tables

### `users`
| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| name | varchar(255) | |
| email | varchar(255) UNIQUE | |
| password | varchar(255) | bcrypt hashed |
| role | enum(user,talent,admin,sponsor) | default: user |
| phone | varchar(20) nullable | |
| bio | text nullable | |
| avatar_url | varchar(255) nullable | |
| active | boolean | default: true |
| verified | boolean | default: false |
| remember_token | varchar(100) nullable | |
| created_at / updated_at | timestamp | |

### `talents`
| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| user_id | bigint FK → users | |
| stage_name | varchar(255) | |
| category | enum(music,comedy,theater,dance,spoken_word,other) | |
| bio | text | |
| phone | varchar(20) nullable | |
| social_links | json nullable | |
| booking_rate | decimal(10,2) nullable | NGN |
| availability | json nullable | days array |
| verified | boolean | default: false |
| youtube_url / instagram_url / twitter_url | varchar nullable | |
| followers_count | integer | default: 0 |
| rating | decimal(3,2) | default: 0 |
| events_count | integer | default: 0 |

### `venues`
| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| name | varchar(255) | |
| address | text | |
| city | enum(akwa_ibom,ibadan,lagos,port_harcourt) | |
| capacity | integer | |
| facilities / amenities | json nullable | |
| rental_rate_per_hour | decimal(10,2) nullable | |
| active | boolean | default: true |
| description / image_url | text/varchar nullable | |
| latitude / longitude | decimal(10,8) nullable | |

### `events`
| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| title | varchar(255) | |
| description | text | |
| venue_id | bigint FK → venues | |
| organizer_id | bigint FK → users | |
| start_time / end_time | datetime | |
| city | enum(akwa_ibom,ibadan,lagos,port_harcourt) | |
| ticket_price | decimal(10,2) nullable | null = free |
| max_attendees / current_attendees | integer | |
| status | enum(upcoming,ongoing,completed,cancelled) | |
| featured | boolean | default: false |
| revenue / costs | decimal(15,2) | default: 0 |
| talent_ids | json nullable | legacy; use event_talents pivot |

### `tickets`
| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| event_id | bigint FK → events | |
| user_id | bigint FK → users | |
| quantity | integer | |
| total_price | decimal(10,2) | |
| status | enum(pending,confirmed,cancelled) | |
| payment_reference | varchar nullable | Paystack ref |
| purchase_date | datetime | |
| qr_code | varchar nullable | |
| checked_in | boolean | default: false |
| check_in_time | datetime nullable | |

### `sponsors`
| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| company_name | varchar(255) | |
| contact_email | varchar(255) | |
| contact_phone | varchar nullable | |
| sponsorship_level | enum(platinum,gold,silver,bronze) | |
| logo_url / website | varchar nullable | |
| description | text nullable | |
| sponsorship_amount | decimal(15,2) nullable | |
| active | boolean | default: true |
| contract_start / contract_end | date nullable | |
| benefits | json nullable | |

---

## Phase Tracking

### `phases`
| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| name | varchar(255) | |
| description | text | |
| order | integer | 0–5 |
| status | enum(not_started,in_progress,completed,blocked) | |
| start_date / end_date | date nullable | |
| go_criteria / no_go_criteria | text nullable | |
| risks / mitigations | text nullable | |

### `deliverables`
| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| phase_id | bigint FK → phases | |
| title | varchar(255) | |
| description | text | |
| completed | boolean | default: false |
| completed_date | datetime nullable | |
| priority | enum(high,medium,low) | |
| due_date | datetime nullable | |
| assigned_to | bigint FK → users nullable | |

---

## Financial

### `settings`
| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| key | varchar UNIQUE | e.g. monthly_income |
| value | text nullable | |
| type | varchar | string/number/boolean/json |
| public | boolean | default: false |

### `payments`
| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| booking_id | bigint FK → bookings | |
| user_id | bigint FK → users | |
| amount | decimal(10,2) | |
| currency | varchar(3) | default: NGN |
| method | enum(card,bank_transfer,wallet,cash) | |
| status | enum(pending,processing,completed,failed,refunded) | |
| transaction_reference | varchar UNIQUE | |
| processed_at / refunded_at | timestamp nullable | |

---

## Phase 2 Tables

### `messages`
| Column | Type | Notes |
|--------|------|-------|
| sender_id / receiver_id | bigint FK → users | |
| content | text | |
| type | enum(text,image,file) | |
| read | boolean | default: false |
| read_at | timestamp nullable | |

### `reviews`
| Column | Type | Notes |
|--------|------|-------|
| user_id | bigint FK → users | |
| reviewable_type | varchar | event/talent/venue |
| reviewable_id | bigint | polymorphic |
| rating | integer | 1–5 |
| comment | text nullable | |
| verified / approved | boolean | |

### `partners`
| Column | Type | Notes |
|--------|------|-------|
| company_name / contact_name / contact_email | varchar | |
| type | enum(anchor,strategic,media,technology,financial,community) | |
| status | enum(prospect,contacted,negotiating,loi_sent,loi_signed,active,inactive) | |
| deal_value | decimal(15,2) nullable | |
| loi_sent_date / loi_signed_date | date nullable | |
| created_by | bigint FK → users | |

### `advisory_board`
| Column | Type | Notes |
|--------|------|-------|
| name / title | varchar | |
| expertise | enum(business,legal,finance,technology,entertainment,marketing,operations,community) | |
| status | enum(invited,confirmed,active,inactive) | |
| bio / contributions | text nullable | |
| joined_date | date nullable | |

---

## Phase 3 Tables

### `venue_sites`
| Column | Type | Notes |
|--------|------|-------|
| name / address | varchar/text | |
| city | enum(akwa_ibom,ibadan,lagos,port_harcourt) | |
| status | enum(identified,visited,shortlisted,negotiating,acquired,rejected) | |
| estimated_cost / asking_price | decimal(15,2) nullable | |
| capacity | integer nullable | |
| pros / cons | text nullable | |
| score | integer nullable | 1–10 |
| visit_date | date nullable | |
| created_by | bigint FK → users | |

### `financing_lois`
| Column | Type | Notes |
|--------|------|-------|
| institution_name | varchar | |
| type | enum(bank_loan,investor,grant,crowdfunding,personal,other) | |
| status | enum(prospect,contacted,application_submitted,pre_approved,approved,rejected,withdrawn) | |
| amount_requested / amount_approved | decimal(15,2) nullable | |
| interest_rate | decimal(5,2) nullable | % |
| term_months | integer nullable | |
| application_date / decision_date | date nullable | |
| created_by | bigint FK → users | |

---

## Pivot Tables

### `event_talents`
| event_id | talent_id |
|----------|-----------|
| FK → events | FK → talents |

### `personal_access_tokens` (Sanctum)
Standard Laravel Sanctum token table.

### `password_reset_tokens`
Standard Laravel password reset table.

---

## Relationships Summary

```
User ──< Talent (1:1)
User ──< Events (organizer, 1:many)
User ──< Tickets (1:many)
User ──< Messages (sender/receiver, many:many)
User ──< Reviews (1:many)
Event >── Venue (many:1)
Event ──< Tickets (1:many)
Event >──< Talents (many:many via event_talents)
Phase ──< Deliverables (1:many)
```

---

## Phase 4 Tables

### `term_sheets`
| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| title | varchar(255) | |
| venue_site_id | bigint FK → venue_sites nullable | |
| type | enum(purchase,lease,lease_to_own,joint_venture) | |
| status | enum(draft,sent,under_review,negotiating,signed,rejected,expired) | |
| deal_value / deposit_amount | decimal(15,2) nullable | |
| counterparty_name / email / phone | varchar nullable | |
| sent_date / signed_date / expiry_date | date nullable | |
| key_terms / notes | text nullable | |
| created_by | bigint FK → users | |

### `renovation_milestones`
| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| title | varchar(255) | |
| venue_site_id | bigint FK → venue_sites nullable | |
| category | enum(planning,permits,demolition,construction,fit_out,equipment,testing,launch) | |
| status | enum(pending,in_progress,completed,blocked) | |
| estimated_cost / actual_cost | decimal(15,2) nullable | |
| planned_start / planned_end / actual_end | date nullable | |
| order | integer | display order |
| notes | text nullable | |
| created_by | bigint FK → users | |

---

## Phase 5 Tables

### `governance_items`
| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| title | varchar(255) | |
| description | text nullable | |
| category | enum(charter,board,policy,audit,expansion,education,community,structure,policies,roles,compliance) | |
| status | enum(draft,approved,implemented) | |
| priority | integer | 1=High, 2=Medium, 3=Low |
| target_date / completed_date | date nullable | |
| notes | text nullable | |
| created_by | bigint FK → users | |

### `revenue_streams`
| Column | Type | Notes |
|--------|------|-------|
| id | bigint PK | |
| name | varchar(255) | |
| source | enum(ticketing,fbb,venue-rental,merchandise,sponsorship,other) | |
| monthly_projection / annual_projection | decimal(15,2) nullable | NGN |
| status | enum(inactive,active,revenue_generating) | |
| description | text nullable | |
| owner | varchar nullable | |
| created_by | bigint FK → users | |

---

## All 26 Tables Summary

| # | Table | Phase | Purpose |
|---|-------|-------|---------|
| 1 | users | Core | Platform users |
| 2 | talents | Phase 1 | Talent profiles |
| 3 | venues | Phase 1 | Event venues |
| 4 | events | Phase 1 | Events |
| 5 | tickets | Phase 1 | Event tickets |
| 6 | sponsors | Phase 1 | Sponsors |
| 7 | phases | Phase 1 | Phase tracker |
| 8 | deliverables | Phase 1 | Phase deliverables |
| 9 | settings | Phase 1 | Finance settings |
| 10 | payments | Phase 1 | Payment records |
| 11 | bookings | Phase 1 | Venue bookings |
| 12 | messages | Phase 2 | Direct messaging |
| 13 | reviews | Phase 2 | Event/talent reviews |
| 14 | partners | Phase 2 | Partner LOI pipeline |
| 15 | advisory_board | Phase 2 | Advisory members |
| 16 | event_talents | Pivot | Event ↔ Talent |
| 17 | personal_access_tokens | Auth | Sanctum tokens |
| 18 | password_reset_tokens | Auth | Password resets |
| 19 | venue_sites | Phase 3 | Venue scouting |
| 20 | financing_lois | Phase 3 | Financing pipeline |
| 21 | term_sheets | Phase 4 | Acquisition agreements |
| 22 | renovation_milestones | Phase 4 | Build-out tracker |
| 23 | governance_items | Phase 5 | Governance charter |
| 24 | revenue_streams | Phase 4/5 | Revenue implementation |
| 25 | sqlite_sequence | SQLite | Auto-increment tracking |
| 26 | migrations | Laravel | Migration history |

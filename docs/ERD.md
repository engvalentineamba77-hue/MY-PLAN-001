# VALION STRATEGY — Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         VALION STRATEGY ERD                                  │
│                    (Simplified — Key Relationships)                          │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────┐     1:1      ┌──────────────┐
│    USERS     │──────────────│   TALENTS    │
│──────────────│              │──────────────│
│ id (PK)      │              │ id (PK)      │
│ name         │              │ user_id (FK) │
│ email        │              │ stage_name   │
│ role         │              │ category     │
│ active       │              │ booking_rate │
│ verified     │              │ rating       │
└──────┬───────┘              └──────┬───────┘
       │                             │
       │ 1:many                      │ many:many
       │                             │
       ▼                             ▼
┌──────────────┐   many:many  ┌──────────────┐
│    EVENTS    │──────────────│ EVENT_TALENTS│
│──────────────│  (pivot)     │──────────────│
│ id (PK)      │              │ event_id(FK) │
│ title        │              │talent_id(FK) │
│ venue_id(FK) │              └──────────────┘
│ organizer_id │
│ status       │     1:many   ┌──────────────┐
│ ticket_price │──────────────│   TICKETS    │
│ featured     │              │──────────────│
└──────┬───────┘              │ id (PK)      │
       │                      │ event_id(FK) │
       │ many:1               │ user_id (FK) │
       ▼                      │ status       │
┌──────────────┐              │ payment_ref  │
│    VENUES    │              └──────────────┘
│──────────────│
│ id (PK)      │
│ name         │
│ city         │
│ capacity     │
│ active       │
└──────────────┘

┌──────────────┐     1:many   ┌──────────────┐
│    PHASES    │──────────────│ DELIVERABLES │
│──────────────│              │──────────────│
│ id (PK)      │              │ id (PK)      │
│ name         │              │ phase_id(FK) │
│ order        │              │ title        │
│ status       │              │ completed    │
│ go_criteria  │              │ priority     │
└──────────────┘              └──────────────┘

┌──────────────┐              ┌──────────────┐
│   SPONSORS   │              │   MESSAGES   │
│──────────────│              │──────────────│
│ id (PK)      │              │ id (PK)      │
│ company_name │              │ sender_id(FK)│
│ level        │              │receiver_id   │
│ active       │              │ content      │
└──────────────┘              │ read         │
                              └──────────────┘

┌──────────────┐              ┌──────────────┐
│   REVIEWS    │              │   PARTNERS   │
│──────────────│              │──────────────│
│ user_id (FK) │              │ company_name │
│ reviewable_* │              │ type         │
│ rating       │              │ status       │
│ approved     │              │ deal_value   │
└──────────────┘              └──────────────┘

┌──────────────┐              ┌──────────────┐
│ VENUE_SITES  │              │FINANCING_LOIS│
│──────────────│              │──────────────│
│ name/address │              │ institution  │
│ city/status  │              │ type/status  │
│ score        │              │ amount_req   │
│ asking_price │              │ amount_appr  │
└──────────────┘              └──────────────┘

┌──────────────┐              ┌──────────────┐
│ADVISORY_BOARD│              │   SETTINGS   │
│──────────────│              │──────────────│
│ name/title   │              │ key (UNIQUE) │
│ expertise    │              │ value        │
│ status       │              │ type         │
└──────────────┘              └──────────────┘
```

> For a visual SVG ERD, import `docs/database_schema.md` into [dbdiagram.io](https://dbdiagram.io) or [DrawSQL](https://drawsql.app).


---

## Phase 4 & 5 Additions

```
┌──────────────┐              ┌──────────────────────┐
│  TERM_SHEETS │              │ RENOVATION_MILESTONES│
│──────────────│              │──────────────────────│
│ title        │              │ title/category       │
│ venue_site_id│              │ venue_site_id (FK)   │
│ type/status  │              │ status/order         │
│ deal_value   │              │ estimated_cost       │
└──────────────┘              └──────────────────────┘

┌──────────────────┐          ┌──────────────────┐
│ GOVERNANCE_ITEMS │          │ REVENUE_STREAMS  │
│──────────────────│          │──────────────────│
│ title/category   │          │ name/source      │
│ status/priority  │          │ monthly_proj     │
│ target_date      │          │ annual_proj      │
│ created_by (FK)  │          │ status           │
└──────────────────┘          └──────────────────┘
```

**Total: 26 tables** — see `docs/database_schema.md` for full column definitions.

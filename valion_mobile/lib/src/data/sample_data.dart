import 'package:valion_mobile/src/models/event_model.dart';
import 'package:valion_mobile/src/models/finance_model.dart';
import 'package:valion_mobile/src/models/notification_model.dart';
import 'package:valion_mobile/src/models/user_model.dart';

final sampleUser = UserProfile(
  name: 'Astrid Volkov',
  role: 'Strategy Lead',
  email: 'astrid.volkov@valion.app',
  phone: '+234 810 000 1234',
);

final sampleFinanceCards = <FinanceCardModel>[
  FinanceCardModel(
    title: 'Emergency Fund',
    amount: '₦ 6,200,000',
    target: 'Target ₦ 10,000,000',
    completion: 0.62,
    subtitle: 'Capital buffer for risk and response.',
  ),
  FinanceCardModel(
    title: 'Venue Fund',
    amount: '₦ 14,500,000',
    target: 'Target ₦ 18,000,000',
    completion: 0.81,
    subtitle: 'Designed to secure the next flagship event.',
  ),
];

final sampleContributions = <ContributionModel>[
  ContributionModel(
    description: 'Investor deposit',
    amount: '₦ 1,500,000',
    date: 'Today',
  ),
  ContributionModel(
    description: 'Paystack revenue',
    amount: '₦ 2,200,000',
    date: 'Yesterday',
  ),
  ContributionModel(
    description: 'Venue sponsorship',
    amount: '₦ 750,000',
    date: 'Mar 12',
  ),
];

final sampleNotifications = <AppNotification>[
  AppNotification(
    title: 'Venue budget approved',
    subtitle: 'Financial operations signed off for Phase 4.',
    time: '1h ago',
  ),
  AppNotification(
    title: 'New event RSVP',
    subtitle: '12 new attendees confirmed for Summit X.',
    time: '2h ago',
  ),
  AppNotification(
    title: 'System status',
    subtitle: 'Loading performance improved by 18%.',
    time: 'Yesterday',
  ),
];

final sampleEvents = <EventModel>[
  EventModel(
    id: 'summit-x',
    title: 'Summit X: Market Mobilization',
    location: 'Victoria Island, Lagos',
    date: 'Apr 26',
    time: '17:00',
    attendees: '62/150',
    capacity: 150,
    registered: 62,
    status: EventStatus.upcoming,
    tag: 'Upcoming',
    description: 'A strategic launch event for investors, stakeholders, and community partners with a focus on operational scale and revenue systems.',
  ),
  EventModel(
    id: 'funding-brief',
    title: 'Funding Brief — Phase 3',
    location: 'Ikeja, Lagos',
    date: 'Apr 18',
    time: '09:30',
    attendees: '34/60',
    capacity: 60,
    registered: 34,
    status: EventStatus.ongoing,
    tag: 'Ongoing',
    description: 'Internal strategy review and execution alignment for fundraising and capacity planning.',
  ),
  EventModel(
    id: 'community-nexus',
    title: 'Community Nexus',
    location: 'Lekki, Lagos',
    date: 'Mar 29',
    time: '14:00',
    attendees: '150/150',
    capacity: 150,
    registered: 150,
    status: EventStatus.completed,
    tag: 'Completed',
    description: 'Premier networking session for community founders, media partners, and growth sponsors.',
  ),
];

final sampleHomeHighlights = <Map<String, String>>[
  {
    'label': 'Total Balance',
    'value': '₦ 20,700,000',
  },
  {
    'label': 'Progress Snapshot',
    'value': '72% strategy completion',
  },
  {
    'label': 'Next Event',
    'value': 'Summit X • Apr 26',
  },
];

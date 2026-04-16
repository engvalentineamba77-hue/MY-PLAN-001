import 'package:flutter/material.dart';
import 'package:valion_mobile/src/config/app_colors.dart';
import 'package:valion_mobile/src/data/sample_data.dart';
import 'package:valion_mobile/src/models/event_model.dart';
import 'package:valion_mobile/src/screens/main_shell.dart';
import 'package:valion_mobile/src/widgets/app_button.dart';
import 'package:valion_mobile/src/widgets/app_card.dart';
import 'package:valion_mobile/src/widgets/event_card.dart';

class EventsScreen extends StatefulWidget {
  const EventsScreen({super.key});

  @override
  State<EventsScreen> createState() => _EventsScreenState();
}

class _EventsScreenState extends State<EventsScreen> with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _fadeAnimation;

  EventTab _selectedTab = EventTab.upcoming;

  List<EventModel> get filteredEvents {
    switch (_selectedTab) {
      case EventTab.upcoming:
        return sampleEvents.where((event) => event.status == EventStatus.upcoming).toList();
      case EventTab.past:
        return sampleEvents.where((event) => event.status == EventStatus.completed).toList();
      case EventTab.myEvents:
        return sampleEvents.where((event) => event.status != EventStatus.completed).toList();
    }
  }

  String get headerLabel {
    switch (_selectedTab) {
      case EventTab.upcoming:
        return 'Upcoming events';
      case EventTab.past:
        return 'Past sessions';
      case EventTab.myEvents:
        return 'My action items';
    }
  }

  String get summaryLabel {
    final count = filteredEvents.length;
    return '$count ${count == 1 ? 'event' : 'events'} found';
  }

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: const Duration(milliseconds: 300),
      vsync: this,
    );
    _fadeAnimation = CurvedAnimation(
      parent: _controller,
      curve: Curves.easeInOut,
    );
    _controller.forward();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return FadeTransition(
      opacity: _fadeAnimation,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Events system',
                  style: TextStyle(color: AppColors.textPrimary, fontSize: 18, fontWeight: FontWeight.w900),
                ),
                AppButton(
                  label: 'New event',
                  onTap: () {},
                  isPrimary: false,
                ),
              ],
            ),
            const SizedBox(height: 16),
            Row(
              children: EventTab.values.map((tab) {
                final selected = _selectedTab == tab;
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: Text(tab.label),
                    selected: selected,
                    onSelected: (_) => setState(() => _selectedTab = tab),
                    selectedColor: AppColors.primary,
                    backgroundColor: AppColors.surface,
                    labelStyle: TextStyle(
                      color: selected ? Colors.black : AppColors.textSecondary,
                      fontWeight: FontWeight.w900,
                      fontSize: 12,
                    ),
                    padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 14),
                  ),
                );
              }).toList(),
            ),
            const SizedBox(height: 20),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  headerLabel,
                  style: const TextStyle(color: AppColors.textPrimary, fontSize: 16, fontWeight: FontWeight.w900),
                ),
                Text(
                  summaryLabel,
                  style: const TextStyle(color: AppColors.textSecondary, fontSize: 13),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Expanded(
              child: filteredEvents.isEmpty
                  ? Center(
                      child: AppCard(
                        padding: const EdgeInsets.all(22),
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            const Text(
                              'No events yet',
                              style: TextStyle(color: AppColors.textPrimary, fontSize: 18, fontWeight: FontWeight.w900),
                            ),
                            const SizedBox(height: 10),
                            const Text(
                              'Get your team moving by adding the first event. Track RSVP, capacity, and status updates in one place.',
                              style: TextStyle(color: AppColors.textSecondary, fontSize: 14, height: 1.7),
                            ),
                            const SizedBox(height: 18),
                            AppButton(
                              label: 'Create event',
                              onTap: () {},
                            ),
                            const SizedBox(height: 14),
                            AppButton(
                              label: 'Browse strategy',
                              onTap: () => MainShell.selectPage(0),
                              isPrimary: false,
                            ),
                          ],
                        ),
                      ),
                    )
                  : ListView.separated(
                      itemCount: filteredEvents.length,
                      separatorBuilder: (context, index) => const SizedBox(height: 16),
                      itemBuilder: (context, index) {
                        final event = filteredEvents[index];
                        return EventCard(
                          event: event,
                          onTap: () {
                            Navigator.pushNamed(context, '/events/${event.id}');
                          },
                        );
                      },
                    ),
            ),
            const SizedBox(height: 12),
            AppCard(
              padding: const EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Event capacity tracker',
                    style: TextStyle(
                      color: AppColors.textPrimary,
                      fontSize: 14,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Summit X',
                        style: const TextStyle(color: AppColors.textSecondary, fontSize: 12),
                      ),
                      Text(
                        '62/150',
                        style: const TextStyle(color: AppColors.primary, fontWeight: FontWeight.w900),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Container(
                    width: double.infinity,
                    height: 8,
                    decoration: BoxDecoration(
                      color: Colors.white12,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: FractionallySizedBox(
                      alignment: Alignment.centerLeft,
                      widthFactor: 62 / 150,
                      child: Container(
                        decoration: BoxDecoration(
                          color: AppColors.primary,
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

enum EventTab { upcoming, past, myEvents }

extension EventTabLabel on EventTab {
  String get label {
    switch (this) {
      case EventTab.upcoming:
        return 'Upcoming';
      case EventTab.past:
        return 'Past';
      case EventTab.myEvents:
        return 'My events';
    }
  }
}

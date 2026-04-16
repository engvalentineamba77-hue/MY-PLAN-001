import 'package:flutter/material.dart';
import 'package:valion_mobile/src/config/app_colors.dart';
import 'package:valion_mobile/src/models/event_model.dart';
import 'package:valion_mobile/src/widgets/app_badge.dart';

class EventCard extends StatelessWidget {
  final EventModel event;
  final VoidCallback onTap;

  const EventCard({
    super.key,
    required this.event,
    required this.onTap,
  });

  Color get statusColor {
    switch (event.status) {
      case EventStatus.upcoming:
        return AppColors.primary;
      case EventStatus.ongoing:
        return Colors.lightGreenAccent.shade400;
      case EventStatus.completed:
        return Colors.white24;
    }
  }

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(18),
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: Colors.white12),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Text(
                    event.title,
                    style: const TextStyle(
                      color: AppColors.textPrimary,
                      fontSize: 16,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                ),
                AppBadge(
                  label: event.tag,
                  backgroundColor: statusColor,
                  textColor: AppColors.textPrimary,
                ),
              ],
            ),
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                AppBadge(
                  label: '${event.attendees} RSVP',
                  backgroundColor: AppColors.secondary,
                  textColor: AppColors.textPrimary,
                ),
                AppBadge(
                  label: event.statusLabel,
                  backgroundColor: statusColor.withAlpha((0.22 * 255).toInt()),
                  textColor: AppColors.textPrimary,
                ),
              ],
            ),
            const SizedBox(height: 14),
            Text(
              '${event.location} · ${event.date} · ${event.time}',
              style: const TextStyle(
                color: AppColors.textSecondary,
                fontSize: 12,
                height: 1.5,
              ),
            ),
            const SizedBox(height: 14),
            ClipRRect(
              borderRadius: BorderRadius.circular(12),
              child: LinearProgressIndicator(
                value: event.completion,
                minHeight: 6,
                color: AppColors.primary,
                backgroundColor: Colors.white12,
              ),
            ),
            const SizedBox(height: 10),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Capacity ${event.registered}/${event.capacity}',
                  style: const TextStyle(
                    color: AppColors.textSecondary,
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                Icon(
                  Icons.chevron_right_rounded,
                  color: AppColors.textSecondary,
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

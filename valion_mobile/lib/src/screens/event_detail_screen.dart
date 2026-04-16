import 'package:flutter/material.dart';
import 'package:valion_mobile/src/config/app_colors.dart';
import 'package:valion_mobile/src/models/event_model.dart';
import 'package:valion_mobile/src/widgets/app_badge.dart';
import 'package:valion_mobile/src/widgets/app_card.dart';

class EventDetailScreen extends StatelessWidget {
  final EventModel event;

  const EventDetailScreen({super.key, required this.event});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: Text(event.title),
        backgroundColor: AppColors.background,
        elevation: 0,
        foregroundColor: AppColors.textPrimary,
        centerTitle: false,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            AppBadge(
              label: event.statusLabel,
              backgroundColor: event.status == EventStatus.upcoming ? AppColors.primary : AppColors.secondary,
              textColor: AppColors.textPrimary,
            ),
            const SizedBox(height: 14),
            Text(
              event.title,
              style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w900, color: AppColors.textPrimary),
            ),
            const SizedBox(height: 10),
            Text(
              '${event.location} • ${event.date} • ${event.time}',
              style: const TextStyle(color: AppColors.textSecondary, fontSize: 14, height: 1.5),
            ),
            const SizedBox(height: 22),
            AppCard(
              padding: const EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Basic details', style: TextStyle(color: AppColors.textPrimary, fontWeight: FontWeight.w900, fontSize: 14)),
                  const SizedBox(height: 14),
                  _buildDetailRow('Date', event.date),
                  const SizedBox(height: 10),
                  _buildDetailRow('Location', event.location),
                  const SizedBox(height: 10),
                  _buildDetailRow('Attendees', '${event.attendees} attending'),
                ],
              ),
            ),
            const SizedBox(height: 18),
            AppCard(
              padding: const EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Agenda', style: TextStyle(color: AppColors.textPrimary, fontWeight: FontWeight.w900, fontSize: 14)),
                  const SizedBox(height: 14),
                  Text(
                    event.description,
                    style: const TextStyle(color: AppColors.textSecondary, height: 1.6),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: event.status == EventStatus.completed ? null : () {},
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.primary,
                foregroundColor: Colors.black,
                minimumSize: const Size.fromHeight(54),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
              ),
              child: Text(event.status == EventStatus.completed ? 'Event closed' : 'Join session'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDetailRow(String label, String value) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label, style: const TextStyle(color: AppColors.textSecondary, fontSize: 13)),
        Text(value, style: const TextStyle(color: AppColors.textPrimary, fontWeight: FontWeight.w800, fontSize: 13)),
      ],
    );
  }
}

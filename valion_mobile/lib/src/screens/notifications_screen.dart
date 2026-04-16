import 'package:flutter/material.dart';
import 'package:valion_mobile/src/config/app_colors.dart';
import 'package:valion_mobile/src/data/sample_data.dart';
import 'package:valion_mobile/src/widgets/app_card.dart';
import 'package:valion_mobile/src/widgets/app_badge.dart';

class NotificationsScreen extends StatelessWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const Text(
            'Alerts & updates',
            style: TextStyle(
              color: AppColors.textPrimary,
              fontSize: 22,
              fontWeight: FontWeight.w900,
            ),
          ),
          const SizedBox(height: 10),
          const Text(
            'Keep the team aligned with the latest finance, event, and operations updates.',
            style: TextStyle(color: AppColors.textSecondary, fontSize: 14, height: 1.6),
          ),
          const SizedBox(height: 24),
          Expanded(
            child: ListView.separated(
              itemCount: sampleNotifications.length,
              separatorBuilder: (context, index) => const SizedBox(height: 14),
              itemBuilder: (context, index) {
                final notification = sampleNotifications[index];
                return AppCard(
                  padding: const EdgeInsets.all(18),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      AppBadge(label: notification.time, backgroundColor: AppColors.surface),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              notification.title,
                              style: const TextStyle(color: AppColors.textPrimary, fontWeight: FontWeight.w900),
                            ),
                            const SizedBox(height: 8),
                            Text(
                              notification.subtitle,
                              style: const TextStyle(color: AppColors.textSecondary, height: 1.6),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

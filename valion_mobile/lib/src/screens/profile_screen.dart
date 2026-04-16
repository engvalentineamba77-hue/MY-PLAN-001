import 'package:flutter/material.dart';
import 'package:valion_mobile/src/config/app_colors.dart';
import 'package:valion_mobile/src/data/sample_data.dart';
import 'package:valion_mobile/src/widgets/app_badge.dart';
import 'package:valion_mobile/src/widgets/app_card.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Container(
                height: 72,
                width: 72,
                decoration: BoxDecoration(
                  color: AppColors.surface,
                  borderRadius: BorderRadius.circular(18),
                ),
                child: const Icon(Icons.person, size: 38, color: AppColors.primary),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(sampleUser.name, style: const TextStyle(color: AppColors.textPrimary, fontSize: 18, fontWeight: FontWeight.w900)),
                    const SizedBox(height: 4),
                    Text(sampleUser.role, style: const TextStyle(color: AppColors.textSecondary, fontSize: 13)),
                    const SizedBox(height: 12),
                    AppBadge(label: 'Strategy lead', backgroundColor: AppColors.primary),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),
          AppCard(
            padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 22),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('Contact', style: TextStyle(color: AppColors.textPrimary, fontSize: 14, fontWeight: FontWeight.w900)),
                const SizedBox(height: 14),
                _buildInfoRow('Email', sampleUser.email),
                const Divider(color: Colors.white12),
                _buildInfoRow('Phone', sampleUser.phone),
                const Divider(color: Colors.white12),
                _buildInfoRow('Team', 'Operations, Finance, Growth'),
              ],
            ),
          ),
          const SizedBox(height: 18),
          AppCard(
            padding: const EdgeInsets.all(18),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: const [
                Text('Status notes', style: TextStyle(color: AppColors.textPrimary, fontSize: 14, fontWeight: FontWeight.w900)),
                SizedBox(height: 12),
                Text(
                  'Your strategy plan is on track. Focus next on improving investor visibility and operations efficiency for the upcoming Summit X.',
                  style: TextStyle(color: AppColors.textSecondary, height: 1.6),
                ),
              ],
            ),
          ),
          const SizedBox(height: 18),
          AppCard(
            padding: const EdgeInsets.all(18),
            child: Column(
              children: [
                _profileAction(Icons.settings, 'Settings'),
                const Divider(color: Colors.white12),
                _profileAction(Icons.description, 'Strategy brief'),
                const Divider(color: Colors.white12),
                _profileAction(Icons.logout, 'Sign out'),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(color: AppColors.textSecondary, fontSize: 13)),
          Text(value, style: const TextStyle(color: AppColors.textPrimary, fontSize: 13, fontWeight: FontWeight.w800)),
        ],
      ),
    );
  }

  Widget _profileAction(IconData icon, String label) {
    return Row(
      children: [
        Icon(icon, size: 20, color: AppColors.primary),
        const SizedBox(width: 12),
        Expanded(
          child: Text(label, style: const TextStyle(color: AppColors.textPrimary, fontWeight: FontWeight.w900)),
        ),
        const Icon(Icons.chevron_right_rounded, color: AppColors.textSecondary),
      ],
    );
  }
}

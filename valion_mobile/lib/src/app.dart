import 'package:flutter/material.dart';
import 'package:valion_mobile/src/config/app_theme.dart';
import 'package:valion_mobile/src/data/sample_data.dart';
import 'package:valion_mobile/src/screens/event_detail_screen.dart';
import 'package:valion_mobile/src/screens/main_shell.dart';

class ValionApp extends StatelessWidget {
  const ValionApp({super.key});

  Route<dynamic>? _onGenerateRoute(RouteSettings settings) {
    final uri = Uri.parse(settings.name ?? '');
    if (uri.path == '/events') {
      return MaterialPageRoute(
        builder: (_) => const MainShell(initialIndex: 2),
        settings: settings,
      );
    }

    if (uri.pathSegments.length == 2 && uri.pathSegments.first == 'events') {
      final eventId = uri.pathSegments[1];
      final event = sampleEvents.firstWhere(
        (item) => item.id == eventId,
        orElse: () => sampleEvents.first,
      );
      return MaterialPageRoute(
        builder: (_) => EventDetailScreen(event: event),
        settings: settings,
      );
    }

    return null;
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'VALION STRATEGY',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.theme,
      home: const MainShell(),
      onGenerateRoute: _onGenerateRoute,
    );
  }
}

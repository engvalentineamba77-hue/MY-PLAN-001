import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:valion_mobile/src/screens/events_screen.dart';

void main() {
  testWidgets('Events screen shows tabs, cards, and summary label', (WidgetTester tester) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(body: EventsScreen()),
      ),
    );

    expect(find.text('Events system'), findsOneWidget);
    expect(find.text('Upcoming events'), findsOneWidget);
    expect(find.byType(ListView), findsWidgets);
    expect(find.text('Summit X'), findsOneWidget);
  });
}

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:valion_mobile/src/screens/home_screen.dart';

void main() {
  testWidgets('Home screen displays the summary panel and action button', (WidgetTester tester) async {
    await tester.pumpWidget(const MaterialApp(home: HomeScreen()));

    expect(find.text('VALION'), findsOneWidget);
    expect(find.text('View events'), findsOneWidget);
    expect(find.text('Total Balance'), findsOneWidget);
    expect(find.text('Next event to secure'), findsOneWidget);
  });
}

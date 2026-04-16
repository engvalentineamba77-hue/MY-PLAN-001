#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

echo "Running Flutter widget tests..."
flutter test

echo "Running Flutter integration tests..."
flutter test integration_test/app_test.dart

echo "Evaluation complete."

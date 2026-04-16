#!/bin/bash
echo "Cleaning IDE caches..."

pkill -f code || true
pkill -f windsurf || true
pkill -f jetbrains || true

rm -rf ~/.config/Code/{Cache,Code\ Cache,GPUCache}
rm -rf ~/.cache/Code

rm -rf ~/.config/windsurf/{Cache,Code\ Cache,GPUCache}
rm -rf ~/.cache/windsurf

rm -rf ~/.cache/JetBrains

echo "Done 🚀"

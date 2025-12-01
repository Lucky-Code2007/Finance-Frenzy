#!/bin/bash

# Start Metro Bundler with proper settings

cd "/Users/lakshyaagarwal/Finance Frenzy"

# Source nvm
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Increase file limit to fix "too many open files" error
ulimit -n 65536

echo "🚀 Starting Metro Bundler..."
echo "   File limit set to: $(ulimit -n)"
echo ""

# Start Metro
npm start


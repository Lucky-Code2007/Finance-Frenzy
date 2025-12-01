#!/bin/bash

cd "/Users/lakshyaagarwal/Finance Frenzy/web-version"

echo "🚀 Starting Finance Frenzy Web Version..."
echo ""
echo "Opening in browser at: http://localhost:3000"
echo ""

# Try to use Python's http.server (usually available)
if command -v python3 &> /dev/null; then
    python3 -m http.server 3000
elif command -v python &> /dev/null; then
    python -m http.server 3000
else
    echo "Python not found. Installing simple server..."
    npx http-server -p 3000 -c-1
fi


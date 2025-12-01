#!/bin/bash

# Fix macOS file limit permanently

echo "🔧 Fixing macOS file limit..."

# Check current limit
CURRENT_LIMIT=$(ulimit -n)
echo "Current limit: $CURRENT_LIMIT"

# Increase for current session
ulimit -n 65536
echo "✅ Increased to: $(ulimit -n)"

# Make it permanent (add to shell profile)
SHELL_PROFILE=""
if [ -f "$HOME/.zshrc" ]; then
    SHELL_PROFILE="$HOME/.zshrc"
elif [ -f "$HOME/.bash_profile" ]; then
    SHELL_PROFILE="$HOME/.bash_profile"
elif [ -f "$HOME/.bashrc" ]; then
    SHELL_PROFILE="$HOME/.bashrc"
fi

if [ -n "$SHELL_PROFILE" ]; then
    if ! grep -q "ulimit -n 65536" "$SHELL_PROFILE"; then
        echo "" >> "$SHELL_PROFILE"
        echo "# Increase file limit for React Native development" >> "$SHELL_PROFILE"
        echo "ulimit -n 65536" >> "$SHELL_PROFILE"
        echo "✅ Added to $SHELL_PROFILE"
    else
        echo "✅ Already in $SHELL_PROFILE"
    fi
fi

echo ""
echo "Done! Restart your terminal or run: source $SHELL_PROFILE"


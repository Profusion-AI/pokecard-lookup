#!/bin/bash
# PokeCard Lookup - Launch Script

cd "$(dirname "$0")"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Start the dev server and open in browser
npm run dev -- --open

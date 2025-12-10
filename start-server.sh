#!/bin/bash

echo "========================================"
echo " Propositional Calculus Prover - PWA"
echo "========================================"
echo ""
echo "Starting HTTP server..."
echo "Open your browser and navigate to:"
echo "http://localhost:8000"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Try Python 3
if command -v python3 &> /dev/null; then
    python3 -m http.server 8000
# Try Python 2
elif command -v python &> /dev/null; then
    python -m SimpleHTTPServer 8000
else
    echo "Error: Python is not installed"
    echo ""
    echo "Please install Python from https://www.python.org/"
    echo "Or use another HTTP server like http-server (npm install -g http-server)"
fi

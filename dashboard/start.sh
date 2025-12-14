#!/bin/bash

echo "Starting EMSI Analytics Dashboard..."
echo ""

echo "[1/2] Starting Backend..."
cd backend
npm install
npm start &
BACKEND_PID=$!

sleep 3

echo "[2/2] Starting Frontend..."
cd ../frontend
npm install
npm run dev &
FRONTEND_PID=$!

echo ""
echo "Both servers are starting..."
echo "Backend: http://localhost:5000"
echo "Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for interrupt
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait


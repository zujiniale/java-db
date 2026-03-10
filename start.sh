#!/usr/bin/env bash
# start.sh — Backend (top-left) | Frontend (bottom-left) | Browser (right, full height)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if ! command -v wmctrl &>/dev/null; then
    echo "◆ Installing wmctrl..."
    sudo apt-get install -y wmctrl -qq
fi

# Screen size
SCREEN_W=$(xdpyinfo 2>/dev/null | awk '/dimensions/{print $2}' | cut -dx -f1)
SCREEN_H=$(xdpyinfo 2>/dev/null | awk '/dimensions/{print $2}' | cut -dx -f2)
SCREEN_W=${SCREEN_W:-1920}
SCREEN_H=${SCREEN_H:-1080}

# Layout math
LEFT_W=$(( SCREEN_W / 2 ))
RIGHT_W=$(( SCREEN_W - LEFT_W ))
HALF_H=$(( SCREEN_H / 2 ))
BOT_H=$(( SCREEN_H - HALF_H ))

echo "◆ Starting CrudLogin + Arkanoid  (${SCREEN_W}x${SCREEN_H})"
echo "  Backend  → top-left     (0,0          ${LEFT_W}x${HALF_H})  :8081"
echo "  Frontend → bottom-left  (0,${HALF_H}  ${LEFT_W}x${BOT_H})   :3000"
echo "  Browser  → right half   (${LEFT_W},0  ${RIGHT_W}x${SCREEN_H})"
echo ""
echo "  Login: http://localhost:3000"
echo "  API:   http://localhost:8081"
echo "  Users: admin / user1 / user2  (password: password123)"
echo ""

# ── 1. Backend — Docker Compose ───────────────────────────────────────────────
gnome-terminal \
    --title="CrudLogin — Backend" \
    -- bash --login -c "cd $SCRIPT_DIR && docker compose up --build; exec bash" &

sleep 1.5

# ── 2. Frontend — React dev server ───────────────────────────────────────────
gnome-terminal \
    --title="CrudLogin — Frontend" \
    -- bash --login -c "cd $SCRIPT_DIR/frontend && npm start; exec bash" &

sleep 1.5

# ── 3. Open browser ───────────────────────────────────────────────────────────
if command -v firefox &>/dev/null; then
    firefox "http://localhost:3000" &
else
    xdg-open "http://localhost:3000" &
fi

sleep 2.0

# ── 4. Position windows ───────────────────────────────────────────────────────
# Backend — top-left
wmctrl -r "CrudLogin — Backend" -b remove,maximized_vert,maximized_horz
wmctrl -r "CrudLogin — Backend" -e 0,0,0,$LEFT_W,$HALF_H

# Frontend — bottom-left
wmctrl -r "CrudLogin — Frontend" -b remove,maximized_vert,maximized_horz
wmctrl -r "CrudLogin — Frontend" -e 0,0,$HALF_H,$LEFT_W,$BOT_H

# Browser — right half, full height
wmctrl -r "Mozilla Firefox" -b remove,maximized_vert,maximized_horz
wmctrl -r "Mozilla Firefox" -e 0,$LEFT_W,0,$RIGHT_W,$SCREEN_H

echo "◆ Done. http://localhost:3000"

#!/bin/bash
cd "$(dirname "$0")"

# ブラウザを5秒後に開く（サーバー起動を待つ）
(sleep 5 && open http://localhost:3000) &

# 開発サーバーを起動
npm run dev

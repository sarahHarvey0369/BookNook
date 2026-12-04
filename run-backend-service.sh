#!/bin/bash

SERVICE="$1"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SERVICE_DIR="$ROOT_DIR/services/$SERVICE"

if [[ ! -d "$SERVICE_DIR" ]]; then
    echo "Service directory not found: $SERVICE_DIR"
    read -r -p "Press Enter to close..."
    exit 1
fi

cd "$SERVICE_DIR" || exit 1

if [[ -f .env ]]; then
    set -a
    source .env
    set +a
fi

echo "Starting $SERVICE..."
echo "Directory: $SERVICE_DIR"
echo ""

dotnet run

echo ""
echo "$SERVICE has stopped."
read -r -p "Press Enter to close..."
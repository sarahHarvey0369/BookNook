#!/bin/bash

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DISTRO="${WSL_DISTRO_NAME:-Ubuntu}"

SERVICES=(
    "IdentityService"
    "CatalogService"
    "LibraryService"
    "ReadingStatisticsService"
)

if ! command -v wt.exe &> /dev/null; then
    echo "Windows Terminal was not found."
    exit 1
fi

WT_ARGS=(-w 0)

for service in "${SERVICES[@]}"; do
    echo "Opening $service..."

    if [[ ${#WT_ARGS[@]} -gt 2 ]]; then
        WT_ARGS+=(';')
    fi

    WT_ARGS+=(
        new-tab
        --title "$service"
        wsl.exe -d "$DISTRO"
        --cd "$ROOT_DIR"
        --exec bash "$ROOT_DIR/run-backend-service.sh" "$service"
    )
done

wt.exe "${WT_ARGS[@]}"

echo "All backend service tabs opened."
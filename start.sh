#!/bin/bash
#
# Web-Orange Start Script
# Starts the web application on port 9091
#
# Usage: ./start.sh [--dev] [--build]
#   --dev    Run in development mode with auto-reload
#   --build  Force rebuild of frontend before starting
#

set -e

# Configuration
PORT=9091
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"
VENV_DIR="$SCRIPT_DIR/venv_linux"
PID_FILE="$SCRIPT_DIR/.web-orange.pid"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Parse arguments
DEV_MODE=false
FORCE_BUILD=false
for arg in "$@"; do
    case $arg in
        --dev)
            DEV_MODE=true
            ;;
        --build)
            FORCE_BUILD=true
            ;;
    esac
done

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if a process is running on the port
check_port() {
    lsof -i :$PORT -t 2>/dev/null || true
}

# Function to kill processes on the port
kill_existing() {
    local pids=$(check_port)
    if [ -n "$pids" ]; then
        log_warn "Found existing process(es) on port $PORT: $pids"
        for pid in $pids; do
            # Check if this is a uvicorn/python process (our application)
            local cmd=$(ps -p $pid -o comm= 2>/dev/null || true)
            if [[ "$cmd" == "python"* ]] || [[ "$cmd" == "uvicorn"* ]]; then
                log_info "Killing process $pid ($cmd)..."
                kill $pid 2>/dev/null || true
                # Wait for process to terminate
                for i in {1..10}; do
                    if ! kill -0 $pid 2>/dev/null; then
                        break
                    fi
                    sleep 0.5
                done
                # Force kill if still running
                if kill -0 $pid 2>/dev/null; then
                    log_warn "Force killing process $pid..."
                    kill -9 $pid 2>/dev/null || true
                fi
            else
                log_warn "Skipping non-application process $pid ($cmd)"
            fi
        done
        sleep 1
    fi

    # Also check for old PID file
    if [ -f "$PID_FILE" ]; then
        local old_pid=$(cat "$PID_FILE")
        if kill -0 "$old_pid" 2>/dev/null; then
            log_info "Killing old process from PID file: $old_pid"
            kill "$old_pid" 2>/dev/null || true
            sleep 1
        fi
        rm -f "$PID_FILE"
    fi
}

# Function to setup virtual environment
setup_venv() {
    if [ ! -d "$VENV_DIR" ]; then
        log_info "Creating virtual environment..."
        python3 -m venv "$VENV_DIR"
    fi

    log_info "Activating virtual environment..."
    source "$VENV_DIR/bin/activate"

    # Install/update backend dependencies
    if [ ! -f "$VENV_DIR/.deps_installed" ] || [ "$BACKEND_DIR/requirements.txt" -nt "$VENV_DIR/.deps_installed" ]; then
        log_info "Installing backend dependencies..."
        pip install -q -r "$BACKEND_DIR/requirements.txt"
        touch "$VENV_DIR/.deps_installed"
    fi
}

# Function to build frontend
build_frontend() {
    local needs_build=false

    # Check if build is needed
    if [ "$FORCE_BUILD" = true ]; then
        needs_build=true
    elif [ ! -d "$FRONTEND_DIR/dist" ]; then
        needs_build=true
    elif [ ! -f "$FRONTEND_DIR/dist/index.html" ]; then
        needs_build=true
    fi

    if [ "$needs_build" = true ]; then
        log_info "Building frontend..."
        cd "$FRONTEND_DIR"

        # Install npm dependencies if needed
        if [ ! -d "node_modules" ]; then
            log_info "Installing npm dependencies..."
            npm install
        fi

        # Build the frontend
        npm run build
        cd "$SCRIPT_DIR"
        log_info "Frontend build complete"
    else
        log_info "Frontend already built (use --build to force rebuild)"
    fi
}

# Function to start the backend server
start_server() {
    log_info "Starting Web-Orange on port $PORT..."
    cd "$BACKEND_DIR"

    if [ "$DEV_MODE" = true ]; then
        log_info "Running in development mode with auto-reload"
        exec uvicorn main:app --host 127.0.0.1 --port $PORT --reload
    else
        # Run in background and save PID
        uvicorn main:app --host 127.0.0.1 --port $PORT &
        local server_pid=$!
        echo $server_pid > "$PID_FILE"

        # Wait a moment and check if server started
        sleep 2
        if kill -0 $server_pid 2>/dev/null; then
            log_info "Web-Orange started successfully!"
            log_info "Access the application at: http://localhost:$PORT"
            log_info "API documentation at: http://localhost:$PORT/docs"
            log_info "Server PID: $server_pid"

            # Wait for the server process
            wait $server_pid
        else
            log_error "Failed to start server"
            rm -f "$PID_FILE"
            exit 1
        fi
    fi
}

# Main execution
main() {
    log_info "Web-Orange Startup Script"
    log_info "========================="

    # Kill any existing processes on the port
    kill_existing

    # Setup Python virtual environment
    setup_venv

    # Build frontend if needed
    build_frontend

    # Start the server
    start_server
}

# Handle Ctrl+C gracefully
cleanup() {
    log_info "Shutting down..."
    if [ -f "$PID_FILE" ]; then
        local pid=$(cat "$PID_FILE")
        kill $pid 2>/dev/null || true
        rm -f "$PID_FILE"
    fi
    exit 0
}

trap cleanup SIGINT SIGTERM

# Run main function
main

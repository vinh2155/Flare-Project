"""
Cross-platform launcher for Flare Executive Digest.
Runs both the FastAPI backend and Vite frontend in parallel.

Usage:
    python start.py
"""
import os
import sys
import subprocess
import threading
import signal

ROOT = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(ROOT, "backend")
FRONTEND_DIR = os.path.join(ROOT, "frontend")

processes = []


def run(cmd, cwd, label):
    print(f"[{label}] Starting: {' '.join(cmd) if isinstance(cmd, list) else cmd}")
    proc = subprocess.Popen(
        cmd,
        cwd=cwd,
        shell=(sys.platform == "win32"),
        stdout=sys.stdout,
        stderr=sys.stderr,
    )
    processes.append(proc)
    proc.wait()


def shutdown(*_):
    print("\nShutting down...")
    for p in processes:
        try:
            p.terminate()
        except Exception:
            pass
    sys.exit(0)


if __name__ == "__main__":
    signal.signal(signal.SIGINT, shutdown)
    signal.signal(signal.SIGTERM, shutdown)

    backend_cmd = [sys.executable, "-m", "uvicorn", "main:app", "--reload", "--port", "8000"]
    frontend_cmd = "npm run dev"

    t_backend = threading.Thread(target=run, args=(backend_cmd, BACKEND_DIR, "BACKEND"), daemon=True)
    t_frontend = threading.Thread(target=run, args=(frontend_cmd, FRONTEND_DIR, "FRONTEND"), daemon=True)

    t_backend.start()
    t_frontend.start()

    print("\n" + "=" * 55)
    print("  Flare Executive Digest")
    print("  Backend  → http://localhost:8000")
    print("  Frontend → http://localhost:5173")
    print("  Press Ctrl+C to stop")
    print("=" * 55 + "\n")

    t_backend.join()
    t_frontend.join()

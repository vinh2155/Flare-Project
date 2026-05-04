.PHONY: dev install install-backend install-frontend backend frontend

# Run backend + frontend concurrently
dev:
	@echo "Starting Flare Executive Digest..."
	@make -j2 backend frontend

backend:
	cd backend && uvicorn main:app --reload --port 8000

frontend:
	cd frontend && npm run dev

install: install-backend install-frontend
	@echo "✓ All dependencies installed. Copy .env.example to .env and configure your keys."

install-backend:
	cd backend && pip install -r requirements.txt

install-frontend:
	cd frontend && npm install

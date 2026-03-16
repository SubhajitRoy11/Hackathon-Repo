# NeoConnect — Setup

## Backend
```bash
cd backend
npm install
cp .env.example .env    # set MONGODB_URI and JWT_SECRET
mkdir uploads
npm run dev             # runs on http://localhost:5000
```

## Frontend
```bash
cd frontend
npm install
npm run dev             # runs on http://localhost:3000
```

## Flow to Demo
1. Register as **staff** → Submit a case → See tracking ID (NEO-2024-001)
2. Register as **secretariat** or **case_manager** → Go to All Cases → Update status to Resolved → Fill in "Action Taken" and "What Changed"
3. Any user → Go to **Public Hub** → See the resolved case appear with all details

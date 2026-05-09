# AI Security Shield

Web3 dApp that analyzes smart contracts for security vulnerabilities using AI (Groq).

## Setup

1. Install dependencies:
   - Backend: `cd backend && npm install`
   - Frontend: `cd frontend && npm install`
2. Create `backend/.env` with your `GROQ_API_KEY`.
3. Run backend: `cd backend && node server.js`
4. Run frontend: `cd frontend && npm run dev`
5. (Optional) Deploy smart contract: `npx hardhat run scripts/deploy.js`

## Tech Stack
- React + Vite (frontend)
- Express + Groq SDK (backend)
- Hardhat + Solidity (smart contract)
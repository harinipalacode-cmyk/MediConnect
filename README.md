# MediConnect – Intelligent Healthcare Relationship Platform

> Built for the **Relate by Neo4j Hackathon** — demonstrating how Neo4j graph relationships and grounded AI (RAG) transform healthcare discovery.

---

## 1. Project Overview

Traditional healthcare directories store doctors, hospitals, and medical services in disconnected tables, forcing patients to guess which specialist matches their needs and which facilities host them.

**MediConnect** models healthcare as a connected knowledge graph using **Neo4j / Relate by Neo4j** and **Google Gemini AI**. Patients and administrators can discover specialists, explore hospital networks, trace symptom-to-specialization paths, and ask natural-language questions backed by explainable graph traversals.

> **Important Medical Disclaimer:** MediConnect provides informational healthcare discovery only. It does **not** diagnose medical conditions, prescribe medications, or replace professional medical consultation.

---

## 2. Key Features

- **AI Healthcare Discovery Assistant (RAG + Neo4j):** Extracts entities from natural-language queries (e.g., *"Find cardiologists in Coimbatore"*, *"Neurologist with more than 10 years of experience"*), queries Neo4j, synthesizes grounded responses without inventing providers, and displays the exact graph paths behind each match.
- **Interactive Healthcare Relationship Explorer (React Flow):** Visualizes `Patient`, `Symptom`, `Specialization`, `Doctor`, `Hospital`, and `MedicalService` nodes and their Neo4j relationships (`SEEKS_CARE_FOR`, `MAY_RELATE_TO`, `SPECIALIZES_IN`, `WORKS_AT`, `OFFERS`), with node inspection, neighborhood highlighting, and a **Connection Path Finder**.
- **Doctor Discovery & Profiles:** Multi-criteria search & filtering (name, specialization, hospital, experience) with verified badges shown only for verified profiles.
- **Hospital Directory & Profile Pages:** Discover hospitals through connected doctors, specializations, facilities, and medical services.
- **Role-Based Authentication (JWT + bcrypt):** Separate Patient, Doctor, and Admin accounts with protected dashboards.
- **Analytics Dashboard (Recharts):** Visualizes doctor distribution by specialization, hospital distribution by location, and discovery searches—explicitly distinguishing demonstration data from live user records.
- **Admin Governance Console:** Manage doctors, hospitals, specializations, patients, and verify/unverify doctor profiles.
- **Demo Graph & Local NLP Fallback Mode:** If `NEO4J_URI` or `GEMINI_API_KEY` are not configured, MediConnect automatically runs in a clearly labelled **Demo Graph Mode** using the exact same node/relationship graph schema.

---

## 3. Graph Architecture

### Nodes
- `(:Patient)`
- `(:Doctor)`
- `(:Hospital)`
- `(:Specialization)`
- `(:Symptom)`
- `(:MedicalService)`

### Relationships
- `(Patient)-[:SEEKS_CARE_FOR]->(Symptom)`
- `(Symptom)-[:MAY_RELATE_TO]->(Specialization)`
- `(Doctor)-[:SPECIALIZES_IN]->(Specialization)`
- `(Doctor)-[:WORKS_AT]->(Hospital)`
- `(Hospital)-[:OFFERS]->(MedicalService)`

### RAG Workflow
`User Query -> AI Intent & Entity Extraction -> Parameterized Neo4j Cypher Query -> Graph Results + Paths -> Grounded AI Response -> Frontend Cards & Graph Paths`

---

## 4. Technology Stack

- **Frontend:** React.js (Vite), Tailwind CSS, Shadcn UI primitives, Lucide React, React Router DOM, Axios, Recharts, React Flow (`@xyflow/react`)
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `express-rate-limit`, `helmet`
- **Database:** Neo4j (`neo4j-driver` v5) — compatible with Relate by Neo4j / Neo4j Desktop / Neo4j AuraDB
- **AI:** Google Gemini API (`gemini-2.5-flash`)

---

## 5. Installation & Setup

### Prerequisites
- Node.js 18+ (tested with Node v24)
- Optional: Neo4j Desktop / Relate by Neo4j DBMS or Neo4j AuraDB
- Optional: Google Gemini API Key

### 1. Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment Variables
Copy `backend/.env.example` to `backend/.env`:
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d

# Neo4j / Relate by Neo4j (leave blank to use Demo Graph Mode)
NEO4J_URI=neo4j://127.0.0.1:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=your_neo4j_password
NEO4J_DATABASE=neo4j

# Gemini API (leave blank to use Local Graph NLP Demo Mode)
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
```

### 3. Connecting Relate by Neo4j
1. Open **Neo4j Desktop / Relate** and create or start a local DBMS (Neo4j 5.x recommended).
2. Note the Bolt/Neo4j URI (typically `neo4j://127.0.0.1:7687`) and database password.
3. Set `NEO4J_URI`, `NEO4J_USER`, `NEO4J_PASSWORD`, and `NEO4J_DATABASE` in `backend/.env`.
4. When the backend starts (or via `npm run seed` inside `backend/`), MediConnect automatically creates schema uniqueness constraints and seeds the 15 fictional doctors, 8 hospitals, 8 specializations, 10 symptoms, and 10 medical services if the database is empty.

---

## 6. Running the Application

Start Backend (`http://localhost:5000`):
```bash
cd backend
npm run dev
```

Start Frontend (`http://localhost:5173`):
```bash
cd frontend
npm run dev
```

---

## 7. Demo Credentials & Walkthrough

All demo accounts share password **`Demo@1234`** (also available as one-click fill buttons on `/login`):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Patient** | `patient@mediconnect.demo` | `Demo@1234` |
| **Doctor** | `doctor@mediconnect.demo` | `Demo@1234` |
| **Admin** | `admin@mediconnect.demo` | `Demo@1234` |

### Hackathon Demonstration Flow
1. **AI Healthcare Discovery (`/assistant`)**: Click *"Find cardiologists in Coimbatore."* or *"I want to find a neurologist with more than 10 years of experience."* to inspect extracted graph filters, grounded doctor/hospital cards, and explainable Cypher paths.
2. **Intelligent Relationship Explorer (`/explorer`)**: Click any node to highlight its neighborhood, or use the **Connection Path Finder** (e.g., `[Symptom] Chest Tightness & Discomfort` → `[Hospital] Apollo Specialty Hospital Coimbatore`) to trace multi-hop relationships.
3. **Admin Governance (`/admin`)**: Log in as Admin to verify/unverify doctor profiles and add new doctors/hospitals directly into the graph.

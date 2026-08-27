# 🌱 AgriWise AI - Precision Agronomy & Crop Disease Diagnostic Platform

AgriWise AI is an intelligent agricultural advisory and crop pathology diagnostic platform. It translates soil telemetry, crop growth phenology, and leaf photos into actionable, location-specific agronomic advice and IPM (Integrated Pest Management) disease treatment plans powered by **Google Gemini 3.6 Multimodal AI** and **Supabase (PostgreSQL + Auth + Storage)**.

---

## 🌟 Key Features

- **📊 Farmer Command Center**: Real-time dashboard showing managed acreage, registered field plots, and crop health status.
- **🌾 Agricultural Field Plot Registry**: Soil classification, acreage tracking, pH scales, and NPK macronutrient monitoring.
- **✨ AI-Driven Crop Advisories**: Context-aware advisory generation with step-by-step action plans, soil health amendments, and yield optimization tips.
- **🔬 Leaf Pathology Scanner**: Multimodal computer vision analysis diagnosing crop diseases from leaf images with pathogen classification, confidence scores, and organic/biological treatments.
- **📜 Historical Logs & Telemetry**: Full chronological tracking of advisories, soil reports, and diagnostic scans.
- **🔒 Enterprise-Grade Tenant Isolation**: Row-Level Security (RLS) policies isolating farmer records on Supabase PostgreSQL.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide Icons, React Hook Form, TanStack React Query, Axios |
| **Backend API** | Node.js, Express.js, Helmet, Express Rate Limit, Multer |
| **Artificial Intelligence** | Google Gemini 3.6 Flash (`@google/genai` Multimodal SDK) |
| **Database & Auth** | Supabase (PostgreSQL 17, Row-Level Security, GoTrue Auth, Storage) |
| **Validation** | Zod Schema Validation |

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- Supabase Project & PostgreSQL Database
- Google Gemini API Key

### 1. Installation
Clone the repository and install all dependencies:

```bash
git clone https://github.com/talariharicharan230108-prog/agriwiseai.git
cd agriwiseai

# Install root, client, and server dependencies
npm install
cd client && npm install && cd ..
cd server && npm install && cd ..
```

### 2. Environment Variables

Create `.env` in `client/` based on `client/.env.example`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Create `.env` in `server/` based on `server/.env.example`:
```env
PORT=5000
NODE_ENV=development
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
DATABASE_URL=postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres
GEMINI_API_KEY=your-gemini-api-key
```

### 3. Database Migration
Run the automated migration script to initialize tables, triggers, and RLS policies:

```bash
npm run migrate
```

### 4. Running the Application
Start both the backend server and frontend development server:

```bash
# Start backend (Port 5000)
npm run server

# Start frontend (Port 3000)
npm run client
```

---

## 📡 API Endpoints

### Fields (`/api/v1/fields`)
- `GET /` - List all fields for the authenticated farmer
- `POST /` - Register a new field plot

### Crop Advisories (`/api/v1/advisory`)
- `POST /generate` - Generate AI agronomic crop advisory via Gemini 3.6
- `GET /history` - Get paginated list of past advisories
- `GET /:id` - Get single advisory details

### Pathology Diagnostics (`/api/v1/diagnose`)
- `POST /image` - Upload leaf photo for multimodal disease diagnosis
- `GET /history` - List past diagnostic scans

---

## 📄 License
This project is licensed under the MIT License.

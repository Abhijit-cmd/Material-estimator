# ConstroMat — Construction Material Estimator

> Estimate construction materials instantly from floor area, or upload a blueprint and let AI extract the dimensions automatically.

---

## Features

- **Quick Estimate** — Enter any floor area in sq ft and get a full material breakdown instantly
- **Project Management** — Create and manage construction projects with building type, floors, and area
- **AI Blueprint Reader** — Upload a blueprint image; Gemini 2.5 Flash reads it and estimates materials automatically
- **Production-safe error handling** — Quota errors return clean JSON with retry guidance, not 500 crashes

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Tailwind CSS 3, Axios |
| Backend | FastAPI, Python 3 |
| Database | MySQL |
| AI | Google Gemini 2.5 Flash (vision) |

---

## Project Structure

```
BOE/
├── backend/
│   ├── main.py                        # FastAPI app entry point
│   ├── .env                           # API keys (not committed)
│   ├── database/
│   │   └── connection.py              # MySQL connection + material queries
│   ├── routers/
│   │   ├── estimate.py                # POST /estimate
│   │   ├── projects.py                # POST/GET /projects
│   │   ├── blueprints.py              # POST /projects/{id}/blueprint
│   │   └── ai_estimate.py             # POST /projects/{id}/ai-estimate
│   ├── services/
│   │   ├── estimation_engine.py       # Material quantity calculator
│   │   └── ai_blueprint_reader.py     # Gemini vision API integration
│   └── uploads/                       # Uploaded blueprint images
└── frontend/
    ├── src/
    │   ├── api/estimate.js            # Axios API helpers
    │   ├── pages/
    │   │   ├── Estimator.jsx          # Quick estimate tab
    │   │   ├── Projects.jsx           # Project management tab
    │   │   └── BlueprintAI.jsx        # AI blueprint tab
    │   └── components/
    │       └── MaterialsTable.jsx     # Shared materials table
    └── tailwind.config.js
```

---

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- MySQL 8+
- Google Gemini API key — [get one free at ai.google.dev](https://ai.google.dev)

---

### 1. Database Setup

Create the database and tables in MySQL:

```sql
CREATE DATABASE constromat;
USE constromat;

CREATE TABLE projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_name VARCHAR(255) NOT NULL,
    building_type VARCHAR(50),
    floors INT DEFAULT 1,
    total_area FLOAT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE blueprints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT,
    file_path VARCHAR(500),
    file_type VARCHAR(20),
    upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id)
);

CREATE TABLE materials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    material_name VARCHAR(100),
    usage_per_sqft FLOAT,
    unit VARCHAR(50)
);

-- Seed materials
INSERT INTO materials (material_name, usage_per_sqft, unit) VALUES
('cement',  0.4,  'bags'),
('sand',    1.2,  'cubic ft'),
('bricks',  8.0,  'pieces'),
('steel',   0.05, 'kg'),
('paint',   0.1,  'litres');
```

---

### 2. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

# Install dependencies
pip install fastapi uvicorn mysql-connector-python python-dotenv httpx google-generativeai google-api-core

# Create .env file
cp .env.example .env
# Edit .env and add your keys
```

**`backend/.env`**
```env
GOOGLE_API_KEY=your_gemini_api_key_here
```

Update the DB credentials in `backend/database/connection.py`:
```python
DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "your_password",
    "database": "constromat"
}
```

Start the backend:
```bash
uvicorn main:app --reload --port 8000
```

API docs available at: `http://localhost:8000/docs`

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

App opens at: `http://localhost:3000`

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Health check |
| `POST` | `/estimate` | Quick material estimate by area |
| `POST` | `/projects` | Create a project |
| `GET` | `/projects` | List all projects |
| `POST` | `/projects/{id}/blueprint` | Upload blueprint image |
| `POST` | `/projects/{id}/ai-estimate` | AI reads blueprint → estimate |

### Example — Quick Estimate

```bash
curl -X POST http://localhost:8000/estimate \
  -H "Content-Type: application/json" \
  -d '{"area": 2000}'
```

```json
{
  "area": 2000,
  "materials": [
    { "material": "cement", "quantity": 800, "unit": "bags" },
    { "material": "sand",   "quantity": 2400, "unit": "cubic ft" },
    { "material": "bricks", "quantity": 16000, "unit": "pieces" }
  ]
}
```

### Example — AI Blueprint Estimate

```bash
# 1. Upload blueprint
curl -X POST http://localhost:8000/projects/1/blueprint \
  -F "file=@floor_plan.jpg"

# 2. Run AI analysis
curl -X POST http://localhost:8000/projects/1/ai-estimate
```

```json
{
  "ai_extraction": {
    "total_area": 3200,
    "building_type": "residential",
    "floors": 2,
    "rooms": [
      { "name": "master bedroom", "area": 320 },
      { "name": "living room", "area": 480 }
    ],
    "confidence": 0.91
  },
  "area_used": 3200,
  "materials": [...],
  "source": "gemini-2.5-flash"
}
```

---

## How the AI Works

1. Blueprint image is uploaded and stored in `uploads/project_{id}/`
2. The image is read and sent to **Gemini 2.5 Flash** with a structured extraction prompt
3. Gemini returns JSON with total area, building type, floors, and room breakdown
4. The extracted area is fed into the same estimation engine used for manual estimates
5. Quota errors are caught and returned as clean JSON with a `retry_after_seconds` hint

---

## Environment Variables

| Variable | Description |
|---|---|
| `GOOGLE_API_KEY` | Google Gemini API key from [ai.google.dev](https://ai.google.dev) |

---

## .gitignore Recommendations

Make sure these are in your `.gitignore`:

```
backend/.env
backend/venv/
backend/uploads/
frontend/node_modules/
frontend/build/
```

---

## License

MIT

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import estimate, projects, blueprints, ai_estimate

app = FastAPI(title="ConstroMat API")

app.add_middleware(CORSMiddleware, allow_origins=["*"],
    allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

app.include_router(estimate.router, tags=["Estimation"])
app.include_router(projects.router, tags=["Projects"])
app.include_router(blueprints.router, tags=["Blueprints"])
app.include_router(ai_estimate.router, tags=["AI Estimation"])

@app.get("/")
def health(): return {"status": "running", "app": "ConstroMat"}

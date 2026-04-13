from fastapi import APIRouter
from pydantic import BaseModel
from database.connection import get_materials
from services.estimation_engine import estimate_materials
 
router = APIRouter()
 
class EstimateRequest(BaseModel):
    area: float
 
@router.post("/estimate")
def estimate(req: EstimateRequest):
    materials = get_materials()
    results = estimate_materials(req.area, materials)
    return {"area": req.area, "materials": results}

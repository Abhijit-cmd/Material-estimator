from fastapi import APIRouter
from services.ai_blueprint_reader import analyze_blueprint
from services.estimation_engine import estimate_materials
from database.connection import get_db_connection, get_materials

router = APIRouter()

@router.post("/projects/{project_id}/ai-estimate")
async def ai_estimate(project_id: int):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute(
        """SELECT file_path FROM blueprints
           WHERE project_id = %s ORDER BY upload_date DESC LIMIT 1""",
        (project_id,))
    blueprint = cursor.fetchone()
    conn.close()

    if not blueprint:
        return {"error": "No blueprint uploaded for this project"}

    ai_result = await analyze_blueprint(blueprint["file_path"])

    if "error" in ai_result:
        return ai_result

    area = ai_result.get("total_area", 0)
    materials = get_materials()
    estimate = estimate_materials(area, materials)

    return {
        "ai_extraction": ai_result,
        "area_used": area,
        "materials": estimate,
        "source": "Qwen2.5-VL (free via OpenRouter)"
    }

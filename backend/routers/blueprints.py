import os, shutil
from fastapi import APIRouter, UploadFile, File
from database.connection import get_db_connection
 
router = APIRouter()
 
@router.post("/projects/{project_id}/blueprint")
async def upload_blueprint(project_id: int, file: UploadFile = File(...)):
    project_dir = os.path.join("uploads", f"project_{project_id}")
    os.makedirs(project_dir, exist_ok=True)
    file_path = os.path.join(project_dir, file.filename)
    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)
    file_type = file.filename.split(".")[-1].lower()
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        """INSERT INTO blueprints (project_id, file_path, file_type)
           VALUES (%s, %s, %s)""", (project_id, file_path, file_type))
    conn.commit()
    blueprint_id = cursor.lastrowid
    conn.close()
    return {"blueprint_id": blueprint_id, "status": "stored"}

from fastapi import APIRouter
from pydantic import BaseModel
from database.connection import get_db_connection
 
router = APIRouter()
 
class ProjectCreate(BaseModel):
    project_name: str
    building_type: str
    floors: int
    total_area: float
 
@router.post("/projects")
def create_project(project: ProjectCreate):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        """INSERT INTO projects (project_name, building_type, floors, total_area)
           VALUES (%s, %s, %s, %s)""",
        (project.project_name, project.building_type, project.floors, project.total_area))
    conn.commit()
    project_id = cursor.lastrowid
    conn.close()
    return {"id": project_id, "message": "Project created"}
 
@router.get("/projects")
def list_projects():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM projects ORDER BY created_at DESC")
    projects = cursor.fetchall()
    conn.close()
    return projects

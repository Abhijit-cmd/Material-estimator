import mysql.connector
 
DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "demo",  # change this
    "database": "constromat"
}
 
def get_db_connection():
    return mysql.connector.connect(**DB_CONFIG)
 
def get_materials():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM materials")
    materials = cursor.fetchall()
    conn.close()
    return materials

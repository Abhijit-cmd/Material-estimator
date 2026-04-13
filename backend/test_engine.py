from services.estimation_engine import estimate_materials
 
materials = [
    {"material_name": "cement",    "unit": "bags",  "usage_per_sqft": 0.4},
    {"material_name": "steel",     "unit": "kg",    "usage_per_sqft": 4.0},
    {"material_name": "bricks",    "unit": "units", "usage_per_sqft": 8.0},
    {"material_name": "sand",      "unit": "cuft",  "usage_per_sqft": 1.8},
    {"material_name": "aggregate", "unit": "cuft",  "usage_per_sqft": 3.0},
]
 
result = estimate_materials(8000, materials)
for r in result:
    print(f"{r['material']:12s}: {r['quantity']:>10,.0f} {r['unit']}")

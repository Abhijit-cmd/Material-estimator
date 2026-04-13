def estimate_materials(area: float, materials: list) -> list:
    """Calculate material quantities for a given area."""
    results = []
    for m in materials:
        quantity = area * m["usage_per_sqft"]
        results.append({
            "material": m["material_name"],
            "quantity": round(quantity, 2),
            "unit": m["unit"]
        })
    return results

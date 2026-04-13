import { useState } from "react";
import { getEstimate } from "../api/estimate";
import MaterialsTable from "../components/MaterialsTable";

export default function Estimator() {
  const [area, setArea] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleEstimate = async () => {
    if (!area || parseFloat(area) <= 0) return setError("Enter a valid area greater than 0.");
    setError("");
    setLoading(true);
    try {
      setResults(await getEstimate(area));
    } catch (e) {
      setError("Backend error — make sure the server is running.");
    }
    setLoading(false);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-1">Quick Estimate</h2>
      <p className="text-gray-500 mb-6">Enter a floor area to instantly calculate material quantities.</p>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-1">Floor Area (sq ft)</label>
        <div className="flex gap-3">
          <input
            type="number"
            value={area}
            onChange={e => { setArea(e.target.value); setError(""); }}
            onKeyDown={e => e.key === "Enter" && handleEstimate()}
            placeholder="e.g. 2000"
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <button
            onClick={handleEstimate}
            disabled={loading}
            className="bg-green-700 hover:bg-green-800 disabled:opacity-50 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
          >
            {loading ? "Calculating…" : "Estimate"}
          </button>
        </div>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      </div>

      {results && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            Materials for {results.area.toLocaleString()} sq ft
          </h3>
          <MaterialsTable materials={results.materials} />
        </div>
      )}
    </div>
  );
}

import { useState, useEffect, useRef } from "react";
import { uploadBlueprint, aiEstimate, getProjects } from "../api/estimate";
import MaterialsTable from "../components/MaterialsTable";

export default function BlueprintAI() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadDone, setUploadDone] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [retryIn, setRetryIn] = useState(0);
  const retryTimer = useRef(null);

  useEffect(() => {
    getProjects().then(setProjects).catch(() => setError("Could not load projects."));
  }, []);

  // Countdown timer — auto-retries when it hits 0
  useEffect(() => {
    if (retryIn <= 0) return;
    retryTimer.current = setTimeout(() => {
      setRetryIn(s => {
        if (s <= 1) {
          setError("");
          handleAnalyze();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearTimeout(retryTimer.current);
  }, [retryIn]);

  const handleProjectChange = (e) => {
    const p = projects.find(p => p.id === parseInt(e.target.value));
    setSelectedProject(p || null);
    setFile(null); setPreview(null);
    setUploadDone(false); setResults(null);
    setError(""); setRetryIn(0);
  };

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setUploadDone(false); setResults(null);
    setError(""); setRetryIn(0);
  };

  const handleUpload = async () => {
    if (!file) return setError("Select a blueprint image first.");
    setError("");
    setUploading(true);
    try {
      await uploadBlueprint(selectedProject.id, file);
      setUploadDone(true);
    } catch {
      setError("Upload failed. Check that the backend is running.");
    }
    setUploading(false);
  };

  const handleAnalyze = async () => {
    setError(""); setRetryIn(0);
    setAnalyzing(true);
    try {
      const data = await aiEstimate(selectedProject.id);
      if (data.error) {
        const secs = data.retry_after_seconds || 0;
        setError(data.error);
        if (secs > 0) setRetryIn(secs);
      } else {
        setResults(data);
      }
    } catch {
      setError("AI analysis failed. Check the API key and backend logs.");
    }
    setAnalyzing(false);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-1">AI Blueprint Estimate</h2>
      <p className="text-gray-500 mb-6 text-sm">
        Upload a blueprint image — Gemini AI reads the area and estimates materials automatically.
      </p>

      {/* Step 1 — Select project */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-4">
        <h3 className="font-semibold text-gray-700 mb-3">Step 1 — Select Project</h3>
        {projects.length === 0 ? (
          <p className="text-sm text-gray-400">
            No projects found. Go to the <span className="font-medium text-green-700">Projects</span> tab to create one first.
          </p>
        ) : (
          <select
            onChange={handleProjectChange}
            defaultValue=""
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="" disabled>Choose a project…</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>
                {p.project_name} — {p.building_type}, {p.floors} floor{p.floors !== 1 ? "s" : ""}, {p.total_area?.toLocaleString()} sq ft
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Step 2 — Upload */}
      <div className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-4 ${!selectedProject ? "opacity-40 pointer-events-none" : ""}`}>
        <h3 className="font-semibold text-gray-700 mb-4">Step 2 — Upload Blueprint</h3>
        <label className="block w-full border-2 border-dashed border-gray-300 hover:border-green-500 rounded-xl p-8 text-center cursor-pointer transition-colors">
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
          {preview ? (
            <img src={preview} alt="preview" className="max-h-64 mx-auto rounded-lg object-contain" />
          ) : (
            <div className="text-gray-400">
              <p className="text-4xl mb-2">🖼️</p>
              <p className="font-medium">Click to select a blueprint image</p>
              <p className="text-sm">PNG, JPG, JPEG supported</p>
            </div>
          )}
        </label>
        {file && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-gray-600">{file.name} ({(file.size / 1024).toFixed(0)} KB)</p>
            <button
              onClick={handleUpload}
              disabled={uploading || uploadDone}
              className="bg-green-700 hover:bg-green-800 disabled:opacity-50 text-white px-5 py-2 rounded-lg font-semibold text-sm transition-colors"
            >
              {uploading ? "Uploading…" : uploadDone ? "Uploaded ✓" : "Upload"}
            </button>
          </div>
        )}
      </div>

      {/* Step 3 — Analyze */}
      <div className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-4 ${!uploadDone ? "opacity-40 pointer-events-none" : ""}`}>
        <h3 className="font-semibold text-gray-700 mb-2">Step 3 — Run AI Analysis</h3>
        <p className="text-sm text-gray-500 mb-4">
          Gemini will read your blueprint and extract floor area, building type, room breakdown, and more.
        </p>

        {analyzing ? (
          <div className="flex flex-col items-center py-6 gap-4">
            <svg className="animate-spin h-12 w-12 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
            <p className="text-blue-600 font-medium text-sm">Analyzing blueprint with Gemini AI…</p>
            <p className="text-gray-400 text-xs">This may take up to 30 seconds</p>
          </div>
        ) : retryIn > 0 ? (
          <div className="flex flex-col items-center py-6 gap-3">
            <div className="w-16 h-16 rounded-full border-4 border-amber-200 border-t-amber-500 animate-spin" />
            <p className="text-amber-600 font-semibold text-sm">AI is busy — retrying automatically</p>
            <p className="text-gray-500 text-xs">Retrying in <span className="font-bold text-amber-600">{retryIn}s</span></p>
            <button
              onClick={() => { clearTimeout(retryTimer.current); setRetryIn(0); setError(""); }}
              className="text-xs text-gray-400 hover:text-gray-600 underline mt-1"
            >
              Cancel retry
            </button>
          </div>
        ) : (
          <button
            onClick={handleAnalyze}
            disabled={!uploadDone}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
          >
            Analyze with AI
          </button>
        )}
      </div>

      {error && retryIn <= 0 && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-4 text-sm">{error}</div>
      )}

      {/* Results */}
      {results && (
        <div className="space-y-4 mt-2">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
            <h3 className="font-bold text-blue-800 mb-3">AI Extraction Results</h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 text-sm">
              <div>
                <p className="text-blue-500 font-medium">Total Area</p>
                <p className="text-blue-900 font-bold text-lg">{results.ai_extraction?.total_area?.toLocaleString() ?? "—"} sq ft</p>
              </div>
              <div>
                <p className="text-blue-500 font-medium">Building Type</p>
                <p className="text-blue-900 font-bold capitalize">{results.ai_extraction?.building_type ?? "—"}</p>
              </div>
              <div>
                <p className="text-blue-500 font-medium">Floors</p>
                <p className="text-blue-900 font-bold">{results.ai_extraction?.floors ?? "—"}</p>
              </div>
              <div>
                <p className="text-blue-500 font-medium">Confidence</p>
                <p className="text-blue-900 font-bold">
                  {results.ai_extraction?.confidence != null
                    ? `${(results.ai_extraction.confidence * 100).toFixed(0)}%`
                    : "—"}
                </p>
              </div>
            </div>
            {results.ai_extraction?.rooms?.length > 0 && (
              <div className="mt-4">
                <p className="text-blue-500 font-medium text-sm mb-2">Detected Rooms</p>
                <div className="flex flex-wrap gap-2">
                  {results.ai_extraction.rooms.map((r, i) => (
                    <span key={i} className="bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full capitalize">
                      {r.name}{r.area ? ` · ${r.area} sq ft` : ""}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <p className="text-xs text-blue-400 mt-3">Source: {results.source}</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              Material Estimate for {results.area_used?.toLocaleString()} sq ft
            </h3>
            <MaterialsTable materials={results.materials} />
          </div>
        </div>
      )}
    </div>
  );
}

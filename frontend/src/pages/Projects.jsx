import { useState, useEffect } from "react";
import { getProjects, createProject } from "../api/estimate";

const BUILDING_TYPES = ["residential", "commercial", "industrial"];

export default function Projects({ onSelectProject }) {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({ project_name: "", building_type: "residential", floors: 1, total_area: "" });
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    try { setProjects(await getProjects()); }
    catch { setError("Could not load projects."); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const set = (field, value) => {
    setForm(f => ({ ...f, [field]: value }));
    setError("");
  };

  const handleCreate = async () => {
    if (!form.project_name.trim()) return setError("Project name is required.");
    if (!form.total_area || parseFloat(form.total_area) <= 0) return setError("Enter a valid total area.");
    setError("");
    setCreating(true);
    try {
      await createProject({
        project_name: form.project_name.trim(),
        building_type: form.building_type,
        floors: parseInt(form.floors),
        total_area: parseFloat(form.total_area),
      });
      setForm({ project_name: "", building_type: "residential", floors: 1, total_area: "" });
      await load();
    } catch {
      setError("Failed to create project.");
    }
    setCreating(false);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-1">Projects</h2>
      <p className="text-gray-500 mb-6">Create and manage your construction projects.</p>

      {/* Create form */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h3 className="font-semibold text-gray-700 mb-4">New Project</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Project Name *</label>
            <input
              value={form.project_name}
              onChange={e => set("project_name", e.target.value)}
              placeholder="e.g. Sharma Residence"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Building Type</label>
            <select
              value={form.building_type}
              onChange={e => set("building_type", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {BUILDING_TYPES.map(t => (
                <option key={t} value={t} className="capitalize">{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Number of Floors</label>
            <input
              type="number" min="1"
              value={form.floors}
              onChange={e => set("floors", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Total Area (sq ft) *</label>
            <input
              type="number" min="1"
              value={form.total_area}
              onChange={e => set("total_area", e.target.value)}
              placeholder="e.g. 2000"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
        </div>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        <button
          onClick={handleCreate}
          disabled={creating}
          className="mt-4 bg-green-700 hover:bg-green-800 disabled:opacity-50 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
        >
          {creating ? "Creating…" : "Create Project"}
        </button>
      </div>

      {/* Project list */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-700">All Projects</h3>
          <button onClick={load} className="text-sm text-green-700 hover:underline">Refresh</button>
        </div>
        {loading ? (
          <p className="p-6 text-gray-400 text-center">Loading…</p>
        ) : projects.length === 0 ? (
          <p className="p-6 text-gray-400 text-center">No projects yet. Create one above.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {projects.map(p => (
              <li key={p.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50">
                <div>
                  <p className="font-medium text-gray-800">{p.project_name}</p>
                  <p className="text-sm text-gray-500 capitalize">
                    {p.building_type} · {p.floors} floor{p.floors !== 1 ? "s" : ""} · {p.total_area?.toLocaleString()} sq ft
                  </p>
                </div>
                <button
                  onClick={() => onSelectProject(p)}
                  className="text-sm bg-green-50 hover:bg-green-100 text-green-800 px-4 py-1.5 rounded-lg font-medium transition-colors"
                >
                  Open →
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

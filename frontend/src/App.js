import { useState } from "react";
import "./index.css";
import Estimator from "./pages/Estimator";
import Projects from "./pages/Projects";
import BlueprintAI from "./pages/BlueprintAI";

const TABS = [
  { id: "estimate", label: "Quick Estimate" },
  { id: "projects", label: "Projects" },
  { id: "blueprint", label: "AI Blueprint" },
];

function App() {
  const [tab, setTab] = useState("estimate");

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-green-800 text-white shadow-md">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">ConstroMat</h1>
            <p className="text-green-300 text-xs mt-0.5">Construction Material Estimator</p>
          </div>
          <nav className="flex gap-1">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  tab === t.id
                    ? "bg-white text-green-800"
                    : "text-green-100 hover:bg-green-700"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {tab === "estimate"   && <Estimator />}
        {tab === "projects"   && <Projects onSelectProject={() => setTab("blueprint")} />}
        {tab === "blueprint"  && <BlueprintAI />}
      </main>
    </div>
  );
}

export default App;

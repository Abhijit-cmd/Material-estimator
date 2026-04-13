export default function MaterialsTable({ materials }) {
  if (!materials?.length) return <p className="text-gray-400 text-sm">No materials data.</p>;
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="bg-green-50 text-green-800">
          <th className="text-left px-4 py-3 rounded-tl-lg">Material</th>
          <th className="text-right px-4 py-3">Quantity</th>
          <th className="text-left px-4 py-3 rounded-tr-lg">Unit</th>
        </tr>
      </thead>
      <tbody>
        {materials.map((m, i) => (
          <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
            <td className="px-4 py-3 capitalize font-medium text-gray-800">{m.material}</td>
            <td className="px-4 py-3 text-right font-mono text-gray-700">{m.quantity.toLocaleString()}</td>
            <td className="px-4 py-3 text-gray-500">{m.unit}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

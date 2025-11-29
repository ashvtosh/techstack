import React, { useEffect, useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:5000";

export default function Destinations() {
  const [destinations, setDestinations] = useState(null);
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState("");
  const [match, setMatch] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    axios
      .get(`${API}/destinations/details`)
      .then((res) => {
        if (!mounted) return;
        // ensure we always have an array
        const data = Array.isArray(res.data) ? res.data : (res.data?.destinations ?? []);
        setDestinations(data);
        // auto-select first if available
        if (data.length > 0) setSelected(data[0]);
      })
      .catch((err) => {
        console.error("Failed to load destinations:", err);
        setError("Failed to load destinations from server.");
        setDestinations([]);
      });
    return () => (mounted = false);
  }, []);

  // Search FAQ (keeps same API call you had)
  async function searchFAQ() {
    if (!query.trim()) return;
    try {
      const resp = await axios.get(`${API}/search?q=${encodeURIComponent(query)}`);
      setMatch(resp.data);
    } catch (err) {
      console.error("Search error:", err);
      setMatch({ error: true });
    }
  }

  if (error) {
    return <div className="p-4 text-red-600">{error}</div>;
  }

  if (destinations === null) {
    return <div className="p-4">Loading destinations…</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold">Destinations & FAQs</h2>

      <div className="mt-4 grid md:grid-cols-3 gap-4">
        {/* LEFT PANEL */}
        <div className="p-4 bg-white rounded-2xl shadow">
          <h4 className="font-medium">Destinations</h4>
          <div className="mt-3 space-y-3">
            {destinations.length === 0 && <div className="text-gray-500">No destinations found.</div>}
            {destinations.map((d, i) => (
              <div
                key={i}
                onClick={() => {
                  setSelected(d);
                  setMatch(null);
                }}
                className={`p-3 rounded-lg cursor-pointer border ${selected?.city === d.city ? "border-2 border-indigo-500" : "border-gray-300"}`}
              >
                <div className="font-medium">{d.city || d.name || "Untitled"}</div>
                <div className="text-xs text-gray-500">
                  {Array.isArray(d.faqs) ? d.faqs.length : 0} FAQs
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="md:col-span-2 space-y-4">
          {/* Selected Destination */}
          {selected ? (
            <div className="p-4 bg-white rounded-2xl shadow">
              <h4 className="font-semibold text-xl">{selected.city || selected.name}</h4>

              {/* Image */}
              {selected.image ? (
                <img
                  src={selected.image}
                  className="rounded-xl mt-3 w-full h-56 object-cover"
                  alt={selected.city || "Destination"}
                />
              ) : (
                <div className="mt-3 text-gray-400">No image available</div>
              )}

              {/* Places */}
              <h5 className="font-semibold mt-4">Top Places</h5>
              <ul className="list-disc ml-6 text-gray-700">
                {(Array.isArray(selected.places) ? selected.places : (Array.isArray(selected.best_places) ? selected.best_places : [])).map((p, idx) => (
                  <li key={idx}>{p}</li>
                ))}
              </ul>

              {/* Stays */}
              <h5 className="font-semibold mt-4">Stays & Prices</h5>
              <ul className="mt-2 space-y-2">
                {(Array.isArray(selected.stays) ? selected.stays : []).map((s, idx) => (
                  <li key={idx} className="p-2 bg-gray-50 rounded border text-gray-700">
                    <b>{s.name || s}</b> – {s.price || s.priceText || "Price unknown"}
                  </li>
                ))}
              </ul>

              {/* FAQs */}
              <h5 className="font-semibold mt-4">FAQs</h5>
              <div className="mt-2 space-y-3">
                {(Array.isArray(selected.faqs) ? selected.faqs : []).map((f, idx) => (
                  <div key={idx} className="p-3 bg-gray-100 rounded">
                    <div className="font-medium">Q: {f.q || f.question}</div>
                    <div className="text-gray-600 mt-1">A: {f.a || f.answer}</div>
                  </div>
                ))}
                {(!Array.isArray(selected.faqs) || selected.faqs.length === 0) && (
                  <div className="text-gray-500">No FAQs for this destination.</div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-4 bg-white rounded-2xl shadow text-gray-600">Select a destination to view details.</div>
          )}

          {/* GLOBAL SEARCH */}
          <div className="p-4 bg-white rounded-2xl shadow">
            <h4 className="font-semibold">Search FAQ (All Destinations)</h4>
            <div className="mt-3 flex gap-3">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && searchFAQ()}
                placeholder="Type a travel question…"
                className="flex-1 p-3 border rounded"
              />
              <button onClick={searchFAQ} className="px-4 py-2 bg-indigo-600 text-white rounded">
                Search
              </button>
            </div>

            {/* Result */}
            {match?.answer && (
              <div className="mt-4 p-3 bg-green-50 rounded">
                <div className="font-medium">Matched Answer</div>
                <div className="mt-1">{match.answer}</div>
                <div className="text-xs text-gray-500 mt-1">Source: {match.related_city}</div>
              </div>
            )}

            {match && !match.answer && <div className="mt-4 text-gray-500">No matching FAQ found.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

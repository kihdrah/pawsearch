import { useState } from "react";

const EXAMPLE_QUERIES = [
  "cat eating from bowl",
  "orange cat sitting on floor",
  "white cat walking across the room",
  "cat yawning or stretching",
  "cat near the door",
];

export function SearchBar({ onSearch, loading, disabled }) {
  const [query, setQuery] = useState("");

  const handleSearch = (q) => {
    if (!q || loading || disabled) return;
    onSearch(q);
  };

  return (
    <div className="flex flex-col gap-4 w-full max-w-3xl mx-auto">
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch(query)}
          placeholder={disabled ? "UPLOAD VECTORS TO UNLOCK SEARCH..." : "Describe what you're looking for..."}
          className="amber-input flex-1"
          disabled={loading || disabled}
        />
        <button 
          className="amber-button w-full sm:w-auto min-w-[120px] disabled:opacity-50"
          onClick={() => handleSearch(query)} 
          disabled={loading || disabled || !query}
        >
          {disabled ? "LOCKED" : (loading ? "SEARCHING..." : "SEARCH")}
        </button>
      </div>
      
      <div className="flex flex-wrap gap-2 text-sm justify-center">
        <span className="text-surveillance-text font-mono opacity-50">EXAMPLES:</span>
        {EXAMPLE_QUERIES.map(q => (
          <button
            key={q}
            onClick={() => { setQuery(q); handleSearch(q); }}
            className="text-surveillance-amber hover:text-surveillance-highlight transition-colors font-mono cursor-pointer border-b border-transparent hover:border-surveillance-amber pb-0.5"
            disabled={loading}
          >
            "{q}"
          </button>
        ))}
      </div>
    </div>
  );
}

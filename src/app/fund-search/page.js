"use client";

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

export default function FundSearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!query) { setResults([]); setError(''); return; }
      try {
        setLoading(true);
        setError('');
        const res = await fetch('/api/mf');
        const data = await res.json();
        const arr = Array.isArray(data) ? data : (data?.data || []);
        const lower = query.toLowerCase();
        const filtered = arr.filter(x => x.schemeName?.toLowerCase().includes(lower));
        setResults(filtered.slice(0, 50));
      } catch (e) {
        setError('Failed to fetch funds');
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  const body = useMemo(() => {
    if (loading) return <div className="text-gray-500">Searching…</div>;
    if (error) return <div className="text-red-600">{error}</div>;
    if (!query) return <div className="text-gray-500">Type a fund name to search.</div>;
    if (results.length === 0) return <div className="text-gray-500">No results.</div>;
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {results.map((r) => (
          <Link key={r.schemeCode} href={`/scheme/${r.schemeCode}`} className="block rounded-xl border border-gray-200 bg-white p-4 hover:shadow-md transition">
            <div className="text-sm text-blue-700 font-semibold line-clamp-2">{r.schemeName}</div>
            <div className="text-xs text-gray-500 mt-1">Code: {r.schemeCode}</div>
          </Link>
        ))}
      </div>
    );
  }, [loading, error, query, results]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="text-center mb-6">
        <h1 className="text-3xl md:text-4xl font-extrabold text-blue-700">Fund Search</h1>
        <p className="text-gray-600 mt-2">Search mutual funds by name and open details instantly.</p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm mb-6">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g., SBI Bluechip, HDFC"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {body}
    </div>
  );
}



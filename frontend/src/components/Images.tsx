"use client";
import { useState, useEffect } from "react";
import { Download, Trophy, ChevronDown } from "lucide-react";
import axios from "axios";

interface ImageEntry {
  url: string;
  model: string;
  provider: string;
  score: number;
}

interface GenerationRecord {
  id: string;
  prompt: string;
  timestamp: string;
  best_model: string;
  best_score: number;
  images: ImageEntry[];
}

interface HistoryResponse {
  total: number;
  page: number;
  limit: number;
  results: GenerationRecord[];
}

const MODEL_COLORS: Record<string, string> = {
  modelA: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  modelB: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  modelC: "bg-green-500/20 text-green-400 border-green-500/30",
};

export function ImageGallery() {
  const [records, setRecords] = useState<GenerationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const api = import.meta.env.VITE_API_URL;

  const fetchHistory = async (pageNum: number, append = false) => {
    try {
      append ? setLoadingMore(true) : setLoading(true);
      const response = await axios.get<HistoryResponse>(
        `${api}/history?page=${pageNum}&limit=5`
      );
      const { results, total, limit } = response.data;
      setRecords((prev) => (append ? [...prev, ...results] : results));
      setHasMore(pageNum * limit < total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch history");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchHistory(1);
  }, []);

  const handleLoadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchHistory(next, true);
  };

  const handleDownload = async (url: string, id: string, model: string) => {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `imagify-${model}-${id}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(url, "_blank");
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <p className="text-red-500 mb-4">Error: {error}</p>
        <button
          onClick={() => fetchHistory(1)}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="px-5 md:px-10 py-10">
      <div className="flex items-center gap-3 mb-8">
        <h2 className="text-white text-2xl font-bold">Generation History</h2>
        {records.length > 0 && (
          <span className="text-xs text-gray-500 bg-white/5 px-2 py-1 rounded-full">
            {records.length} generations
          </span>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-[#171717] rounded-lg overflow-hidden">
              <div className="h-48 bg-gray-700 animate-pulse" />
              <div className="p-4 space-y-2">
                <div className="h-3 bg-gray-700 rounded animate-pulse w-3/4" />
                <div className="h-3 bg-gray-700 rounded animate-pulse w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : records.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg">No generations yet.</p>
          <p className="text-gray-600 text-sm mt-1">
            Go to Generate and create your first image!
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {records.map((record) => (
            <div key={record.id} className="border border-white/5 rounded-xl p-5 bg-white/[0.02]">
              {/* Generation header */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <p className="text-white font-medium truncate max-w-xs">
                  "{record.prompt}"
                </p>
                <span className="flex items-center gap-1 text-xs text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded-full border border-yellow-500/20">
                  <Trophy className="w-3 h-3" /> {record.best_model} won · {record.best_score}
                </span>
                <span className="text-xs text-gray-600 ml-auto">
                  {new Date(record.timestamp).toLocaleString()}
                </span>
              </div>

              {/* Candidate grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {record.images.map((img, idx) => (
                  <div
                    key={idx}
                    className={`relative rounded-lg overflow-hidden border ${
                      idx === 0 ? "border-yellow-500/50" : "border-white/5"
                    } bg-[#111]`}
                  >
                    <img
                      src={img.url}
                      alt={record.prompt}
                      className="w-full h-32 object-cover"
                    />
                    {idx === 0 && (
                      <div className="absolute top-1.5 left-1.5 bg-yellow-500 text-black text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                        BEST
                      </div>
                    )}
                    <div className="p-2">
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded border ${
                          MODEL_COLORS[img.model] ?? "bg-white/10 text-gray-400 border-white/10"
                        }`}
                      >
                        {img.model}
                      </span>
                      <p className="text-[10px] text-gray-500 mt-1">
                        {img.score}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDownload(img.url, record.id, img.model)}
                      className="absolute bottom-8 right-1.5 p-1 bg-black/60 hover:bg-black rounded-full transition"
                    >
                      <Download className="w-3 h-3 text-white" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {hasMore && (
        <div className="flex justify-center mt-8">
          <button
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="flex items-center gap-2 px-6 py-2 bg-white/5 hover:bg-white/10 text-white rounded-full transition text-sm disabled:opacity-50"
          >
            {loadingMore ? "Loading..." : <><ChevronDown className="w-4 h-4" /> Load More</>}
          </button>
        </div>
      )}
    </div>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { PlaceholdersAndVanishInput } from "./ui/Input";
import axios from "axios";
import { TypewriterEffect } from "./ui/TypeWrite";
import { Download, Trophy, Cpu } from "lucide-react";

interface ImageCandidate {
  url: string;
  model: string;
  provider: string;
  score: number;
}

interface GenerateResult {
  best_image: ImageCandidate;
  all_images: ImageCandidate[];
  meta: {
    total_candidates: number;
    best_model: string;
    best_score: number;
    timestamp: string;
  };
}

function Generate() {
  const placeholders = [
    "A futuristic city at night...",
    "Portrait of an astronaut in space...",
    "Abstract colorful landscape...",
    "Cinematic dark fantasy forest...",
  ];

  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [imgLoaded, setImgLoaded] = useState<Record<string, boolean>>({});
  const [imgError, setImgError] = useState<Record<string, boolean>>({});
  const api = import.meta.env.VITE_API_URL;

  const onImgLoad = (url: string) => setImgLoaded(p => ({ ...p, [url]: true }));
  const onImgError = (url: string) => setImgError(p => ({ ...p, [url]: true }));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPrompt(e.target.value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setError("Please enter a prompt");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);

    try {
      const response = await axios.post(
        `${api}/generate`,
        { prompt },
        { headers: { "Content-Type": "application/json" } }
      );
      setResult(response.data);
    } catch (err) {
      console.error("Error generating image:", err);
      setError("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (url: string, label: string) => {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `imagify-${label}-${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(url, '_blank');
    }
  };

  return (
    <div className="p-3 flex flex-col min-h-screen">
      <div className="flex flex-col md:flex-row p-5 md:mx-8">
        <Link to="/">
          <h1 className="text-3xl font-bold text-white">Imagify.</h1>
        </Link>
      </div>

      <div className="w-full flex flex-col items-center">
        {/* Loading */}
        {loading && (
          <div className="text-center mt-20">
            <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-yellow-500 mx-auto"></div>
            <h2 className="text-white mt-4 font-semibold">Generating images, please wait...</h2>
            <p className="text-zinc-400 text-sm mt-1">
              Fetching from <span className="text-yellow-400">3 AI models</span> one by one
            </p>
            <p className="text-zinc-600 text-xs mt-2">This takes ~20-25 seconds</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-6 text-white bg-red-800 p-3 rounded-lg w-full max-w-xl">
            {error}
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="w-full max-w-5xl mt-8 mb-8 px-4">
            {/* Meta bar */}
            <div className="flex flex-wrap gap-3 mb-6 text-sm">
              <span className="bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full flex items-center gap-1">
                <Trophy className="w-3 h-3" /> Best: {result.meta.best_model}
              </span>
              <span className="bg-white/10 text-gray-300 px-3 py-1 rounded-full flex items-center gap-1">
                <Cpu className="w-3 h-3" /> {result.meta.total_candidates} candidates evaluated
              </span>
              <span className="bg-white/10 text-gray-300 px-3 py-1 rounded-full">
                Top score: {result.meta.best_score}
              </span>
            </div>

            {/* Best image */}
            <div className="mb-8">
              <p className="text-yellow-400 text-xs font-semibold uppercase tracking-widest mb-2 flex items-center gap-1">
                <Trophy className="w-3 h-3" /> AI-Selected Best Image
              </p>
              <div className="relative rounded-xl overflow-hidden border-2 border-yellow-500/50 shadow-lg shadow-yellow-500/10">
                {!imgLoaded[result.best_image.url] && !imgError[result.best_image.url] && (
                  <div className="w-full h-96 bg-zinc-800 animate-pulse flex items-center justify-center">
                    <span className="text-zinc-600 text-sm">Generating...</span>
                  </div>
                )}
                {imgError[result.best_image.url] && (
                  <div className="w-full h-96 bg-zinc-900 flex items-center justify-center">
                    <span className="text-red-400 text-sm">Failed to load</span>
                  </div>
                )}
                <img
                  src={result.best_image.url}
                  alt={prompt}
                  onLoad={() => onImgLoad(result.best_image.url)}
                  onError={() => onImgError(result.best_image.url)}
                  className={`w-full max-h-96 object-contain bg-zinc-900 ${
                    imgLoaded[result.best_image.url] ? "block" : "hidden"
                  }`}
                />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="bg-yellow-500 text-black text-xs font-bold px-2 py-1 rounded-full">
                    #{result.best_image.model.toUpperCase()}
                  </span>
                  <span className="bg-black/70 text-white text-xs px-2 py-1 rounded-full">
                    Score: {result.best_image.score}
                  </span>
                </div>
                <button
                  onClick={() => handleDownload(result.best_image.url, "best")}
                  className="absolute bottom-3 right-3 flex items-center gap-1.5 px-4 py-2 bg-black/80 text-white rounded-full hover:bg-black transition text-sm font-medium"
                >
                  <Download className="w-4 h-4" /> Download
                </button>
              </div>
            </div>

            {/* All candidates */}
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-widest mb-3">
              All Candidates (ranked by score)
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {result.all_images.map((img, idx) => (
                <div
                  key={idx}
                  className={`relative rounded-lg overflow-hidden border ${
                    idx === 0 ? "border-yellow-500/50" : "border-white/10"
                  } bg-[#111]`}
                >
                  {!imgLoaded[img.url] && !imgError[img.url] && (
                    <div className="w-full h-40 bg-zinc-800 animate-pulse flex items-center justify-center">
                      <span className="text-zinc-600 text-xs">Generating...</span>
                    </div>
                  )}
                  {imgError[img.url] && (
                    <div className="w-full h-40 bg-zinc-900 flex items-center justify-center">
                      <span className="text-red-400 text-xs">Failed</span>
                    </div>
                  )}
                  <img
                    src={img.url}
                    alt={`candidate-${idx}`}
                    onLoad={() => onImgLoad(img.url)}
                    onError={() => onImgError(img.url)}
                    className={`w-full h-40 object-cover bg-zinc-800 ${
                      imgLoaded[img.url] ? "block" : "hidden"
                    }`}
                  />
                  <div className="p-2 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-gray-400">{img.model}</span>
                      <p className="text-xs text-white font-medium">
                        Score: {img.score}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDownload(img.url, `${img.model}-${idx}`)}
                      className="p-1.5 bg-white/10 hover:bg-white/20 rounded-full transition"
                    >
                      <Download className="w-3 h-3 text-white" />
                    </button>
                  </div>
                  {idx === 0 && (
                    <div className="absolute top-2 left-2 bg-yellow-500 text-black text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                      BEST
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Placeholder when idle */}
        {!result && !loading && (
          <div className="mt-28 mb-28">
            <TypewriterEffect
              words={[
                { text: "Multi-Model." },
                { text: "AI-Scored." },
                { text: "Best-Selected." },
              ]}
              className="text-white text-center text-3xl md:text-5xl"
            />
            <p className="text-gray-500 text-center mt-4 text-sm">
              3 models · 3 candidates · 1 winner
            </p>
          </div>
        )}

        <div className="w-full max-w-xl px-4 pb-10">
          <PlaceholdersAndVanishInput
            placeholders={placeholders}
            onChange={handleChange}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </div>
  );
}

export default Generate;

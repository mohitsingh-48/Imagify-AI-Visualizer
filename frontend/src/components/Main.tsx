import { Vortex } from "./ui/Vortex";
import { Link } from "react-router-dom";

function Main() {
  return (
    <div className="w-full flex flex-col items-center justify-center m-3 p-2 mt-16 md:mt-24">
      <div className="relative z-10 flex flex-col items-center justify-center text-center">
        <p className="text-xs text-yellow-400 uppercase tracking-widest mb-4 font-semibold">
          Multi-Model · AI-Scored · Best-Selected
        </p>
        <h1 className="text-5xl md:text-6xl lg:text-[100px] font-bold max-w-5xl bg-clip-text text-transparent bg-gradient-to-b from-neutral-200 to-neutral-500">
          AI IMAGE ORCHESTRATOR
        </h1>
        <p className="text-gray-500 mt-6 max-w-xl text-sm md:text-base">
          Runs multiple AI models in parallel, scores every candidate,
          and automatically selects the best image for your prompt.
        </p>
        <div className="mt-10 flex gap-4">
          <Link to="/generate">
            <button className="relative inline-flex h-12 active:scale-95 overflow-hidden rounded-full p-[1px] focus:outline-none">
              <span className="absolute inset-[-1000%] animate-[spin_2s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#e7029a_0%,#f472b6_50%,#bd5fff_100%)]"></span>
              <span className="inline-flex h-full w-full cursor-pointer items-center justify-center rounded-full bg-slate-950 px-10 text-sm font-medium text-white backdrop-blur-3xl gap-2">
                Generate ✨
              </span>
            </button>
          </Link>
        </div>
      </div>
      <div className="mt-28 pt-24 max-w-80 md:max-w-full md:block">
        <Vortex />
      </div>
    </div>
  );
}

export default Main;

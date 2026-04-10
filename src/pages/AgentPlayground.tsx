import React from 'react';
import { 
  Activity, 
  ArrowLeft,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { EconomyControl } from '../components/EconomyControl';

export default function AgentPlayground() {
  return (
    <div className="min-h-screen bg-[#0a0a0c] text-slate-200 font-sans selection:bg-emerald-500/30">
      {/* Background Glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-emerald-600/10 blur-[120px] rounded-full" />
        <div className="absolute top-[20%] -right-[5%] w-[30%] h-[30%] bg-emerald-600/5 blur-[100px] rounded-full" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0a0a0c]/60 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="p-2 hover:bg-white/5 rounded-lg transition-colors mr-2">
              <ArrowLeft className="w-5 h-5 text-slate-400" />
            </Link>
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-display font-bold tracking-tight text-white leading-none">Agent Playground</h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-emerald-400 font-bold mt-1">Autonomous Transaction Demo</p>
            </div>
          </div>
        </div>
      </header>

      <main className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 h-[calc(100vh-160px)]">
        <div className="h-full">
          <EconomyControl />
        </div>
      </main>
    </div>
  );
}

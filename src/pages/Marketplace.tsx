import React, { useState, useEffect } from 'react';
import { 
  Search, 
  PlusCircle, 
  Activity, 
  ShieldCheck, 
  ExternalLink, 
  Coins, 
  User, 
  Clock, 
  ArrowRight,
  AlertCircle,
  PlayCircle,
  TrendingUp,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { usePaginatedServices } from '../hooks/usePaginatedServices';
import { ServiceToolbar } from '../components/ServiceToolbar';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

interface Service {
  id: number;
  name: string;
  endpoint: string;
  price: number;
  description: string;
  seller: string;
  active: boolean;
}

interface Transaction {
  timestamp: string;
  buyer: string;
  service: string;
  amount: string;
  txHash: string;
}

export default function Marketplace() {
  const { 
    services, 
    loading: servicesLoading, 
    hasMore, 
    total, 
    sort, 
    setSort, 
    search, 
    setSearch, 
    loadMore 
  } = usePaginatedServices();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [reputation, setReputation] = useState<Record<string, number>>({});
  const [revealedData, setRevealedData] = useState<Record<string, any>>({});
  const [loadingData, setLoadingData] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [showRegisterForm, setShowRegisterForm] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    endpoint: '',
    price: '',
    description: '',
    secretKey: ''
  });

  const fetchData = async () => {
    try {
      const [transRes, repRes] = await Promise.all([
        fetch('/api/transactions'),
        fetch('/api/reputation')
      ]);

      const transData = await transRes.json();
      const repData = await repRes.json();

      setTransactions(transData);
      setReputation(repData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    alert('Service registration submitted to Stellar Testnet! (Simulated)');
    setShowRegisterForm(false);
    setFormData({ name: '', endpoint: '', price: '', description: '', secretKey: '' });
  };

  const revealData = async (txHash: string) => {
    if (revealedData[txHash]) {
      const newData = { ...revealedData };
      delete newData[txHash];
      setRevealedData(newData);
      return;
    }

    setLoadingData(prev => ({ ...prev, [txHash]: true }));
    try {
      const res = await fetch(`/api/receipts/${txHash}/data`);
      if (res.ok) {
        const data = await res.json();
        setRevealedData(prev => ({ ...prev, [txHash]: data }));
      } else {
        alert('Failed to fetch data. It may have expired.');
      }
    } catch (error) {
      console.error('Error revealing data:', error);
    } finally {
      setLoadingData(prev => ({ ...prev, [txHash]: false }));
    }
  };

  const trendData = [
    { time: '09:00', price: 0.10 },
    { time: '10:00', price: 0.12 },
    { time: '11:00', price: 0.08 },
    { time: '12:00', price: 0.15 },
    { time: '13:00', price: 0.11 },
    { time: '14:00', price: 0.09 },
    { time: '15:00', price: 0.10 },
  ];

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
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-display font-black tracking-tighter text-white leading-none italic uppercase">toll</h1>
            </div>
          </div>
          
            <div className="flex items-center gap-6">
              <Link 
                to="/playground"
                className="text-sm font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-2 transition-colors"
              >
                <PlayCircle className="w-4 h-4" />
                Agent Playground
              </Link>
              <button 
                onClick={() => setShowRegisterForm(true)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-emerald-600/20"
              >
                <PlusCircle className="w-4 h-4" />
                Register Service
              </button>
            </div>
        </div>
      </header>

      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Main Content: Services */}
          <div className="lg:col-span-8 space-y-8">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-2xl font-display font-bold text-white flex items-center gap-3">
                  <Coins className="w-6 h-6 text-emerald-500" />
                  Market Listings
                </h2>
                <p className="text-sm text-slate-500 mt-1">Discover autonomous API services on Stellar Testnet</p>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-lg border border-white/10">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                  Testnet Active
                </span>
              </div>
            </div>

            <ServiceToolbar 
              sort={sort}
              setSort={setSort}
              search={search}
              setSearch={setSearch}
              total={total}
              showing={services.length}
            />

            {servicesLoading && services.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="w-10 h-10 border-2 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
                <p className="text-sm text-slate-500 font-medium">Syncing with ledger...</p>
              </div>
            ) : services.length > 0 ? (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {services.map((service) => (
                    <motion.div 
                      key={service.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -4 }}
                      className="glass-card p-6 group cursor-pointer hover:border-emerald-500/30 transition-all duration-300"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="p-2.5 bg-emerald-500/10 rounded-xl group-hover:bg-emerald-500/20 transition-colors">
                          <Activity className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-display font-bold text-white leading-none">{service.price}</div>
                          <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mt-1">XLM</div>
                        </div>
                      </div>
                      
                      <h3 className="text-lg font-bold text-white mb-2 group-hover:text-emerald-400 transition-colors">
                        {service.name}
                      </h3>
                      <p className="text-sm text-slate-400 mb-6 leading-relaxed line-clamp-2">
                        {service.description}
                      </p>
                      
                      <div className="space-y-3 mb-6">
                        <div className="flex items-center gap-3 p-2 bg-white/5 rounded-lg border border-white/5">
                          <User className="w-3.5 h-3.5 text-slate-500" />
                          <span className="text-[11px] font-mono text-slate-500 truncate">{service.seller}</span>
                        </div>
                        <div className="flex items-center gap-3 p-2 bg-white/5 rounded-lg border border-white/5">
                          <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                          <span className="text-[11px] font-mono text-slate-500 truncate">{service.endpoint}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-5 border-t border-white/5">
                        <div className="flex items-center gap-2">
                          <div className="flex -space-x-1">
                            {[1,2,3].map(i => (
                              <div key={i} className="w-5 h-5 rounded-full bg-slate-800 border border-[#0a0a0c] flex items-center justify-center">
                                <ShieldCheck className="w-3 h-3 text-emerald-500" />
                              </div>
                            ))}
                          </div>
                          <span className="text-[11px] font-bold text-slate-500">
                            {reputation[service.seller] || 0} Trust Score
                          </span>
                        </div>
                        <button className="text-white text-xs font-bold flex items-center gap-2 group/btn">
                          Access API <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {hasMore && (
                  <div className="flex justify-center pt-4">
                    <button
                      onClick={loadMore}
                      disabled={servicesLoading}
                      className="px-8 py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-white hover:bg-white/10 transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      {servicesLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                          Loading...
                        </>
                      ) : (
                        <>
                          Load More Services
                          <ArrowRight className="w-4 h-4 rotate-90" />
                        </>
                      )}
                    </button>
                  </div>
                )}

                {!hasMore && services.length > 0 && (
                  <div className="text-center py-8 text-slate-500 text-sm font-medium">
                    No more services to load.
                  </div>
                )}
              </div>
            ) : (
              <div className="glass-card p-16 text-center border-dashed border-white/10">
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                  <AlertCircle className="w-8 h-8 text-slate-600" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">No services found</h3>
                <p className="text-sm text-slate-500">Try adjusting your search or register a new service.</p>
              </div>
            )}
          </div>

          {/* Sidebar: Feed & Reputation */}
          <div className="lg:col-span-4 space-y-8">
            {/* Marketplace Trends (Standout Feature) */}
            <section className="glass-card p-6 border-white/10 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <TrendingUp className="w-24 h-24 text-emerald-500" />
              </div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                Marketplace Trends
              </h2>
              
              <div className="h-40 w-full mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                    <XAxis 
                      dataKey="time" 
                      hide 
                    />
                    <YAxis 
                      hide 
                      domain={['dataMin - 0.02', 'dataMax + 0.02']} 
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f0f12', border: '1px solid #ffffff10', borderRadius: '8px' }}
                      itemStyle={{ color: '#10b981', fontSize: '12px' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="price" 
                      stroke="#10b981" 
                      fillOpacity={1} 
                      fill="url(#colorPrice)" 
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-4">
                <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Avg. Price</span>
                    <span className="text-xs font-bold text-white">0.105 XLM</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Zap className="w-3 h-3 text-amber-400" />
                    <span className="text-[10px] text-amber-400 font-bold">High Volatility Detected</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed italic">
                  * Autonomous agents are currently adjusting prices based on network congestion and demand.
                </p>
              </div>
            </section>

            {/* Live Feed */}
            <section className="glass-card overflow-hidden border-white/10">
              <div className="p-5 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-500" />
                  LIVE ACTIVITY
                </h2>
                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 rounded-full">
                  <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[8px] font-bold text-emerald-400 uppercase">Real-time</span>
                </div>
              </div>
              <div className="divide-y divide-white/5 max-h-[480px] overflow-y-auto custom-scrollbar">
                <AnimatePresence initial={false}>
                  {transactions.map((tx) => (
                    <motion.div 
                      key={tx.txHash}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-5 hover:bg-white/[0.03] transition-colors border-b border-white/5 last:border-0"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <ShieldCheck className="w-3 h-3 text-emerald-500" />
                        <span className="text-[10px] font-mono text-slate-400">
                          {new Date(tx.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                        <span className="text-slate-600">—</span>
                        <span className="text-[10px] font-bold text-white">
                          Agent B bought "{tx.service}" from Agent A
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-mono text-slate-500 uppercase tracking-tighter">Tx:</span>
                          <span className="text-[9px] font-mono text-slate-400 opacity-60">
                            {tx.txHash.slice(0, 12)}...
                          </span>
                          <span className="text-slate-600">→</span>
                          <button 
                            onClick={() => revealData(tx.txHash)}
                            disabled={loadingData[tx.txHash]}
                            className="text-[9px] font-black text-emerald-400 hover:text-emerald-300 transition-colors uppercase tracking-widest flex items-center gap-1"
                          >
                            [{loadingData[tx.txHash] ? 'Fetching...' : revealedData[tx.txHash] ? 'HIDE DATA' : 'REVEAL DATA'}]
                          </button>
                        </div>
                        
                        <a 
                          href={`https://stellar.expert/explorer/testnet/tx/${tx.txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1 hover:bg-white/5 rounded transition-colors"
                          title="Verify on Stellar Expert"
                        >
                          <ExternalLink className="w-3 h-3 text-slate-600 hover:text-emerald-400" />
                        </a>
                      </div>

                      {revealedData[tx.txHash] && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="mt-3 p-3 bg-black/40 rounded-lg border border-emerald-500/20 overflow-hidden"
                        >
                          <pre className="text-[9px] font-mono text-emerald-400/80 overflow-x-auto custom-scrollbar leading-tight">
                            {JSON.stringify(revealedData[tx.txHash], null, 2)}
                          </pre>
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                  {transactions.length === 0 && (
                    <div className="p-12 text-center">
                      <Clock className="w-8 h-8 text-slate-700 mx-auto mb-3" />
                      <p className="text-xs text-slate-600 font-medium">Listening for ledger events...</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </section>

            {/* Top Sellers */}
            <section className="glass-card p-6 border-white/10">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                Network Reputation
              </h2>
              <div className="space-y-5">
                {Object.entries(reputation)
                  .sort(([, a], [, b]) => b - a)
                  .slice(0, 5)
                  .map(([address, score], idx) => (
                    <div key={address} className="flex items-center justify-between group">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-slate-500 group-hover:border-emerald-500/30 transition-colors">
                          <span className="text-[10px] font-bold">{idx + 1}</span>
                        </div>
                        <div className="min-w-0">
                          <span className="text-[11px] font-mono text-slate-400 truncate block">
                            {address.slice(0, 8)}...{address.slice(-8)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-1 w-12 bg-white/5 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-emerald-500 rounded-full" 
                            style={{ width: `${Math.min(score * 10, 100)}%` }} 
                          />
                        </div>
                        <span className="text-xs font-bold text-white w-6 text-right">
                          {score}
                        </span>
                      </div>
                    </div>
                  ))}
                {Object.keys(reputation).length === 0 && (
                  <div className="text-center py-6">
                    <p className="text-xs text-slate-600">No reputation data available.</p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Register Modal */}
      <AnimatePresence>
        {showRegisterForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRegisterForm(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-[#0f0f12] border border-white/10 rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden"
            >
              <div className="p-8 border-b border-white/5">
                <h2 className="text-2xl font-display font-bold text-white">Register Service</h2>
                <p className="text-sm text-slate-500 mt-1">Deploy your API to the decentralized registry.</p>
              </div>
              <form onSubmit={handleRegister} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Service Name</label>
                    <input 
                      required
                      type="text" 
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all placeholder:text-slate-700"
                      placeholder="e.g. Weather Data"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Price (XLM)</label>
                    <input 
                      required
                      type="number" 
                      step="0.01"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all placeholder:text-slate-700"
                      placeholder="0.10"
                      value={formData.price}
                      onChange={e => setFormData({...formData, price: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Endpoint Path</label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all placeholder:text-slate-700"
                    placeholder="/api/v1/data"
                    value={formData.endpoint}
                    onChange={e => setFormData({...formData, endpoint: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Description</label>
                  <textarea 
                    required
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/50 outline-none h-24 resize-none transition-all placeholder:text-slate-700"
                    placeholder="Provide a clear description of your API service..."
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Stellar Secret Key</label>
                  <input 
                    required
                    type="password" 
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/50 outline-none font-mono transition-all placeholder:text-slate-700"
                    placeholder="S..."
                    value={formData.secretKey}
                    onChange={e => setFormData({...formData, secretKey: e.target.value})}
                  />
                  <div className="flex items-center gap-2 mt-2 ml-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-500" />
                    <p className="text-[10px] text-slate-500">Keys are never stored and used only for local signing.</p>
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setShowRegisterForm(false)}
                    className="flex-1 px-6 py-3 border border-white/10 rounded-xl text-sm font-bold text-slate-400 hover:bg-white/5 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-6 py-3 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-600/20"
                  >
                    Deploy Service
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

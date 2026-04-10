import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Activity, Wifi, WifiOff, ShieldCheck, CreditCard, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LogEntry {
    timestamp: string;
    agent: string;
    message: string;
    type: 'info' | 'payment' | 'error' | 'System';
    txHash?: string;
}

export const EconomyControl: React.FC = () => {
    const [isRunning, setIsRunning] = useState(false);
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [isConnected, setIsConnected] = useState(false);
    const [lastPayment, setLastPayment] = useState<{ agent: string, txHash: string } | null>(null);
    const logEndRef = useRef<HTMLDivElement>(null);
    const wsRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        // Check initial status
        fetch('/api/economy/status')
            .then(res => res.json())
            .then(data => setIsRunning(data.running));

        // Connect WebSocket
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}`;
        
        const connect = () => {
            const ws = new WebSocket(wsUrl);
            wsRef.current = ws;

            ws.onopen = () => {
                setIsConnected(true);
                console.log('WebSocket Connected');
            };

            ws.onmessage = (event) => {
                const log: LogEntry = JSON.parse(event.data);
                setLogs(prev => [...prev.slice(-99), log]);
                
                if (log.type === 'payment' && log.txHash) {
                    setLastPayment({ agent: log.agent, txHash: log.txHash });
                }
            };

            ws.onclose = () => {
                setIsConnected(false);
                console.log('WebSocket Disconnected. Retrying...');
                setTimeout(connect, 3000);
            };
        };

        connect();

        return () => {
            if (wsRef.current) wsRef.current.close();
        };
    }, []);

    useEffect(() => {
        logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    const startEconomy = async () => {
        try {
            const res = await fetch('/api/economy/start', { method: 'POST' });
            if (res.ok) setIsRunning(true);
        } catch (error) {
            console.error('Failed to start economy:', error);
        }
    };

    const stopEconomy = async () => {
        try {
            const res = await fetch('/api/economy/stop', { method: 'POST' });
            if (res.ok) setIsRunning(false);
        } catch (error) {
            console.error('Failed to stop economy:', error);
        }
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm h-full flex flex-col">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-indigo-600" />
                    <h2 className="font-semibold text-slate-800">Agent Economy Control</h2>
                </div>
                <div className="flex items-center gap-3">
                    <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${isConnected ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                        {isConnected ? 'Live' : 'Offline'}
                    </div>
                </div>
            </div>

            <div className="p-6 flex-1 flex flex-col gap-6 overflow-hidden">
                <div className="flex flex-wrap gap-4">
                    {!isRunning ? (
                        <button
                            onClick={startEconomy}
                            className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition-all shadow-lg shadow-indigo-200 active:scale-95"
                        >
                            <Play className="w-5 h-5 fill-current" />
                            START AGENT ECONOMY
                        </button>
                    ) : (
                        <button
                            onClick={stopEconomy}
                            className="flex-1 flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 px-6 rounded-lg transition-all shadow-lg shadow-rose-200 active:scale-95"
                        >
                            <Square className="w-5 h-5 fill-current" />
                            STOP ECONOMY
                        </button>
                    )}
                </div>

                {lastPayment && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-indigo-50 border border-indigo-100 p-3 rounded-lg flex items-center gap-3"
                    >
                        <div className="bg-indigo-600 p-2 rounded-md text-white">
                            <CreditCard className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs text-indigo-600 font-bold uppercase tracking-wide">Last Payment</p>
                            <p className="text-sm text-indigo-900 font-mono truncate">
                                Agent {lastPayment.agent}: {lastPayment.txHash}
                            </p>
                        </div>
                    </motion.div>
                )}

                <div className="flex-1 flex flex-col bg-slate-900 rounded-lg overflow-hidden border border-slate-800 font-mono text-xs">
                    <div className="bg-slate-800 px-3 py-1.5 flex items-center justify-between text-slate-400 border-b border-slate-700">
                        <span>AGENT_LOGS_STREAM</span>
                        <div className="flex gap-1">
                            <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                            <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-3 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-700">
                        {logs.length === 0 && (
                            <div className="text-slate-600 italic">Waiting for economy to start...</div>
                        )}
                        {logs.map((log, i) => (
                            <div key={i} className="flex gap-2 animate-in fade-in slide-in-from-left-2 duration-300">
                                <span className="text-slate-500 shrink-0">[{new Date(log.timestamp).toLocaleTimeString([], { hour12: false })}]</span>
                                <span className={`font-bold shrink-0 ${
                                    log.agent === 'A' ? 'text-emerald-400' : 
                                    log.agent === 'B' ? 'text-indigo-400' : 
                                    'text-amber-400'
                                }`}>
                                    {log.agent === 'System' ? 'SYS' : `AGT_${log.agent}`}
                                </span>
                                <span className={`break-all ${
                                    log.type === 'error' ? 'text-rose-400' : 
                                    log.type === 'payment' ? 'text-emerald-300 font-bold' : 
                                    'text-slate-300'
                                }`}>
                                    {log.message}
                                </span>
                            </div>
                        ))}
                        <div ref={logEndRef} />
                    </div>
                </div>
            </div>
        </div>
    );
};

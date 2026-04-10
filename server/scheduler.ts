import { runAgentA } from '../agents/agent-a.js';
import { runAgentB } from '../agents/agent-b.js';
import { broadcastLog } from './websocket.js';

let agentAInterval: NodeJS.Timeout | null = null;
let agentBInterval: NodeJS.Timeout | null = null;
let isEconomyRunning = false;

export function startEconomy() {
    if (isEconomyRunning) return;
    isEconomyRunning = true;

    broadcastLog({ agent: 'System', message: 'Starting Agent Economy...', type: 'info' });

    // Run both immediately
    runAgentA(broadcastLog);
    runAgentB(broadcastLog);

    // Set intervals
    // Agent A every 5 minutes (300,000 ms)
    agentAInterval = setInterval(() => {
        runAgentA(broadcastLog);
    }, 300000);

    // Agent B every 30 seconds (30,000 ms)
    agentBInterval = setInterval(() => {
        runAgentB(broadcastLog);
    }, 30000);

    return { status: 'started' };
}

export function stopEconomy() {
    if (agentAInterval) clearInterval(agentAInterval);
    if (agentBInterval) clearInterval(agentBInterval);
    
    agentAInterval = null;
    agentBInterval = null;
    isEconomyRunning = false;

    broadcastLog({ agent: 'System', message: 'Agent Economy Stopped.', type: 'info' });
    
    return { status: 'stopped' };
}

export function getEconomyStatus() {
    return { running: isEconomyRunning };
}

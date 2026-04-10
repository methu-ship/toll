import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';

let wss: WebSocketServer;

export function initWebSocket(server: Server) {
    wss = new WebSocketServer({ server });

    wss.on('connection', (ws) => {
        console.log('WebSocket client connected');
        ws.send(JSON.stringify({ 
            timestamp: new Date().toISOString(), 
            agent: 'System', 
            message: 'Connected to Agent Economy Logs', 
            type: 'info' 
        }));
    });

    return wss;
}

export function broadcastLog(log: { agent: string; message: string; type: string; txHash?: string }) {
    if (!wss) return;

    const logWithTimestamp = {
        ...log,
        timestamp: new Date().toISOString()
    };

    const data = JSON.stringify(logWithTimestamp);
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(data);
        }
    });
}

import express from 'express';
import cors from 'cors';
import path from 'path';
import axios from 'axios';
import http from 'http';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import * as StellarSdk from 'stellar-sdk';
import { ExactStellarScheme } from '@x402/stellar';
import { paymentMiddleware } from '@x402/express';

import { initWebSocket } from './server/websocket.js';
import { startEconomy, stopEconomy, getEconomyStatus } from './server/scheduler.js';
import { trackPurchase } from './server/purchaseTracker.js';
import { getPaginatedServices, addService, getServices } from './server/services.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const STELLAR_NETWORK = StellarSdk.Networks.TESTNET;
const HORIZON_URL = 'https://horizon-testnet.stellar.org';
const SOROBAN_RPC_URL = 'https://soroban-testnet.stellar.org';

// Mock Contract ID and Seller for demonstration
const CONTRACT_ID = process.env.CONTRACT_ID || StellarSdk.StrKey.encodeContract(Buffer.alloc(32));
const DEFAULT_SELLER_KEYPAIR = StellarSdk.Keypair.random();
const DEFAULT_SELLER = DEFAULT_SELLER_KEYPAIR.publicKey();

async function startServer() {
    console.log(`Initializing Default Seller: ${DEFAULT_SELLER}`);
    try {
        await axios.get(`https://friendbot.stellar.org?addr=${DEFAULT_SELLER}`);
        console.log('Default Seller account funded.');
    } catch (e) {
        console.warn('Failed to fund Default Seller via Friendbot. It might already exist or Friendbot is down.');
    }

    const app = express();
    app.use(cors());
    app.use(express.json());

    const horizon = new StellarSdk.Horizon.Server(HORIZON_URL);
    const rpc = new StellarSdk.SorobanRpc.Server(SOROBAN_RPC_URL);

    const providerStats: Record<string, { name: string, latency: number, successRate: number, publicKey: string }> = {
        'G_CHAINLINK_ORACLE': { name: 'Chainlink Oracle', latency: 85, successRate: 0.99, publicKey: StellarSdk.Keypair.random().publicKey() },
        'G_REFLECTOR_ORACLE': { name: 'Reflector Network', latency: 45, successRate: 0.98, publicKey: StellarSdk.Keypair.random().publicKey() },
        'G_DIA_ORACLE': { name: 'DIA Oracle', latency: 120, successRate: 0.96, publicKey: StellarSdk.Keypair.random().publicKey() },
        'G_SOROSWAP_DEX': { name: 'Soroswap', latency: 60, successRate: 0.97, publicKey: StellarSdk.Keypair.random().publicKey() },
        'G_AQUA_DEX': { name: 'Aqua', latency: 35, successRate: 0.94, publicKey: StellarSdk.Keypair.random().publicKey() },
        'G_STELLAR_DEX': { name: 'Stellar DEX', latency: 25, successRate: 0.99, publicKey: StellarSdk.Keypair.random().publicKey() },
        'G_MONEYGRAM_ANCHOR': { name: 'MoneyGram', latency: 250, successRate: 0.99, publicKey: StellarSdk.Keypair.random().publicKey() },
        'G_CIRCLE_ANCHOR': { name: 'Circle', latency: 180, successRate: 0.98, publicKey: StellarSdk.Keypair.random().publicKey() },
        'G_TEMPO_ANCHOR': { name: 'Tempo', latency: 300, successRate: 0.95, publicKey: StellarSdk.Keypair.random().publicKey() }
    };

    // In-memory reputation, transactions, and negotiations for the demo
    const reputation: Record<string, number> = {};
    const transactions: any[] = [];
    const receipts: Record<string, any> = {};
    const negotiations: Record<string, { price: number, status: 'pending' | 'accepted' | 'rejected', seller: string }> = {};

    // Fund all providers so they exist on testnet
    console.log('Funding mock providers...');
    for (const id in providerStats) {
        const pk = providerStats[id].publicKey;
        axios.get(`https://friendbot.stellar.org?addr=${pk}`).catch(() => {});
    }

    // API Routes
    app.get('/api/services', async (req, res) => {
        try {
            const result = getPaginatedServices(req.query);
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch services' });
        }
    });

    app.post('/api/services', (req, res) => {
        try {
            const newService = addService(req.body);
            res.json(newService);
        } catch (error) {
            res.status(500).json({ error: 'Failed to register service' });
        }
    });

    app.get('/api/reputation', (req, res) => {
        res.json(reputation);
    });

    app.get('/api/transactions', (req, res) => {
        res.json(transactions.slice(0, 10));
    });

    app.get('/api/receipts/:txHash/data', (req, res) => {
        const { txHash } = req.params;
        const data = receipts[txHash];
        if (!data) {
            return res.status(404).json({ error: 'Receipt not found or expired' });
        }
        res.json(data);
    });

    // Economy Control Endpoints
    app.post('/api/economy/start', (req, res) => {
        const result = startEconomy();
        res.json(result);
    });

    app.post('/api/economy/stop', (req, res) => {
        const result = stopEconomy();
        res.json(result);
    });

    app.get('/api/economy/status', (req, res) => {
        res.json(getEconomyStatus());
    });

    // Negotiation Endpoints
    app.post('/api/negotiate', (req, res) => {
        const { buyer, seller, offer, serviceId } = req.body;
        
        // Find the service to get its original price
        const service = getServices().find(s => s.id === serviceId);
        const originalPrice = service ? service.price : 0.10;
        
        // Dynamic logic: Seller accepts if offer is within 15% of their original price
        const isAccepted = offer >= originalPrice * 0.85;

        negotiations[buyer] = {
            price: offer,
            status: isAccepted ? 'accepted' : 'rejected',
            seller: seller
        };

        res.json({ 
            status: negotiations[buyer].status, 
            message: isAccepted ? 'Offer accepted!' : `Offer too low. Counter-offer: ${(originalPrice * 0.95).toFixed(3)} XLM` 
        });
    });

    app.get('/api/negotiate/status', (req, res) => {
        const { buyer } = req.query;
        res.json(negotiations[buyer as string] || { status: 'none' });
    });

    // Negotiation Endpoints

    // Negotiation Endpoints

    // x402 Protected Routes
    app.get('/api/data/price-feed', async (req, res) => {
        const paymentToken = req.headers['x-402-payment-token'] as string;
        const buyerId = req.headers['x-buyer-id'] as string;
        const sellerId = req.query.seller as string || 'G_CHAINLINK_ORACLE';

        const negotiated = negotiations[buyerId];
        const requiredAmount = negotiated && negotiated.status === 'accepted' ? negotiated.price.toString() : '0.05';

        if (!paymentToken) {
            return res.status(402).json({
                message: 'Payment Required',
                amount: requiredAmount,
                asset: 'XLM',
                recipient: providerStats[sellerId]?.publicKey || DEFAULT_SELLER,
                description: `Payment for XLM/USD Price Feed from ${providerStats[sellerId]?.name || sellerId}`
            });
        }

        try {
            // Verify Payment
            const tx = await horizon.transactions().transaction(paymentToken).call();
            if (!tx.successful) {
                return res.status(402).json({ error: 'Payment transaction failed' });
            }

            // Update Reputation & Transactions
            reputation[sellerId] = (reputation[sellerId] || 0) + 1;
            
            // Track purchase for "top" sorting
            const service = getServices().find(s => providerStats[sellerId]?.name === s.name || s.seller === sellerId);
            if (service) {
                trackPurchase(service.id);
            }

            transactions.unshift({
                timestamp: new Date().toISOString(),
                buyer: buyerId,
                service: providerStats[sellerId]?.name || 'XLM/USD Price Feed',
                amount: requiredAmount,
                txHash: paymentToken
            });

            // Real Data: Fetch XLM price from Stellar Testnet
            let price = '0.1234';
            try {
                // Circle Testnet USDC
                const USDC_ASSET = new StellarSdk.Asset('USDC', 'GBBD673Y6W6Z3G7YOX7Y5563GLS3SDB236C255G7EB2YFQS3Y76V6E6G');
                const orderbook = await horizon.orderbook(USDC_ASSET, StellarSdk.Asset.native()).call();
                if (orderbook.bids.length > 0) {
                    price = orderbook.bids[0].price;
                }
            } catch (e) {
                console.warn('Horizon orderbook call failed:', e instanceof Error ? e.message : e);
            }

            const result = {
                provider: providerStats[sellerId]?.name || sellerId,
                symbol: 'XLM/USD',
                price: price,
                timestamp: new Date().toISOString(),
                source: 'Stellar SDEX'
            };

            // Store receipt data
            receipts[paymentToken] = result;

            return res.json(result);
        } catch (error) {
            console.error('Price feed error:', error);
            return res.status(500).json({ error: 'Internal server error processing price feed' });
        }
    });

    app.get('/api/data/swap-route', async (req, res) => {
        const paymentToken = req.headers['x-402-payment-token'] as string;
        const buyerId = req.headers['x-buyer-id'] as string;
        const sellerId = req.query.seller as string || 'G_STELLAR_DEX';

        const negotiated = negotiations[buyerId];
        const requiredAmount = negotiated && negotiated.status === 'accepted' ? negotiated.price.toString() : '0.04';

        if (!paymentToken) {
            return res.status(402).json({
                message: 'Payment Required',
                amount: requiredAmount,
                asset: 'XLM',
                recipient: providerStats[sellerId]?.publicKey || DEFAULT_SELLER,
                description: `Payment for DEX Swap Route from ${providerStats[sellerId]?.name || sellerId}`
            });
        }

        try {
            // Verify Payment
            const tx = await horizon.transactions().transaction(paymentToken).call();
            if (!tx.successful) {
                return res.status(402).json({ error: 'Payment transaction failed' });
            }

            // Update Reputation & Transactions
            reputation[sellerId] = (reputation[sellerId] || 0) + 1;
            
            // Track purchase for "top" sorting
            const service = getServices().find(s => providerStats[sellerId]?.name === s.name || s.seller === sellerId);
            if (service) {
                trackPurchase(service.id);
            }

            transactions.unshift({
                timestamp: new Date().toISOString(),
                buyer: buyerId,
                service: providerStats[sellerId]?.name || 'DEX Swap Route',
                amount: requiredAmount,
                txHash: paymentToken
            });

            // Real Data: Find path from XLM to USDC
            let route = ['XLM', 'USDC'];
            let estimatedOutput = '1.2';
            try {
                // Circle Testnet USDC
                const USDC_ASSET = new StellarSdk.Asset('USDC', 'GBBD673Y6W6Z3G7YOX7Y5563GLS3SDB236C255G7EB2YFQS3Y76V6E6G');
                const paths = await horizon.strictSendPaths(
                    StellarSdk.Asset.native(),
                    '10',
                    [USDC_ASSET]
                ).call();
                if (paths.records.length > 0) {
                    route = paths.records[0].path.map(a => a.asset_code || 'XLM');
                    estimatedOutput = paths.records[0].destination_amount;
                }
            } catch (e) {
                console.warn('Horizon pathfinding call failed:', e instanceof Error ? e.message : e);
            }

            const result = {
                provider: providerStats[sellerId]?.name || sellerId,
                route: route,
                estimatedOutput: estimatedOutput,
                timestamp: new Date().toISOString()
            };

            // Store receipt data
            receipts[paymentToken] = result;

            return res.json(result);
        } catch (error) {
            console.error('Swap route error:', error);
            return res.status(500).json({ error: 'Internal server error processing swap route' });
        }
    });

    app.get('/api/data/fx-rate', async (req, res) => {
        const paymentToken = req.headers['x-402-payment-token'] as string;
        const buyerId = req.headers['x-buyer-id'] as string;
        const sellerId = req.query.seller as string || 'G_MONEYGRAM_ANCHOR';

        const negotiated = negotiations[buyerId];
        const requiredAmount = negotiated && negotiated.status === 'accepted' ? negotiated.price.toString() : '0.10';

        if (!paymentToken) {
            return res.status(402).json({
                message: 'Payment Required',
                amount: requiredAmount,
                asset: 'XLM',
                recipient: providerStats[sellerId]?.publicKey || DEFAULT_SELLER,
                description: `Payment for USD/EUR FX Rate from ${providerStats[sellerId]?.name || sellerId}`
            });
        }

        try {
            // Verify Payment
            const tx = await horizon.transactions().transaction(paymentToken).call();
            if (!tx.successful) {
                return res.status(402).json({ error: 'Payment transaction failed' });
            }

            // Update Reputation & Transactions
            reputation[sellerId] = (reputation[sellerId] || 0) + 1;
            
            // Track purchase for "top" sorting
            const service = getServices().find(s => providerStats[sellerId]?.name === s.name || s.seller === sellerId);
            if (service) {
                trackPurchase(service.id);
            }

            transactions.unshift({
                timestamp: new Date().toISOString(),
                buyer: buyerId,
                service: providerStats[sellerId]?.name || 'USD/EUR FX Rate',
                amount: requiredAmount,
                txHash: paymentToken
            });

            // Real Data: Fetch FX rate from a public API
            let rate = 0.92;
            try {
                const fxRes = await axios.get('https://open.er-api.com/v6/latest/USD');
                rate = fxRes.data.rates.EUR;
            } catch (e) {
                console.warn('FX API call failed, using fallback rate');
            }

            const result = {
                provider: providerStats[sellerId]?.name || sellerId,
                pair: 'USD/EUR',
                rate: rate,
                timestamp: new Date().toISOString(),
                protocol: 'SEP-31'
            };

            // Store receipt data
            receipts[paymentToken] = result;

            return res.json(result);
        } catch (error) {
            console.error('FX rate error:', error);
            return res.status(500).json({ error: 'Internal server error processing FX rate' });
        }
    });

    const server = http.createServer(app);
    initWebSocket(server);

    // Vite middleware for development
    if (process.env.NODE_ENV !== 'production') {
        const vite = await createViteServer({
            server: { middlewareMode: true },
            appType: 'spa',
        });
        app.use(vite.middlewares);
    } else {
        const distPath = path.join(process.cwd(), 'dist');
        app.use(express.static(distPath));
        app.get('*', (req, res) => {
            res.sendFile(path.join(distPath, 'index.html'));
        });
    }

    server.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

startServer();

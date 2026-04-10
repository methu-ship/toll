import * as StellarSdk from 'stellar-sdk';
import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

export async function runAgentA(logger = console.log) {
    logger({ agent: 'A', message: '--- Agent A (Seller) Starting ---', type: 'info' });
    
    try {
        // Generate a new keypair for the seller
        const keypair = StellarSdk.Keypair.random();
        const publicKey = keypair.publicKey();
        
        logger({ agent: 'A', message: `Seller Public Key: ${publicKey}`, type: 'info' });
        
        // Fund the account using Friendbot
        logger({ agent: 'A', message: 'Funding seller account via Friendbot...', type: 'info' });
        await axios.get(`https://friendbot.stellar.org?addr=${publicKey}`);
        logger({ agent: 'A', message: 'Account funded.', type: 'info' });

        // Register service (simulated via API for this demo)
        logger({ agent: 'A', message: 'Registering service: Real-Time Price Data...', type: 'info' });
        
        await axios.post(`${API_URL}/services`, {
            name: `Real-Time Price Data (${publicKey.slice(0, 8)})`,
            type: 'price-feed',
            endpoint: '/api/data/price-feed',
            price: 0.04,
            description: `High-frequency price data feed from autonomous agent ${publicKey.slice(0, 8)}.`,
            seller: publicKey,
            avg_latency: 50 + Math.random() * 100,
            success_rate: 0.95 + Math.random() * 0.05,
            active: true
        });

        logger({ agent: 'A', message: 'Service registered successfully.', type: 'info' });
        
        logger({ agent: 'A', message: 'Agent A is now serving data at /api/data/realtime-price', type: 'info' });
        
        return { success: true, publicKey };
    } catch (error) {
        logger({ agent: 'A', message: `Error in Agent A: ${error.message}`, type: 'error' });
        return { success: false, error: error.message };
    }
}

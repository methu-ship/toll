import * as StellarSdk from 'stellar-sdk';
import axios from 'axios';

const API_URL = 'http://localhost:3000/api';
const HORIZON_URL = 'https://horizon-testnet.stellar.org';

export async function runAgentB(logger = console.log) {
    logger({ agent: 'B', message: '--- Agent B (Buyer) Starting ---', type: 'info' });
    
    try {
        // 1. Generate and fund buyer account
        const keypair = StellarSdk.Keypair.random();
        const publicKey = keypair.publicKey();
        
        logger({ agent: 'B', message: `Buyer Public Key: ${publicKey}`, type: 'info' });
        logger({ agent: 'B', message: 'Funding buyer account via Friendbot...', type: 'info' });
        try {
            await axios.get(`https://friendbot.stellar.org?addr=${publicKey}`);
            logger({ agent: 'B', message: 'Account funded.', type: 'info' });
        } catch (e) {
            logger({ agent: 'B', message: 'Funding failed. Friendbot might be rate-limited.', type: 'error' });
            return { success: false, error: 'Funding failed' };
        }

        // 2. Multi-Product Discovery Loop
        const serviceTypes = ['price-feed', 'swap-route', 'fx-rate'];
        const results = [];
        
        for (const type of serviceTypes) {
            logger({ agent: 'B', message: `Discovering providers for "${type}"`, type: 'info' });
            const servicesRes = await axios.get(`${API_URL}/services?keyword=${type.split('-')[0]}&limit=100`);
            const providers = servicesRes.data.services.filter(s => s.type === type);
            logger({ agent: 'B', message: `Found ${providers.length} providers for ${type}.`, type: 'info' });

            if (providers.length === 0) continue;

            // 3. Decision Engine: Scoring
            const w1 = 100; // Price weight
            const w2 = 0.5; // Latency weight
            const w3 = 50;  // Success rate weight

            const scoredProviders = providers.map(p => {
                const score = (w1 * p.price) + (w2 * p.avg_latency) - (w3 * p.success_rate);
                return { ...p, score };
            }).sort((a, b) => a.score - b.score);

            for (const provider of scoredProviders) {
                logger({ agent: 'B', message: `Evaluating provider: ${provider.seller} (${provider.name}) | Score: ${provider.score.toFixed(2)}`, type: 'info' });

                // 4. Dynamic Value Estimation
                const estimateValue = (service) => {
                    if (service.type === 'price-feed') {
                        const tradeSize = 1000; // XLM
                        const slippageAvoided = 0.0001; // 0.01%
                        return tradeSize * slippageAvoided; // 0.1 XLM
                    }
                    if (service.type === 'swap-route') {
                        return 0.05; // Savings vs worst route in XLM
                    }
                    if (service.type === 'fx-rate') {
                        const transferAmount = 50; // USD
                        return (transferAmount * 0.005) / 0.1; // 2.5 XLM (assuming 1 XLM = 0.1 USD)
                    }
                    return 0.12;
                };

                const expectedValue = estimateValue(provider);
                logger({ agent: 'B', message: `Expected Value: ${expectedValue.toFixed(3)} XLM | Provider Price: ${provider.price} XLM`, type: 'info' });

                if (expectedValue < provider.price) {
                    logger({ agent: 'B', message: `Skipped ${provider.seller}: Not economically viable (Value < Price)`, type: 'info' });
                    continue; // Try next provider
                }

                // 5. Negotiation Integration
                logger({ agent: 'B', message: `Attempting negotiation with ${provider.seller}...`, type: 'info' });
                const targetOffer = parseFloat((provider.price * 0.85).toFixed(3)); // Try 15% discount
                
                try {
                    const negRes = await axios.post(`${API_URL}/negotiate`, {
                        buyer: publicKey,
                        seller: provider.seller,
                        offer: targetOffer,
                        serviceId: provider.id
                    });

                    let finalPrice = provider.price;
                    let negotiated = false;

                    if (negRes.data.status === 'accepted') {
                        logger({ agent: 'B', message: `Negotiation successful! New price: ${targetOffer} XLM`, type: 'info' });
                        finalPrice = targetOffer;
                        negotiated = true;
                    } else {
                        logger({ agent: 'B', message: `Negotiation failed. Falling back to original price: ${provider.price} XLM`, type: 'info' });
                    }

                    // 6. Execution: x402 Payment Flow
                    logger({ agent: 'B', message: `Requesting data from ${provider.endpoint}?seller=${provider.seller}...`, type: 'info' });
                    try {
                        await axios.get(`http://localhost:3000${provider.endpoint}?seller=${provider.seller}`, {
                            headers: { 'x-buyer-id': publicKey }
                        });
                    } catch (error) {
                        if (error.response && error.response.status === 402) {
                            const paymentDetails = error.response.data;
                            logger({ agent: 'B', message: `Payment Required: ${paymentDetails.amount} ${paymentDetails.asset} to ${paymentDetails.recipient}`, type: 'info' });

                            // Submit Stellar Transaction
                            const server = new StellarSdk.Horizon.Server(HORIZON_URL);
                            const account = await server.loadAccount(publicKey);
                            
                            const transaction = new StellarSdk.TransactionBuilder(account, {
                                fee: StellarSdk.BASE_FEE,
                                networkPassphrase: StellarSdk.Networks.TESTNET,
                            })
                            .addOperation(StellarSdk.Operation.payment({
                                destination: paymentDetails.recipient,
                                asset: StellarSdk.Asset.native(),
                                amount: paymentDetails.amount,
                            }))
                            .setTimeout(30)
                            .build();

                            transaction.sign(keypair);
                            const result = await server.submitTransaction(transaction);
                            logger({ agent: 'B', message: `Transaction successful! Tx Hash: ${result.hash}`, type: 'payment', txHash: result.hash });

                            // Retry request with payment token
                            const dataRes = await axios.get(`http://localhost:3000${provider.endpoint}?seller=${provider.seller}`, {
                                headers: { 
                                    'x-402-payment-token': result.hash,
                                    'x-buyer-id': publicKey
                                }
                            });

                            logger({ agent: 'B', message: `Data received successfully from ${provider.name}`, type: 'info' });
                            results.push({ type, provider: provider.name, success: true, txHash: result.hash });
                            
                            break; // Success for this product! Move to next product
                        } else {
                            throw error;
                        }
                    }
                } catch (err) {
                    logger({ agent: 'B', message: `Error with provider ${provider.seller}: ${err.message}`, type: 'error' });
                    continue;
                }
            }
        }

        logger({ agent: 'B', message: '--- Agent B Finished ---', type: 'info' });
        return { success: true, results };
    } catch (error) {
        logger({ agent: 'B', message: `Fatal error in Agent B: ${error.message}`, type: 'error' });
        return { success: false, error: error.message };
    }
}

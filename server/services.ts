import { getPurchaseCount } from './purchaseTracker.js';

export interface Service {
    id: number;
    name: string;
    type: string;
    endpoint: string;
    price: number;
    description: string;
    seller: string;
    avg_latency: number;
    success_rate: number;
    active: boolean;
    createdAt: number;
}

const initialServices: Service[] = [
    {
        id: 1,
        name: 'XLM/USD Price Feed',
        type: 'price-feed',
        endpoint: '/api/data/price-feed',
        price: 0.05,
        description: 'Real-time XLM/USD price from Chainlink Oracle.',
        seller: 'G_CHAINLINK_ORACLE',
        avg_latency: 85,
        success_rate: 0.99,
        active: true,
        createdAt: Date.now() - 1000000
    },
    {
        id: 2,
        name: 'XLM/USD Price Feed',
        type: 'price-feed',
        endpoint: '/api/data/price-feed',
        price: 0.03,
        description: 'Real-time XLM/USD price from Reflector Network.',
        seller: 'G_REFLECTOR_ORACLE',
        avg_latency: 45,
        success_rate: 0.98,
        active: true,
        createdAt: Date.now() - 900000
    },
    {
        id: 3,
        name: 'XLM/USD Price Feed',
        type: 'price-feed',
        endpoint: '/api/data/price-feed',
        price: 0.02,
        description: 'Real-time XLM/USD price from DIA Oracle.',
        seller: 'G_DIA_ORACLE',
        avg_latency: 120,
        success_rate: 0.96,
        active: true,
        createdAt: Date.now() - 800000
    },
    {
        id: 4,
        name: 'DEX Swap Route',
        type: 'swap-route',
        endpoint: '/api/data/swap-route',
        price: 0.08,
        description: 'Optimal swap route via Soroswap.',
        seller: 'G_SOROSWAP_DEX',
        avg_latency: 60,
        success_rate: 0.97,
        active: true,
        createdAt: Date.now() - 700000
    },
    {
        id: 5,
        name: 'DEX Swap Route',
        type: 'swap-route',
        endpoint: '/api/data/swap-route',
        price: 0.06,
        description: 'Optimal swap route via Aqua.',
        seller: 'G_AQUA_DEX',
        avg_latency: 35,
        success_rate: 0.94,
        active: true,
        createdAt: Date.now() - 600000
    },
    {
        id: 6,
        name: 'DEX Swap Route',
        type: 'swap-route',
        endpoint: '/api/data/swap-route',
        price: 0.04,
        description: 'Optimal swap route via Stellar DEX.',
        seller: 'G_STELLAR_DEX',
        avg_latency: 25,
        success_rate: 0.99,
        active: true,
        createdAt: Date.now() - 500000
    },
    {
        id: 7,
        name: 'USD/EUR FX Rate',
        type: 'fx-rate',
        endpoint: '/api/data/fx-rate',
        price: 0.10,
        description: 'USD to EUR FX rate via MoneyGram (SEP-31).',
        seller: 'G_MONEYGRAM_ANCHOR',
        avg_latency: 250,
        success_rate: 0.99,
        active: true,
        createdAt: Date.now() - 400000
    },
    {
        id: 8,
        name: 'USD/EUR FX Rate',
        type: 'fx-rate',
        endpoint: '/api/data/fx-rate',
        price: 0.07,
        description: 'USD to EUR FX rate via Circle (SEP-31).',
        seller: 'G_CIRCLE_ANCHOR',
        avg_latency: 180,
        success_rate: 0.98,
        active: true,
        createdAt: Date.now() - 300000
    },
    {
        id: 9,
        name: 'USD/EUR FX Rate',
        type: 'fx-rate',
        endpoint: '/api/data/fx-rate',
        price: 0.05,
        description: 'USD to EUR FX rate via Tempo (SEP-31).',
        seller: 'G_TEMPO_ANCHOR',
        avg_latency: 300,
        success_rate: 0.95,
        active: true,
        createdAt: Date.now() - 200000
    }
];

let services: Service[] = [...initialServices];

export const getServices = () => services;

export const addService = (service: Omit<Service, 'id' | 'createdAt'>) => {
    const newService: Service = {
        ...service,
        id: services.length + 1,
        createdAt: Date.now()
    };
    services.push(newService);
    return newService;
};

export const getPaginatedServices = (query: any) => {
    const page = parseInt(query.page as string) || 1;
    const limit = parseInt(query.limit as string) || 10;
    const sort = (query.sort as string) || 'top';
    const search = (query.search as string) || '';

    let filtered = [...services];

    if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(service => 
            service.name.toLowerCase().includes(s) || 
            service.description.toLowerCase().includes(s)
        );
    }

    // Sorting
    if (sort === 'latest') {
        filtered.sort((a, b) => b.createdAt - a.createdAt);
    } else if (sort === 'cheapest') {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sort === 'top') {
        filtered.sort((a, b) => {
            const countA = getPurchaseCount(a.id);
            const countB = getPurchaseCount(b.id);
            if (countA !== countB) {
                return countB - countA;
            }
            return b.createdAt - a.createdAt; // Tie-break with latest
        });
    }

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;
    const paginated = filtered.slice(offset, offset + limit);

    return {
        services: paginated,
        total,
        page,
        limit,
        totalPages,
        sort
    };
};

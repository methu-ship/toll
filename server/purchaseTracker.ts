// In-memory purchase tracker for "top" sorting
// serviceId -> purchaseCount
const purchaseCounts = new Map<number, number>();
// serviceId -> lastPurchaseTimestamp
const lastPurchases = new Map<number, number>();

export const trackPurchase = (serviceId: number) => {
    const currentCount = purchaseCounts.get(serviceId) || 0;
    purchaseCounts.set(serviceId, currentCount + 1);
    lastPurchases.set(serviceId, Date.now());
};

export const getPurchaseCount = (serviceId: number) => {
    return purchaseCounts.get(serviceId) || 0;
};

export const getLastPurchase = (serviceId: number) => {
    return lastPurchases.get(serviceId) || 0;
};

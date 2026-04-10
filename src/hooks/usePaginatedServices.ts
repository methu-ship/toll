import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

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

export interface PaginationData {
    services: Service[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    sort: string;
}

export const usePaginatedServices = (initialSort = 'top', initialLimit = 10) => {
    const [services, setServices] = useState<Service[]>([]);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(initialLimit);
    const [sort, setSort] = useState(initialSort);
    const [search, setSearch] = useState('');
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    const fetchServices = useCallback(async (pageNum: number, currentSort: string, currentSearch: string, append = false) => {
        setLoading(true);
        try {
            const response = await axios.get('/api/services', {
                params: {
                    page: pageNum,
                    limit,
                    sort: currentSort,
                    search: currentSearch
                }
            });
            
            const data: PaginationData = response.data;
            
            if (append) {
                setServices(prev => [...prev, ...data.services]);
            } else {
                setServices(data.services);
            }
            
            setTotal(data.total);
            setTotalPages(data.totalPages);
            setHasMore(pageNum < data.totalPages);
        } catch (error) {
            console.error('Failed to fetch services:', error);
        } finally {
            setLoading(false);
        }
    }, [limit]);

    // Debounced search
    useEffect(() => {
        const handler = setTimeout(() => {
            setPage(1);
            fetchServices(1, sort, search, false);
        }, 500);

        return () => clearTimeout(handler);
    }, [search, sort, fetchServices]);

    const loadMore = () => {
        if (!loading && hasMore) {
            const nextPage = page + 1;
            setPage(nextPage);
            fetchServices(nextPage, sort, search, true);
        }
    };

    return {
        services,
        loading,
        hasMore,
        total,
        sort,
        setSort,
        search,
        setSearch,
        loadMore
    };
};

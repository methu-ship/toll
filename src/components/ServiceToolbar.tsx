import React from 'react';
import { Search, Filter } from 'lucide-react';

interface ServiceToolbarProps {
    sort: string;
    setSort: (sort: string) => void;
    search: string;
    setSearch: (search: string) => void;
    total: number;
    showing: number;
}

export const ServiceToolbar: React.FC<ServiceToolbarProps> = ({
    sort,
    setSort,
    search,
    setSearch,
    total,
    showing
}) => {
    return (
        <div className="flex flex-col md:flex-row gap-4 mb-8 items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/10">
            <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                    type="text"
                    placeholder="Search services..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                />
            </div>
            
            <div className="flex items-center gap-4 w-full md:w-auto">
                <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-slate-500" />
                    <select
                        value={sort}
                        onChange={(e) => setSort(e.target.value)}
                        className="bg-black/40 border border-white/10 rounded-xl py-2 px-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors appearance-none cursor-pointer"
                    >
                        <option value="top">Most Active</option>
                        <option value="latest">Latest</option>
                        <option value="cheapest">Cheapest</option>
                    </select>
                </div>
                
                <div className="text-xs text-slate-500 font-medium whitespace-nowrap">
                    Showing <span className="text-white">{showing}</span> of <span className="text-white">{total}</span> services
                </div>
            </div>
        </div>
    );
};

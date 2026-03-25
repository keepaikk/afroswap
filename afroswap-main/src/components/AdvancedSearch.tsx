import React, { useState } from 'react';
import { Search, Filter, X, MapPin, DollarSign, Package, Clock } from 'lucide-react';
import { CryptoCurrency } from '../types';

interface SearchFilters {
  query: string;
  category: string;
  priceRange: [number, number];
  currency: CryptoCurrency | 'all';
  location: string;
  condition: string;
  sortBy: 'newest' | 'price_low' | 'price_high' | 'distance';
  dateRange: 'all' | '24h' | '7d' | '30d';
}

interface AdvancedSearchProps {
  onFiltersChange: (filters: SearchFilters) => void;
  initialFilters?: Partial<SearchFilters>;
}

const AdvancedSearch: React.FC<AdvancedSearchProps> = ({
  onFiltersChange,
  initialFilters = {},
}) => {
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    category: 'all',
    priceRange: [0, 10000],
    currency: 'all',
    location: '',
    condition: 'all',
    sortBy: 'newest',
    dateRange: 'all',
    ...initialFilters,
  });

  const categories = [
    'all',
    'Electronics',
    'Furniture',
    'Fashion',
    'Automotive',
    'Health',
    'Books',
    'Sports',
    'Art',
    'Other',
  ];

  const conditions = [
    'all',
    'New',
    'Used - Like New',
    'Used - Good',
    'Used - Fair',
  ];

  const currencies = [
    { value: 'all', label: 'All Currencies' },
    { value: CryptoCurrency.BTC, label: 'Bitcoin (BTC)' },
    { value: CryptoCurrency.ETH, label: 'Ethereum (ETH)' },
    { value: CryptoCurrency.SOL, label: 'Solana (SOL)' },
    { value: CryptoCurrency.XLM, label: 'Stellar (XLM)' },
    { value: CryptoCurrency.XRP, label: 'XRP (XRP)' },
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'price_low', label: 'Price: Low to High' },
    { value: 'price_high', label: 'Price: High to Low' },
    { value: 'distance', label: 'Distance' },
  ];

  const dateRanges = [
    { value: 'all', label: 'Any Time' },
    { value: '24h', label: 'Last 24 Hours' },
    { value: '7d', label: 'Last 7 Days' },
    { value: '30d', label: 'Last 30 Days' },
  ];

  const updateFilters = (newFilters: Partial<SearchFilters>) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    onFiltersChange(updated);
  };

  const clearAllFilters = () => {
    const cleared: SearchFilters = {
      query: '',
      category: 'all',
      priceRange: [0, 10000],
      currency: 'all',
      location: '',
      condition: 'all',
      sortBy: 'newest',
      dateRange: 'all',
    };
    setFilters(cleared);
    onFiltersChange(cleared);
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.query) count++;
    if (filters.category !== 'all') count++;
    if (filters.priceRange[0] > 0 || filters.priceRange[1] < 10000) count++;
    if (filters.currency !== 'all') count++;
    if (filters.location) count++;
    if (filters.condition !== 'all') count++;
    if (filters.dateRange !== 'all') count++;
    return count;
  };

  return (
    <div className="space-y-6">
      {/* Main Search Bar */}
      <div className="relative">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="What are you looking for today?"
          value={filters.query}
          onChange={(e) => updateFilters({ query: e.target.value })}
          className="w-full pl-16 pr-20 py-5 bg-white/5 border border-white/10 rounded-3xl focus:outline-none focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500/50 transition-all font-medium text-lg"
        />
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            showFilters ? 'bg-amber-500 text-white' : 'bg-white/5 text-gray-300 hover:bg-white/10'
          }`}
        >
          <Filter size={16} />
          <span className="hidden sm:block text-sm font-bold">
            Filters {getActiveFilterCount() > 0 && `(${getActiveFilterCount()})`}
          </span>
        </button>
      </div>

      {/* Advanced Filters Panel */}
      {showFilters && (
        <div className="glass-card p-8 rounded-3xl border border-white/10 space-y-8 animate-in slide-in-from-top-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold">Advanced Filters</h3>
            <button
              onClick={() => setShowFilters(false)}
              className="p-2 glass-button rounded-xl hover:bg-red-500/10"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Category Filter */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-amber-400 uppercase tracking-widest">
                Category
              </label>
              <select
                value={filters.category}
                onChange={(e) => updateFilters({ category: e.target.value })}
                className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl font-medium"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat === 'all' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Range */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-amber-400 uppercase tracking-widest">
                Price Range (USD)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.priceRange[0]}
                  onChange={(e) => updateFilters({ 
                    priceRange: [parseInt(e.target.value) || 0, filters.priceRange[1]] 
                  })}
                  className="flex-1 px-4 py-3 bg-slate-800 border border-white/10 rounded-xl"
                />
                <span className="text-gray-400">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.priceRange[1]}
                  onChange={(e) => updateFilters({ 
                    priceRange: [filters.priceRange[0], parseInt(e.target.value) || 10000] 
                  })}
                  className="flex-1 px-4 py-3 bg-slate-800 border border-white/10 rounded-xl"
                />
              </div>
            </div>

            {/* Currency Filter */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-amber-400 uppercase tracking-widest">
                Currency
              </label>
              <select
                value={filters.currency}
                onChange={(e) => updateFilters({ currency: e.target.value as CryptoCurrency | 'all' })}
                className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl font-medium"
              >
                {currencies.map(curr => (
                  <option key={curr.value} value={curr.value}>
                    {curr.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Location Filter */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-amber-400 uppercase tracking-widest flex items-center gap-2">
                <MapPin size={14} /> Location
              </label>
              <input
                type="text"
                placeholder="City, Country"
                value={filters.location}
                onChange={(e) => updateFilters({ location: e.target.value })}
                className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl"
              />
            </div>

            {/* Condition Filter */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-amber-400 uppercase tracking-widest flex items-center gap-2">
                <Package size={14} /> Condition
              </label>
              <select
                value={filters.condition}
                onChange={(e) => updateFilters({ condition: e.target.value })}
                className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl font-medium"
              >
                {conditions.map(condition => (
                  <option key={condition} value={condition}>
                    {condition === 'all' ? 'Any Condition' : condition}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Range */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-amber-400 uppercase tracking-widest flex items-center gap-2">
                <Clock size={14} /> Posted
              </label>
              <select
                value={filters.dateRange}
                onChange={(e) => updateFilters({ dateRange: e.target.value as any })}
                className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl font-medium"
              >
                {dateRanges.map(range => (
                  <option key={range.value} value={range.value}>
                    {range.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Sort Options */}
          <div className="border-t border-white/10 pt-6">
            <label className="text-sm font-bold text-amber-400 uppercase tracking-widest block mb-3">
              Sort Results
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {sortOptions.map(option => (
                <button
                  key={option.value}
                  onClick={() => updateFilters({ sortBy: option.value as any })}
                  className={`px-4 py-3 rounded-xl font-bold text-sm transition-all ${
                    filters.sortBy === option.value
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-800 text-gray-300 hover:bg-slate-700'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-white/10">
            <button
              onClick={clearAllFilters}
              className="flex-1 py-3 px-6 bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl font-bold hover:bg-red-500/20 transition-all"
            >
              Clear All Filters
            </button>
            <button
              onClick={() => setShowFilters(false)}
              className="flex-1 py-3 px-6 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-all"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      {/* Active Filters Display */}
      {getActiveFilterCount() > 0 && (
        <div className="flex flex-wrap gap-2">
          {filters.query && (
            <div className="flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-400 text-sm">
              <span>"{filters.query}"</span>
              <button onClick={() => updateFilters({ query: '' })}>
                <X size={14} />
              </button>
            </div>
          )}
          
          {filters.category !== 'all' && (
            <div className="flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-sm">
              <span>{filters.category}</span>
              <button onClick={() => updateFilters({ category: 'all' })}>
                <X size={14} />
              </button>
            </div>
          )}

          {filters.currency !== 'all' && (
            <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full text-green-400 text-sm">
              <span>{filters.currency}</span>
              <button onClick={() => updateFilters({ currency: 'all' })}>
                <X size={14} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdvancedSearch;
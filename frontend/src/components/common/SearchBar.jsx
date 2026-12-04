import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import Button from './Button';

const SearchBar = ({
  onSearch,
  onFilterToggle,
  placeholder = 'Search...',
  showFilters = false
}) => {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    onSearch(query);
  };

  const handleClear = () => {
    setQuery('');
    onSearch('');
  };

  return (
    // On mobile: stacks to 2 rows (input on top, action buttons below)
    // On sm+: single flex row
    <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 sm:gap-3">

      {/* Search input — always full width in its row */}
      <div className="flex-1 relative">
        <motion.div
          animate={{
            scale: isFocused ? 1.01 : 1,
            boxShadow: isFocused
              ? '0 0 0 4px rgba(200, 119, 61, 0.1)'
              : '0 0 0 0px rgba(200, 119, 61, 0)'
          }}
          className="relative"
        >
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400 dark:text-dark-500 pointer-events-none"
            size={18}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder}
            className="w-full pl-11 pr-11 py-2.5 sm:py-3 rounded-xl border-2 border-dark-200 dark:border-dark-700
                     bg-white dark:bg-dark-900 text-dark-900 dark:text-dark-50
                     focus:border-primary-500 dark:focus:border-primary-500 transition-all duration-200 outline-none
                     placeholder:text-dark-400 dark:placeholder:text-dark-500 text-sm sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-700
                       dark:hover:text-dark-200 transition-colors"
            >
              <X size={18} />
            </button>
          )}
        </motion.div>
      </div>

      {/* Action buttons — on mobile they stretch side-by-side below the input */}
      <div className="flex gap-2 sm:gap-3">
        <Button type="submit" variant="primary" className="flex-1 sm:flex-none">
          Search
        </Button>

        {showFilters && (
          <Button
            type="button"
            variant="secondary"
            icon={SlidersHorizontal}
            onClick={onFilterToggle}
            className="flex-1 sm:flex-none"
          >
            Filters
          </Button>
        )}
      </div>
    </form>
  );
};

export default SearchBar;

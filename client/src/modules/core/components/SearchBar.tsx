import { useState, useRef, KeyboardEvent, ChangeEvent, useEffect } from 'react';
import axiosClient from '@/api/axiosClient';
import { Link } from 'react-router-dom';

interface SearchBarProps {
  placeholder?: string;
  onSearch?: (query: string) => void;
  initialValue?: string;
  className?: string;
}

export const SearchBar = ({
  placeholder = 'Search...',
  onSearch,
  initialValue = '',
  className = ''
}: SearchBarProps) => {
  const [query, setQuery] = useState(initialValue);
  const [isFocused, setIsFocused] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Debounced Search Suggestions
  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const response = await axiosClient.get(`/search/suggestions?q=${encodeURIComponent(query)}`);
        const data = response.data;
        setSuggestions(data?.suggestions || []);
      } catch (err) {
        console.error('Failed to fetch suggestions', err);
      } finally {
        setIsTyping(false);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setIsTyping(true);
    const value = e.target.value;
    setQuery(value);
    onSearch?.(value);
  };

  const handleClear = () => {
    setQuery('');
    onSearch?.('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSearch?.(query.trim());
    }
  };

  return (
    <div
      className={`relative flex items-center bg-white dark:bg-gray-800 rounded-xl shadow-sm ring-1 ring-gray-200 dark:ring-gray-700 transition-all duration-300 ${isFocused ? 'ring-2 ring-blue-500 dark:ring-blue-400 shadow-md' : ''
        } ${className}`}
    >
      {/* Search Icon */}
      <div className="pl-4 pointer-events-none">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>

      {/* Input */}
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        aria-label="Search"
        className="flex-1 py-3 px-2 outline-none bg-transparent placeholder-gray-400 text-gray-800 dark:text-gray-100 text-sm font-medium"
      />

      {/* Optional: Voice Icon (comment out if unused) */}
      {/* <button
        type="button"
        className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        aria-label="Voice search"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
      </button> */}

      {/* Clear Button (appears only when input has value) */}
      {query && (
        <button
          type="button"
          onClick={handleClear}
          className="mr-3 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label="Clear search"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 text-gray-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      )}

      {/* Autocomplete Dropdown */}
      {isFocused && query.length >= 2 && (
        <div
          ref={dropdownRef}
          className="absolute top-14 left-0 w-full bg-white dark:bg-gray-800 rounded-xl shadow-xl ring-1 ring-gray-200 dark:ring-gray-700 overflow-hidden z-[150] animate-in fade-in slide-in-from-top-2"
        >
          {isTyping ? (
            <div className="p-4 text-center text-sm text-gray-500">
              <div className="animate-spin h-4 w-4 border-2 border-indigo-600 border-t-transparent rounded-full mx-auto mb-2"></div>
              Searching...
            </div>
          ) : suggestions.length > 0 ? (
            <ul className="py-2 max-h-80 overflow-y-auto">
              {suggestions.map((product) => (
                <li key={product._id}>
                  <Link
                    to={`/products/${product._id}`}
                    onClick={() => {
                      setIsFocused(false);
                      setQuery('');
                    }}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
                      {product.image ? (
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">No Image</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                        {product.name}
                      </p>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span className="text-sm font-bold text-indigo-600">₹{product.price.toFixed(2)}</span>
                        {product.originalPrice && product.discountPercentage > 0 && (
                          <span className="text-xs text-gray-400 line-through">₹{product.originalPrice.toFixed(2)}</span>
                        )}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
              <li className="border-t border-gray-100 dark:border-gray-700 px-4 py-2 mt-1">
                <button
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (query.trim()) {
                      onSearch?.(query.trim());
                      setIsFocused(false);
                    }
                  }}
                  className="w-full text-center text-sm font-medium text-indigo-600 hover:text-indigo-700 py-1"
                >
                  See all results
                </button>
              </li>
            </ul>
          ) : (
            <div className="p-4 text-center text-sm text-gray-500">
              No products found for "{query}"
            </div>
          )}
        </div>
      )}
    </div>
  );
};
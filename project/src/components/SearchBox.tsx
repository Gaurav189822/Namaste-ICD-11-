import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown, Sparkles } from 'lucide-react';
import sampleData from '../data/sample-data.json';
import type { NamesteCode, ICD11Code, Mapping } from '../types';

interface SearchBoxProps {
  onMappingSelect: (mapping: Mapping) => void;
}

// --- Fuzzy match helper ---
const fuzzyMatch = (query: string, target: string): number => {
  if (!target) return 0;
  const q = query.toLowerCase();
  const t = target.toLowerCase();

  if (t.includes(q)) return 0.8;

  const distance = levenshteinDistance(q, t);
  const maxLen = Math.max(q.length, t.length);
  return Math.max(0, 1 - distance / maxLen);
};

const levenshteinDistance = (str1: string, str2: string): number => {
  const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
  for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;

  for (let j = 1; j <= str2.length; j++) {
    for (let i = 1; i <= str1.length; i++) {
      const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1,
        matrix[j - 1][i] + 1,
        matrix[j - 1][i - 1] + indicator
      );
    }
  }
  return matrix[str2.length][str1.length];
};

// --- Bidirectional search ---
const findMatches = (query: string) => {
  return sampleData.namasteCodes
    .map((code) => {
      const icd = sampleData.icd11Mappings[code.id as keyof typeof sampleData.icd11Mappings];

      const similarities = [
        fuzzyMatch(query, code.id),
        fuzzyMatch(query, code.name),
        fuzzyMatch(query, code.description),
        fuzzyMatch(query, code.category),
        fuzzyMatch(query, icd?.tm2Code),
        fuzzyMatch(query, icd?.tm2Description),
        fuzzyMatch(query, icd?.biomedCode),
        fuzzyMatch(query, icd?.biomedDescription),
      ];

      const confidence = Math.round(Math.max(...similarities) * 100);

      return { ...code, icd11Code: icd, confidence };
    })
    .filter(item => item.confidence > 20)
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 5);
};

const SearchBox: React.FC<SearchBoxProps> = ({ onMappingSelect }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (query.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const matches = findMatches(query);
      setSuggestions(matches);
      setShowSuggestions(matches.length > 0);
      setLoading(false);
    }, 200); // Simulate delay
  }, [query]);

  const handleSuggestionClick = (item: any) => {
    const mapping: Mapping = {
      id: `mapping-${Date.now()}`,
      namasteCode: item,
      icd11Code: item.icd11Code,
      confidence: item.confidence,
      status: item.confidence > 80 ? 'suggested' : 'pending'
    };
    onMappingSelect(mapping);
    setQuery(item.name);
    setShowSuggestions(false);
  };

  return (
    <div className="w-full max-w-4xl mx-auto mb-8">
      <div className="bg-white rounded-xl shadow-lg border border-gray-200">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Search className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Disease Code Search</h2>
              <p className="text-gray-600">Search for NAMASTE codes and get ICD-11 mappings</p>
            </div>
          </div>

          <div ref={searchRef} className="relative">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-12 pr-12 py-4 text-lg border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="Search for disease codes... (e.g., 'Jwara', 'Fever', 'Cough')"
              />
              {loading && (
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                </div>
              )}
              <ChevronDown className={`absolute right-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 transition-transform ${showSuggestions ? 'rotate-180' : ''}`} />
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute z-10 w-full mt-2 bg-white rounded-xl shadow-xl border border-gray-200 max-h-96 overflow-auto">
                {suggestions.map((suggestion) => {
                  const icd11Data = suggestion.icd11Code;
                  return (
                    <div
                      key={suggestion.id}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="p-4 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-gray-900">{suggestion.name}</span>
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">{suggestion.id}</span>
                            <div className="flex items-center gap-1">
                              <Sparkles className="h-3 w-3 text-yellow-500" />
                              <span className="text-xs text-gray-500">{suggestion.confidence}% match</span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{suggestion.description}</p>
                          <div className="grid grid-cols-2 gap-4 text-xs">
                            <div>
                              <span className="font-medium text-teal-700">TM2:</span> {icd11Data?.tm2Code}
                              <div className="text-gray-600">{icd11Data?.tm2Description}</div>
                            </div>
                            <div>
                              <span className="font-medium text-purple-700">Biomed:</span> {icd11Data?.biomedCode}
                              <div className="text-gray-600">{icd11Data?.biomedDescription}</div>
                            </div>
                          </div>
                        </div>
                        <div className="ml-4">
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">{suggestion.category}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchBox;

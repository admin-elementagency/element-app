'use client';

import { useState } from 'react';
import { Search, TrendingUp, Target, BarChart3, Eye, ArrowUp, ArrowDown, Minus } from 'lucide-react';

interface Keyword {
  id: string;
  keyword: string;
  position: number;
  previousPosition: number;
  searchVolume: number;
  difficulty: number;
  url: string;
  lastUpdated: string;
}

const SEOPage = () => {
  const [keywords] = useState<Keyword[]>([
    {
      id: '1',
      keyword: 'digital marketing agency',
      position: 3,
      previousPosition: 5,
      searchVolume: 8100,
      difficulty: 78,
      url: '/services/digital-marketing',
      lastUpdated: '2024-09-07'
    },
    {
      id: '2',
      keyword: 'social media management',
      position: 7,
      previousPosition: 12,
      searchVolume: 12000,
      difficulty: 65,
      url: '/services/social-media',
      lastUpdated: '2024-09-07'
    },
    {
      id: '3',
      keyword: 'content marketing strategy',
      position: 15,
      previousPosition: 18,
      searchVolume: 3600,
      difficulty: 72,
      url: '/blog/content-strategy',
      lastUpdated: '2024-09-07'
    },
    {
      id: '4',
      keyword: 'SEO optimization services',
      position: 4,
      previousPosition: 4,
      searchVolume: 5400,
      difficulty: 81,
      url: '/services/seo',
      lastUpdated: '2024-09-07'
    },
    {
      id: '5',
      keyword: 'brand development agency',
      position: 11,
      previousPosition: 8,
      searchVolume: 2900,
      difficulty: 69,
      url: '/services/branding',
      lastUpdated: '2024-09-07'
    }
  ]);

  const getPositionChange = (current: number, previous: number) => {
    if (current < previous) return 'up';
    if (current > previous) return 'down';
    return 'same';
  };

  const getPositionIcon = (change: string) => {
    switch (change) {
      case 'up': return <ArrowUp className="w-4 h-4 text-green-600" />;
      case 'down': return <ArrowDown className="w-4 h-4 text-red-600" />;
      default: return <Minus className="w-4 h-4 text-gray-400" />;
    }
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty >= 80) return 'text-red-600 bg-red-100';
    if (difficulty >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-green-600 bg-green-100';
  };

  const averagePosition = Math.round(keywords.reduce((sum, k) => sum + k.position, 0) / keywords.length);
  const totalSearchVolume = keywords.reduce((sum, k) => sum + k.searchVolume, 0);
  const improvingKeywords = keywords.filter(k => k.position < k.previousPosition).length;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">SEO Keyword Tracker</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Monitor your search engine rankings and keyword performance</p>
        </div>
        <div className="flex items-center space-x-4">
          <button className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
            Export Report
          </button>
          <button className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
            <Target className="w-4 h-4" />
            <span>Add Keywords</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-lg">
              <Search className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Keywords</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{keywords.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="bg-green-100 dark:bg-green-900 p-3 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg. Position</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{averagePosition}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-100 dark:bg-purple-900 p-3 rounded-lg">
              <Eye className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Search Volume</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalSearchVolume.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="bg-yellow-100 dark:bg-yellow-900 p-3 rounded-lg">
              <BarChart3 className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Improving</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{improvingKeywords}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Keywords Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Keyword Rankings</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Keyword
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Position
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Change
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Search Volume
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Difficulty
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  URL
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Last Updated
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {keywords.map((keyword) => {
                const change = getPositionChange(keyword.position, keyword.previousPosition);
                return (
                  <tr key={keyword.id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {keyword.keyword}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white font-semibold">
                        #{keyword.position}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-1">
                        {getPositionIcon(change)}
                        <span className={`text-sm ${ 
                          change === 'up' ? 'text-green-600' : 
                          change === 'down' ? 'text-red-600' : 'text-gray-400'
                        }`}>
                          {Math.abs(keyword.position - keyword.previousPosition)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {keyword.searchVolume.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getDifficultyColor(keyword.difficulty)}`}>
                        {keyword.difficulty}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">
                        {keyword.url}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {keyword.lastUpdated}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SEOPage;
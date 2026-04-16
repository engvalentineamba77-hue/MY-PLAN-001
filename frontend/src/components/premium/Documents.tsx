import React, { useState } from 'react';
import { cn } from '../../utils/cn';
import Card, { CardBody, CardFooter } from './Card';
import Button from './Button';
import { useDocuments } from '../../hooks/useApi';

const Documents: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const { data: docsResponse, loading, error } = useDocuments();

  const documents = docsResponse?.data || [];
  const categories = ['all', 'strategy', 'planning', 'feasibility', 'finance', 'technical'];

  const getIconForCategory = (category: string) => {
    switch (category) {
      case 'strategy':    return 'fas fa-chess';
      case 'planning':    return 'fas fa-tasks';
      case 'feasibility': return 'fas fa-map-marked-alt';
      case 'finance':     return 'fas fa-chart-line';
      case 'technical':   return 'fas fa-code';
      default:            return 'fas fa-file';
    }
  };

  const getColorForCategory = (category: string) => {
    switch (category) {
      case 'strategy':    return 'text-yellow-600';
      case 'planning':    return 'text-blue-500';
      case 'feasibility': return 'text-green-500';
      case 'finance':     return 'text-purple-500';
      case 'technical':   return 'text-red-500';
      default:            return 'text-gray-500';
    }
  };

  const filteredDocuments = documents.filter((doc: any) => {
    const matchesCategory = selectedCategory === 'all' || doc.category === selectedCategory;
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8 shadow-2xl">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-transparent"></div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500 rounded-full filter blur-3xl"></div>
        </div>
        <div className="relative z-10">
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600 mb-2">
            Document Hub
          </h1>
          <p className="text-gray-300 text-lg">Central repository for all strategic documents and resources</p>
        </div>
      </div>

      {/* Search and Filter */}
      <Card variant="elevated">
        <CardBody>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search documents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-yellow-500 focus:outline-none transition-colors"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    'px-4 py-2 rounded-lg font-medium transition-all duration-200 capitalize',
                    selectedCategory === category
                      ? 'bg-yellow-500 text-black'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  )}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Documents Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <Card key={i} variant="elevated"><CardBody>
              <div className="animate-pulse space-y-3">
                <div className="h-10 w-10 bg-gray-200 rounded-xl"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </CardBody></Card>
          ))}
        </div>
      ) : error ? (
        <Card variant="elevated"><CardBody>
          <p className="text-red-600 text-center py-8">{error}</p>
        </CardBody></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocuments.map((doc: any) => {
            const ext = doc.path?.split('.').pop()?.toLowerCase();
            const isYaml = ext === 'yaml' || ext === 'yml';
            const label = isYaml ? 'View Spec' : 'View Document';
            const icon  = isYaml ? 'fas fa-code' : 'fas fa-eye';

            return (
              <Card key={doc.id} variant="elevated" clickable
                className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                onClick={() => window.open(`http://localhost:8000/${doc.path}`, '_blank')}>
                <CardBody>
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                      <i className={`${getIconForCategory(doc.category)} text-2xl ${getColorForCategory(doc.category)}`}></i>
                    </div>
                    <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium capitalize">
                      {doc.category}
                    </span>
                  </div>
                  <h3 className="font-bold text-black text-lg mb-2">{doc.name}</h3>
                  <div className="flex items-center justify-between text-xs text-gray-500 mt-4">
                    <span className="font-semibold">{doc.size}</span>
                    <span className="font-mono text-gray-400 truncate ml-2 max-w-[120px]">{doc.path}</span>
                  </div>
                </CardBody>
                <CardFooter>
                  <Button variant="primary" size="sm" className="w-full"
                    onClick={(e) => { e.stopPropagation(); window.open(`http://localhost:8000/${doc.path}`, '_blank'); }}>
                    <i className={`${icon} mr-2`}></i>{label}
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Documents;

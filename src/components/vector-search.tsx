'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Sparkles, Loader2, BookOpen, Database, Zap } from 'lucide-react';

interface SearchResult {
  id: number;
  title: string;
  content: string;
  category: string;
  source: string;
  similarity: number;
  metadata: any;
}

interface VectorSearchProps {
  onSeedData: () => Promise<void>;
  hasData: boolean;
}

export function VectorSearch({ onSeedData, hasData }: VectorSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [executionTime, setExecutionTime] = useState<number | null>(null);

  const performSearch = async () => {
    if (!query.trim()) return;

    setSearching(true);
    try {
      const response = await fetch(
        `/api/vector-search?q=${encodeURIComponent(query)}&limit=5&threshold=0.5`
      );
      const data = await response.json();

      if (response.ok) {
        setResults(data.results);
        setExecutionTime(data.executionTime);
      } else {
        console.error('Search failed:', data.error);
        setResults([]);
      }
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      performSearch();
    }
  };

  const handleSeedData = async () => {
    setSeeding(true);
    try {
      await onSeedData();
    } finally {
      setSeeding(false);
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'vector-search': 'bg-purple-100 text-purple-800 border-purple-300',
      'query_optimization': 'bg-blue-100 text-blue-800 border-blue-300',
      architecture: 'bg-green-100 text-green-800 border-green-300',
      integration: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      monitoring: 'bg-orange-100 text-orange-800 border-orange-300',
      schema_design: 'bg-pink-100 text-pink-800 border-pink-300',
      scaling: 'bg-indigo-100 text-indigo-800 border-indigo-300',
      operations: 'bg-red-100 text-red-800 border-red-300',
    };
    return colors[category] || 'bg-zinc-100 text-zinc-800 border-zinc-300';
  };

  const getSimilarityColor = (similarity: number) => {
    if (similarity >= 0.9) return 'text-green-600 font-bold';
    if (similarity >= 0.8) return 'text-green-500 font-semibold';
    if (similarity >= 0.7) return 'text-blue-600 font-medium';
    if (similarity >= 0.6) return 'text-yellow-600';
    return 'text-zinc-600';
  };

  const exampleQueries = [
    'How do I create vector indexes?',
    'What is HTAP in TiDB?',
    'Best practices for connection pooling',
    'How to implement RAG with TiDB?',
    'Optimizing query performance',
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
          <Sparkles className="h-6 w-6 text-purple-600 dark:text-purple-300" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Vector Search</h2>
          <p className="text-muted-foreground">
            Semantic search powered by TiDB Vector Search + OpenAI embeddings
          </p>
        </div>
      </div>

      {!hasData && (
        <Card className="border-2 border-dashed border-purple-300 bg-purple-50 dark:bg-purple-950">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Database className="h-12 w-12 text-purple-600 dark:text-purple-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Initialize Vector Search</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-md">
              Load TiDB documentation and best practices with vector embeddings to enable semantic search.
            </p>
            <Button onClick={handleSeedData} disabled={seeding} size="lg" className="gap-2">
              {seeding ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading Knowledge Base...
                </>
              ) : (
                <>
                  <BookOpen className="h-4 w-4" />
                  Load Knowledge Base
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {hasData && (
        <>
          {/* Search Input */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Semantic Search
              </CardTitle>
              <CardDescription>
                Ask questions in natural language - vector similarity finds the most relevant content
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="e.g., How do I optimize vector search performance?"
                  className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-zinc-900 dark:border-zinc-700"
                  disabled={searching}
                />
                <Button onClick={performSearch} disabled={searching || !query.trim()} className="gap-2">
                  {searching ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4" />
                      Search
                    </>
                  )}
                </Button>
              </div>

              {/* Example Queries */}
              <div>
                <p className="text-sm text-muted-foreground mb-2">Try these examples:</p>
                <div className="flex flex-wrap gap-2">
                  {exampleQueries.map((example, idx) => (
                    <button
                      key={idx}
                      onClick={() => setQuery(example)}
                      className="text-xs px-3 py-1 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-full transition-colors"
                      disabled={searching}
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>

              {executionTime !== null && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Zap className="h-4 w-4" />
                  Search completed in {executionTime}ms
                </div>
              )}
            </CardContent>
          </Card>

          {/* Search Results */}
          {results.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">
                  Found {results.length} result{results.length !== 1 ? 's' : ''}
                </h3>
              </div>

              {results.map((result, idx) => (
                <Card key={result.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm font-mono text-muted-foreground">#{idx + 1}</span>
                          <Badge variant="outline" className={getCategoryColor(result.category)}>
                            {result.category.replace('_', ' ')}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {result.source}
                          </Badge>
                        </div>
                        <CardTitle className="text-xl">{result.title}</CardTitle>
                      </div>
                      <div className="text-right">
                        <div className={`text-2xl font-mono ${getSimilarityColor(result.similarity)}`}>
                          {(result.similarity * 100).toFixed(1)}%
                        </div>
                        <div className="text-xs text-muted-foreground">similarity</div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground leading-relaxed">{result.content}</p>
                    {result.metadata && Object.keys(result.metadata).length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {Object.entries(result.metadata).map(([key, value]) => (
                          <Badge key={key} variant="outline" className="text-xs">
                            {key}: {String(value)}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {results.length === 0 && query && !searching && (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No results found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search query or using different keywords
                </p>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

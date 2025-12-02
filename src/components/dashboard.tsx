'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MetricCard } from '@/components/metric-card';
import { InsightCard } from '@/components/insight-card';
import { VectorSearch } from '@/components/vector-search';
import {
  Activity,
  Clock,
  Database,
  RefreshCw,
  Sparkles,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';

interface QueryMetric {
  id: number;
  query_id: string;
  query_type: string;
  execution_time_ms: number;
  rows_scanned: number;
  rows_returned: number;
  memory_mb: number;
  timestamp: string;
  database_name: string;
  table_name: string | null;
  status: 'success' | 'failed' | 'timeout';
}

interface MetricsSummary {
  total: number;
  avgExecTime: number;
  maxExecTime: number;
  failureRate: number;
  avgMemory: number;
  avgRowsScanned: number;
}

interface PerformanceInsight {
  id: number;
  insight_type: 'optimization' | 'anomaly' | 'trend' | 'recommendation';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  recommendation: string | null;
  generated_at: string;
}

interface Anomaly {
  id: number;
  anomaly_type: string;
  detected_value: number;
  expected_value: number;
  deviation_percentage: number;
  detected_at: string;
}

export function Dashboard() {
  const [metrics, setMetrics] = useState<QueryMetric[]>([]);
  const [summary, setSummary] = useState<MetricsSummary | null>(null);
  const [insights, setInsights] = useState<PerformanceInsight[]>([]);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [hasData, setHasData] = useState(false);
  const [hasVectorData, setHasVectorData] = useState(false);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/metrics?timeRange=24h');
      const data = await response.json();
      setMetrics(data.metrics);
      setSummary(data.summary);
      setHasData(data.metrics.length > 0);
    } catch (error) {
      console.error('Error fetching metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchInsights = async () => {
    try {
      const response = await fetch('/api/insights');
      const data = await response.json();
      setInsights(data.insights || []);
      setAnomalies(data.anomalies || []);
    } catch (error) {
      console.error('Error fetching insights:', error);
    }
  };

  const generateInsights = async () => {
    setAnalyzing(true);
    try {
      const response = await fetch('/api/insights', { method: 'POST' });
      const data = await response.json();

      if (data.success) {
        await fetchInsights();
      }
    } catch (error) {
      console.error('Error generating insights:', error);
    } finally {
      setAnalyzing(false);
    }
  };

  const seedData = async () => {
    setLoading(true);
    try {
      await fetch('/api/seed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: 200 }),
      });

      await fetchMetrics();
      await fetchInsights();
    } catch (error) {
      console.error('Error seeding data:', error);
    } finally {
      setLoading(false);
    }
  };

  const seedVectorData = async () => {
    try {
      const response = await fetch('/api/seed-vectors', { method: 'POST' });
      const data = await response.json();

      if (data.success || data.skipped) {
        setHasVectorData(true);
      }
    } catch (error) {
      console.error('Error seeding vector data:', error);
    }
  };

  const checkVectorData = async () => {
    try {
      const response = await fetch('/api/vector-search?q=test&limit=1');
      if (response.ok) {
        const data = await response.json();
        setHasVectorData(data.resultsCount >= 0);
      }
    } catch (error) {
      // Vector data not available yet
      setHasVectorData(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
    fetchInsights();
    checkVectorData();

    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchMetrics();
      fetchInsights();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      {/* Header */}
      <div className="border-b bg-white dark:bg-black">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">TiDB Performance Observatory</h1>
              <p className="text-muted-foreground mt-1">
                AI-powered real-time database performance monitoring and anomaly detection
              </p>
            </div>
            <div className="flex gap-2">
              {!hasData && (
                <Button onClick={seedData} disabled={loading} size="lg" variant="default">
                  <Database className="mr-2 h-4 w-4" />
                  Generate Sample Data
                </Button>
              )}
              {hasData && (
                <>
                  <Button onClick={fetchMetrics} disabled={loading} variant="outline">
                    <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                  <Button onClick={generateInsights} disabled={analyzing} variant="default">
                    <Sparkles className={`mr-2 h-4 w-4 ${analyzing ? 'animate-pulse' : ''}`} />
                    {analyzing ? 'Analyzing...' : 'Analyze with AI'}
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {!hasData && !loading && (
          <Card className="border-2 border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Database className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-2xl font-semibold mb-2">No Data Available</h2>
              <p className="text-muted-foreground text-center mb-6 max-w-md">
                Get started by generating sample query metrics to see the Performance Observatory in action.
              </p>
              <Button onClick={seedData} disabled={loading} size="lg">
                <Database className="mr-2 h-4 w-4" />
                Generate Sample Data
              </Button>
            </CardContent>
          </Card>
        )}

        {hasData && summary && (
          <>
            {/* Metrics Overview */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
              <MetricCard
                title="Total Queries"
                value={summary.total.toLocaleString()}
                icon={Activity}
              />
              <MetricCard
                title="Avg Execution Time"
                value={`${summary.avgExecTime}ms`}
                change={summary.avgExecTime > 100 ? '↑ Above optimal' : '↓ Within range'}
                trend={summary.avgExecTime > 100 ? 'up' : 'down'}
                icon={Clock}
              />
              <MetricCard
                title="Failure Rate"
                value={`${summary.failureRate.toFixed(1)}%`}
                change={summary.failureRate > 5 ? '↑ Needs attention' : '↓ Healthy'}
                trend={summary.failureRate > 5 ? 'up' : 'down'}
                icon={AlertCircle}
              />
              <MetricCard
                title="Avg Memory Usage"
                value={`${summary.avgMemory.toFixed(1)}MB`}
                icon={Database}
              />
            </div>

            {/* Anomalies Alert */}
            {anomalies.length > 0 && (
              <Card className="mb-8 border-orange-200 bg-orange-50 dark:bg-orange-950 dark:border-orange-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-orange-900 dark:text-orange-100">
                    <AlertCircle className="h-5 w-5" />
                    Active Anomalies Detected
                  </CardTitle>
                  <CardDescription className="text-orange-700 dark:text-orange-300">
                    {anomalies.length} anomalies detected in recent query performance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {anomalies.slice(0, 5).map((anomaly) => (
                      <div
                        key={anomaly.id}
                        className="flex items-center justify-between p-3 bg-white dark:bg-black rounded-lg border"
                      >
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="bg-orange-100 text-orange-800 border-orange-300">
                            {anomaly.anomaly_type.replace('_', ' ')}
                          </Badge>
                          <div className="text-sm">
                            <span className="font-medium">Detected: {Number(anomaly.detected_value).toFixed(2)}</span>
                            <span className="text-muted-foreground mx-2">vs</span>
                            <span>Expected: {Number(anomaly.expected_value).toFixed(2)}</span>
                          </div>
                        </div>
                        <Badge variant="destructive">{Number(anomaly.deviation_percentage).toFixed(1)}% deviation</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* AI Insights */}
            {insights.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="h-5 w-5 text-blue-600" />
                  <h2 className="text-2xl font-bold">AI-Generated Insights</h2>
                  <Badge variant="secondary" className="ml-2">
                    {insights.length} insights
                  </Badge>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {insights.map((insight) => (
                    <InsightCard
                      key={insight.id}
                      insightType={insight.insight_type}
                      title={insight.title}
                      description={insight.description}
                      severity={insight.severity}
                      recommendation={insight.recommendation}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Recent Queries */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Query Activity</CardTitle>
                <CardDescription>Latest queries with performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {metrics.slice(0, 10).map((metric) => (
                    <div
                      key={metric.id}
                      className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-900 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <Badge variant="outline">{metric.query_type}</Badge>
                        <div className="flex-1">
                          <div className="text-sm font-medium">
                            {metric.database_name}
                            {metric.table_name && (
                              <span className="text-muted-foreground"> / {metric.table_name}</span>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {Number(metric.rows_scanned).toLocaleString()} rows scanned •{' '}
                            {Number(metric.memory_mb).toFixed(1)}MB memory
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-sm font-mono font-bold">{Number(metric.execution_time_ms).toFixed(2)}ms</div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(metric.timestamp).toLocaleTimeString()}
                          </div>
                        </div>
                        {metric.status === 'success' ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Vector Search Section */}
            <div className="mt-12">
              <VectorSearch onSeedData={seedVectorData} hasData={hasVectorData} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

import OpenAI from 'openai';
import { QueryMetric } from '../db/schema';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export interface AnomalyDetectionResult {
  hasAnomaly: boolean;
  anomalyType: 'latency_spike' | 'high_memory' | 'slow_query' | 'error_rate' | 'resource_saturation' | null;
  detectedValue: number;
  expectedValue: number;
  deviationPercentage: number;
  explanation: string;
}

export interface PerformanceInsightResult {
  insightType: 'optimization' | 'anomaly' | 'trend' | 'recommendation';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  recommendation: string | null;
}

/**
 * Detect anomalies in query metrics using statistical analysis
 */
export function detectAnomaly(
  metric: QueryMetric,
  historicalMetrics: QueryMetric[]
): AnomalyDetectionResult {
  if (historicalMetrics.length < 5) {
    return {
      hasAnomaly: false,
      anomalyType: null,
      detectedValue: 0,
      expectedValue: 0,
      deviationPercentage: 0,
      explanation: 'Insufficient historical data for anomaly detection',
    };
  }

  // Calculate baseline statistics (convert to numbers as MySQL returns decimals as strings)
  const executionTimes = historicalMetrics.map(m => Number(m.execution_time_ms));
  const avgExecTime = executionTimes.reduce((a, b) => a + b, 0) / executionTimes.length;
  const stdDev = Math.sqrt(
    executionTimes.reduce((sq, n) => sq + Math.pow(n - avgExecTime, 2), 0) / executionTimes.length
  );

  // Check for latency spike (>3 standard deviations)
  const metricExecTime = Number(metric.execution_time_ms);
  const deviation = metricExecTime - avgExecTime;
  const deviationPercentage = (deviation / avgExecTime) * 100;

  if (Math.abs(deviation) > 3 * stdDev && metricExecTime > avgExecTime * 1.5) {
    return {
      hasAnomaly: true,
      anomalyType: 'latency_spike',
      detectedValue: metricExecTime,
      expectedValue: avgExecTime,
      deviationPercentage: Math.abs(deviationPercentage),
      explanation: `Query execution time (${metricExecTime.toFixed(2)}ms) is ${Math.abs(deviationPercentage).toFixed(1)}% higher than expected (${avgExecTime.toFixed(2)}ms)`,
    };
  }

  // Check for high memory usage
  const avgMemory = historicalMetrics.reduce((sum, m) => sum + Number(m.memory_mb), 0) / historicalMetrics.length;
  const metricMemory = Number(metric.memory_mb);
  if (metricMemory > avgMemory * 2 && metricMemory > 100) {
    return {
      hasAnomaly: true,
      anomalyType: 'high_memory',
      detectedValue: metricMemory,
      expectedValue: avgMemory,
      deviationPercentage: ((metricMemory - avgMemory) / avgMemory) * 100,
      explanation: `Memory usage (${metricMemory.toFixed(2)}MB) is significantly higher than average (${avgMemory.toFixed(2)}MB)`,
    };
  }

  // Check for slow query (absolute threshold)
  if (metricExecTime > 1000) {
    return {
      hasAnomaly: true,
      anomalyType: 'slow_query',
      detectedValue: metricExecTime,
      expectedValue: avgExecTime,
      deviationPercentage: Math.abs(deviationPercentage),
      explanation: `Query is taking ${metricExecTime.toFixed(2)}ms, exceeding slow query threshold`,
    };
  }

  return {
    hasAnomaly: false,
    anomalyType: null,
    detectedValue: metricExecTime,
    expectedValue: avgExecTime,
    deviationPercentage: Math.abs(deviationPercentage),
    explanation: 'No anomalies detected',
  };
}

/**
 * Generate AI-powered insights from query metrics
 */
export async function generateInsights(
  metrics: QueryMetric[],
  anomalyCount: number
): Promise<PerformanceInsightResult[]> {
  if (metrics.length === 0) {
    return [];
  }

  // Prepare summary statistics (convert to numbers)
  const avgExecTime = metrics.reduce((sum, m) => sum + Number(m.execution_time_ms), 0) / metrics.length;
  const maxExecTime = Math.max(...metrics.map(m => Number(m.execution_time_ms)));
  const totalQueries = metrics.length;
  const failedQueries = metrics.filter(m => m.status === 'failed').length;
  const queryTypes = [...new Set(metrics.map(m => m.query_type))];

  const slowQueries = metrics.filter(m => Number(m.execution_time_ms) > 500);
  const highMemoryQueries = metrics.filter(m => Number(m.memory_mb) > 50);

  const prompt = `Analyze these database performance metrics and generate 3-5 concise, actionable insights:

Metrics Summary:
- Total Queries: ${totalQueries}
- Failed Queries: ${failedQueries}
- Average Execution Time: ${avgExecTime.toFixed(2)}ms
- Max Execution Time: ${maxExecTime.toFixed(2)}ms
- Anomalies Detected: ${anomalyCount}
- Query Types: ${queryTypes.join(', ')}
- Slow Queries (>500ms): ${slowQueries.length}
- High Memory Queries (>50MB): ${highMemoryQueries.length}

Top 3 Slowest Queries:
${metrics
  .sort((a, b) => Number(b.execution_time_ms) - Number(a.execution_time_ms))
  .slice(0, 3)
  .map((m, i) => `${i + 1}. ${m.query_type} on ${m.table_name || 'unknown'}: ${Number(m.execution_time_ms).toFixed(2)}ms, ${m.rows_scanned} rows scanned`)
  .join('\n')}

Generate insights in the following JSON array format:
[
  {
    "insightType": "optimization|anomaly|trend|recommendation",
    "title": "Brief title (max 60 chars)",
    "description": "Detailed explanation (2-3 sentences)",
    "severity": "low|medium|high|critical",
    "recommendation": "Specific action to take or null"
  }
]

Focus on:
1. Performance optimization opportunities
2. Resource utilization patterns
3. Query efficiency improvements
4. Potential bottlenecks or risks

Return ONLY the JSON array, no other text.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a database performance expert specializing in TiDB and MySQL optimization. Provide concise, actionable insights.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const content = response.choices[0].message.content?.trim();
    if (!content) {
      throw new Error('Empty response from OpenAI');
    }

    // Parse JSON response
    const insights = JSON.parse(content) as PerformanceInsightResult[];

    // Validate insights to ensure they match our schema
    const validInsightTypes = ['optimization', 'anomaly', 'trend', 'recommendation'];
    const validSeverities = ['low', 'medium', 'high', 'critical'];

    const validatedInsights = insights.filter(insight =>
      validInsightTypes.includes(insight.insightType) &&
      validSeverities.includes(insight.severity)
    );

    if (validatedInsights.length === 0) {
      throw new Error('No valid insights from AI response');
    }

    return validatedInsights;
  } catch (error) {
    console.error('Error generating AI insights:', error);

    // Fallback to rule-based insights
    const fallbackInsights: PerformanceInsightResult[] = [];

    if (slowQueries.length > totalQueries * 0.3) {
      fallbackInsights.push({
        insightType: 'optimization',
        title: 'High percentage of slow queries detected',
        description: `${((slowQueries.length / totalQueries) * 100).toFixed(1)}% of queries are taking longer than 500ms. This may indicate missing indexes or inefficient query patterns.`,
        severity: 'high',
        recommendation: 'Review slow queries and consider adding indexes on frequently filtered columns.',
      });
    }

    if (anomalyCount > 0) {
      fallbackInsights.push({
        insightType: 'anomaly',
        title: `${anomalyCount} anomalies detected in recent queries`,
        description: 'Several queries are performing outside of normal parameters. This could indicate database load issues or inefficient query execution.',
        severity: anomalyCount > 5 ? 'critical' : 'medium',
        recommendation: 'Investigate anomalous queries and check database resource utilization.',
      });
    }

    if (failedQueries > 0) {
      fallbackInsights.push({
        insightType: 'trend',
        title: 'Query failures detected',
        description: `${failedQueries} out of ${totalQueries} queries have failed. Monitor error patterns and investigate root causes.`,
        severity: failedQueries > totalQueries * 0.1 ? 'critical' : 'medium',
        recommendation: 'Review error logs and ensure proper error handling in application code.',
      });
    }

    return fallbackInsights.slice(0, 5);
  }
}

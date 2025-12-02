import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { generateInsights, detectAnomaly } from '@/lib/ai/analyzer';
import { NewPerformanceInsight, NewAnomaly } from '@/lib/db/schema';

export async function POST() {
  try {
    // Fetch recent metrics (last 24 hours)
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const metrics = await db
      .selectFrom('query_metrics')
      .selectAll()
      .where('timestamp', '>=', twentyFourHoursAgo)
      .orderBy('timestamp', 'desc')
      .execute();

    if (metrics.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'No metrics available for analysis',
      });
    }

    // Detect anomalies
    const anomalies: NewAnomaly[] = [];
    const recentMetrics = metrics.slice(0, 50); // Analyze most recent 50

    for (let i = 0; i < recentMetrics.length; i++) {
      const metric = recentMetrics[i];

      // Get historical data for this query type
      const historical = metrics.filter(
        m => m.query_type === metric.query_type && m.id !== metric.id
      ).slice(0, 20);

      if (historical.length >= 5) {
        const anomalyResult = detectAnomaly(metric, historical);

        if (anomalyResult.hasAnomaly && anomalyResult.anomalyType) {
          anomalies.push({
            metric_id: metric.id,
            anomaly_type: anomalyResult.anomalyType,
            detected_value: anomalyResult.detectedValue,
            expected_value: anomalyResult.expectedValue,
            deviation_percentage: parseFloat(anomalyResult.deviationPercentage.toFixed(2)),
            resolved_at: null,
          });
        }
      }
    }

    // Insert anomalies
    if (anomalies.length > 0) {
      await db.insertInto('anomalies').values(anomalies).execute();
    }

    // Generate AI insights
    const insights = await generateInsights(metrics, anomalies.length);

    // Insert insights
    const insightsToInsert: NewPerformanceInsight[] = insights.map(insight => ({
      insight_type: insight.insightType,
      title: insight.title,
      description: insight.description,
      severity: insight.severity,
      affected_queries: JSON.stringify([]), // Would contain specific query IDs
      recommendation: insight.recommendation,
      is_acknowledged: 0,
    }));

    if (insightsToInsert.length > 0) {
      await db.insertInto('performance_insights').values(insightsToInsert).execute();
    }

    return NextResponse.json({
      success: true,
      anomaliesDetected: anomalies.length,
      insightsGenerated: insights.length,
      insights,
    });
  } catch (error) {
    console.error('Error generating insights:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to generate insights',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Fetch recent insights
    const insights = await db
      .selectFrom('performance_insights')
      .selectAll()
      .orderBy('generated_at', 'desc')
      .limit(20)
      .execute();

    const anomalies = await db
      .selectFrom('anomalies')
      .selectAll()
      .where('resolved_at', 'is', null)
      .orderBy('detected_at', 'desc')
      .limit(50)
      .execute();

    return NextResponse.json({
      insights,
      anomalies,
    });
  } catch (error) {
    console.error('Error fetching insights:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch insights',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

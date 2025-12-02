import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const timeRange = searchParams.get('timeRange') || '24h';
    const queryType = searchParams.get('queryType');
    const status = searchParams.get('status');

    // Calculate time filter
    const now = new Date();
    let hoursAgo = 24;
    if (timeRange === '1h') hoursAgo = 1;
    if (timeRange === '6h') hoursAgo = 6;
    if (timeRange === '12h') hoursAgo = 12;
    if (timeRange === '7d') hoursAgo = 24 * 7;

    const startTime = new Date(now.getTime() - hoursAgo * 60 * 60 * 1000);

    // Build query with filters
    let query = db
      .selectFrom('query_metrics')
      .selectAll()
      .where('timestamp', '>=', startTime)
      .orderBy('timestamp', 'desc')
      .limit(500);

    if (queryType) {
      query = query.where('query_type', '=', queryType);
    }

    if (status) {
      query = query.where('status', '=', status as 'success' | 'failed' | 'timeout');
    }

    const metrics = await query.execute();

    // Calculate summary statistics
    const totalCount = metrics.length;
    const avgExecTime = totalCount > 0
      ? metrics.reduce((sum, m) => sum + Number(m.execution_time_ms), 0) / totalCount
      : 0;
    const maxExecTime = totalCount > 0
      ? Math.max(...metrics.map(m => Number(m.execution_time_ms)))
      : 0;
    const failureRate = totalCount > 0
      ? (metrics.filter(m => m.status === 'failed' || m.status === 'timeout').length / totalCount) * 100
      : 0;

    const avgMemory = totalCount > 0
      ? metrics.reduce((sum, m) => sum + Number(m.memory_mb), 0) / totalCount
      : 0;

    const avgRowsScanned = totalCount > 0
      ? metrics.reduce((sum, m) => sum + Number(m.rows_scanned), 0) / totalCount
      : 0;

    return NextResponse.json({
      metrics,
      summary: {
        total: totalCount,
        avgExecTime: parseFloat(avgExecTime.toFixed(2)),
        maxExecTime: parseFloat(maxExecTime.toFixed(2)),
        failureRate: parseFloat(failureRate.toFixed(2)),
        avgMemory: parseFloat(avgMemory.toFixed(2)),
        avgRowsScanned: Math.floor(avgRowsScanned),
      },
    });
  } catch (error) {
    console.error('Error fetching metrics:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch metrics',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

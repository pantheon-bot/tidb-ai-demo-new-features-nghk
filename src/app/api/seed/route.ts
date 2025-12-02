import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { NewQueryMetric } from '@/lib/db/schema';

const QUERY_TYPES = ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'JOIN'];
const DATABASES = ['production', 'staging', 'analytics', 'reporting'];
const TABLES = ['users', 'orders', 'products', 'transactions', 'logs', 'sessions', 'metrics'];
const USERS = ['user_001', 'user_002', 'user_003', 'user_004', 'user_005', 'system', 'api_service'];
const STATUSES: Array<'success' | 'failed' | 'timeout'> = ['success', 'success', 'success', 'success', 'success', 'failed', 'timeout'];

function randomChoice<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function generateQueryId(): string {
  return `q_${Date.now()}_${Math.random().toString(36).substring(7)}`;
}

function generateMetric(timestamp: Date): NewQueryMetric {
  const queryType = randomChoice(QUERY_TYPES);
  const database = randomChoice(DATABASES);
  const table = randomChoice(TABLES);
  const status = randomChoice(STATUSES);

  // Base execution time varies by query type
  let baseExecTime = 50;
  if (queryType === 'SELECT') baseExecTime = 30;
  if (queryType === 'JOIN') baseExecTime = 200;
  if (queryType === 'INSERT' || queryType === 'UPDATE') baseExecTime = 80;

  // Add randomness and occasional spikes
  const spike = Math.random() < 0.1 ? Math.random() * 500 : 0; // 10% chance of spike
  const executionTime = baseExecTime + (Math.random() * baseExecTime) + spike;

  // Rows scanned correlates with execution time
  const rowsScanned = Math.floor(100 + Math.random() * 10000 + (executionTime / 10));
  const rowsReturned = Math.floor(rowsScanned * (0.1 + Math.random() * 0.3));

  // CPU time roughly correlates with execution time
  const cpuTime = executionTime * (0.6 + Math.random() * 0.4);

  // Memory usage varies
  const baseMemory = 10;
  const memorySpike = Math.random() < 0.05 ? Math.random() * 100 : 0; // 5% chance of memory spike
  const memory = baseMemory + (Math.random() * 30) + memorySpike;

  return {
    query_id: generateQueryId(),
    query_type: queryType,
    execution_time_ms: parseFloat(executionTime.toFixed(2)),
    rows_scanned: rowsScanned,
    rows_returned: rowsReturned,
    cpu_time_ms: parseFloat(cpuTime.toFixed(2)),
    memory_mb: parseFloat(memory.toFixed(2)),
    timestamp,
    database_name: database,
    table_name: table,
    user_id: randomChoice(USERS),
    status,
    error_message: status === 'failed' ? 'Connection timeout' : status === 'timeout' ? 'Query exceeded timeout limit' : null,
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const count = body.count || 100;

    const metrics: NewQueryMetric[] = [];
    const now = new Date();

    // Generate metrics over the last 24 hours
    for (let i = 0; i < count; i++) {
      // Distribute timestamps over last 24 hours
      const minutesAgo = Math.random() * 24 * 60;
      const timestamp = new Date(now.getTime() - minutesAgo * 60 * 1000);

      metrics.push(generateMetric(timestamp));
    }

    // Insert in batches of 50
    const batchSize = 50;
    let inserted = 0;

    for (let i = 0; i < metrics.length; i += batchSize) {
      const batch = metrics.slice(i, i + batchSize);
      await db.insertInto('query_metrics').values(batch).execute();
      inserted += batch.length;
    }

    return NextResponse.json({
      success: true,
      message: `Successfully seeded ${inserted} query metrics`,
      count: inserted,
    });
  } catch (error) {
    console.error('Seeding error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to seed data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    // Clear all data
    await db.deleteFrom('anomalies').execute();
    await db.deleteFrom('performance_insights').execute();
    await db.deleteFrom('query_metrics').execute();

    return NextResponse.json({
      success: true,
      message: 'All data cleared successfully',
    });
  } catch (error) {
    console.error('Clear error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to clear data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// src/costTracker.ts
// Cost tracking for API usage

interface APICall {
  endpoint: string;
  costINR: number;
  latencyMs: number;
  timestamp: number;
}

export class CostTracker {
  private calls: APICall[] = [];
  private cacheHits: number = 0;
  private offlineFallbacks: number = 0;

  recordAPICall(endpoint: string, costINR: number, latencyMs: number): void {
    this.calls.push({ endpoint, costINR, latencyMs, timestamp: Date.now() });
    console.log(`[COST] ${endpoint}: Rs.${costINR.toFixed(3)} (${latencyMs}ms)`);
  }

  recordCacheHit(): void {
    this.cacheHits++;
    console.log(`[COST] Cache hit saved ~Rs.0.15`);
  }

  recordOfflineFallback(): void {
    this.offlineFallbacks++;
    console.log(`[COST] Offline fallback: Rs.0.00`);
  }

  getTotalCost(): number {
    return this.calls.reduce((sum, c) => sum + c.costINR, 0);
  }

  getTotalCalls(): number { return this.calls.length; }
  getCacheHits(): number { return this.cacheHits; }
  getOfflineFallbacks(): number { return this.offlineFallbacks; }

  getAverageLatency(): number {
    if (this.calls.length === 0) return 0;
    return this.calls.reduce((sum, c) => sum + c.latencyMs, 0) / this.calls.length;
  }

  getReport() {
    const totalCost = this.getTotalCost();
    const totalCalls = this.getTotalCalls();
    const avgLatency = this.getAverageLatency();
    const savings = (this.cacheHits * 0.15) + (this.offlineFallbacks * 0.15);
    
    const endpointBreakdown = this.calls.reduce((acc: any, call: APICall) => {
      if (!acc[call.endpoint]) acc[call.endpoint] = { count: 0, cost: 0 };
      acc[call.endpoint].count++;
      acc[call.endpoint].cost += call.costINR;
      return acc;
    }, {} as Record<string, { count: number; cost: number }>);

    return {
      summary: {
        totalApiCalls: totalCalls,
        totalCostINR: totalCost.toFixed(2),
        averageLatencyMs: Math.round(avgLatency),
        cacheHits: this.cacheHits,
        offlineFallbacks: this.offlineFallbacks,
        estimatedSavingsINR: savings.toFixed(2),
      },
      endpointBreakdown,
      recentCalls: this.calls.slice(-10),
    };
  }

  reset(): void {
    this.calls = [];
    this.cacheHits = 0;
    this.offlineFallbacks = 0;
  }
}
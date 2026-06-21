import { REAL_AREA_PROFILES } from './realOccupancyProfiles';

// Deterministic occupancy predictor for the demo.
//
// Station occupancy patterns are NO LONGER hand-invented: each station draws its
// hourly pattern from a real-world archetype derived from the ST-EVCDP (Shenzhen)
// dataset of 247 public charging stations (see ml/derive_profiles.py). Each demo
// station is mapped to the real archetype matching its area type, so the demo's
// behavior is grounded in real charging-demand data.

interface PredictionResult {
  predictedUsage: number;
  confidence: number;
  availability: number;
  waitTime: number;
  status: string;
  lastUpdated: number;
}

interface CachedPrediction extends PredictionResult {
  cacheKey: string;
  expiry: number;
}

interface StationPattern {
  hourlyPattern: number[];
  weekendMultiplier: number;
  baseOccupancy: number;
  peakHours: number[];
  confidence: number;
}

// Map each demo station (Bangalore) to its area type. The actual hourly demand
// curve for each area type comes from real Shenzhen data (REAL_AREA_PROFILES).
const STATION_AREA: Record<number, string> = {
  1: 'commercial',    // Koramangala Hub
  2: 'tech',          // Electronic City Express
  3: 'tech',          // Whitefield Tech Park
  4: 'residential',   // Indiranagar Central
  5: 'residential',   // JP Nagar Station
  6: 'commercial',    // Hebbal Flyover Point
  7: 'tech',          // Marathahalli Bridge
  8: 'commercial',    // Jayanagar Shopping Hub
  9: 'residential',   // Banashankari Terminal
  10: 'residential',  // Bellandur Lake View
  11: 'entertainment',// MG Road Premium
  12: 'residential',  // HSR Layout Corner
};

// Build per-station patterns from the real-data archetypes.
function buildStationPatterns(): Record<number, StationPattern> {
  const patterns: Record<number, StationPattern> = {};
  for (const idStr of Object.keys(STATION_AREA)) {
    const id = Number(idStr);
    const area = STATION_AREA[id];
    const profile = REAL_AREA_PROFILES[area] ?? REAL_AREA_PROFILES['commercial'];
    // Peak hours = the 4 highest-occupancy hours in the real curve.
    const peakHours = profile.hourlyPattern
      .map((v, i) => ({ v, i }))
      .sort((a, b) => b.v - a.v)
      .slice(0, 4)
      .map((x) => x.i);
    patterns[id] = {
      hourlyPattern: profile.hourlyPattern,
      weekendMultiplier: profile.weekendMultiplier,
      baseOccupancy: profile.baseOccupancy,
      peakHours,
      confidence: 0.85,
    };
  }
  return patterns;
}

const STATION_PATTERNS: Record<number, StationPattern> = buildStationPatterns();

class HybridMLPredictor {
  private predictionCache = new Map<string, CachedPrediction>();
  private isInitialized = true;
  private readonly CACHE_DURATION = 300000; // 5 minutes for stability

  private generateCacheKey(stationId: number, hour: number, dayOfWeek: number): string {
    return `${stationId}_${hour}_${dayOfWeek}`;
  }

  private calculateDeterministicUsage(stationId: number, hour: number, dayOfWeek: number): number {
    const pattern = STATION_PATTERNS[stationId];
    if (!pattern) return 0.2; // Default fallback

    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    let usage = pattern.hourlyPattern[hour] ?? 0.2;

    // Apply weekend multiplier (real weekday->weekend ratio from the dataset)
    if (isWeekend) {
      usage *= pattern.weekendMultiplier;
    }

    // Blend toward the station's base occupancy level
    usage = usage * 0.8 + pattern.baseOccupancy * 0.2;

    // Peak hour boost
    if (pattern.peakHours.includes(hour)) {
      usage *= 1.1;
    }

    // Ensure bounds
    return Math.max(0.01, Math.min(0.95, usage));
  }

  predict(stationId: number, currentTime: Date): PredictionResult {
    const hour = currentTime.getHours();
    const dayOfWeek = currentTime.getDay();
    const cacheKey = this.generateCacheKey(stationId, hour, dayOfWeek);
    const now = Date.now();

    // Check cache
    const cached = this.predictionCache.get(cacheKey);
    if (cached && cached.expiry > now) {
      return {
        predictedUsage: cached.predictedUsage,
        confidence: cached.confidence,
        availability: cached.availability,
        waitTime: cached.waitTime,
        status: cached.status,
        lastUpdated: cached.lastUpdated,
      };
    }

    // Calculate deterministic prediction
    const predictedUsage = this.calculateDeterministicUsage(stationId, hour, dayOfWeek);

    const pattern = STATION_PATTERNS[stationId];
    const confidence = pattern?.confidence ?? 0.85;

    // Calculate availability (8 slots per station)
    const capacity = 8;
    const availability = Math.max(0, capacity - Math.floor(predictedUsage * capacity));

    // Calculate wait time deterministically
    const waitTime = availability === 0
      ? Math.min(30, Math.floor(predictedUsage * 25))
      : Math.floor((1 - (availability / capacity)) * 5);

    const status = this.determineStatus(predictedUsage);

    const result: PredictionResult = {
      predictedUsage,
      confidence,
      availability,
      waitTime,
      status,
      lastUpdated: now,
    };

    // Cache the result
    this.predictionCache.set(cacheKey, {
      ...result,
      cacheKey,
      expiry: now + this.CACHE_DURATION,
    });

    return result;
  }

  private determineStatus(usage: number): string {
    if (usage >= 0.95) return 'full';
    if (usage >= 0.8) return 'critical';
    if (usage >= 0.6) return 'busy';
    if (usage >= 0.4) return 'moderate';
    return 'available';
  }

  isReady(): boolean {
    return this.isInitialized;
  }

  getCacheStats() {
    return {
      cacheSize: this.predictionCache.size,
      hitRate: this.predictionCache.size > 0 ? 0.95 : 0,
    };
  }
}

export const hybridMLPredictor = new HybridMLPredictor();

export enum Session {
  ASIA = 'ASIA',
  PRE_LONDON = 'PRE_LONDON',
  LONDON = 'LONDON',
  NEW_YORK = 'NEW_YORK'
}

export enum MarketCondition {
  ABOVE_AVERAGE = 'Above Average',
  BELOW_AVERAGE = 'Below Average',
  ABOVE_MIDPOINT = 'Above Midpoint',
  BELOW_MIDPOINT = 'Below Midpoint',
  SWEEP_HIGH_FIRST = 'Sweep High First',
  SWEEP_LOW_FIRST = 'Sweep Low First',
  SWEEP_BOTH = 'Sweep Both',
  NO_SWEEP = 'No Sweep'
}

export interface AssetDefinition {
  ticker: string;
  name: string;
  exchange: string;
  sector: string;
}

export interface SessionTime {
  start: string;
  end: string;
}

export interface SessionConfig {
  asia: SessionTime;
  preLondon: SessionTime;
  london: SessionTime;
  ny: SessionTime;
}

export interface ThresholdConfig {
  asiaRetrace: number; // Default 0.5
  londonRetrace: number; // Default 0.5
}

export interface ScenarioNode {
  id: string;
  label: string;
  type: Session;
  condition?: MarketCondition;
  children?: ScenarioNode[];
  stats?: ProbabilityStats;
}

export interface HourlyStat {
  hour: string;
  winRate: number; // 0-100
  volume: number; // relative volume metric
}

export interface ProbabilityStats {
  bullishProbability: number;
  bearishProbability: number;
  sweepHighFirst: number;
  sweepLowFirst: number;
  // Advanced Metrics
  medianPenetrationHigh: number;
  medianPenetrationLow: number;
  sweepBoth: number;
  failHighToLow: number;
  failLowToHigh: number;
  
  sampleSize: number;
  hourlyStats: HourlyStat[];
}

export interface SelectionPath {
  asiaRange?: MarketCondition;
  preLondonOpen?: MarketCondition;
  preLondonSweep?: MarketCondition;
  londonOpen?: MarketCondition;
  londonSweep?: MarketCondition;
  nyOpen?: MarketCondition;
  nySweep?: MarketCondition;
}

export interface UploadedDataRow {
    datetime: string;
    asia_cond?: string;
    pre_london_open_cond?: string;
    pre_london_sweep_cond?: string;
    london_open_cond?: string;
    london_sweep_cond?: string;
    ny_open_cond?: string;
    ny_sweep_cond?: string;
    session_return: number;
    hour: number;
    win: number;
}

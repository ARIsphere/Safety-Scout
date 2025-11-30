export interface CrimeTypeBreakdown {
  type: string;
  probability: number;
}

export interface HistoricalDataPoint {
  year: string;
  riskIndex: number;
}

export interface CrimeIndexData {
  riskIndex: number;
  riskLevel: 'Low' | 'Moderate' | 'Elevated' | 'High' | 'Very High';
  summary: string;
  crimeTypeBreakdown: CrimeTypeBreakdown[];
  contributingFactors: string[];
  preventativeTips: string[];
  historicalData: HistoricalDataPoint[];
}

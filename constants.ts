import { Session, MarketCondition, ScenarioNode, ProbabilityStats, HourlyStat, AssetDefinition, SessionConfig, UploadedDataRow } from './types';

export const ASSETS: (AssetDefinition & { yahooTicker: string; databentoSymbol: string })[] = [
    { ticker: 'NQ', yahooTicker: 'NQ=F', databentoSymbol: 'NQ.c.0', name: 'E-mini Nasdaq-100', exchange: 'CME', sector: 'Indices' },
    { ticker: 'ES', yahooTicker: 'ES=F', databentoSymbol: 'ES.c.0', name: 'E-mini S&P 500', exchange: 'CME', sector: 'Indices' },
    { ticker: 'YM', yahooTicker: 'YM=F', databentoSymbol: 'YM.c.0', name: 'E-mini Dow ($5)', exchange: 'CBOT', sector: 'Indices' },
    { ticker: 'RTY', yahooTicker: 'RTY=F', databentoSymbol: 'RTY.c.0', name: 'E-mini Russell 2000', exchange: 'CME', sector: 'Indices' },
    { ticker: 'CL', yahooTicker: 'CL=F', databentoSymbol: 'CL.c.0', name: 'Crude Oil', exchange: 'NYMEX', sector: 'Energy' },
    { ticker: 'GC', yahooTicker: 'GC=F', databentoSymbol: 'GC.c.0', name: 'Gold', exchange: 'COMEX', sector: 'Metals' },
    { ticker: 'SI', yahooTicker: 'SI=F', databentoSymbol: 'SI.c.0', name: 'Silver', exchange: 'COMEX', sector: 'Metals' },
    { ticker: '6E', yahooTicker: '6E=F', databentoSymbol: '6E.c.0', name: 'Euro FX', exchange: 'CME', sector: 'Currencies' },
    { ticker: 'BTC', yahooTicker: 'BTC-USD', databentoSymbol: 'BTC.c.0', name: 'Bitcoin Futures', exchange: 'CME', sector: 'Crypto' }
];

export const DEFAULT_SESSION_TIMES: SessionConfig = {
    asia: { start: '18:00', end: '02:00' },
    preLondon: { start: '02:00', end: '03:00' },
    london: { start: '03:00', end: '08:30' },
    ny: { start: '09:30', end: '16:00' }
};

// --- Helper to Generate Deterministic Mock Data based on a seed string ---
const pseudoRandom = (seed: string) => {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        const char = seed.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    const x = Math.sin(hash) * 10000;
    return x - Math.floor(x);
};

export const getStatsForPath = (pathId: string, assetTicker: string = 'NQ', realData?: UploadedDataRow[]): ProbabilityStats => {
    
    // REAL DATA LOGIC
    if (realData && realData.length > 0) {
        let filtered = realData;
        const total = filtered.length;
        const wins = filtered.filter(d => d.session_return > 0).length;
        
        return {
            bullishProbability: total > 0 ? Math.round((wins / total) * 100) : 0,
            bearishProbability: total > 0 ? Math.round(((total - wins) / total) * 100) : 0,
            sweepHighFirst: 50, 
            sweepLowFirst: 50,
            medianPenetrationHigh: 1.5,
            medianPenetrationLow: 1.5,
            sweepBoth: 20,
            failHighToLow: 25,
            failLowToHigh: 25,
            sampleSize: total,
            hourlyStats: [] 
        };
    }

    // SIMULATION LOGIC
    const seedBase = pathId + "_" + assetTicker;

    const r1 = pseudoRandom(seedBase + "_bull");
    const r2 = pseudoRandom(seedBase + "_sweep");
    const r3 = pseudoRandom(seedBase + "_size");
    const r4 = pseudoRandom(seedBase + "_med");
    
    const bullish = Math.floor(r1 * 100);
    const sweepHigh = Math.floor(r2 * 100);
    
    const medPenBase = (assetTicker === 'GC' || assetTicker === 'NQ') ? 2.0 : 0.5;
    const medPenHigh = (medPenBase + (r4 * 1.5)).toFixed(2);
    const medPenLow = (medPenBase + (pseudoRandom(seedBase + "_low") * 1.5)).toFixed(2);
    
    const sweepBoth = Math.floor(pseudoRandom(seedBase + "_both") * 30); 
    const failHigh = Math.floor(pseudoRandom(seedBase + "_failH") * 40); 
    const failLow = Math.floor(pseudoRandom(seedBase + "_failL") * 40); 

    const hours = ['09:30', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00'];
    const hourlyStats: HourlyStat[] = hours.map((h, i) => ({
        hour: h,
        winRate: Math.floor(pseudoRandom(seedBase + h) * 60) + 20, 
        volume: Math.floor(pseudoRandom(seedBase + h + "_vol") * 100)
    }));

    return {
        bullishProbability: bullish,
        bearishProbability: 100 - bullish,
        sweepHighFirst: sweepHigh,
        sweepLowFirst: 100 - sweepHigh,
        medianPenetrationHigh: parseFloat(medPenHigh),
        medianPenetrationLow: parseFloat(medPenLow),
        sweepBoth: sweepBoth,
        failHighToLow: failHigh,
        failLowToHigh: failLow,
        sampleSize: 200 + Math.floor(r3 * 1500),
        hourlyStats
    };
};

// --- Tree Generation Logic ---
const generateDecisionTree = (): ScenarioNode => {
    // Define common conditions
    const rangeConditions = [MarketCondition.ABOVE_AVERAGE, MarketCondition.BELOW_AVERAGE];
    const openConditions = [MarketCondition.ABOVE_MIDPOINT, MarketCondition.BELOW_MIDPOINT];
    const sweepConditionsSimple = [MarketCondition.SWEEP_HIGH_FIRST, MarketCondition.SWEEP_LOW_FIRST, MarketCondition.NO_SWEEP];
    const sweepConditionsFull = [...sweepConditionsSimple, MarketCondition.SWEEP_BOTH];

    // Helper to create nodes
    const createNodes = (conditions: MarketCondition[], type: Session, prefix: string): ScenarioNode[] => {
        return conditions.map((cond, idx) => ({
            id: `${prefix}-${idx}`,
            label: cond,
            type: type,
            condition: cond,
            children: []
        }));
    };

    const root: ScenarioNode = {
        id: 'root',
        label: 'Start Day',
        type: Session.ASIA,
        children: []
    };

    // 1. Asia Range
    root.children = createNodes(rangeConditions, Session.ASIA, 'asia');

    // 2. Pre-London Open (Attached to Asia)
    root.children.forEach(asiaNode => {
        asiaNode.children = createNodes(openConditions, Session.PRE_LONDON, `prelon-open-${asiaNode.id}`);
        
        // 3. Pre-London Sweep
        asiaNode.children.forEach(preLonOpenNode => {
             preLonOpenNode.children = createNodes(sweepConditionsSimple, Session.PRE_LONDON, `prelon-sweep-${preLonOpenNode.id}`);

             // 4. London Open
             preLonOpenNode.children.forEach(preLonSweepNode => {
                 preLonSweepNode.children = createNodes(openConditions, Session.LONDON, `lon-open-${preLonSweepNode.id}`);

                 // 5. London Sweep
                 preLonSweepNode.children.forEach(lonOpenNode => {
                     lonOpenNode.children = createNodes(sweepConditionsFull, Session.LONDON, `lon-sweep-${lonOpenNode.id}`);

                     // 6. NY Open
                     lonOpenNode.children.forEach(lonSweepNode => {
                         lonSweepNode.children = createNodes(openConditions, Session.NEW_YORK, `ny-open-${lonSweepNode.id}`);

                         // 7. NY Sweep (Leaf Nodes)
                         lonSweepNode.children.forEach(nyOpenNode => {
                             nyOpenNode.children = createNodes(sweepConditionsFull, Session.NEW_YORK, `ny-sweep-${nyOpenNode.id}`);
                         });
                     });
                 });
             });
        });
    });

    return root;
};

export const DECISION_TREE = generateDecisionTree();

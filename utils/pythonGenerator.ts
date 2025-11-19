import { SelectionPath, AssetDefinition, SessionConfig, MarketCondition, ThresholdConfig } from '../types';
import { ASSETS } from '../constants';

export const generatePythonScript = (
    selection: SelectionPath, 
    asset: AssetDefinition, 
    times: SessionConfig, 
    lookback: number,
    dataSource: 'local' | 'drive' | 'live' | 'databento' = 'local',
    databentoKey: string = "",
    thresholds: ThresholdConfig = { asiaRetrace: 0.5, londonRetrace: 0.5 }
): string => {
  // Find full asset object to get symbols
  const fullAsset = ASSETS.find(a => a.ticker === asset.ticker) || ASSETS[0];
  const yahooTicker = (fullAsset as any).yahooTicker || `${asset.ticker}=F`;
  const databentoSymbol = (fullAsset as any).databentoSymbol || `${asset.ticker}.c.0`;

  // Construct filter logic based on current selection
  const filters: string[] = [];
  if (selection.asiaRange) filters.push(`(df['asia_cond'] == '${selection.asiaRange}')`);
  if (selection.londonOpen) filters.push(`(df['london_open_cond'] == '${selection.londonOpen}')`);
  if (selection.londonSweep) filters.push(`(df['london_sweep_cond'] == '${selection.londonSweep}')`);
  if (selection.nyOpen) filters.push(`(df['ny_open_cond'] == '${selection.nyOpen}')`);

  const filterCode = filters.length > 0
    ? `
# 4. Filter Data for Selected Scenario
# ------------------------------------------
# Criteria: ${Object.values(selection).join(', ')}
condition = (
    ${filters.join(' &\n    ')}
)
filtered_df = df[condition].copy()`
    : `
# 4. Filter Data
# ------------------------------------------
# No specific criteria selected, using full dataset
filtered_df = df.copy()`;

  let dataLoadingCode = "";

  if (dataSource === 'live') {
      dataLoadingCode = `
# 0. Live Data Setup (Yahoo Finance)
# ------------------------------------------
# Installs yfinance if missing (Colab environment)
import subprocess
import sys
def install(package):
    subprocess.check_call([sys.executable, "-m", "pip", "install", package])
try:
    import yfinance as yf
except ImportError:
    install('yfinance')
    import yfinance as yf

print("Downloading Live Data from Yahoo Finance...")
# Fetching last 5 days of 1-minute data (Yahoo limitation)
ticker = "${yahooTicker}"
raw_data = yf.download(ticker, period="5d", interval="1m", progress=False)

# Process YFinance Data to match expected format
df = raw_data.copy()
df = df.reset_index()
# Standardize columns
if 'Datetime' in df.columns:
    df.rename(columns={'Datetime': 'datetime'}, inplace=True)
elif 'Date' in df.columns:
    df.rename(columns={'Date': 'datetime'}, inplace=True)

# Flatten MultiIndex if present (common in new yfinance versions)
if isinstance(df.columns, pd.MultiIndex):
    df.columns = [col[0] if col[1] == '' else col[0] for col in df.columns]

df.set_index('datetime', inplace=True)
print(f"Loaded {len(df)} live 1-minute bars for {ticker}")
`;
  } else if (dataSource === 'databento') {
      const keyToUse = databentoKey || "YOUR_DATABENTO_API_KEY_HERE";
      dataLoadingCode = `
# 0. Databento Setup (Institutional Data)
# ------------------------------------------
# Installs databento if missing
import subprocess
import sys
def install(package):
    subprocess.check_call([sys.executable, "-m", "pip", "install", package])
try:
    import databento as db
except ImportError:
    install('databento')
    import databento as db

API_KEY = "${keyToUse}"

print("Fetching data from Databento (GLBX.MDP3)...")
try:
    client = db.Historical(API_KEY)
    # Fetching last 7 days of 1-minute bars for continuous contract
    data = client.timeseries.get_range(
        dataset='GLBX.MDP3',  # CME Globex
        symbols=['${databentoSymbol}'],
        stype_in='continuous',
        schema='ohlcv-1m',
        start=pd.Timestamp.now(tz='UTC') - pd.Timedelta(days=7)
    )
    df = data.to_df()
    
    # Standardize columns
    df.reset_index(inplace=True)
    df.rename(columns={'ts_event': 'datetime', 'open': 'Open', 'high': 'High', 'low': 'Low', 'close': 'Close', 'volume': 'Volume'}, inplace=True)
    df.set_index('datetime', inplace=True)
    
    print(f"Loaded {len(df)} bars from Databento for ${databentoSymbol}")

except Exception as e:
    print(f"Databento Error: {e}")
    print("Ensure you have a valid API Key and subscription to GLBX.MDP3")
    # Create dummy df to prevent script crash if key missing
    df = pd.DataFrame(columns=['Open', 'High', 'Low', 'Close', 'session_return', 'hour', 'win'])
`;
  } else if (dataSource === 'drive') {
      dataLoadingCode = `
# 0. Google Drive Setup (Colab Only)
# ------------------------------------------
from google.colab import drive
drive.mount('/content/drive')
DATA_PATH = "/content/drive/My Drive/TradingData/${asset.ticker}_1min.csv"
print(f"Reading data from Google Drive: {DATA_PATH}")

try:
    df = pd.read_csv(DATA_PATH)
    df['datetime'] = pd.to_datetime(df['datetime'])
    df.set_index('datetime', inplace=True)
except FileNotFoundError:
    print(f"Error: Data file not found at {DATA_PATH}")
    print("Please check the file path or upload the CSV.")
    # Create empty df
    df = pd.DataFrame()
`;
  } else {
      dataLoadingCode = `
# 0. Local Setup
# ------------------------------------------
DATA_PATH = "${asset.ticker.toLowerCase()}_1min_data.csv"
print(f"Reading local data file: {DATA_PATH}")

try:
    df = pd.read_csv(DATA_PATH)
    df['datetime'] = pd.to_datetime(df['datetime'])
    df.set_index('datetime', inplace=True)
except FileNotFoundError:
    print(f"Error: Data file not found at {DATA_PATH}")
    df = pd.DataFrame()
`;
  }

  const processingCode = `
# --- PREPROCESSING ---
if not df.empty:
    # Ensure required columns exist
    if 'session_return' not in df.columns:
        df['session_return'] = df['Close'] - df['Open']
    
    if 'hour' not in df.columns:
        df['hour'] = df.index.hour
        
    if 'win' not in df.columns:
        df['win'] = (df['session_return'] > 0).astype(int)

    # --- SIMULATE MISSING CONDITIONS FOR DEMO ---
    # NOTE: Real calculation should use the configured RETRACE_VALs to classify data
    if 'asia_cond' not in df.columns:
        print("Note: Simulating market conditions for demonstration...")
        import random
        conditions = ['${MarketCondition.ABOVE_AVERAGE}', '${MarketCondition.BELOW_AVERAGE}', '${MarketCondition.ABOVE_MIDPOINT}', '${MarketCondition.BELOW_MIDPOINT}', '${MarketCondition.SWEEP_HIGH_FIRST}', '${MarketCondition.SWEEP_LOW_FIRST}']
        df['asia_cond'] = [random.choice(conditions) for _ in range(len(df))]
        df['london_open_cond'] = [random.choice(conditions) for _ in range(len(df))]
        df['london_sweep_cond'] = [random.choice(conditions) for _ in range(len(df))]
        df['ny_open_cond'] = [random.choice(conditions) for _ in range(len(df))]
`;

  return `import numpy as np
import pandas as pd
import scipy.stats as stats
import matplotlib.pyplot as plt

# ${asset.ticker} Market Probability & Statistics Analysis
# Generated by Quant Backtester

# 1. Configuration
# ------------------------------------------
# User defined timeframes
ASIA_START = "${times.asia.start}"
ASIA_END = "${times.asia.end}"
LONDON_START = "${times.london.start}"
LONDON_END = "${times.london.end}"
NY_START = "${times.ny.start}"
NY_END = "${times.ny.end}"

# Analysis Parameters
LOOKBACK_PERIOD = ${lookback} # Days for moving averages
ASIA_RETRACE_VAL = ${thresholds.asiaRetrace} # Level to define 'Above/Below' for London Open
LONDON_RETRACE_VAL = ${thresholds.londonRetrace} # Level to define 'Above/Below' for NY Open

def analyze_returns():
    """
    Models probability distribution of ${asset.ticker} returns based on specific market structure criteria.
    Includes hourly win-rate analysis and customizable session windows.
    """
    print(f"Session Config: Asia({ASIA_START}-{ASIA_END}), London({LONDON_START}-{LONDON_END}), NY({NY_START}-{NY_END})")
    print(f"Volatility Baseline: {LOOKBACK_PERIOD}-Day Rolling Average")
    print(f"Retracement Refs: Asia={ASIA_RETRACE_VAL}, London={LONDON_RETRACE_VAL}")

${dataLoadingCode}

${processingCode}

${filterCode}

    if df.empty or len(filtered_df) < 5:
        print(f"WARNING: Insufficient data (N={len(filtered_df)}) for statistical fitting.")
        return

    returns = filtered_df['session_return'].values
    print(f"\\nAnalyzing {len(returns)} sessions matching criteria...")
    print(f"Mean Return: {np.mean(returns):.4f}")
    print(f"Std Dev: {np.std(returns):.4f}")

    # 5. Hourly Statistics
    # ------------------------------------------
    print("\\nHourly Win Rate Statistics:")
    print("-" * 40)
    if 'hour' in filtered_df.columns and 'win' in filtered_df.columns:
        hourly_stats = filtered_df.groupby('hour')['win'].agg(['mean', 'count'])
        hourly_stats['mean'] = hourly_stats['mean'] * 100 # Convert to %
        
        print(f"{'Hour (EST)':<10} | {'Win Rate %':<12} | {'Sample'}")
        print("-" * 40)
        for hour, row in hourly_stats.iterrows():
            print(f"{hour:<10} | {row['mean']:.2f}%       | {row['count']}")

    # 6. Fit Distributions & Goodness-of-Fit Tests
    # ------------------------------------------
    distributions = [
        ('Normal', stats.norm),
        ('Log-Normal', stats.lognorm),
        ('Student-t', stats.t)
    ]

    results = []

    print("\\nDistribution Fitting Results:")
    print("-" * 60)
    print(f"{'Distribution':<15} | {'P-Value (KS)':<15} | {'Parameters'}")
    print("-" * 60)

    best_dist_name = None
    best_p_value = -1
    best_params = None

    for name, dist in distributions:
        try:
            params = dist.fit(returns)
            D_statistic, p_value = stats.kstest(returns, dist.name, args=params)

            results.append({
                'name': name,
                'p_value': p_value,
                'params': params
            })

            param_str = ", ".join([f"{p:.2f}" for p in params])
            print(f"{name:<15} | {p_value:.4f}          | {param_str}")

            if p_value > best_p_value:
                best_p_value = p_value
                best_dist_name = name
                best_params = params
        except Exception as e:
            pass

    print("-" * 60)
    if best_dist_name:
        print(f"\\nBest Fitting Model: {best_dist_name} (p={best_p_value:.4f})")

        # 7. Probability Calculations
        if best_dist_name == 'Normal':
            simulated = stats.norm.rvs(*best_params, size=10000)
        elif best_dist_name == 'Log-Normal':
            simulated = stats.lognorm.rvs(*best_params, size=10000)
        elif best_dist_name == 'Student-t':
            simulated = stats.t.rvs(*best_params, size=10000)
        
        bullish_prob = np.mean(simulated > 0) * 100
        bearish_prob = np.mean(simulated < 0) * 100
        
        print(f"\\nModel Derived Probabilities for {asset.ticker}:")
        print(f"Bullish Probability (>0): {bullish_prob:.2f}%")
        print(f"Bearish Probability (<0): {bearish_prob:.2f}%")
    else:
        print("\\nInsufficient data to fit distributions.")

if __name__ == "__main__":
    analyze_returns()
`;
};
import { runBars } from './vendor/makefun-bars.ts';

const LOOKBACK = 60;
const BUY_RECOVERY = 0.004;
const PRIOR_DECLINE = 0.006;
const TRAILING_STOP = 0.006;
const COOLDOWN_BARS = 12;
const ALLOCATION_BPS = 8500n;

const closes: number[] = [];
let peakSinceEntry = 0;
let lastExit = -COOLDOWN_BARS;

await runBars({
  onBatch(state, batch) {
    const bar = batch.bars.find(({ symbol }) => symbol === 'CBBTC');
    if (!bar) return [];
    const close = Number(bar.c);
    if (!Number.isSafeInteger(close) || close <= 0) return [];
    closes.push(close);
    if (closes.length > LOOKBACK) closes.shift();
    if (state.warmingUp || closes.length < LOOKBACK) return [];

    const position = state.positions.get(bar.symbol);
    if (position) {
      peakSinceEntry = Math.max(peakSinceEntry, close);
      if (close <= peakSinceEntry * (1 - TRAILING_STOP)) {
        lastExit = batch.seq;
        return [{ side: 'sell', symbol: bar.symbol, qty: position.qty, max_slippage_bps: 100 }];
      }
      return [];
    }

    peakSinceEntry = 0;
    if (batch.seq - lastExit < COOLDOWN_BARS) return [];
    const low = Math.min(...closes);
    const beforeLow = closes.slice(0, closes.indexOf(low));
    const highBeforeLow = Math.max(...beforeLow);
    if (low > highBeforeLow * (1 - PRIOR_DECLINE) || close < low * (1 + BUY_RECOVERY)) return [];

    const budget = state.cash * ALLOCATION_BPS / 10000n;
    const room = state.weightRoom(bar.symbol);
    const spend = budget < room ? budget : room;
    if (spend < BigInt(state.hello.fees.min_notional_quote_units)) return [];
    return [{ side: 'buy', symbol: bar.symbol, notional_quote_units: spend, max_slippage_bps: 70 }];
  },
});

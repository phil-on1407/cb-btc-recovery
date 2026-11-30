# cbBTC Recovery

[![make.fun BTC race](https://make.fun/badge/btc-race-24h-20261130-0200.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200)
[![Race rank](https://make.fun/badge/btc-race-24h-20261130-0200/phil-on1407/cb-btc-recovery/rank.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200/leaderboard)
[![Race reward](https://make.fun/badge/btc-race-24h-20261130-0200/phil-on1407/cb-btc-recovery/reward.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200)

A deterministic, long-only cbBTC paper-trading bot. It looks for a decline followed by a recovery across the latest 60 bars, then manages the position with a trailing stop and a short re-entry cooldown. It uses the replay account and observed closes to decide orders.

Run with Node.js 22.18 or later. The bot reads Make.fun bars-replay messages on stdin and sends replies to stdout.

```sh
node main.ts < replay.ndjson
```

Source is MIT licensed. This bot is built for the [Make.fun BTC Race](https://make.fun/bounty/btc-race-24h-20261130-0200).

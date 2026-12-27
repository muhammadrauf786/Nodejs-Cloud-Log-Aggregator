# Node.js Cloud Log Aggregator: TCP Log Buffer Sketch

Node.js sketch for receiving service log lines over TCP, parsing a custom format, buffering errors in memory, and summarising them with a model or mock.

Full write-up: https://muhammadrauf.com/nodejs-cloud-log-aggregator-tcp-syslog/

## Honest scope, read first

Checked on 2026-12-27 by static trace and syntax check. Entry point, TCP server, and AI analyzer contain escaped template literals and cannot load as committed. Only the parser and test script parse cleanly. There is no lockfile or declared Node engine. Dependencies, server, model, Slack, and tests were not run.

This is not a Datadog replacement. There is no durable store, search, retention, authentication, TLS, dashboard, or alert rule engine. Restart loses every log. The parser understands one custom timestamp level service format, not RFC 5424 syslog or JSON logs, and fallback records lose severity and event time. Buffers are capped, which prevents unbounded array growth, but oldest records drop silently with no counter, disk spill, or sender backpressure. Per connection text without a newline is unbounded.

Ingestion is open to anyone who can reach the TCP port, raw errors are exported over HTTP without authentication or redaction, and up to 500 error strings go to an external model without scrubbing. Without a model key the analyzer returns a fixed invented auth service finding with no mock label. Analysis clears the error buffer, including errors that arrived during the call.

## What exists

- TCP listener sketch on port 5140
- Custom log line parser with UNKNOWN fallback
- Capped memory buffers, 10000 general and 1000 errors
- Health and raw errors HTTP endpoints sketch
- Ten minute model or mock error summary with optional Slack webhook

## Installation

```bash
git clone https://github.com/muhammadrauf786/Nodejs-Cloud-Log-Aggregator.git
cd Nodejs-Cloud-Log-Aggregator
npm install
npm start
```

The documented start command will fail until module syntax, test assertions, and lockfile are repaired. Do not expose this listener or errors endpoint beyond a local synthetic test.

## Safer build order

1. Repair syntax, add lockfile and Node engine, make tests assert ingestion, parsing, caps, and clearing.
2. Emit structured JSON logs, or use Fluent Bit, Vector, or OpenTelemetry Collector for collection.
3. Authenticate senders, terminate TLS, enforce quotas and maximum line length.
4. Disk buffer with explicit drop policy and dropped record metrics.
5. Searchable retained store, redaction before storage, access control and audit.
6. Measured error rates and baselines for alerting, model summary only after numbers exist, mock states labelled.

## Testing

Needed coverage: clean startup, RFC 5424 and JSON parsing, multiline records, cap behaviour with drop counters, oversized line rejection, forged source rejection, redaction, analysis clearing only analysed errors, mock labelling.

## Limitations

- Entry point, TCP server, and analyzer cannot load; no lockfile
- No durable store, search, retention, authentication, TLS, or dashboard
- Custom parser only, fallback loses severity and event time
- Silent oldest drops, unbounded per connection string, volatile memory
- Open ingestion, raw error export, unredacted model input, invented mock alert

## Contributing

See CONTRIBUTING.md. Synthetic logs only.

## License

MIT License. See the `LICENSE` file for details. Copyright holder Muhammad Rauf as stated in that file.

Maintainer: Muhammad Rauf. Related AI automation work: https://muhammadrauf.com/ai-solutions/

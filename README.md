# Node.js Cloud Log Aggregator

A high-performance infrastructure logging agent. This acts as a lightweight Datadog alternative by running a highly optimized UDP/TCP listener in Node.js to receive syslogs from microservices. It buffers logs in memory (with strict limits to prevent OOM errors) and uses AI to scan for anomalies.

## Features
- **High-Throughput Ingestion:** Leverages Node.js core `net` module for non-blocking TCP log ingestion.
- **Backpressure Protection:** Uses a circular buffer to drop oldest logs if the ingest queue exceeds safe thresholds (preventing memory leaks).
- **Log Parsing:** Extracts standard syslog formats into structured JSON objects.
- **AI Anomaly Detection:** Periodically scans the `ERROR` log buffer, summarizes root causes using an LLM, and dispatches webhook alerts (e.g. to Slack).

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env`:
   ```
   OPENAI_API_KEY=your_openai_api_key
   SLACK_WEBHOOK_URL=your_webhook_url
   ```
3. Run the aggregator:
   ```bash
   npm start
   ```

**Author:** Muhammad Rauf

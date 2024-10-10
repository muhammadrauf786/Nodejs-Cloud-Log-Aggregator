# Product Requirements Document (PRD)

**Project Title:** Node.js Cloud Log Aggregator
**Category:** Full Stack Cloud & DevOps
**Target Audience:** DevOps Engineers, System Administrators.

## 1. Executive Summary & Objective
A lightweight Datadog alternative. The "Node.js Cloud Log Aggregator" receives syslogs from multiple microservices via a fast UDP/TCP server. It buffers the logs in memory, batches them, and writes them to a time-series database. An LLM integration periodically scans the logs to surface anomalies (e.g., "Warning: Authentication failures spiked by 400% in the last 10 minutes").

## 2. Core Features & Capabilities
- **High-Throughput Ingestion:** A pure Node.js `dgram` (UDP) or `net` (TCP) server designed to accept thousands of log lines per second without blocking the Event Loop.
- **Log Parsing:** Uses regex to parse raw syslog strings into structured JSON (Timestamp, Level, Service, Message).
- **AI Anomaly Detection:** A cron job fetches the last 500 `ERROR` logs and asks the LLM to summarize the root cause, outputting a Slack webhook alert.

## 3. Technical Specifications & Architecture
- **Language:** Node.js (JavaScript).
- **Paradigm:** Network Programming & Logging Infrastructure.
- **Dependencies:** `express`, `openai`, `axios` (for webhooks).

### 3.1 Required Directory Structure
```text
Nodejs_Cloud_Log_Aggregator/
├── Nodejs_Cloud_Log_Aggregator_PRD.md
├── README.md
├── package.json
├── .gitignore
├── LICENSE
├── src/
│   ├── index.js
│   ├── tcp_server.js
│   ├── log_parser.js
│   └── ai_analyzer.js
└── tests/
    └── server.test.js
```

## 4. Organic Git & Anti-Bot Strategy
- **README Style:** "Infrastructure / Backend Tooling" style.
- **Commit Strategy (Backdating Script):**
  - **Commit 1:** Message: `Setup Cloud Log Aggregator repo`.
  - **Commit 2:** Message: `Implement high-throughput UDP/TCP listener in Node.js`.
  - **Commit 3:** Message: `Add LLM anomaly detection cron and Slack webhook integration`.

## 5. Security & Edge Cases
- **Memory Leaks:** If the backend database (or file system) is writing slower than the network is receiving logs, the in-memory array will grow infinitely and crash Node.js (OOM). The ingest server MUST implement "Backpressure" or a strict circular buffer (dropping oldest logs) if the queue exceeds a certain threshold (e.g., 10,000 items).

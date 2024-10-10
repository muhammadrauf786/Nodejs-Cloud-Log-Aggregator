const net = require('net');
const { parseLogLine } = require('./log_parser');

const TCP_PORT = process.env.TCP_PORT || 5140;
const MAX_BUFFER_SIZE = 10000; // Protect against OOM

let logBuffer = [];
let errorBuffer = [];

function startTcpServer() {
    const server = net.createServer((socket) => {
        let rawData = '';

        socket.on('data', (chunk) => {
            rawData += chunk.toString();
            
            // Assuming logs are newline separated
            const lines = rawData.split('\\n');
            // Keep the last incomplete line in rawData
            rawData = lines.pop();

            for (const line of lines) {
                if (!line.trim()) continue;
                
                const parsed = parseLogLine(line);
                
                // Backpressure / Circular Buffer Implementation
                if (logBuffer.length >= MAX_BUFFER_SIZE) {
                    logBuffer.shift(); // Drop oldest
                }
                logBuffer.push(parsed);

                if (parsed.level === 'ERROR' || parsed.level === 'CRITICAL') {
                    if (errorBuffer.length >= 1000) {
                        errorBuffer.shift();
                    }
                    errorBuffer.push(parsed);
                }
            }
        });

        socket.on('error', (err) => {
            console.error('[TCP] Socket error:', err.message);
        });
    });

    server.listen(TCP_PORT, () => {
        console.log(\`[TCP] Log Aggregator listening for syslogs on port \${TCP_PORT}\`);
    });
}

function getLogs() {
    return logBuffer;
}

function getErrorLogs() {
    return errorBuffer;
}

function clearErrorLogs() {
    errorBuffer = [];
}

module.exports = {
    startTcpServer,
    getLogs,
    getErrorLogs,
    clearErrorLogs
};

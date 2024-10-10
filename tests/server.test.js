const net = require('net');

async function testTcpServer() {
    console.log("Simulating TCP Log Ingestion...");

    const client = new net.Socket();
    
    client.connect(5140, '127.0.0.1', () => {
        console.log('Connected to aggregator server');
        
        const testLogs = [
            "2023-11-01T10:00:00Z [INFO] payment-service - Startup complete\\n",
            "2023-11-01T10:00:01Z [ERROR] auth-service - Failed to connect to Redis\\n",
            "2023-11-01T10:00:02Z [ERROR] auth-service - Failed to connect to Redis\\n",
            "2023-11-01T10:00:03Z [ERROR] auth-service - Failed to connect to Redis\\n",
            "2023-11-01T10:00:04Z [WARN] user-service - Rate limit exceeded for IP 192.168.1.1\\n"
        ];

        // Send logs rapidly
        testLogs.forEach(log => client.write(log));
        
        console.log("Logs sent. Closing connection.");
        client.destroy(); // kill client after server's response
    });

    client.on('error', (err) => {
        console.error("Test failed. Ensure server is running on port 5140.");
    });
}

testTcpServer();

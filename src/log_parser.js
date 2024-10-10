/**
 * Basic regex to parse standard syslog lines.
 * Example format: "2023-10-25T14:32:01Z [ERROR] auth-service - User login failed"
 */
function parseLogLine(rawLine) {
    const regex = /^(\\S+)\\s+\\[(INFO|WARN|ERROR|CRITICAL|DEBUG)\\]\\s+(\\S+)\\s+-\\s+(.*)$/i;
    const match = rawLine.match(regex);

    if (match) {
        return {
            timestamp: match[1],
            level: match[2].toUpperCase(),
            service: match[3],
            message: match[4],
            raw: rawLine
        };
    }

    // Fallback if regex fails
    return {
        timestamp: new Date().toISOString(),
        level: 'UNKNOWN',
        service: 'unknown',
        message: rawLine,
        raw: rawLine
    };
}

module.exports = {
    parseLogLine
};

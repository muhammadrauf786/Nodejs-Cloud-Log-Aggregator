const OpenAI = require('openai');
const axios = require('axios');
const { getErrorLogs, clearErrorLogs } = require('./tcp_server');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'mock',
});

const SLACK_WEBHOOK = process.env.SLACK_WEBHOOK_URL || null;

async function analyzeErrors() {
    const errors = getErrorLogs();
    
    if (errors.length === 0) {
        console.log("[AI] No errors to analyze.");
        return { status: 'no_errors' };
    }

    // Take max 500 errors to avoid token limits
    const recentErrors = errors.slice(-500);
    const errorStrings = recentErrors.map(e => \`\${e.timestamp} [\${e.service}] \${e.message}\`).join("\\n");

    console.log(\`[AI] Analyzing \${recentErrors.length} recent errors...\`);

    let summary = "";

    if (process.env.OPENAI_API_KEY === 'mock' || !process.env.OPENAI_API_KEY) {
        summary = "Mock AI Analysis: Anomaly detected in 'auth-service'. Database connection timeout observed 45 times in the last 10 minutes. Suggest scaling DB instances.";
    } else {
        try {
            const systemPrompt = \`You are a Senior Site Reliability Engineer. 
            Review the following error logs from our microservices.
            Identify patterns, spikes, or root causes.
            Output a concise, 2-3 sentence summary of the anomaly and a suggested fix.\`;

            const response = await openai.chat.completions.create({
                model: 'gpt-3.5-turbo',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: errorStrings }
                ],
                temperature: 0.2,
            });

            summary = response.choices[0].message.content.trim();
        } catch (error) {
            console.error("[AI] Error calling OpenAI:", error.message);
            throw error;
        }
    }

    console.log("[AI] Analysis Result:", summary);

    // Dispatch Webhook
    if (SLACK_WEBHOOK) {
        try {
            await axios.post(SLACK_WEBHOOK, {
                text: \`🚨 *AI Anomaly Alert* 🚨\\n\\n\${summary}\\n\\n_Analyzed \${recentErrors.length} errors._\`
            });
            console.log("[AI] Slack alert sent.");
        } catch (e) {
            console.error("[AI] Failed to send Slack alert:", e.message);
        }
    }

    // Clear processed errors to prevent double-alerting on the same events
    clearErrorLogs();

    return { summary, errorsAnalyzed: recentErrors.length };
}

module.exports = {
    analyzeErrors
};

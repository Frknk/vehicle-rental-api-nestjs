export async function sendSlackNotification(message: string, context?: Record<string, any>) {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!webhookUrl) {
    return;
  }

  const payload = {
    text: `🚨 *[CRITICAL ERROR]* ${message}`,
    attachments: context
      ? [
          {
            color: '#FF0000',
            fields: Object.entries(context).map(([key, value]) => ({
              title: key,
              value: typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value),
              short: false,
            })),
          },
        ]
      : undefined,
  };

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error(`Failed to send notification to Slack. Status: ${response.status}`);
    }
  } catch (err) {
    console.error('Error sending Slack notification:', err);
  }
}

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { ProxyApiClient } from '../clients/proxy-api-client';

const formatBytes = (bytes: number): string => {
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(2)} GB`;
  if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(2)} MB`;
  if (bytes >= 1e3) return `${(bytes / 1e3).toFixed(2)} KB`;
  return `${bytes} B`;
};

export class GetSubscriptionsTool {
  static register = ({ server, proxyClient }: { server: McpServer; proxyClient: ProxyApiClient }) => {
    server.tool(
      'get_subscriptions',
      'Get subscription information for your Decodo account, including plan type, traffic limits, and usage.',
      {},
      async () => {
        const subscriptions = await proxyClient.getSubscriptions();

        if (!subscriptions || (Array.isArray(subscriptions) && subscriptions.length === 0)) {
          return {
            content: [{ type: 'text', text: 'No subscriptions found.' }],
          };
        }

        if (Array.isArray(subscriptions)) {
          const formatted = subscriptions.map(sub => {
            const lines: string[] = [];
            for (const [key, value] of Object.entries(sub)) {
              if (value === null || value === undefined) continue;
              // Format byte values for known traffic fields
              if (typeof value === 'number' && (key.includes('traffic') || key.includes('bytes'))) {
                lines.push(`- **${key}:** ${formatBytes(value)}`);
              } else {
                lines.push(`- **${key}:** ${value}`);
              }
            }
            return lines.join('\n');
          });

          return {
            content: [{ type: 'text', text: `**Subscriptions:**\n\n${formatted.join('\n\n---\n\n')}` }],
          };
        }

        return {
          content: [{ type: 'text', text: `Subscription data:\n\`\`\`json\n${JSON.stringify(subscriptions, null, 2)}\n\`\`\`` }],
        };
      }
    );
  };
}

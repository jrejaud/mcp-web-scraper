import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { ProxyApiClient } from '../clients/proxy-api-client';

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

        const formatBytes = (bytes: number): string => {
          if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(2)} GB`;
          if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(2)} MB`;
          if (bytes >= 1e3) return `${(bytes / 1e3).toFixed(2)} KB`;
          return `${bytes} B`;
        };

        if (Array.isArray(subscriptions)) {
          const formatted = subscriptions.map(sub => {
            const lines = [
              `**${sub.service_type || sub.plan_type || 'Subscription'}** (ID: ${sub.id})`,
              `- Status: ${sub.status}`,
            ];
            if (sub.traffic_limit) lines.push(`- Traffic Limit: ${formatBytes(sub.traffic_limit)}`);
            if (sub.traffic_used !== undefined) lines.push(`- Traffic Used: ${formatBytes(sub.traffic_used)}`);
            if (sub.valid_from) lines.push(`- Valid From: ${sub.valid_from}`);
            if (sub.valid_to) lines.push(`- Valid To: ${sub.valid_to}`);
            return lines.join('\n');
          });

          return {
            content: [{ type: 'text', text: formatted.join('\n\n') }],
          };
        }

        return {
          content: [{ type: 'text', text: `Subscription data:\n\`\`\`json\n${JSON.stringify(subscriptions, null, 2)}\n\`\`\`` }],
        };
      }
    );
  };
}

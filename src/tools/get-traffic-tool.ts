import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { ProxyApiClient } from '../clients/proxy-api-client';

export class GetTrafficTool {
  static register = ({ server, proxyClient }: { server: McpServer; proxyClient: ProxyApiClient }) => {
    server.tool(
      'get_traffic',
      'Get traffic usage statistics for your Decodo proxy account. Returns download, upload, total traffic, and request counts grouped by time period.',
      {
        proxyType: z.string().describe('Proxy type, e.g. "residential_proxies", "datacenter_proxies", "shared_proxies"'),
        startDate: z.string().describe('Start date in Y-m-d H:i:s format, e.g. "2026-03-01 00:00:00"'),
        endDate: z.string().describe('End date in Y-m-d H:i:s format, e.g. "2026-03-11 23:59:59"'),
        groupBy: z.string().describe('Group results by time period: "day", "hour", or "month"'),
      },
      async ({ proxyType, startDate, endDate, groupBy }) => {
        const entries = await proxyClient.getTraffic({ proxyType, startDate, endDate, groupBy });

        if (!entries || (Array.isArray(entries) && entries.length === 0)) {
          return {
            content: [{ type: 'text', text: 'No traffic data found for the specified period.' }],
          };
        }

        const formatBytes = (bytes: number): string => {
          if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(2)} GB`;
          if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(2)} MB`;
          if (bytes >= 1e3) return `${(bytes / 1e3).toFixed(2)} KB`;
          return `${bytes} B`;
        };

        if (Array.isArray(entries)) {
          const totalTraffic = entries.reduce((sum, e) => sum + (e.traffic_usage || 0), 0);
          const totalDownload = entries.reduce((sum, e) => sum + (e.download || 0), 0);
          const totalUpload = entries.reduce((sum, e) => sum + (e.upload || 0), 0);
          const totalRequests = entries.reduce((sum, e) => sum + (e.requests || 0), 0);

          const summary = [
            `**Traffic Usage Summary** (${startDate} to ${endDate})`,
            `- **Total Traffic:** ${formatBytes(totalTraffic)}`,
            `- **Download:** ${formatBytes(totalDownload)}`,
            `- **Upload:** ${formatBytes(totalUpload)}`,
            `- **Total Requests:** ${totalRequests.toLocaleString()}`,
            '',
            '**Breakdown:**',
          ];

          const breakdown = entries.map(e =>
            `- ${e.date}: ${formatBytes(e.traffic_usage || 0)} (↓${formatBytes(e.download || 0)} ↑${formatBytes(e.upload || 0)}, ${(e.requests || 0).toLocaleString()} reqs)`
          );

          return {
            content: [{ type: 'text', text: [...summary, ...breakdown].join('\n') }],
          };
        }

        return {
          content: [{ type: 'text', text: `Traffic data:\n\`\`\`json\n${JSON.stringify(entries, null, 2)}\n\`\`\`` }],
        };
      }
    );
  };
}

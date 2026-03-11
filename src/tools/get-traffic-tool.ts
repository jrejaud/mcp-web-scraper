import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { ProxyApiClient } from '../clients/proxy-api-client';

const formatBytes = (bytes: number): string => {
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(2)} GB`;
  if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(2)} MB`;
  if (bytes >= 1e3) return `${(bytes / 1e3).toFixed(2)} KB`;
  return `${bytes} B`;
};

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
        const response = await proxyClient.getTraffic({ proxyType, startDate, endDate, groupBy });

        // Handle the actual API response shape: { metadata: { totals: {...} }, data: [...] }
        const res = response as any;
        const metadata = res?.metadata;
        const data = res?.data;

        if (!data || (Array.isArray(data) && data.length === 0)) {
          return {
            content: [{ type: 'text', text: 'No traffic data found for the specified period.' }],
          };
        }

        const totals = metadata?.totals;
        const summary = [
          `**Traffic Usage Summary** (${startDate} to ${endDate})`,
          `- **Total Traffic:** ${formatBytes(totals?.total_rx_tx || 0)}`,
          `- **Download:** ${formatBytes(totals?.total_rx || 0)}`,
          `- **Upload:** ${formatBytes(totals?.total_tx || 0)}`,
          `- **Total Requests:** ${(totals?.requests || 0).toLocaleString()}`,
          '',
          '**Breakdown:**',
        ];

        const breakdown = (data as any[]).map(e =>
          `- ${e.key}: ${formatBytes(e.rx_tx_bytes || 0)} (↓${formatBytes(e.rx_bytes || 0)} ↑${formatBytes(e.tx_bytes || 0)}, ${(e.requests || 0).toLocaleString()} reqs)`
        );

        return {
          content: [{ type: 'text', text: [...summary, ...breakdown].join('\n') }],
        };
      }
    );
  };
}

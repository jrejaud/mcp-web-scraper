import axios from 'axios';

export type WhitelistedIp = {
  id: number;
  ip: string;
  enabled: boolean;
  created_at: string;
};

export type TrafficQuery = {
  proxyType: string;
  startDate: string;
  endDate: string;
  groupBy: string;
};

export type TrafficEntry = {
  date: string;
  traffic_usage: number;
  download: number;
  upload: number;
  requests: number;
};

export type Subscription = {
  id: number;
  plan_type: string;
  service_type: string;
  status: string;
  traffic_limit: number;
  traffic_used: number;
  valid_from: string;
  valid_to: string;
  [key: string]: unknown;
};

export class ProxyApiClient {
  private apiKey: string;
  private baseUrl = 'https://api.decodo.com/v2';
  private apiBaseUrl = 'https://api.decodo.com';

  constructor({ apiKey }: { apiKey: string }) {
    this.apiKey = apiKey;
  }

  private get headers() {
    return {
      Authorization: this.apiKey,
      'Content-Type': 'application/json',
    };
  }

  listWhitelistedIps = async (): Promise<WhitelistedIp[]> => {
    const res = await axios.get<WhitelistedIp[]>(`${this.baseUrl}/whitelisted-ips`, {
      headers: this.headers,
    });
    return res.data;
  };

  addWhitelistedIps = async (ips: string[]): Promise<void> => {
    await axios.post(
      `${this.baseUrl}/whitelisted-ips`,
      { IPAddressList: ips },
      { headers: this.headers }
    );
  };

  removeWhitelistedIp = async (id: number): Promise<void> => {
    await axios.delete(`${this.baseUrl}/whitelisted-ips/${id}`, {
      headers: this.headers,
    });
  };

  getTraffic = async (query: TrafficQuery): Promise<TrafficEntry[]> => {
    const res = await axios.post<TrafficEntry[]>(
      `${this.apiBaseUrl}/api/v2/statistics/traffic`,
      query,
      { headers: this.headers }
    );
    return res.data;
  };

  getSubscriptions = async (): Promise<Subscription[]> => {
    const res = await axios.get<Subscription[]>(`${this.baseUrl}/subscriptions`, {
      headers: this.headers,
    });
    return res.data;
  };
}

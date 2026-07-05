import axios, { AxiosInstance } from 'axios';
import CircuitBreaker from 'opossum';

export interface HttpClientOptions {
  circuitBreaker?: {
    errorThresholdPercentage: number; // % failures to open circuit
    resetTimeout: number;             // ms before trying again
    volumeThreshold: number;          // min requests before circuit can open
  };
}

export interface HttpClient {
  get<T>(path: string): Promise<T>;
  post<T>(path: string, body: unknown): Promise<T>;
  put<T>(path: string, body: unknown): Promise<T>;
  delete<T>(path: string): Promise<T>;
}

export function createHttpClient(baseURL: string, options: HttpClientOptions = {}): HttpClient {
  const instance: AxiosInstance = axios.create({ baseURL });

  const cbOptions = {
    errorThresholdPercentage: options.circuitBreaker?.errorThresholdPercentage ?? 50,
    resetTimeout: options.circuitBreaker?.resetTimeout ?? 10000,
    volumeThreshold: options.circuitBreaker?.volumeThreshold ?? 5,
    timeout: 5000,
  };

  // Each call gets its own breaker wrapping the actual axios fn.
  // The breaker tracks failures and opens the circuit when threshold is exceeded.
  function withBreaker<T>(fn: () => Promise<T>): Promise<T> {
    const breaker = new CircuitBreaker(fn, cbOptions);
    return breaker.fire();
  }

  return {
    get: <T>(path: string) =>
      withBreaker(() => instance.get<T>(path).then(r => r.data)),
    post: <T>(path: string, body: unknown) =>
      withBreaker(() => instance.post<T>(path, body).then(r => r.data)),
    put: <T>(path: string, body: unknown) =>
      withBreaker(() => instance.put<T>(path, body).then(r => r.data)),
    delete: <T>(path: string) =>
      withBreaker(() => instance.delete<T>(path).then(r => r.data)),
  };
}

export interface HttpRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
}

export interface HttpClient {
  request<ResponseType>(Path: string, Options?: HttpRequestOptions): Promise<ResponseType>;
}

export class FetchHttpClient implements HttpClient {
  async request<ResponseType>(Path: string, Options: HttpRequestOptions = {}): Promise<ResponseType> {
    const RequestHeaders = new Headers({ Accept: 'application/json' });
    const RequestInit: RequestInit = {
      method: Options.method ?? 'GET',
      headers: RequestHeaders,
      signal: Options.signal,
    };

    if (Options.body !== undefined) {
      RequestHeaders.set('Content-Type', 'application/json');
      RequestInit.body = JSON.stringify(Options.body);
    }

    let Response: Response;
    try {
      Response = await fetch(Path, RequestInit);
    } catch (RequestError) {
      if (RequestError instanceof DOMException && RequestError.name === 'AbortError') {
        throw RequestError;
      }
      throw new Error('Tidak dapat terhubung ke Article Service. Periksa API dan konfigurasi proxy.');
    }

    const ResponseText = await Response.text();
    const ResponseBody = ResponseText ? this.parseResponseBody(ResponseText) : null;

    if (!Response.ok) {
      const ErrorMessage = this.extractErrorMessage(ResponseBody, Response.status);
      throw new Error(ErrorMessage);
    }

    return ResponseBody as ResponseType;
  }

  private parseResponseBody(ResponseText: string): unknown {
    try {
      return JSON.parse(ResponseText);
    } catch {
      return ResponseText;
    }
  }

  private extractErrorMessage(ResponseBody: unknown, StatusCode: number): string {
    if (ResponseBody && typeof ResponseBody === 'object') {
      const ApiError = ResponseBody as { error?: { message?: string }; message?: string };
      return ApiError.error?.message || ApiError.message || `Request gagal (${StatusCode}).`;
    }
    return `Request gagal (${StatusCode}).`;
  }
}

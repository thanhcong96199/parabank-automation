import { APIRequestContext, APIResponse } from '@playwright/test';

/** Không có header này ParaBank trả XML thay vì JSON. */
export const JSON_HEADERS = { Accept: 'application/json' };

/** "400 Could not find account #1" — mã trạng thái kèm nội dung server trả về, để dễ debug. */
async function describe(response: APIResponse): Promise<string> {
  const body = (await response.text()).replace(/\s+/g, ' ').slice(0, 200);
  return `${response.status()} ${body}`;
}

/**
 * Lớp gốc cho các API client (giống BasePage của Page Object, nhưng cho REST).
 * Gom các việc lặp lại: header JSON, báo lỗi rõ ràng, gọi lại khi ParaBank trả 400 do tải song song.
 */
export abstract class ApiClient {
  constructor(protected readonly request: APIRequestContext) {}

  protected async getJson<T>(path: string, what: string): Promise<T> {
    const response = await this.request.get(path, { headers: JSON_HEADERS });
    if (!response.ok()) {
      throw new Error(`GET ${what} thất bại: ${await describe(response)}`);
    }
    return (await response.json()) as T;
  }

  /**
   * Gửi POST, gọi lại khi gặp 400. Dưới tải song song, HSQLDB của ParaBank hủy giao dịch
   * ("serialization failure", trùng khóa chính) và ParaBank trả 400 với câu báo lỗi chung chung.
   * Giao dịch đã bị rollback nên không có tiền nào bị chuyển → gọi lại an toàn.
   */
  protected async postWithRetry(
    path: string,
    params: Record<string, string | number>,
    what: string,
  ): Promise<APIResponse> {
    let failure = '';
    for (let attempt = 1; attempt <= 5; attempt++) {
      const response = await this.request.post(path, { params, headers: JSON_HEADERS });
      if (response.ok()) return response;

      failure = await describe(response);
      if (response.status() !== 400) break;
      await new Promise((resolve) => setTimeout(resolve, 100 * attempt));
    }
    throw new Error(`${what} thất bại: ${failure}`);
  }
}

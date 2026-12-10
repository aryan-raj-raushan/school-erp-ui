import { apiGateway } from './api-gateway.instance';

const MAX_PAGE_SIZE = 100;

export async function fetchAllPages<T>(url: string, params: Record<string, unknown> = {}): Promise<T[]> {
  const items: T[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const res = await apiGateway.get<T[]>(url, { params: { ...params, page, limit: MAX_PAGE_SIZE } });
    items.push(...res.data);
    totalPages = res.pagination?.totalPages ?? 1;
    page += 1;
  } while (page <= totalPages);
  return items;
}

import { getChain, getStats, isChainValid } from '@/lib/blockchain';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const page = parseInt(url.searchParams.get('page') ?? '1', 10);
  const limit = Math.min(parseInt(url.searchParams.get('limit') ?? '20', 10), 50);

  const chain = getChain();
  const total = chain.length;
  const start = Math.max(0, total - page * limit);
  const end = total - (page - 1) * limit;
  const blocks = chain.slice(start, end).reverse();

  return Response.json({
    blocks,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    isValid: isChainValid(chain),
    stats: getStats(),
  });
}

import { brandIcon } from "@/lib/brand-icon";

const sizes: Record<string, [number, number]> = { "192": [192, 0], "512": [512, 0], "maskable-512": [512, 64] };

export function generateStaticParams() {
  return Object.keys(sizes).map((size) => ({ size }));
}

export async function GET(_req: Request, ctx: { params: Promise<{ size: string }> }) {
  const { size } = await ctx.params;
  const s = sizes[size];
  if (!s) return new Response("Not found", { status: 404 });
  return brandIcon(s[0], s[1]);
}

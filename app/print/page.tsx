import { PrintDocument } from "@/components/print-document";

export const dynamic = "force-dynamic";

export default async function PrintPage({ searchParams }: { searchParams: Promise<{ type?: string; view?: string; date?: string; collection?: string; fallback?: string }> }) {
  const params = await searchParams;
  return <PrintDocument type={params.type || "all"} view={params.view || "day"} date={params.date || new Date().toISOString().slice(0, 10)} collection={params.collection || ""} fallback={params.fallback === "1"} />;
}

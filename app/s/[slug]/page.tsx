import { notFound } from "next/navigation";
import type { Metadata } from "next";
import StationView from "@/components/StationView";
import { stations } from "@/data/stations";
import { byId } from "@/lib/graph";

export function generateStaticParams() { return stations.map((s) => ({ slug: s.id })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = byId[slug];
  return s ? { title: s.title, description: s.summary } : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!byId[slug]) notFound();
  return <StationView id={slug} />;
}

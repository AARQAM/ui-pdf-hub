import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FeatureIcon } from "@/components/FeatureIcon";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { AuthGate } from "@/components/tool/AuthGate";
import { ServerStatus } from "@/components/tool/ServerStatus";
import { ToolWorkspace } from "@/components/tool/ToolWorkspace";
import { categories } from "@/lib/features";
import { tools } from "@/lib/tools";

const allFeatures = categories.flatMap((c) => c.features);

// Buat semua halaman alat saat build (static), misalnya /alat/merge, /alat/compress
export function generateStaticParams() {
  return allFeatures.map((f) => ({ id: f.id }));
}

export const dynamicParams = false;

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const feature = allFeatures.find((f) => f.id === id);
  return {
    title: feature ? `${feature.name} · UI PDF Hub` : "UI PDF Hub",
    description: feature?.description,
  };
}

export default async function ToolPage({ params }: Params) {
  const { id } = await params;
  const feature = allFeatures.find((f) => f.id === id);
  const tool = tools[id];
  if (!feature || !tool) notFound();

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-5 pb-20 pt-10">
        <Link href="/#alat" className="text-sm font-medium text-muted transition hover:text-fg">
          ← Semua alat
        </Link>
        <div className="mb-8 mt-5 flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent text-on-accent">
            <FeatureIcon name={feature.icon} />
          </span>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{feature.name}</h1>
            <p className="mt-2 text-muted">{feature.description}</p>
          </div>
        </div>
        <ServerStatus />
        <AuthGate>
          <ToolWorkspace tool={tool} />
        </AuthGate>
      </main>
      <Footer />
    </>
  );
}

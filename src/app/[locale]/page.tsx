import { setRequestLocale } from "next-intl/server";
import { HeroChat } from "@/components/sections/HeroChat";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <HeroChat locale={locale as "en" | "es"} />;
}

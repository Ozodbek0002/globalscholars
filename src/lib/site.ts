import { cache } from "react";
import { cookies } from "next/headers";
import { prisma } from "./prisma";
import type { Locale } from "./i18n";

export const getSiteContext = cache(async () => {
  const [cookieStore, settings] = await Promise.all([
    cookies(),
    prisma.siteSettings.findUnique({ where: { id: 1 } }),
  ]);

  const rawLocale = cookieStore.get("gs_locale")?.value;
  const locale: Locale =
    rawLocale === "ru" || rawLocale === "en" || rawLocale === "uz"
      ? rawLocale
      : "uz";

  return {
    locale,
    settings: settings ?? {
      id: 1,
      siteName: "GLOBAL SCHOLARS SCIENTIFIC PUBLISHING",
      redirectJournalSlug: null,
      minPasswordLength: 6,
      contactName: "Sobirov Javoxir",
      contactEmail: "sabirovj75@gmail.com",
      privacyStatement: "",
      themeName: "Gopher Theme",
      primaryColor: "#0f2a57",
      footerHtml: "Global Scholars Scientific Publishing",
      customCss: "",
      defaultLocale: "uz",
    },
  };
});

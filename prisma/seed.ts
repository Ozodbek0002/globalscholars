import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

function ensureSamplePdf() {
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  const pdfPath = path.join(uploadsDir, "sample-article.pdf");
  if (!fs.existsSync(pdfPath)) {
    // Minimal valid PDF 1.4 document
    const pdfContent = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length 138 >>
stream
BT
/F1 18 Tf
72 720 Td
(Global Scholars Scientific Publishing) Tj
0 -30 Td
/F1 12 Tf
(Sample Peer-Reviewed Research Article PDF) Tj
ET
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000430 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
498
%%EOF`;
    fs.writeFileSync(pdfPath, pdfContent, "utf-8");
  }
}

async function main() {
  // Used by the deploy build: never wipe a database that already has data.
  if (process.argv.includes("--if-empty") && (await prisma.user.count()) > 0) {
    console.log("Database already seeded, skipping.");
    return;
  }

  ensureSamplePdf();

  // Clear existing data in dependency order
  await prisma.taskItem.deleteMany();
  await prisma.discussionMessage.deleteMany();
  await prisma.discussion.deleteMany();
  await prisma.submissionFile.deleteMany();
  await prisma.submissionParticipant.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.issue.deleteMany();
  await prisma.userJournalRole.deleteMany();
  await prisma.journalSection.deleteMany();
  await prisma.journal.deleteMany();
  await prisma.user.deleteMany();
  await prisma.siteSettings.deleteMany();

  await prisma.siteSettings.create({
    data: {
      id: 1,
      siteName: "GLOBAL SCHOLARS SCIENTIFIC PUBLISHING",
      minPasswordLength: 6,
      contactName: "Sobirov Javoxir",
      contactEmail: "sabirovj75@gmail.com",
      themeName: "Gopher Theme",
      primaryColor: "#0f2a57",
      footerHtml: "Global Scholars Scientific Publishing — Open Access Academic Portal",
      defaultLocale: "uz",
    },
  });

  // Never hardcode passwords: the repo is public. Take them from env or generate.
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || randomBytes(12).toString("base64url");
  const userPassword = process.env.SEED_USER_PASSWORD || randomBytes(12).toString("base64url");
  if (!process.env.SEED_ADMIN_PASSWORD) console.log(`Generated admin_gsp password: ${adminPassword}`);
  if (!process.env.SEED_USER_PASSWORD) console.log(`Generated demo user password: ${userPassword}`);
  const adminHash = await bcrypt.hash(adminPassword, 10);
  const userHash = await bcrypt.hash(userPassword, 10);

  const admin = await prisma.user.create({
    data: {
      username: "admin_gsp",
      email: "admin@globalscholars.uz",
      passwordHash: adminHash,
      givenName: "Javoxir",
      familyName: "Sobirov",
      preferredName: "Sobirov Javoxir",
      affiliation: "Global Scholars Scientific Publishing",
      country: "UZ",
      isSiteAdmin: true,
      locale: "uz",
    },
  });

  const editor = await prisma.user.create({
    data: {
      username: "editor_ijsir",
      email: "editor@globalscholars.uz",
      passwordHash: userHash,
      givenName: "Aziza",
      familyName: "Karimova",
      affiliation: "Tashkent State University",
      country: "UZ",
      locale: "uz",
    },
  });

  const reviewer = await prisma.user.create({
    data: {
      username: "reviewer_1",
      email: "reviewer@globalscholars.uz",
      passwordHash: userHash,
      givenName: "Dilshod",
      familyName: "Rakhimov",
      affiliation: "Samarkand State University",
      country: "UZ",
      locale: "uz",
    },
  });

  const author1 = await prisma.user.create({
    data: {
      username: "author_1",
      email: "author1@globalscholars.uz",
      passwordHash: userHash,
      givenName: "Sardor",
      familyName: "Toshmatov",
      affiliation: "National University of Uzbekistan",
      country: "UZ",
      orcid: "0000-0002-1825-0097",
      locale: "uz",
    },
  });

  const journalsData = [
    {
      slug: "ijsir",
      name: "International Journal of Science-Innovative Research",
      abbreviation: "IJSIR",
      issn: "2992-9814",
      description:
        "Ko'p tarmoqli ochiq kirish (open-access) ilmiy jurnali. Fundamental va amaliy fanlar bo'yicha zamonaviy tadqiqotlarni nashr etadi.",
      coverColor: "#0f2a57",
      themeColor: "#0f2a57",
      orderIndex: 1,
    },
    {
      slug: "scic",
      name: "Science and Culture: Innovations of the 21st Century",
      abbreviation: "SCIC",
      issn: null,
      description:
        "XXI asrda fan va madaniyat innovatsiyalariga bag'ishlangan oylik respublika ilmiy-amaliy konferensiyasi.",
      coverColor: "#143d7a",
      themeColor: "#143d7a",
      orderIndex: 2,
    },
    {
      slug: "ft",
      name: "Fanlararo Tafakkur Mavzusidagi Ilmiy-Amaliy Konferensiya",
      abbreviation: "FT",
      issn: null,
      description:
        "Fanlararo yondashuvlar, pedagogika, iqtisodiyot va texnologiya sohalaridagi ilmiy-amaliy konferensiya to'plami.",
      coverColor: "#1e3a8a",
      themeColor: "#1e3a8a",
      orderIndex: 3,
    },
    {
      slug: "kt",
      name: "Klinik Tadqiqotlar va Innovatsion Tibbiyot",
      abbreviation: "KTITJ",
      issn: "3030-1122",
      description:
        "Tibbiyot fanlari, klinik amaliyot, farmakologiya va sog'liqni saqlash tizimidagi innovatsiyalarga bag'ishlangan ilmiy jurnal.",
      coverColor: "#0c4a6e",
      themeColor: "#0c4a6e",
      orderIndex: 4,
    },
    {
      slug: "iy",
      name: "Ilmiy Yangiliklar va Intellektual Tadqiqotlar",
      abbreviation: "IYIT",
      issn: null,
      description:
        "Yosh olimlar, magistrantlar va tadqiqotchilarning ilmiy yangiliklari hamda intellektual izlanishlari jurnali.",
      coverColor: "#172554",
      themeColor: "#172554",
      orderIndex: 5,
    },
    {
      slug: "oigt",
      name: "O‘rta Osiyoda Ijtimoiy va Gumanitar Tadqiqotlar",
      abbreviation: "OIGT",
      issn: null,
      description:
        "Tarix, filologiya, falsafa, sotsiologiya va huquqshunoslik yo'nalishlaridagi mintaqaviy ilmiy tadqiqotlar jurnali.",
      coverColor: "#1e293b",
      themeColor: "#1e293b",
      orderIndex: 6,
    },
    {
      slug: "fundamental",
      name: "Multidisciplinary Journal: Fundamental Research Scientific Journal",
      abbreviation: "FRSJ",
      issn: "3060-513X",
      description:
        "Peer-reviewed international multidisciplinary journal publishing original fundamental research across natural, engineering, and social sciences.",
      coverColor: "#0f172a",
      themeColor: "#0f172a",
      orderIndex: 7,
    },
    {
      slug: "nii",
      name: "Научные исследования и инновации",
      abbreviation: "НИИ",
      issn: null,
      description:
        "Международный научно-практический журнал, публикующий результаты передовых исследований на русском, узбекском и английском языках.",
      coverColor: "#164e63",
      themeColor: "#164e63",
      orderIndex: 8,
    },
  ];

  const createdJournals = [];

  for (const j of journalsData) {
    const journal = await prisma.journal.create({
      data: {
        ...j,
        aboutHtml: `<p><strong>${j.name}</strong> — Global Scholars Scientific Publishing nashriyoti tomonidan ta'sis etilgan ochiq kirish (Open Access) tamoyiliga asoslangan ilmiy nashr.</p><p>Jurnalda chop etilgan barcha maqolalar Creative Commons Attribution 4.0 International (CC BY 4.0) litsenziyasi ostida tarqatiladi va xalqaro ilmiy bazalarda indekslanadi.</p>`,
        guidelinesHtml: `<h3>Mualliflar uchun yo'riqnoma</h3><ul><li>Maqolalar o'zbek, rus yoki ingliz tillarida IMRAD formatida qabul qilinadi.</li><li>Hajmi: 5–12 bet, Times New Roman 14pt, 1.5 interval.</li><li>Annotatsiya (150–250 so'z) va kalit so'zlar (5–7 ta) ilova qilinishi shart.</li><li>Antiplagiat tekshiruvidan kamida 75% originallik bilan o'tishi lozim.</li></ul>`,
        editorialTeamHtml: `<h3>Tahrir kengashi a'zolari</h3><ul><li><strong>Prof. Dr. A. Abdullayev</strong> — Bosh muharrir (O'zbekiston Milliy Universiteti)</li><li><strong>Prof. Dr. M. Raximov</strong> — Bosh muharrir o'rinbosari (Toshkent Davlat Texnika Universiteti)</li><li><strong>Dots. J. Sobirov</strong> — Tahririyat mas'ul kotibi</li><li><strong>PhD. E. V. Petrova</strong> — Xalqaro tahrir kengashi a'zosi</li></ul>`,
      },
    });
    createdJournals.push(journal);

    const section = await prisma.journalSection.create({
      data: {
        journalId: journal.id,
        title: "Articles",
        abbreviation: "ART",
        orderIndex: 1,
      },
    });

    await prisma.userJournalRole.createMany({
      data: [
        { userId: admin.id, journalId: journal.id, role: "JOURNAL_MANAGER" },
        { userId: admin.id, journalId: journal.id, role: "EDITOR" },
        { userId: editor.id, journalId: journal.id, role: "SECTION_EDITOR" },
        { userId: reviewer.id, journalId: journal.id, role: "REVIEWER" },
        { userId: author1.id, journalId: journal.id, role: "AUTHOR" },
      ],
    });

    // Create published current issue for every journal
    const currentIssue = await prisma.issue.create({
      data: {
        journalId: journal.id,
        volume: 2,
        number: "02",
        year: 2026,
        title: "Vol. 2 No. 02 (2026)",
        description: `${j.abbreviation} — 2026-yil 2-soni`,
        isPublished: true,
        isCurrent: true,
        publishedAt: new Date("2026-05-08"),
      },
    });

    // Create sample published articles
    await prisma.submission.create({
      data: {
        journalId: journal.id,
        sectionId: section.id,
        issueId: currentIssue.id,
        submitterId: author1.id,
        stage: "PRODUCTION",
        status: "PUBLISHED",
        title:
          j.slug === "nii"
            ? "Современные подходы к цифровой трансформации высшего образования"
            : j.slug === "fundamental"
              ? "Machine Learning Optimization Models for Sustainable Energy Grids"
              : `${j.abbreviation}: Raqamli transformatsiya va innovatsion ilmiy tadqiqotlar samaradorligi`,
        abstract:
          "Ushbu maqolada zamonaviy ilmiy tadqiqotlarda raqamli texnologiyalarni joriy etish, ma'lumotlarni tahlil qilish metodologiyasi va amaliy natijalar tahlil qilingan.",
        keywords: "innovatsiya, raqamli iqtisodiyot, tadqiqot, metodologiya",
        language: j.slug === "nii" ? "ru" : j.slug === "fundamental" ? "en" : "uz",
        authorsJson: JSON.stringify([
          {
            name: "Sardor Toshmatov",
            affiliation: "National University of Uzbekistan",
            email: "author1@globalscholars.uz",
            orcid: "0000-0002-1825-0097",
          },
          {
            name: "Aziza Karimova",
            affiliation: "Tashkent State University",
            email: "editor@globalscholars.uz",
          },
        ]),
        referencesText:
          "1. Abdullayev A. (2024). Digital Science in Central Asia. Tashkent.\n2. Smith J. (2025). Open Access Publishing Models. Nature Press.",
        pages: "12-19",
        pdfUrl: "/uploads/sample-article.pdf",
        pdfFileName: "sample-article.pdf",
        abstractViews: 142,
        fileViews: 87,
        publishedAt: new Date("2026-05-08"),
      },
    });

    await prisma.taskItem.create({
      data: {
        userId: admin.id,
        journalId: journal.id,
        title: `${j.abbreviation}: Yangi maqolalar hisoboti`,
        message: `${j.name} jurnalida tahririyat ko'rigini kutayotgan yangi maqolalar mavjud.`,
        linkUrl: `/admin/journals/${j.slug}/submissions`,
        isRead: false,
      },
    });
  }

  // Extra back issues, future issue & multi-stage submissions for flagship IJSIR
  const ijsir = createdJournals[0];
  const ijsirSection = await prisma.journalSection.findFirst({
    where: { journalId: ijsir.id },
  });

  const backIssue1 = await prisma.issue.create({
    data: {
      journalId: ijsir.id,
      volume: 1,
      number: "01",
      year: 2025,
      title: "Vol. 1 No. 01 (2025)",
      isPublished: true,
      isCurrent: false,
      publishedAt: new Date("2025-03-15"),
    },
  });

  const backIssue2 = await prisma.issue.create({
    data: {
      journalId: ijsir.id,
      volume: 2,
      number: "01",
      year: 2026,
      title: "Vol. 2 No. 01 (2026)",
      isPublished: true,
      isCurrent: false,
      publishedAt: new Date("2026-02-20"),
    },
  });

  await prisma.issue.create({
    data: {
      journalId: ijsir.id,
      volume: 2,
      number: "03",
      year: 2026,
      title: "Vol. 2 No. 03 (2026)",
      description: "Kelgusi rejalashtirilgan son",
      isPublished: false,
      isCurrent: false,
    },
  });

  await prisma.submission.createMany({
    data: [
      {
        journalId: ijsir.id,
        sectionId: ijsirSection?.id,
        issueId: backIssue1.id,
        submitterId: author1.id,
        stage: "PRODUCTION",
        status: "PUBLISHED",
        title: "O'zbekiston oliy ta'lim tizimida sun'iy intellekt texnologiyalarini qo'llash istiqbollari",
        abstract:
          "Mazkur tadqiqotda oliy ta'lim muassasalarida sun'iy intellekt asosidagi adaptiv o'qitish tizimlarining samaradorligi o'rganilgan.",
        keywords: "sun'iy intellekt, ta'lim, innovatsiya",
        language: "uz",
        authorsJson: JSON.stringify([
          { name: "Sardor Toshmatov", affiliation: "NUUz", email: "author1@globalscholars.uz" },
        ]),
        pages: "45-53",
        pdfUrl: "/uploads/sample-article.pdf",
        pdfFileName: "sample-article.pdf",
        abstractViews: 310,
        fileViews: 198,
        publishedAt: new Date("2025-03-15"),
      },
      {
        journalId: ijsir.id,
        sectionId: ijsirSection?.id,
        issueId: backIssue2.id,
        submitterId: author1.id,
        stage: "PRODUCTION",
        status: "PUBLISHED",
        title: "Yashil energetika va barqaror rivojlanish: Markaziy Osiyo tajribasi",
        abstract:
          "Maqolada qayta tiklanuvchi energiya manbalaridan foydalanishning iqtisodiy va ekologik jihatlari tahlil qilinadi.",
        keywords: "yashil energetika, barqaror rivojlanish, ekologiya",
        language: "uz",
        authorsJson: JSON.stringify([
          { name: "Dilshod Rakhimov", affiliation: "SamSU", email: "reviewer@globalscholars.uz" },
        ]),
        pages: "22-30",
        pdfUrl: "/uploads/sample-article.pdf",
        pdfFileName: "sample-article.pdf",
        abstractViews: 215,
        fileViews: 120,
        publishedAt: new Date("2026-02-20"),
      },
    ],
  });

  // Active workflow submissions (Submission, Review, Copyediting, Production)
  const queuedSub = await prisma.submission.create({
    data: {
      journalId: ijsir.id,
      sectionId: ijsirSection?.id,
      submitterId: author1.id,
      stage: "REVIEW",
      status: "QUEUED",
      title: "Mikroiqtisodiy barqarorlikni ta'minlashda raqamli bank xizmatlarining o'rni",
      abstract:
        "Ushbu ishda tijorat banklarida raqamli transformatsiya jarayonlari va fintech ekotizimining rivojlanish tendensiyalari yoritilgan.",
      keywords: "fintech, raqamli bank, iqtisodiyot",
      language: "uz",
      authorsJson: JSON.stringify([
        { name: "Sardor Toshmatov", affiliation: "NUUz", email: "author1@globalscholars.uz" },
      ]),
      pdfUrl: "/uploads/sample-article.pdf",
      pdfFileName: "manuscript-draft.pdf",
    },
  });

  await prisma.submission.create({
    data: {
      journalId: ijsir.id,
      sectionId: ijsirSection?.id,
      submitterId: author1.id,
      stage: "SUBMISSION",
      status: "QUEUED",
      title: "Biologik faol moddalarning nanotexnologik sintez usullari",
      abstract:
        "Tadqiqotda ekologik toza usullar yordamida nanozarrachalarni sintez qilish va ularning tibbiyotdagi qo'llanilishi o'rganilgan.",
      keywords: "nanotexnologiya, sintez, biologiya",
      language: "uz",
      authorsJson: JSON.stringify([
        { name: "Sardor Toshmatov", affiliation: "NUUz", email: "author1@globalscholars.uz" },
      ]),
    },
  });

  await prisma.submissionFile.create({
    data: {
      submissionId: queuedSub.id,
      fileName: "manuscript-draft.pdf",
      fileUrl: "/uploads/sample-article.pdf",
      fileSize: 245760,
      stage: "REVIEW",
      fileType: "MANUSCRIPT",
      uploadedBy: "Sardor Toshmatov",
    },
  });

  await prisma.submissionParticipant.createMany({
    data: [
      { submissionId: queuedSub.id, userId: admin.id, role: "EDITOR" },
      { submissionId: queuedSub.id, userId: reviewer.id, role: "REVIEWER" },
      { submissionId: queuedSub.id, userId: author1.id, role: "AUTHOR" },
    ],
  });

  const disc = await prisma.discussion.create({
    data: {
      submissionId: queuedSub.id,
      stage: "REVIEW",
      subject: "Taqrizchi xulosasi va adabiyotlar ro'yxatini to'ldirish",
    },
  });

  await prisma.discussionMessage.createMany({
    data: [
      {
        discussionId: disc.id,
        userId: admin.id,
        content: "Assalomu alaykum! Maqola taqriz bosqichiga o'tkazildi. Iltimos, oxirgi 3 yillik xalqaro manbalarni ham qo'shing.",
      },
      {
        discussionId: disc.id,
        userId: author1.id,
        content: "Rahmat, yangilangan variantini ertaga yuklayman.",
      },
    ],
  });

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

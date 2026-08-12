import * as cheerio from "cheerio";
import { prisma } from "./prisma";

const PPRA_BASE = "https://epms.ppra.gov.pk";
const ACTIVE_TENDERS_URL = `${PPRA_BASE}/public/tenders/active-tenders`;

/** Keywords used to pull waste-management–relevant PPRA tenders */
export const WASTE_KEYWORDS = [
  "waste",
  "solid waste",
  "cleaning",
  "disposal",
  "recycling",
  "sewerage",
  "hygienic",
  "sanitary",
  "garbage",
  "refuse",
  "compost",
  "landfill",
  "janitorial",
  "housekeeping",
];

export type ScrapedTender = {
  tenderNo: string;
  title: string;
  description: string | null;
  organization: string | null;
  department: string | null;
  city: string | null;
  country: string | null;
  category: string | null;
  tenderType: string | null;
  statusPpraf: string | null;
  advertisedAt: string | null;
  closingAt: string | null;
  sourceUrl: string;
  invoiceUrl: string | null;
  matchedKeyword: string;
  relevanceScore: number;
};

function clean(text: string | undefined | null) {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

function scoreRelevance(text: string, keyword: string) {
  const t = text.toLowerCase();
  let score = 10;
  const boosts = [
    "waste management",
    "solid waste",
    "garbage",
    "recycling",
    "cleaning services",
    "sanitation",
    "disposal",
    "sewerage",
    "janitorial",
    "housekeeping",
    "hygienic",
  ];
  for (const b of boosts) {
    if (t.includes(b)) score += 15;
  }
  if (t.includes(keyword.toLowerCase())) score += 5;
  return Math.min(score, 100);
}

export async function fetchTendersForKeyword(
  keyword: string,
): Promise<ScrapedTender[]> {
  const url = `${ACTIVE_TENDERS_URL}?keyword=${encodeURIComponent(keyword)}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; HWM-TenderPortal/1.0; +https://www.hygienicwastemanagement.com/)",
      Accept: "text/html",
    },
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    throw new Error(`PPRA request failed for "${keyword}": ${res.status}`);
  }

  const html = await res.text();
  const $ = cheerio.load(html);
  const tenders: ScrapedTender[] = [];
  const seen = new Set<string>();

  $("table tbody tr").each((_, row) => {
    const $row = $(row);
    const tenderNo = clean($row.find(".tender-no strong").first().text());
    if (!tenderNo || seen.has(tenderNo)) return;
    seen.add(tenderNo);

    const detailsCell = $row.find("td").eq(2);
    const title = clean(detailsCell.find("strong").first().text()) || tenderNo;
    const descriptionParts = detailsCell
      .find("small.text-muted")
      .map((__, el) => clean($(el).text()))
      .get()
      .filter(Boolean);
    const description = descriptionParts[0] || null;

    const badges = detailsCell
      .find(".badge")
      .map((__, el) => clean($(el).text()))
      .get()
      .filter(Boolean);

    const category =
      badges.find(
        (b) =>
          !b.toLowerCase().includes("pakistan") &&
          !b.toLowerCase().startsWith("open") &&
          b.length < 40,
      ) || null;
    const tenderType =
      badges.find((b) =>
        /tender|rfp|eoi|pq|auction|pre-qualification|proposal/i.test(b),
      ) || null;

    const orgCell = $row.find("td").eq(3);
    const organization =
      clean(orgCell.find("small").first().text().replace(/^[^A-Za-z0-9]+/, "")) ||
      null;
    const department =
      clean($row.find(".tender-org").first().text().replace(/^[^A-Za-z0-9]+/, "")) ||
      null;
    const locationText = clean(
      orgCell
        .find("small")
        .filter((__, el) => $(el).text().includes("-"))
        .last()
        .text()
        .replace(/^[^A-Za-z0-9]+/, ""),
    );
    let city: string | null = null;
    let country: string | null = "Pakistan";
    if (locationText.includes(" - ")) {
      const [c, co] = locationText.split(" - ").map((x) => x.trim());
      city = c || null;
      country = co || "Pakistan";
    }

    const statusCell = $row.find("td").eq(4);
    const statusPpraf = clean(statusCell.text()) || null;
    const advertisedAt = clean($row.find("td").eq(5).text()) || null;
    const closingAt = clean($row.find("td").eq(6).text()) || null;

    const detailHref =
      $row.find(`a[href*="/public/tenders/tender-details/"]`).attr("href") ||
      `/public/tenders/tender-details/${tenderNo}`;
    const invoiceHref =
      $row.find(`a[href*="/public/tenders/invoice/"]`).attr("href") || null;

    const blob = [title, description, organization, department, category]
      .filter(Boolean)
      .join(" ");

    tenders.push({
      tenderNo,
      title,
      description,
      organization,
      department,
      city,
      country,
      category,
      tenderType,
      statusPpraf,
      advertisedAt,
      closingAt,
      sourceUrl: detailHref.startsWith("http")
        ? detailHref
        : `${PPRA_BASE}${detailHref}`,
      invoiceUrl: invoiceHref
        ? invoiceHref.startsWith("http")
          ? invoiceHref
          : `${PPRA_BASE}${invoiceHref}`
        : null,
      matchedKeyword: keyword,
      relevanceScore: scoreRelevance(blob, keyword),
    });
  });

  return tenders;
}

export async function syncWasteTenders(keywords: string[] = WASTE_KEYWORDS) {
  const log = await prisma.syncLog.create({
    data: {
      keywords: keywords.join(", "),
      success: false,
    },
  });

  try {
    const byNo = new Map<string, ScrapedTender>();

    for (const keyword of keywords) {
      const batch = await fetchTendersForKeyword(keyword);
      for (const t of batch) {
        const existing = byNo.get(t.tenderNo);
        if (!existing || t.relevanceScore > existing.relevanceScore) {
          byNo.set(t.tenderNo, t);
        } else if (existing && !existing.matchedKeyword.includes(keyword)) {
          existing.matchedKeyword = `${existing.matchedKeyword}, ${keyword}`;
        }
      }
      // Be polite to PPRA between keyword requests
      await new Promise((r) => setTimeout(r, 400));
    }

    let upserted = 0;
    for (const t of byNo.values()) {
      await prisma.tender.upsert({
        where: { tenderNo: t.tenderNo },
        create: {
          ...t,
          syncedAt: new Date(),
        },
        update: {
          title: t.title,
          description: t.description,
          organization: t.organization,
          department: t.department,
          city: t.city,
          country: t.country,
          category: t.category,
          tenderType: t.tenderType,
          statusPpraf: t.statusPpraf,
          advertisedAt: t.advertisedAt,
          closingAt: t.closingAt,
          sourceUrl: t.sourceUrl,
          invoiceUrl: t.invoiceUrl,
          matchedKeyword: t.matchedKeyword,
          relevanceScore: t.relevanceScore,
          syncedAt: new Date(),
        },
      });
      upserted += 1;
    }

    await prisma.syncLog.update({
      where: { id: log.id },
      data: {
        finishedAt: new Date(),
        fetchedCount: byNo.size,
        upserted,
        success: true,
        message: `Synced ${upserted} waste-related tenders from PPRA`,
      },
    });

    return { fetchedCount: byNo.size, upserted, logId: log.id };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Sync failed";
    await prisma.syncLog.update({
      where: { id: log.id },
      data: {
        finishedAt: new Date(),
        success: false,
        message,
      },
    });
    throw error;
  }
}

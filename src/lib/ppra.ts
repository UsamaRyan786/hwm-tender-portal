import * as cheerio from "cheerio";
import { connectDB } from "./db";
import { Tender, SyncLog } from "@/models";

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
  await connectDB();
  const log = await SyncLog.create({
    keywords: keywords.join(", "),
    success: false,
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
      await new Promise((r) => setTimeout(r, 400));
    }

    let upserted = 0;
    for (const t of byNo.values()) {
      await Tender.findOneAndUpdate(
        { tenderNo: t.tenderNo },
        {
          $set: {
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
          $setOnInsert: {
            tenderNo: t.tenderNo,
            pipelineStatus: "NEW",
          },
        },
        { upsert: true, new: true },
      );
      upserted += 1;
    }

    await SyncLog.findByIdAndUpdate(log._id, {
      finishedAt: new Date(),
      fetchedCount: byNo.size,
      upserted,
      success: true,
      message: `Synced ${upserted} waste-related tenders from PPRA`,
    });

    return { fetchedCount: byNo.size, upserted, logId: String(log._id) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Sync failed";
    await SyncLog.findByIdAndUpdate(log._id, {
      finishedAt: new Date(),
      success: false,
      message,
    });
    throw error;
  }
}

export type TenderDetailPayload = {
  fields: Record<string, string>;
  description: string | null;
  note: string | null;
  documents: Array<{ label: string; url: string }>;
  sections: Array<{ title: string; fields: Record<string, string> }>;
};

function sectionAfterHeading($: ReturnType<typeof cheerio.load>, heading: string) {
  const h = $("h6,h5,h4,h3")
    .filter((_, el) => clean($(el).text()).toLowerCase() === heading.toLowerCase())
    .first();
  if (!h.length) return null;
  return clean(h.parent().find(".bg-light, .rounded").first().text()) || null;
}

export async function fetchTenderDetails(
  tenderNoOrUrl: string,
): Promise<TenderDetailPayload> {
  const url = tenderNoOrUrl.startsWith("http")
    ? tenderNoOrUrl
    : `${PPRA_BASE}/public/tenders/tender-details/${tenderNoOrUrl}`;

  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; HWM-TenderPortal/1.0; +https://www.hygienicwastemanagement.com/)",
      Accept: "text/html",
    },
    next: { revalidate: 0 },
  });
  if (!res.ok) throw new Error(`Failed to load tender details (${res.status})`);

  const html = await res.text();
  const $ = cheerio.load(html);
  const fields: Record<string, string> = {};

  $(".detail-label").each((_, el) => {
    const label = clean($(el).text()).replace(/:$/, "");
    if (!label) return;
    const sibling = $(el).siblings(".detail-value, .flex-grow-1").first();
    const value = clean(sibling.text());
    if (value) fields[label] = value;
  });

  const documents: Array<{ label: string; url: string }> = [];
  $("a[href]").each((_, el) => {
    const href = $(el).attr("href") || "";
    const label = clean($(el).text()) || "Document";
    if (
      /invoice|document|download|attachment|\.pdf|file/i.test(href + label) &&
      href &&
      !href.startsWith("#")
    ) {
      documents.push({
        label,
        url: href.startsWith("http") ? href : `${PPRA_BASE}${href}`,
      });
    }
  });

  const sections: TenderDetailPayload["sections"] = [];
  $(".detail-card, .card").each((_, el) => {
    const title = clean(
      $(el).find(".card-header, h3, h4, h5, h6").first().text(),
    );
    if (!title) return;
    const sectionFields: Record<string, string> = {};
    $(el)
      .find(".detail-label")
      .each((__, labelEl) => {
        const label = clean($(labelEl).text()).replace(/:$/, "");
        const value = clean(
          $(labelEl).siblings(".detail-value, .flex-grow-1").first().text(),
        );
        if (label && value) sectionFields[label] = value;
      });
    if (Object.keys(sectionFields).length) {
      sections.push({ title, fields: sectionFields });
    }
  });

  return {
    fields,
    description: sectionAfterHeading($, "Description"),
    note: sectionAfterHeading($, "Note"),
    documents,
    sections,
  };
}

/** Load full PPRA detail into DB so users can review inside the portal */
export async function ensureTenderDetails(tenderId: string, force = false) {
  await connectDB();
  const tender = await Tender.findById(tenderId).lean();
  if (!tender) return null;

  if (!force && tender.detailJson && tender.detailsFetchedAt) {
    const age = Date.now() - new Date(tender.detailsFetchedAt).getTime();
    if (age < 1000 * 60 * 60 * 6) {
      return tender;
    }
  }

  const detail = await fetchTenderDetails(tender.sourceUrl || tender.tenderNo);
  const fields = detail.fields;

  return Tender.findByIdAndUpdate(
    tenderId,
    {
      detailJson: JSON.stringify(detail),
      detailHtmlText: [
        detail.description,
        detail.note,
        ...Object.entries(fields).map(([k, v]) => `${k}: ${v}`),
      ]
        .filter(Boolean)
        .join("\n"),
      documentsJson: JSON.stringify(detail.documents),
      financialInfo: JSON.stringify(
        Object.fromEntries(
          Object.entries(fields).filter(([k]) =>
            /bid|security|fee|earnest|validity|financial|cost|price/i.test(k),
          ),
        ),
      ),
      importantDates: JSON.stringify(
        Object.fromEntries(
          Object.entries(fields).filter(([k]) =>
            /date|time|closing|opening|advertisement/i.test(k),
          ),
        ),
      ),
      notesPublic: detail.note,
      description: detail.description || tender.description,
      organization: fields["Organization Name"] || tender.organization,
      department: fields["Office Name"] || tender.department,
      city: fields["City"] || tender.city,
      tenderType: fields["Tender Type"] || tender.tenderType,
      category: fields["Procurement Category"] || tender.category,
      sector: fields["Sector"] || tender.sector,
      advertisedAt: fields["Advertisement Date"] || tender.advertisedAt,
      closingAt:
        [fields["Closing Date & Time"], fields["Closing Date"]]
          .filter(Boolean)
          .join(" ") || tender.closingAt,
      detailsFetchedAt: new Date(),
    },
    { new: true },
  ).lean();
}

import * as cheerio from "cheerio";
import fs from "fs";

const html = fs.readFileSync("tmp-detail.html", "utf8");
const $ = cheerio.load(html);

console.log(
  "TITLE",
  $("h1,h2,.tender-title").first().text().trim().slice(0, 140),
);

$(".detail-label").each((_, el) => {
  const label = $(el).text().replace(/\s+/g, " ").trim();
  const parent = $(el).parent();
  const value = parent
    .find(".detail-value")
    .first()
    .text()
    .replace(/\s+/g, " ")
    .trim();
  console.log("L:", label, "=>", value.slice(0, 120));
});

console.log("---CARDS---");
$(".detail-card, .card").each((i, el) => {
  const h = $(el)
    .find(".card-header,h3,h4,h5")
    .first()
    .text()
    .replace(/\s+/g, " ")
    .trim();
  console.log("CARD", i, h);
});

console.log("---TEXT BLOCKS---");
$("p, li, .detail-value").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (t.length > 40 && t.length < 300) console.log("-", t.slice(0, 180));
});

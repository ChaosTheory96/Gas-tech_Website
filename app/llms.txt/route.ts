import { SITE, REPRESENTED_BRAND_LIST, absoluteUrl } from "@/lib/site";
import { ALL_PAGES } from "@/lib/products";

/* GEO: a plain-text, machine-readable summary of the business and its pages,
   following the llms.txt convention so generative engines can crawl accurate
   facts (who we are, what we supply, where we are, how to contact). */
export const dynamic = "force-static";

export function GET() {
  const lines: string[] = [];
  lines.push(`# ${SITE.legalName}`);
  lines.push("");
  lines.push(`> ${SITE.description}`);
  lines.push("");
  lines.push("Gastech Combustions engineers and manufactures gas trains as complete skid-mounted assemblies, and supplies and integrates Pietro Fiorentini gas regulation and metering, Electrogas valves, industrial burners and Gasvigil gas-leak detection. It also converts diesel generators to run on dual fuel. We supply, size, install, commission and service complete gas systems.");
  lines.push("");
  lines.push("## Key facts");
  lines.push(`- Legal name: ${SITE.legalName}`);
  lines.push(`- Also known as: ${SITE.name}`);
  lines.push(`- Website: ${SITE.url}`);
  lines.push(`- City / Region / Country: ${SITE.contact.city}, ${SITE.contact.region}, ${SITE.contact.country}`);
  lines.push(`- Corporate office: ${SITE.contact.corporateAddress}`);
  lines.push(`- Sales email: ${SITE.contact.salesEmail}`);
  lines.push(`- Technical email: ${SITE.contact.technicalEmail}`);
  lines.push(`- Brands supplied: ${REPRESENTED_BRAND_LIST}`);
  lines.push("- Own brand: Gastech (gas trains)");
  lines.push("");
  lines.push("## Pages");
  const core = [
    ["Home", "/"],
    ["About Us (company, capability, capacity range)", "/about-us/"],
    ["Products (full range)", "/products/"],
    ["Brands we represent", "/brands/"],
    ["How we work (five-step process, on About Us)", "/about-us/#how"],
    ["Services (consultancy, install, AMC)", "/services/"],
    ["Contact", "/contact-us/"],
  ] as const;
  for (const [label, path] of core) lines.push(`- [${label}](${absoluteUrl(path)})`);
  lines.push("");
  lines.push("## Products");
  for (const p of ALL_PAGES) {
    lines.push(`- [${p.navLabel}${p.brand ? ` (${p.brand})` : ""}](${absoluteUrl(p.route)}): ${p.metaDescription}`);
  }
  lines.push("");

  return new Response(lines.join("\n"), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate",
    },
  });
}

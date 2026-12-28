/* ---------------------------------------------------------------------------
   Authoritative product catalog — content transcribed from the live HTML pages
   (no invented specs). Powers the data-driven product routes, the products hub,
   the sitemap and the Product / FAQ JSON-LD (SEO + AEO + GEO).
   --------------------------------------------------------------------------- */

import { BRAND } from "./site";
import { cutout } from "./cutouts";

export type Spec = { value: string; label: string };
export type Slide = { cap: string; src: string; alt: string };
export type Variant = {
  idx: string;
  kicker: string;
  title: string;
  spec?: string;
  sub?: string;
  desc: string;
  list?: string[];
  img?: string; // product image shown on the range card
  alt?: string;
  icon?: string; // assembly stages: the icon on the stage card
};
export type TableRow = { k: string; v: string };
export type ColumnsTable = { headers: string[]; rows: string[][] };
export type Faq = { q: string; a: string };

import type { BrandId } from "./site";

export type Product = {
  slug: string;
  /** Canonical live path, trailing slash included, per the client URL scheme. */
  route: string;
  navLabel: string;
  /** wording on product cards: category tag, one line, one fact */
  card: { tag: string; line: string; fact: string };
  brand: string;
  brandline: [string, string];
  /** brand marks shown in the hero, in registry order */
  brandIds: BrandId[];
  h1: string;
  metaTitle: string;
  metaDescription: string;
  lead: string;
  specs: [Spec, Spec, Spec, Spec];
  slides: Slide[];
  modelEyebrow: string;
  modelTitle: string;
  modelSub: string;
  grid: 3 | 4;
  variants: Variant[];
  /** named types with no photo yet; rendered as line-art tiles */
  types?: { id: "motorised" | "butterfly" | "port"; label: string }[];
  assembly?: Variant[];
  specEyebrow: string;
  specTitle: string;
  columns?: ColumnsTable;
  specRows: TableRow[];
  generalRows?: TableRow[];
  related: string[];
  faq: Faq[];
  /** wording after "Get the right" on the enquiry card, when the lowercased navLabel would read wrongly */
  askFor?: string;
  /** optional extra section after the specifications (e.g. hydrogen duty) */
  hydrogen?: { eyebrow: string; title: string; sub: string; rows: TableRow[] };
};

const IMG = "/images";  // self-hosted copy of the catalogue images

/* The client-named Electrogas categories, shared by the valves page and the brand page. */
const VALVE_TYPES: NonNullable<Product["types"]> = [
  { id: "motorised", label: "Motorised valves" },
  { id: "butterfly", label: "Butterfly valves" },
  { id: "port", label: "Port valves" },
];

const ALL_PRODUCTS: Product[] = [
  {
    slug: "gas-burners",
    route: "/products/burners/gas-burners/",
    navLabel: "Gas Burners",
    card: { tag: "Combustion", line: "Natural gas and LPG, in four firing modes.", fact: "11 to 4885 kW" },
    brand: BRAND.riello.name,
    brandline: [BRAND.riello.name, "Industrial Burners"],
    brandIds: ["riello"],
    h1: "Industrial Gas Burners",
    metaTitle: "Industrial Gas Burners: One, Two Stage, Modulating",
    metaDescription:
      "Riello gas burners: one stage 11-220 kW, two stage 130-3,200 kW, progressive 45-2,290 kW and modulating 130-4,885 kW. Supplied across India with AMC.",
    lead: "One-stage, two-stage, two-stage progressive and modulating gas burners fired on natural gas or LPG. Gastech supplies, sizes and services Riello gas burners for steam, hot-water and diathermic oil boilers.",
    specs: [
      { value: "11 to 4885 kW", label: "Output range" },
      { value: "NG / LPG", label: "Fuel gases" },
      { value: "4 control modes", label: "One to modulating" },
      { value: "Boilers", label: "Steam & hot-water" },
    ],
    slides: [
      { cap: "Riello 40 GS gas burner / One-stage", src: "/images/cutouts/riello-gas-one-stage.webp", alt: "Riello 40 GS one-stage gas burner" },
      { cap: "Riello GAS/2 gas burner / Two-stage", src: "/images/cutouts/riello-gas-two-stage.webp", alt: "Riello GAS/2 two-stage gas burner" },
      { cap: "Riello RS gas burner / Two-stage progressive", src: "/images/cutouts/riello-gas-progressive.webp", alt: "Riello RS two-stage progressive gas burner" },
      { cap: "Riello RS/M gas burner / Modulating", src: "/images/cutouts/riello-gas-modulating.webp", alt: "Riello RS/M modulating gas burner" },
    ],
    modelEyebrow: "Model range",
    modelTitle: "Four firing modes, one gas fuel.",
    modelSub: "Capacities below are from the Gastech range. Every burner is matched to your boiler, output and duty.",
    grid: 4,
    variants: [
      { idx: "01", kicker: "On / Off", title: "One-Stage", spec: "11 to 220 kW", desc: "Single-output firing for steady heat demand in small boilers and light heating duty." },
      { idx: "02", kicker: "High / Low", title: "Two-Stage", spec: "130 to 3200 kW", desc: "Two output levels match demand more closely across mid-sized civil and industrial boilers." },
      { idx: "03", kicker: "Stepped", title: "Two-Stage Progressive", spec: "45 to 2290 kW", desc: "Progressive two-step control for smoother capacity modulation than simple high / low firing." },
      { idx: "04", kicker: "Continuous", title: "Modulating", spec: "130 to 4885 kW", desc: "Continuous output control for hot-water, steam and medium-temperature boilers under varying load." },
    ],
    specEyebrow: "Specifications",
    specTitle: "Sized to your duty.",
    specRows: [
      { k: "Brand", v: BRAND.riello.name },
      { k: "Fuel gases", v: "Natural gas, LPG (propane / butane)" },
      { k: "Applications", v: "Steam boilers, hot-water boilers, diathermic oil boilers" },
    ],
    related: ["gas-trains", "pressure-regulators", "light-oil-burners", "gasvigil"],
    faq: [
      { q: "What fuels do Riello gas burners run on?", a: "The range fires on natural gas or LPG (propane / butane), selected to your site gas supply." },
      { q: "How do the firing modes differ?", a: "One-stage fires at a single output; two-stage adds a second level; progressive steps between them; modulating varies output continuously with demand." },
      { q: "Which boilers can they be fitted to?", a: "They suit steam, hot-water and diathermic oil boilers; each burner is matched to your boiler, output and duty." },
      { q: "What does Gastech provide?", a: "Supply, sizing, installation, commissioning and annual maintenance (AMC) of the correct Riello gas burner." },
    ],
  },
  {
    slug: "light-oil-burners",
    route: "/products/burners/oil-burners/",
    navLabel: "Oil Burners",
    card: { tag: "Combustion", line: "Gasoil and kerosene, one-stage to modulating.", fact: "14 to 5340 kW" },
    brand: BRAND.riello.name,
    brandline: [BRAND.riello.name, "Oil Burners"],
    brandIds: ["riello"],
    h1: "Industrial Light Oil Burners",
    metaTitle: "Industrial Light Oil Burners | Gastech",
    metaDescription:
      "Light oil burners from 14 kW to 5,340 kW for boilers and furnaces. Riello burners supplied across India with installation and AMC.",
    lead: "One-stage, two-stage, three-stage and modulating light oil burners fired on gasoil or kerosene. Gastech supplies, sizes and services Riello light oil burners for steam, hot-water and process boilers across heating duty.",
    specs: [
      { value: "14 to 5340 kW", label: "Output range" },
      { value: "Gasoil / Kerosene", label: "Light fuels" },
      { value: "4 control modes", label: "One to modulating" },
      { value: "Boilers", label: "Steam & hot-water" },
    ],
    slides: [
      { cap: "Riello 40 G light-oil burner / One-stage", src: "/images/cutouts/riello-oil-one-stage.webp", alt: "Riello 40 G one-stage light-oil burner" },
      { cap: "Riello Gulliver RGD light-oil burner / Two-stage", src: "/images/cutouts/riello-oil-two-stage.webp", alt: "Riello Gulliver RGD two-stage light-oil burner" },
      { cap: "Riello Press T/G light-oil burner / Three-stage", src: "/images/cutouts/riello-oil-three-stage.webp", alt: "Riello Press T/G three-stage light-oil burner" },
      { cap: "Riello Press P/G light-oil burner / Modulating", src: "/images/cutouts/riello-oil-modulating.webp", alt: "Riello Press P/G modulating light-oil burner" },
    ],
    modelEyebrow: "Model range",
    modelTitle: "Four firing modes, one light fuel.",
    modelSub: "Capacities below are from the Gastech light oil range. Every burner is matched to your boiler, output and duty.",
    grid: 4,
    variants: [
      { idx: "01", kicker: "On / Off", title: "One-Stage", spec: "23.8 to 240 kW", desc: "Single-output firing for steady heat demand in small boilers and light heating duty." },
      { idx: "02", kicker: "High / Low", title: "Two-Stage", spec: "14 to 296 kW", desc: "Two output levels match demand more closely across civil and light-industrial boilers." },
      { idx: "03", kicker: "Stepped", title: "Three-Stage", spec: "830 to 5340 kW", desc: "Three output steps give finer capacity control for larger steam and hot-water boilers." },
      { idx: "04", kicker: "Continuous", title: "Modulating", spec: "415 to 4340 kW", desc: "Continuous output control holds set temperature or pressure under varying load." },
    ],
    specEyebrow: "Specifications",
    specTitle: "Sized to your duty.",
    specRows: [
      { k: "Brand", v: BRAND.riello.name },
      { k: "Fuels", v: "Light oil" },
      { k: "Applications", v: "Steam boilers, hot-water boilers, process and diathermic heating" },
    ],
    related: ["gas-trains", "gas-burners", "dual-fuel-burners", "pressure-regulators"],
    faq: [
      { q: "What fuels do light oil burners use?", a: "Light oil burners fire gasoil or kerosene, depending on the model." },
      { q: "Can one boiler run on gas and oil?", a: "Yes. A dual-fuel burner runs on gas or light oil and switches between them, so the boiler keeps firing if one fuel is cut." },
      { q: "Where are they applied?", a: "Steam boilers, hot-water boilers and process / diathermic heating duty." },
    ],
  },
  {
    slug: "dual-fuel-burners",
    route: "/products/burners/dual-fuel-burners/",
    navLabel: "Dual Fuel Burners",
    card: { tag: "Combustion", line: "Gas and light oil, for fuel security.", fact: "163 to 5000 kW" },
    brand: BRAND.riello.name,
    brandline: [BRAND.riello.name, "Dual Fuel"],
    brandIds: ["riello"],
    h1: "Dual-Fuel Burners",
    metaTitle: "Dual-Fuel Burners: Gas and Oil | Gastech Combustions",
    metaDescription:
      "Riello dual fuel burners: two stage 163-1,395 kW and modulating 407-5,000 kW. Switch between gas and oil. Supply and AMC from Gastech across India.",
    lead: "Burners that run on gas, on light oil, or on both, so a fuel supply interruption does not stop your process. Gastech supplies, sizes and services Riello dual fuel burners for boilers and heating duty where fuel flexibility and continuity matter.",
    specs: [
      { value: "163 to 5000 kW", label: "Output range" },
      { value: "Gas + Light Oil", label: "Dual-fuel firing" },
      { value: "2 control modes", label: "Two-stage & modulating" },
      { value: "Fuel backup", label: "Run-through security" },
    ],
    slides: [
      { cap: "Riello RLS dual-fuel burner / Two-stage", src: "/images/cutouts/riello-dual-two-stage.webp", alt: "Riello RLS two-stage dual-fuel burner" },
      { cap: "Riello GI/EMME dual-fuel burner / Modulating", src: "/images/cutouts/riello-dual-modulating.webp", alt: "Riello GI/EMME modulating dual-fuel burner" },
    ],
    modelEyebrow: "Model range",
    modelTitle: "Two fuels, two control modes.",
    modelSub: "Capacities below are from the Gastech dual fuel range. Every burner is matched to your boiler, fuels and duty.",
    grid: 3,
    variants: [
      { idx: "01", kicker: "High / Low", title: "Two-Stage", spec: "163 to 1395 kW", desc: "Two output levels fired on gas or oil, matching demand across civil and industrial boilers." },
      { idx: "02", kicker: "Continuous", title: "Modulating", spec: "407 to 5000 kW", desc: "Continuous output control holds set temperature or pressure while switching between fuels." },
      { idx: "03", kicker: "Fuel security", title: "Why dual fuel", img: "/images/gas-train/genset-dual-fuel-kit.jpg", alt: "Dual fuel gas train kit", sub: "Gas · light oil · combination", desc: "A second fuel keeps heat and steam online if the primary gas supply is cut, de-pressurised or priced out." },
    ],
    specEyebrow: "Specifications",
    specTitle: "Sized to your duty.",
    specRows: [
      { k: "Brand", v: BRAND.riello.name },
      { k: "Fuels", v: "Natural gas or LPG with light-oil (gasoil) backup, selected for the application" },
      { k: "Applications", v: "Steam boilers, hot-water boilers and process heating with fuel-security requirements" },
    ],
    related: ["gas-trains", "gas-burners", "light-oil-burners", "pressure-regulators"],
    faq: [
      { q: "Why choose a dual fuel burner?", a: "A dual-fuel burner fires gas or light oil, so firing continues if one fuel supply is interrupted. It is available in two-stage and modulating ranges, and the fuel configuration is confirmed for the application." },
      { q: "Can a diesel genset run on dual fuel?", a: "Yes. Gastech builds gas trains for dual-fuel genset kits (see Gas Trains)." },
    ],
  },
  {
    slug: "pressure-regulators",
    route: "/products/gas-regulation/pressure-regulators/",
    navLabel: "Gas Pressure Regulators",
    card: { tag: "Regulation", line: "Hold downstream pressure steady across the flow range.", fact: 'DN 1/2" to 12"' },
    brand: BRAND.pf.name,
    brandline: [BRAND.pf.name, "Gas Regulation"],
    brandIds: ["pf", "gastech"],
    h1: "Gas Pressure Regulators",
    metaTitle: "Gas Pressure Regulators for Industrial Use | Gastech",
    metaDescription:
      "Industrial gas pressure regulators by pressure class: low, medium-low and high-medium, direct or pilot operated. Pietro Fiorentini range from Gastech.",
    lead: "Pietro Fiorentini direct and pilot-operated gas regulators that hold downstream pressure steady across the flow range. Selected by gas type, inlet and outlet pressure and duty, from domestic low-pressure governors up to high/medium-pressure station regulators.",
    specs: [
      { value: 'DN 1/2" to 12"', label: "Nominal sizes" },
      { value: "Up to 250 bar", label: "Design pressure" },
      { value: "Direct & pilot", label: "Operation" },
      { value: "5 families", label: "Regulator families" },
    ],
    slides: [
      { cap: "APERFLUX 101 / High and medium pressure", src: "/images/cutouts/pf-aperflux-101.webp", alt: "APERFLUX 101 regulator" },
      { cap: "STAFLUX 185 / High and medium pressure", src: "/images/cutouts/pf-staflux-185.webp", alt: "STAFLUX 185 regulator" },
      { cap: "DIVAL 500 / Direct-operated regulator", src: "/images/cutouts/pf-dival-500.webp", alt: "Pietro Fiorentini DIVAL 500 regulator" },
      { cap: "FE 10 / Low pressure regulator", src: "/images/cutouts/pf-fe.webp", alt: "FE 10 regulator" },
    ],
    modelEyebrow: "Regulator families",
    modelTitle: "Three pressure classes.",
    modelSub: "Five direct-operated and pilot-operated groups.",
    grid: 3,
    variants: [
      { idx: "01", kicker: "Pilot operated", title: "High / Medium Pressure", img: "/images/cutouts/pf-aperflux-101.webp", alt: "Pietro Fiorentini APERFLUX 101 regulator", spec: 'DN 1" to 12"', sub: "Up to 250 bar design pressure", desc: "Station and cabin regulators for high inlet pressure with tight downstream control.", list: ["APERFLUX 101", "ASX 176", "REFLUX 819"] },
      { idx: "02", kicker: "Direct operated", title: "Medium / Low Pressure", img: "/images/cutouts/pf-dival-500.webp", alt: "Pietro Fiorentini DIVAL 500 direct-operated regulator", spec: 'DN 3/4" to 8"', sub: "Up to 20 bar design pressure", desc: "Plant and works regulation where a compact direct-acting regulator is enough.", list: ["DIVAL 500", "DIVAL 600", "NORVAL", "HP 100"] },
      { idx: "03", kicker: "Direct operated", title: "High / Medium Pressure - Direct", img: "/images/cutouts/pf-staflux-185.webp", alt: "STAFLUX 185 regulator", spec: 'DN 3/4" to 2"', sub: "Direct-operated regulator family", desc: "Direct-operated regulators listed for high and medium pressure. Confirm model-specific ratings when selecting a unit.", list: ["STAFLUX 185", "DIVAL 160 AP"] },
      { idx: "04", kicker: "Pilot operated", title: "Medium / Low Pressure - Pilot", img: "/images/cutouts/pf-aperval.webp", alt: "APERVAL regulator", spec: 'DN 1" to 4"', sub: "Up to 25 bar design pressure", desc: "Pilot-operated regulators listed for medium and low pressure.", list: ["APERVAL", "DIXI", "REVAL 182"] },
      { idx: "05", kicker: "Direct operated", title: "Low Pressure & Governors", img: "/images/cutouts/pf-fe.webp", alt: "Pietro Fiorentini FE 10 low pressure regulator", spec: 'DN 1/2" to 1"', sub: "Up to 8.6 bar design pressure", desc: "Low-pressure governors for burners, appliances and meter-set applications.", list: ["FE 10 / 25 / 50 / 100"] },
    ],
    specEyebrow: "Specifications",
    specTitle: "Family comparison.",
    columns: {
      headers: ["Parameter", "High / Medium", "Medium / Low", "Low Pressure"],
      rows: [
        ["Principle", "Pilot operated", "Direct operated", "Direct operated"],
        ["Nominal size DN", '1" to 12"', '3/4" to 8"', '1/2" to 1"'],
        ["Design pressure", "Up to 250 bar", "Up to 20 bar", "Up to 8.6 bar"],
        ["Min differential", "1 bar (rec. > 2 bar)", "0.1 bar", "0.1 bar"],
        ["Downstream Wd", "0.5 to 74 bar", "0.01 to 6 bar", "13 mbar to 4.5 bar"],
        ["Connections", "ASME B16.5 cl 150/300/600, PN 16 ISO 7005", "ASME B16.5 cl 150, PN 16 ISO 7005", "Threaded / flanged to size"],
        ["Models", "APERFLUX 101, ASX 176, REFLUX 819", "DIVAL 500, DIVAL 600, NORVAL, HP 100", "FE 10/25/50/100"],
      ],
    },
    specRows: [
      { k: "Brand", v: "Pietro Fiorentini (Italy)" },
      { k: "Media", v: "Natural gas, LPG, biogas and other non-corrosive gases" },
      { k: "Standards", v: "ASME B16.5 flange classes and PN 16 to ISO 7005" },
      { k: "Options", v: "Relief valves and slam shut-off valves for complete regulation trains" },
    ],
    related: ["gas-trains", "flow-meters", "safety-valves", "gas-burners"],
    faq: [
      { q: "Which gas types do Pietro Fiorentini regulators handle?", a: "Natural gas, LPG, biogas and other non-corrosive gases." },
      { q: "Can you supply a complete regulation train?", a: "Yes. With relief and slam shut-off valves, filters and metering, built as a Gastech gas train or regulating station." },
    ],
  },
  {
    slug: "flow-meters",
    route: "/products/gas-measurement/flow-meters/",
    navLabel: "Flow Meters",
    card: { tag: "Metering", line: "Gas measurement with electronic volume correction.", fact: "RPD and turbine" },
    brand: BRAND.pf.name,
    brandline: [BRAND.pf.name, "Gas Metering"],
    brandIds: ["pf", "gastech"],
    h1: "Gas Flow Meters",
    metaTitle: "Industrial Gas Flow Meters & Totalisers | Gastech",
    metaDescription:
      "Industrial gas flow meters: rotary and turbine. Pietro Fiorentini meters with EVC, bypass and RS485 options from Gastech Combustions.",
    lead: "Precise gas measurement with Pietro Fiorentini RPD positive-displacement and turbine meters, electronic volume correctors and intrinsically safe Ex barriers. Selected by gas type, flow range and connection, from metering stations to plant and skid duty.",
    specs: [
      { value: "0.5 to 6500 m³/h", label: "Flow range" },
      { value: "DN 40 to DN 300", label: "Nominal sizes" },
      { value: "EVC", label: "Corrected volume" },
      { value: "Hydrogen-ready", label: "Rotary & turbine" },
    ],
    slides: [
      { cap: "Turbine gas meter", src: "/images/cutouts/pf-im-tm.webp", alt: "Pietro Fiorentini turbine gas meter" },
      { cap: "Rotary gas meter", src: "/images/cutouts/pf-im-rm.webp", alt: "Pietro Fiorentini rotary gas meter" },
      { cap: "Electronic volume corrector", src: "/images/cutouts/pf-modus.webp", alt: "Pietro Fiorentini electronic volume corrector" },
    ],
    modelEyebrow: "Meter range",
    modelTitle: "Measure, then correct.",
    modelSub: "Two meter principles cover most gas duty, with electronic volume correction turning raw flow into standard, corrected volume.",
    grid: 3,
    variants: [
      { idx: "01", kicker: "Positive displacement", title: "RPD Meters", img: "/images/cutouts/pf-im-rm.webp", alt: "Pietro Fiorentini RPD rotary positive displacement meter", spec: "0.5 to 1000 m³/h", sub: "DN 40 to DN 150", desc: "RPD meters in hard anodized aluminium alloy or spheroidal graphite cast iron." },
      { idx: "02", kicker: "Turbine", title: "Turbine Meters", img: "/images/cutouts/pf-im-tm.webp", alt: "Pietro Fiorentini turbine gas meters", spec: "8 to 6500 m³/h", sub: "DN 50 to DN 300", desc: "Turbine meters in hard anodized aluminium alloy or carbon steel." },
      { idx: "03", kicker: "Correction", title: "EVC & Ex Barrier", img: "/images/cutouts/pf-modus.webp", alt: "Pietro Fiorentini electronic volume corrector", sub: "INT-S3/N · II(2)G [Ex ib Gb] IIA", desc: "Electronic volume correctors convert meter pulses with local pressure and temperature into standard volume, with intrinsically safe interfaces." },
    ],
    specEyebrow: "Specifications",
    specTitle: "RPD vs turbine.",
    columns: {
      headers: ["Parameter", "RPD Meters", "Turbine Meters"],
      rows: [
        ["Body", "Hard anodized aluminium alloy or spheroidal graphite cast iron", "Hard anodized aluminium alloy or carbon steel"],
        ["Nominal size DN", 'DN 40 to DN 150 (1 1/2" to 6")', "DN 50 to 200 (aluminium); DN 50 to 300 (carbon steel)"],
        ["Connections", "ANSI 150 ASME B16.5 or PN 16/25 EN 1092-1", "ANSI 150/300/600 ASME B16.5; PN 16 to 100 EN 1092-1"],
        ["Working temperature", "-25 °C to +55 °C", "-40 °C to +55 °C (steel body)"],
        ["Minimum flow", "0.5 m³/h", "8 m³/h"],
        ["Maximum flow", "1,000 m³/h", "6,500 m³/h"],
      ],
    },
    specRows: [
      { k: "Brand", v: "Pietro Fiorentini (Italy)" },
      { k: "Media", v: "Natural gas, LPG and other non-corrosive gases; hydrogen-ready rotary and turbine range" },
      { k: "Volume correction", v: "EVC records local pressure and temperature to compute standard (corrected) volume from meter pulses" },
      { k: "Hazardous areas", v: "INT-S3/N interface / Ex barrier, marking II(2)G [Ex ib Gb] IIA, installed outside the hazardous zone" },
    ],
    related: ["gas-trains", "pressure-regulators", "safety-valves", "gasvigil"],
    faq: [
      { q: "Which meter type should I choose?", a: "RPD meters run from 0.5 to 1,000 m³/h and turbine meters from 8 to 6,500 m³/h. Selection depends on the application." },
      { q: "Are the meters hydrogen-ready?", a: "Yes. Hydrogen versions of the IM-RM rotary and IM-TM turbine meters are available." },
      { q: "Can the meter come as a complete skid?", a: "Yes. We build flow-meter bypass assemblies with electronic volume correction and RS485 communication." },
    ],
  },
  {
    slug: "safety-valves",
    route: "/products/gas-regulation/safety-valves/",
    navLabel: "Safety Valves",
    card: { tag: "Gas safety", line: "Slam shut-off and relief for people and plant.", fact: "Slam shut-off" },
    brand: BRAND.pf.name,
    brandline: [BRAND.pf.name, "Gas Safety"],
    brandIds: ["pf"],
    h1: "Safety Shut-Off and Relief Valves",
    metaTitle: "Safety Shut-Off and Relief Valves | Gastech",
    metaDescription:
      "Pietro Fiorentini slam-shut valves for overpressure protection, design pressure up to 250 bar, up to DN 12. Authorised reseller Gastech Combustions.",
    lead: "Gas safety devices that protect people, plant and downstream equipment. Pietro Fiorentini slam shut-off valves cut the supply on failure, relief valves vent on overpressure, and governors hold downstream pressure, for natural gas and LPG regulation trains.",
    specs: [
      { value: "Up to 250 bar", label: "SSOV design pressure" },
      { value: 'DN up to 12"', label: "Nominal sizes" },
      { value: "-20 to +60 °C", label: "Design temperature" },
      { value: "EN 334 / 14382", label: "Standards" },
    ],
    slides: [
      { cap: "SBC 187 slam shut-off valve", src: "/images/cutouts/pf-sbc-187.webp", alt: "Pietro Fiorentini SBC 187 slam shut-off valve" },
      { cap: "PVS 782 pilot-operated relief valve", src: "/images/cutouts/pf-pvs-782.webp", alt: "Pietro Fiorentini PVS 782 relief valve" },
      { cap: "VS/AM 58 relief valve", src: "/images/cutouts/pf-vs-am-58.webp", alt: "Pietro Fiorentini VS/AM 58 relief valve" },
      { cap: "GOVAL direct-operated governor", src: "/images/cutouts/pf-goval.webp", alt: "Pietro Fiorentini GOVAL governor" },
    ],
    modelEyebrow: "Device range",
    modelTitle: "Three layers of protection.",
    modelSub: "Isolation, overpressure relief and pressure governing, matched to your regulation train and gas duty.",
    grid: 3,
    variants: [
      { idx: "01", kicker: "Isolation", title: "Slam Shut Off Valves", img: "/images/cutouts/pf-sbc-187.webp", alt: "Pietro Fiorentini SBC 187 slam shut-off valve", spec: "Up to 250 bar", desc: "Fast-acting valves that cut gas flow on overpressure or pressure drop, protecting downstream plant." },
      { idx: "02", kicker: "Relief", title: "Relief Valves", img: "/images/cutouts/pf-pvs-782.webp", alt: "Pietro Fiorentini PVS 782 relief valve", spec: "Up to 102 bar design", sub: "AG class 2.5 / 5 / 10", desc: "Vent on overpressure to hold downstream pressure within a safe band across BP, MP and TR duties." },
      { idx: "03", kicker: "Governing", title: "Direct-Operated Governors", img: "/images/cutouts/pf-goval.webp", alt: "Pietro Fiorentini GOVAL direct-operated governor", spec: 'DN 1/2" to 4"', sub: "GOVAL, STD, ZERO, RATIO", desc: "Maintain a set downstream pressure for low-pressure burners, appliances and meter-set duty." },
    ],
    specEyebrow: "Specifications",
    specTitle: "Device comparison.",
    columns: {
      headers: ["Parameter", "Slam Shut Off", "Relief Valves", "Governors"],
      rows: [
        ["Function", "Rapid gas isolation on failure", "Overpressure protection", "Downstream pressure control"],
        ["Design pressure", "Up to 250 bar", "Up to 102 bar", "Up to 1 bar"],
        ["Nominal size DN", 'Up to 12"', '1" up to 8"', '1/2" to 4"'],
        ["Key range", "ANSI 150/300/600 ASME B16.5, PN 16 EN 1092", "Who 15 to 7000 mbar; overpressure 500 / 1000 / 10000 mbar", "Min diff 2.5 / 20 mbar; Wd 5 to 300 mbar"],
        ["Standards", "End-to-end EN 334, EN 14382", "Accuracy class AG 2.5, 5, 10", "Direct operated"],
        ["Design temp", "-20 °C to +60 °C", "-20 °C to +60 °C", "Ambient gas service"],
      ],
    },
    specRows: [
      { k: "Brand", v: "Pietro Fiorentini (Italy)" },
      { k: "Media", v: "Natural gas, LPG and other non-corrosive gases" },
    ],
    related: ["gas-trains", "pressure-regulators", "flow-meters", "gasvigil"],
    faq: [
      { q: "What gas safety devices are supplied?", a: "Slam shut-off valves (rapid isolation on failure), relief valves (overpressure protection) and direct-operated governors (downstream pressure control)." },
      { q: "When does each device act?", a: "Slam shut-off valves close on overpressure or pressure drop; relief valves vent on overpressure; governors hold the set downstream pressure." },
    ],
  },
  {
    slug: "gas-trains",
    route: "/gas-trains/",
    navLabel: "Gas Trains",
    card: { tag: "Turnkey systems", line: "Skid-mounted trains configured to your duty.", fact: "Built in India" },
    brand: BRAND.gastech.name,
    brandline: [BRAND.gastech.name, "Gas Systems"],
    brandIds: ["gastech"],
    h1: "Gas Trains: Custom, Skid-Mounted, Application-Specific",
    metaTitle: "Leading Gas Train Manufacturer in India | Gastech",
    metaDescription:
      "Gastech Combustions designs and manufactures custom skid-mounted gas trains for burners, boilers and furnaces in India. Regulators, SSOV, filters, meters.",
    lead: "Engineered and manufactured for safe, reliable and precise control of fuel-gas supply to industrial burners and combustion systems. Each train is configured to your duty and supplied as a complete skid-mounted assembly.",
    specs: [
      { value: "Skid-mounted", label: "Complete assembly" },
      { value: "Application-based", label: "Configured to duty" },
      { value: "Safety built-in", label: "Shut-off & monitoring" },
      { value: "Tested", label: "Before handover" },
    ],
    slides: [
      { cap: "Gas train skid with inlet ball valve, gas filter and pressure regulator", src: `${IMG}/gas-train/gt-skid-labelled.jpg`, alt: "Gastech gas train skid with inlet ball valve, gas filter, pressure regulator and gauges on yellow pipework" },
      { cap: "Long-run gas train skid with filter and regulator", src: `${IMG}/gas-train/gt-skid-long.jpg`, alt: "Gastech gas train with ball valves, filter, regulator and gauge on yellow pipework" },
      { cap: "Gas train skid with control cabinet", src: `${IMG}/gas-train/gt-skid-cabinet.jpg`, alt: "Gastech gas train on a grey frame with filter, regulator and control cabinet" },
      { cap: "Flow meter bypass skid on a painted frame", src: `${IMG}/gas-train/gt-workshop-bypass.jpg`, alt: "Gastech flow meter bypass skid with yellow pipework and a display, on a white frame in the workshop" },
      { cap: "Compact gas train for monoblock and package burners", src: `${IMG}/gas-train/compact-monoblock.jpg`, alt: "Gastech compact gas train: ball valve, filter, regulator and gauges on yellow pipework" },
      { cap: "Customised gas train for monoblock burners", src: `${IMG}/gas-train/customized-monoblock.jpg`, alt: "Gastech customised gas train with regulators and gauges on a skid" },
      { cap: "Gas train for a textile stenter machine", src: `${IMG}/gas-train/textile-stenter.jpg`, alt: "Gastech gas train on a tubular frame for a textile stenter machine" },
      { cap: "Gas train for a steel plant", src: `${IMG}/gas-train/steel-plant.jpg`, alt: "Gastech gas train with regulators and control cabinet for a steel plant" },
      { cap: "Gas train for a dual fuel kit (genset)", src: `${IMG}/gas-train/genset-dual-fuel-kit.jpg`, alt: "Gastech gas train for a dual fuel genset kit" },
      { cap: "Flow meter with bypass assembly, EVC and ISB for RS485", src: `${IMG}/gas-train/flowmeter-bypass.jpg`, alt: "Gastech flow-meter bypass skid with control cabinet" },
    ],    modelEyebrow: "Configuration",
    modelTitle: "Three ways we build a train.",
    modelSub: "From a compact skid for a single burner to a full application gas supply, each train is engineered around the duty.",
    grid: 3,
    variants: [
      { idx: "01", kicker: "Compact", title: "Monoblock / Package Burners", img: "/images/gas-train/compact-monoblock.jpg", alt: "Compact monoblock gas train for package burners", desc: "Compact and customised trains that feed gas to monoblock and package burners, sized for boilers and single-burner duty." },
      { idx: "02", kicker: "Application", title: "Process & Plant Trains", img: "/images/gas-train/steel-plant.jpg", alt: "Gas train for a steel plant process", desc: "Dedicated gas supply for textile stenter machines, dual-fuel gensets, galvanising plants and steel-plant furnaces." },
      { idx: "03", kicker: "Turnkey", title: "Metering & Regulation Skids", img: "/images/gas-train/flowmeter-bypass.jpg", alt: "Skid with flow meter bypass and electronic volume correction", desc: "Flow-meter bypass assemblies with electronic volume correction and communication, built as a complete skid." },
    ],
    assembly: [
      { idx: "", kicker: "Isolation", title: "Shut-off valves", icon: "shield", img: "/images/cutouts/pf-sbc-187.webp", alt: "Safety shut-off valve", desc: "Manual and safety shut-off valves for positive gas isolation." },
      { idx: "", kicker: "Conditioning", title: "Filters", icon: "manifold", img: "/images/gas-train/compact-monoblock.jpg", alt: "Gas train filter section on a compact monoblock", desc: "Gas filtration that protects regulators, meters and burners downstream." },
      { idx: "", kicker: "Control", title: "Pressure regulators", icon: "gauge", img: "/images/cutouts/pf-fex.webp", alt: "Gas pressure regulator", desc: "Regulators that hold downstream pressure steady across the flow range." },
      { idx: "", kicker: "Monitoring", title: "Switches & meters", icon: "flow", img: "/images/cutouts/pf-im-tm.webp", alt: "Gas turbine flow meter", desc: "Pressure switches and flow meters for supervision and measurement." },
    ],
    specEyebrow: "Specifications",
    specTitle: "Engineered around your duty.",
    specRows: [
      { k: "Supply form", v: "Complete skid-mounted assembly, engineered and manufactured by Gastech" },
      { k: "Configuration basis", v: "Gas type, flow, inlet and outlet pressure, safety requirements and applicable standards" },
    ],
    related: ["pressure-regulators", "safety-valves", "flow-meters", "gas-burners"],
    faq: [
      { q: "Can you build a train for a dual-fuel genset?", a: "Yes. We build gas trains for dual-fuel genset kits, as well as for textile stenter machines, galvanising plants and steel-plant furnaces." },
      { q: "Can metering come with the train?", a: "Yes. We build flow-meter bypass assemblies with electronic volume correction and RS485 communication as a complete skid." },
      { q: "Who installs and commissions it?", a: "Our own team. The train is assembled and tested in our facility, then installed, commissioned and calibrated on site against the design duty." },
    ],
  },
  {
    slug: "valves",
    route: "/products/valves/electrogas-valves/",
    navLabel: "Valves & Actuation",
    card: { tag: "Valves", line: "Motorised, butterfly and port valves.", fact: `${VALVE_TYPES.length} valve types` },
    brand: BRAND.electrogas.name,
    brandline: [BRAND.electrogas.name, "Gas Valves"],
    brandIds: ["electrogas"],
    h1: "Electrogas Valves: Motorised, Butterfly and Port",
    metaTitle: "Electrogas Gas Valves: Motorised, Butterfly, Port | Gastech",
    metaDescription:
      "Electrogas motorised, butterfly and port valves for gas lines, specified with regulation and burners on a Gastech gas train.",
    lead: "Motorised, butterfly and port valves for gas lines. Gastech specifies Electrogas valves together with the regulation, metering and burners on your gas train, so isolation and control are selected as one system.",
    specs: [
      { value: "Motorised", label: "Valves" },
      { value: "Butterfly", label: "Valves" },
      { value: "Port", label: "Valves" },
      { value: "Skid-ready", label: "Built into gas trains" },
    ],
    slides: [
      { cap: "Butterfly valves / VF, VFT and VFH", src: "/images/cutouts/eg-butterfly-vf.webp", alt: "Electrogas VF, VFT and VFH butterfly valves" },
      { cap: "VMH motorised valve / Safety shut-off", src: "/images/cutouts/eg-motorised-vmh.webp", alt: "Electrogas VMH motorised safety shut-off valve" },
      { cap: "LMV motorised valve / Proportional flow control", src: "/images/cutouts/eg-motorised-lmv.webp", alt: "Electrogas LMV proportional flow control valve" },
    ],
    modelEyebrow: "Valve range",
    modelTitle: "Three valve types.",
    modelSub: "Motorised, butterfly and port valves.",
    grid: 3,
    variants: [],
    types: VALVE_TYPES,
    specEyebrow: "Specifications",
    specTitle: "Selected to your duty.",
    specRows: [
      { k: "Brand", v: BRAND.electrogas.name },
      { k: "Valve types", v: "Motorised, butterfly and port valves" },
      { k: "Selection basis", v: "Gas type, line size, pressure, safety requirements and applicable standards" },
      { k: "Typical use", v: "Together with Pietro Fiorentini regulation, Riello burners and Gasvigil detection on a Gastech gas train" },
      { k: "Datasheets", v: "Models, sizes and ratings are confirmed per application on request" },
    ],
    related: ["gas-trains", "pressure-regulators", "safety-valves", "gas-burners"],
    faq: [
      { q: "Which Electrogas valves do you supply?", a: "Motorised, butterfly and port valves for gas lines." },
      { q: "How do I choose a valve?", a: "Send us the gas type, line size, pressure and safety requirements. We specify the valve together with the rest of your gas train and send a quotation." },
      { q: "Can the valves come on a complete skid?", a: "Yes. We build them into Gastech gas trains with regulation, metering and safety devices." },
    ],
  },
  {
    slug: "gasvigil",
    route: "/brands/gasvigil/",
    navLabel: "Gas Leak Detection",
    card: { tag: "Leak detection", line: "Continuous sensing with automatic shutoff.", fact: "Fixed and portable" },
    brand: BRAND.gasvigil.name,
    brandline: [BRAND.gasvigil.name, "Gas Safety"],
    brandIds: ["gasvigil"],
    h1: "Gasvigil Gas Leak Detection Systems",
    metaTitle: "Gasvigil Gas Leak Detectors Reseller | Gastech",
    metaDescription:
      "Authorised Gasvigil reseller in India: fixed and portable gas leak detectors, GV 108 detector and panels for combustible and toxic gases, oxygen and carbon dioxide.",
    lead: "Continuous gas-leak sensing with automatic shutoff to protect people and plant. Gasvigil detectors and panels sense combustible gases such as LPG and methane, toxic gases such as carbon monoxide and hydrogen sulphide, and oxygen and carbon dioxide, alarm early and interlock the supply.",
    specs: [
      { value: "Multi-gas", label: "Combustible, toxic, O₂ & CO₂" },
      { value: "10 / 30% LEL", label: "Low / high alarm" },
      { value: "Exd IIC T6 Gb", label: "GV 108 explosion protection" },
      { value: "IP67", label: "GV 108 ingress protection" },
    ],
    slides: [
      { cap: "GV 108 gas detector", src: `${IMG}/Gasvigil/GV%20108%20Gas%20Detector.jpg`, alt: "Gasvigil GV 108 gas detector" },
      { cap: "Gas detector panel", src: `${IMG}/Gasvigil/GV%20108%20Panel.jpg`, alt: "Gasvigil Gas detector panel" },
      { cap: "Stand-alone detector unit", src: "/images/cutouts/gv-stand-alone.webp", alt: "Gasvigil stand-alone gas detector" },
      { cap: "Portable gas leak detector", src: "/images/cutouts/gv-portable-multi.webp", alt: "Gasvigil portable multi-gas detector" },
    ],
    modelEyebrow: "System range",
    modelTitle: "Fixed, panelled and portable detection.",
    modelSub: "From a single stand-alone detector to a multi-point panel that interlocks the gas supply.",
    grid: 4,
    variants: [
      { idx: "01", kicker: "Point sensor", title: "GV 108 Detector", img: "/images/Gasvigil/GV%20108%20Gas%20Detector.jpg", alt: "Gasvigil GV 108 gas detector", spec: "Wall-mount LCD", desc: "Fixed wall-mount detector with LCD that continuously monitors for gas presence and raises an audible and visual alarm at the set point." },
      { idx: "02", kicker: "Multi-point", title: "Gas Detector Panel", img: "/images/Gasvigil/GV%20108%20Panel.jpg", alt: "Gasvigil gas detector panel", spec: "Zoned interlock", desc: "Central panel that wires multiple detectors, shows zone status and drives alarm and automatic gas-shutoff interlocks across a plant." },
      { idx: "03", kicker: "Self-contained", title: "Stand-Alone Unit", img: "/images/cutouts/gv-stand-alone.webp", alt: "Gasvigil stand-alone gas detector", spec: "Built-in relay", desc: "Independent detector with built-in relay for local alarm and shutoff, ideal for kitchens, boiler rooms and single-hazard points." },
      { idx: "04", kicker: "Mobile", title: "Portable Detector", img: "/images/cutouts/gv-portable-multi.webp", alt: "Gasvigil portable multi-gas detector", spec: "Handheld", desc: "Handheld leak detector for surveys, commissioning and spot checks where fixed sensing is not installed." },
    ],
    specEyebrow: "Specifications",
    specTitle: "Sensing built for the hazard.",
    specRows: [
      { k: "Brand", v: BRAND.gasvigil.name },
      { k: "Combustible gases", v: "LPG, LNG, methane (CH₄), propane, butane, hydrogen (H₂), acetylene, ethylene and others on the GV 108 list, in %LEL" },
      { k: "Toxic gases", v: "Hydrogen sulphide (H₂S), carbon monoxide (CO), chlorine (Cl₂), ammonia (NH₃), sulphur dioxide (SO₂), benzene, formaldehyde, HCl, HCN, VOC and others on the GV 108 list" },
      { k: "Other gases", v: "Oxygen (O₂) and carbon dioxide (CO₂)" },
      { k: "Alarm points", v: "Low alarm 10% LEL, high alarm 30% LEL (GV 108)" },
      { k: "GV 108 ratings", v: "24 V DC supply; Exd IIC T6 Gb; IP67; fixed bracket or wall mounting" },
      { k: "Sensing", v: "Continuous, natural-diffusion sensing" },
      { k: "Display", v: "On-device LCD with status and alarm indication" },
            { k: "Output", v: "Alarm and automatic gas-shutoff interlock" },
      { k: "Configuration", v: "Single stand-alone point to multi-zone panelled systems" },
    ],
    related: ["gas-trains", "pressure-regulators", "safety-valves", "gas-burners"],
    faq: [
      { q: "Which gases can Gasvigil detect?", a: "Combustible gases such as LPG, LNG, methane, propane, butane and hydrogen, toxic gases such as H₂S, CO, chlorine, ammonia and SO₂, and oxygen and carbon dioxide. The GV 108 datasheet lists every gas." },
      { q: "Does it just alarm or also act?", a: "It alarms and provides an automatic gas-shutoff interlock, from a single stand-alone point to multi-zone panelled systems." },
      { q: "What protection rating does the GV 108 have?", a: "IP67, with an Exd IIC T6 Gb explosion-protection marking, on a 24 V DC supply." },
    ],
  },
];

/* Brand pages that use the product template but are not extra product
   categories, so category counts and the products hub ignore them. Only facts
   already published elsewhere on the site: no specs until datasheets arrive. */
export const PRODUCTS: Product[] = ALL_PRODUCTS;

const ALL_BRAND_PAGES: Product[] = [
  {
    slug: "electrogas",
    route: "/brands/electrogas/",
    navLabel: "Electrogas",
    card: { tag: "Valves", line: "Electrogas valves, selected and installed by Gastech.", fact: `${VALVE_TYPES.length} valve types` },
    askFor: "Electrogas valves",
    brand: BRAND.electrogas.name,
    brandline: [BRAND.electrogas.name, "Gas Valves"],
    brandIds: ["electrogas"],
    h1: "Electrogas in India: Gas Valves Supplied by Gastech",
    metaTitle: "Electrogas Gas Valves in India | Gastech",
    metaDescription:
      "Gastech Combustions is an Electrogas reseller in India: motorised, butterfly and port valves, selected, supplied and installed across India.",
    lead: "Gastech Combustions is a reseller of Electrogas in India. We select its motorised, butterfly and port valves to your duty, supply them on their own or built into a Gastech gas train, and install and commission them.",
    specs: [
      { value: String(VALVE_TYPES.length), label: "Valve types" },
      { value: "India", label: "Supplied across" },
      { value: "Skid-ready", label: "Built into gas trains" },
      { value: "On site", label: "Installed & commissioned" },
    ],
    slides: [
      { cap: "Butterfly valves / VF, VFT and VFH", src: "/images/cutouts/eg-butterfly-vf.webp", alt: "Electrogas VF, VFT and VFH butterfly valves" },
      { cap: "VMH motorised valve / Safety shut-off", src: "/images/cutouts/eg-motorised-vmh.webp", alt: "Electrogas VMH motorised safety shut-off valve" },
      { cap: "LMV motorised valve / Proportional flow control", src: "/images/cutouts/eg-motorised-lmv.webp", alt: "Electrogas LMV proportional flow control valve" },
    ],
    modelEyebrow: "Valve range",
    modelTitle: "The valves we supply.",
    modelSub: "Tell us the line and the duty, and we match the valve to it.",
    grid: 3,
    variants: [],
    types: VALVE_TYPES,
    specEyebrow: "Working with Gastech",
    specTitle: "From selection to commissioning.",
    specRows: [
      { k: "Supplied by", v: "Gastech Combustions, India" },
      { k: "Selection basis", v: "Gas type, line size, pressure, safety requirements and applicable standards" },
      { k: "Supply form", v: "Individual valves, or built into a Gastech skid-mounted gas train" },
      { k: "Support", v: "Installation, commissioning and annual maintenance by our own team" },
      { k: "Datasheets", v: "Models, sizes and ratings are confirmed per application on request" },
    ],
    related: ["valves", "gas-trains", "pressure-regulators", "safety-valves"],
    faq: [
      { q: "Is Gastech an Electrogas reseller?", a: "Yes. Gastech Combustions is a reseller of Electrogas valves in India." },
      { q: "Which Electrogas valves can you supply?", a: "Motorised, butterfly and port valves for gas lines." },
      { q: "Do you install the valves?", a: "Yes. Our own team installs and commissions them, on their own or as part of a gas train we build." },
    ],
  },
];

export const BRAND_PAGES: Product[] = ALL_BRAND_PAGES;

/** Every route rendered by the product template. */
export const ALL_PAGES: Product[] = [...PRODUCTS, ...BRAND_PAGES];

export const PRODUCT_MAP: Record<string, Product> = Object.fromEntries(
  ALL_PAGES.map((p) => [p.slug, p]),
);

const ROUTE_MAP: Record<string, Product> = Object.fromEntries(
  ALL_PAGES.map((p) => [p.route, p]),
);

/** Photos for a product's card: its cut-outs first, three at most. */
export function productShots(p: Product, first?: string) {
  const rank = (src: string) => (src === first ? 0 : cutout(src).kind === "cut" ? 1 : 2);
  return [...p.slides].sort((a, b) => rank(a.src) - rank(b.src)).slice(0, 3).map((s) => ({ src: s.src, alt: s.alt }));
}

export function getProduct(slug: string): Product | undefined {
  return PRODUCT_MAP[slug];
}

/**
 * Resolve a product from the segments a catch-all route receives, e.g.
 * ("/products/", ["burners","gas-burners"]). The prefix is required: a route
 * folder only ever hands over the segments beneath it, so rebuilding the path
 * without it would look up "/burners/gas-burners/" and miss every product.
 */
export function getProductByRoute(
  prefix: string,
  segments: string[],
): Product | undefined {
  return ROUTE_MAP[prefix + segments.join("/") + "/"];
}

/** Products whose canonical path sits under a given prefix, e.g. "/products/" . */
export function productsUnder(prefix: string): Product[] {
  return ALL_PAGES.filter((p) => p.route.startsWith(prefix) && p.route !== prefix);
}

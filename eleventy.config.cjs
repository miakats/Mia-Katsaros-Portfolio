// Eleventy builds the site: pages/*.njk + content/ → _site/ (what Vercel publishes).
// Mia never needs to touch this file. Every value from the editor is checked here,
// so a typo in Pages CMS can't break the page.

const clean = (v) => String(v || "").replace(/[^A-Za-z0-9 \-]/g, "").trim(); // font names
const hex = (v, fallback) => (/^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(String(v || "").trim()) ? String(v).trim() : fallback);
const casing = (v) => (["uppercase", "none", "capitalize", "lowercase"].includes(v) ? v : "uppercase");
const weight = (v) => (/^[1-9]00$/.test(String(v)) ? String(v) : "400");
const num = (v, min, max, fallback) => {
  const n = Number(v);
  return v === "" || v === null || v === undefined || Number.isNaN(n) ? fallback : Math.min(max, Math.max(min, n));
};
const fontStack = (name, fallback) => `"${name}", ${fallback}`;
const gf = (q) => `https://fonts.googleapis.com/css2?family=${q}&display=swap`;
const plus = (name) => name.replace(/ /g, "+");
const escAttr = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// "4:5", "4/5", "4 x 5" → "4 / 5"; "original" or blank → auto
const ratio = (v) => {
  const m = String(v || "").match(/^\s*(\d+(?:\.\d+)?)\s*[:/x×]\s*(\d+(?:\.\d+)?)\s*$/i);
  return m ? `${m[1]} / ${m[2]}` : "auto";
};
const focus = (v) => ({ top: "50% 20%", center: "50% 50%", bottom: "50% 85%" })[v] || "50% 50%";

module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.ignores.add("README.md");
  eleventyConfig.ignores.add("_site/**");

  // Changes on every build, so browsers always fetch the newest style sheet and script
  // (they're linked as style.css?v=<buildId>).
  eleventyConfig.addGlobalData("buildId", String(Date.now()));

  // So the build works before any extra page exists
  eleventyConfig.addGlobalData("newpages", {});

  // `d` = the content for the current page: content/<pageKey>.json, or an extra page from content/newpages/
  eleventyConfig.addGlobalData("eleventyComputed", {
    d: (data) => data.np || (data.pageKey && data[data.pageKey]) || {},
  });

  // Extra pages from content/newpages/*.json. The file name becomes the address (/my-page).
  // Skips unpublished pages and names that would clash with the built-in pages.
  const reserved = new Set(["index", "bio", "reel", "photos", "resume", "contact", "favicon", "assets"]);
  eleventyConfig.addCollection("extraPages", (api) => {
    const all = api.getAll();
    const pages = (all[0] && all[0].data.newpages) || {};
    return Object.entries(pages)
      .map(([file, p]) => ({ ...p, slug: file.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") }))
      .filter((p) => p.slug && !reserved.has(p.slug) && p.published !== false)
      .sort((x, y) => (x.order || 0) - (y.order || 0));
  });

  eleventyConfig.addFilter("trimSlash", (v) => String(v || "").replace(/\/+$/, ""));
  eleventyConfig.addFilter("ext", (v) => (String(v).match(/\.[a-z0-9]+$/i) || [""])[0]);
  eleventyConfig.addFilter("nameBreak", (name, twoLines) => {
    const esc = escAttr(name);
    return twoLines === false ? esc : esc.replace(" ", "<br>");
  });
  eleventyConfig.addFilter("youtubeId", (link) => {
    const v = String(link || "").trim();
    const m = v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : v.replace(/[^A-Za-z0-9_-]/g, "");
  });
  eleventyConfig.addFilter("isExternal", (link) => /^https?:\/\//.test(String(link || "")));
  eleventyConfig.addFilter("isFile", (link) => /\.(pdf|jpe?g|png|webp|zip|docx?)$/i.test(String(link || "")));

  // Links that follow Site settings: "email", "instagram", "resume", or any address
  eleventyConfig.addFilter("resolveLink", (item, s) => {
    const kind = (item && item.kind) || "custom";
    if (kind === "email") return "mailto:" + s.email;
    if (kind === "instagram") return "https://www.instagram.com/" + s.instagram + "/";
    if (kind === "resume") return s.resumePdf;
    return (item && item.link) || "/";
  });
  eleventyConfig.addFilter("resolveText", (item, s) => {
    const kind = (item && item.kind) || "custom";
    if (item && item.text) return item.text;
    if (kind === "email") return s.email;
    if (kind === "instagram") return "@" + s.instagram;
    return (item && item.label) || "";
  });

  // class + style for a photo group from its layout settings
  eleventyConfig.addFilter("picsAttrs", (layout, extraClass) => {
    const l = layout || {};
    const style = l.style === "grid" ? "grid" : "staggered";
    const cols = num(l.columns, 1, 8, 3);
    const tablet = num(l.tabletColumns, 1, 8, Math.min(cols, 2));
    const phone = num(l.phoneColumns, 1, 4, 1);
    const vars = [
      `--cols:${cols}`,
      `--cols-tablet:${tablet}`,
      `--cols-phone:${phone}`,
      `--gap:${num(l.spacing, 0, 80, 16)}px`,
      `--ratio:${ratio(l.shape)}`,
      `--focus:${focus(l.crop)}`,
    ];
    return `class="pics ${style}${extraClass ? " " + extraClass : ""}" style="${vars.join(";")}"`;
  });

  // Google Fonts <link>s for the site fonts plus this page's optional fonts.
  // Each font gets its own link so one unavailable weight can't break the others.
  eleventyConfig.addFilter("fontLinks", (s, pageFonts) => {
    const pf = pageFonts || {};
    const headings = [clean(s.headingFont), clean(pf.heading)].filter(Boolean);
    const bodies = [clean(s.bodyFont), clean(pf.body)].filter(Boolean);
    const w = weight(s.headingWeight);
    const links = new Set();
    for (const f of headings) {
      links.add(gf(plus(f)));
      if (w !== "400") links.add(gf(`${plus(f)}:wght@${w}`));
    }
    for (const f of bodies) {
      links.add(gf(plus(f)));
      links.add(gf(`${plus(f)}:ital,wght@0,400;0,600;0,700;1,400`));
    }
    return [...links];
  });

  // CSS variables from content/settings.json (overrides the defaults in style.css)
  eleventyConfig.addFilter("settingsCss", (s, bodyClass, pageFonts, pageExtra) => {
    const c = s.colors || {};
    const z = s.sizes || {};
    const vars = [
      `--bg:${hex(c.background, "#f3f1ee")}`,
      `--ink:${hex(c.text, "#141414")}`,
      `--accent:${hex(c.accent, "#8b1e24")}`,
      `--muted:${hex(c.muted, "#5d5a57")}`,
      `--line:${hex(c.lines, "#d9d5d0")}`,
      `--surface:${hex(c.formBox, "#ffffff")}`,
      `--heading-case:${casing(s.headingCase)}`,
      `--label-case:${casing(s.labelCase)}`,
      `--display-weight:${weight(s.headingWeight)}`,
      `--heading-scale:${num(z.headingSize, 50, 200, 100) / 100}`,
      `--text-size:${num(z.textSize, 12, 26, 17)}px`,
      `--max:${num(z.pageWidth, 700, 2000, 1160)}px`,
    ];
    if (clean(s.headingFont)) vars.push(`--display:${fontStack(clean(s.headingFont), '"Arial Black", Arial, sans-serif')}`);
    if (clean(s.bodyFont)) vars.push(`--body:${fontStack(clean(s.bodyFont), '"Helvetica Neue", Arial, sans-serif')}`);
    let css = `:root{${vars.join(";")}}`;
    const pf = pageFonts || {};
    const pageClass = String(bodyClass || "").split(" ")[0];
    const pageVars = [];
    if (clean(pf.heading)) pageVars.push(`--display:${fontStack(clean(pf.heading), "sans-serif")}`);
    if (clean(pf.body)) pageVars.push(`--body:${fontStack(clean(pf.body), "sans-serif")}`);
    if (pageClass && pageVars.length) css += `.${pageClass} main{${pageVars.join(";")}}`;
    if (pageExtra) css += pageExtra;
    return css;
  });

  eleventyConfig.addFilter("heroDark", (v) => `.hero{--hero-dark:${num(v, 0, 200, 100) / 100}}`);
  eleventyConfig.addFilter("initials", (v) => escAttr(String(v || "").slice(0, 3)));
  eleventyConfig.addFilter("safeColor", (v, fallback) => hex(v, fallback));

  return {
    dir: { input: ".", includes: "templates", data: "content", output: "_site" },
    templateFormats: ["njk"],
    htmlTemplateEngine: "njk",
  };
};

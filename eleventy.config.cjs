// Eleventy builds the site: pages/*.njk + content/*.json → _site/ (what Vercel publishes).
// Mia never needs to touch this file.

const clean = (v) => String(v || "").replace(/[^A-Za-z0-9 \-]/g, "").trim(); // font names: letters, digits, spaces, dashes
const hex = (v, fallback) => (/^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(String(v || "").trim()) ? String(v).trim() : fallback);
const casing = (v) => (["uppercase", "none", "capitalize", "lowercase"].includes(v) ? v : "uppercase");
const weight = (v) => (/^[1-9]00$/.test(String(v)) ? String(v) : "400");
const fontStack = (name, fallback) => `"${name}", ${fallback}`;
const gf = (q) => `https://fonts.googleapis.com/css2?family=${q}&display=swap`;
const plus = (name) => name.replace(/ /g, "+");

module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.ignores.add("README.md");
  eleventyConfig.ignores.add("_site/**");

  // `d` = the content file for the current page (content/<pageKey>.json)
  eleventyConfig.addGlobalData("eleventyComputed", {
    d: (data) => (data.pageKey && data[data.pageKey]) || {},
  });

  eleventyConfig.addFilter("trimSlash", (v) => String(v || "").replace(/\/+$/, ""));
  eleventyConfig.addFilter("ext", (v) => (String(v).match(/\.[a-z0-9]+$/i) || [""])[0]);
  eleventyConfig.addFilter("nameBreak", (name) => {
    const esc = String(name).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    return esc.replace(" ", "<br>");
  });
  eleventyConfig.addFilter("youtubeId", (link) => {
    const v = String(link || "").trim();
    const m = v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : v.replace(/[^A-Za-z0-9_-]/g, "");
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
  eleventyConfig.addFilter("settingsCss", (s, bodyClass, pageFonts) => {
    const c = s.colors || {};
    const vars = [
      `--bg:${hex(c.background, "#f3f1ee")}`,
      `--ink:${hex(c.text, "#141414")}`,
      `--accent:${hex(c.accent, "#8b1e24")}`,
      `--muted:${hex(c.muted, "#5d5a57")}`,
      `--line:${hex(c.lines, "#d9d5d0")}`,
      `--heading-case:${casing(s.headingCase)}`,
      `--label-case:${casing(s.labelCase)}`,
      `--display-weight:${weight(s.headingWeight)}`,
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
    return css;
  });

  return {
    dir: { input: ".", includes: "templates", data: "content", output: "_site" },
    templateFormats: ["njk"],
    htmlTemplateEngine: "njk",
  };
};

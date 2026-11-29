import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import pluginRss from "@11ty/eleventy-plugin-rss";

export default function (eleventyConfig) {
  // Feed filters: absoluteUrl, dateToRfc3339, getNewestCollectionItemDate.
  eleventyConfig.addPlugin(pluginRss);

  // Build-time Prism highlighting: no JavaScript shipped to readers.
  eleventyConfig.addPlugin(syntaxHighlight);

  // Drafts are left out of production builds but shown under `npm start` so they can be previewed.
  eleventyConfig.addPreprocessor("drafts", "*", (data) => {
    if (data.draft && process.env.ELEVENTY_RUN_MODE === "build") return false;
  });

  // Date -> "Nov 2026" (UTC, so the day never shifts with the build machine's timezone).
  eleventyConfig.addFilter("displayDate", (date) =>
    new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(date),
  );

  // Date -> "2026-03-01" for <time datetime>.
  eleventyConfig.addFilter("htmlDateString", (date) => date.toISOString().slice(0, 10));

  // Posts newest first; ties broken by slug so the order is deterministic.
  eleventyConfig.addCollection("writing", (api) =>
    api
      .getFilteredByTag("posts")
      .sort((a, b) => b.date - a.date || a.fileSlug.localeCompare(b.fileSlug)),
  );

  // Every page that uses a layout gets a wallpaper (see src/art.11ty.js).
  eleventyConfig.addCollection("artPages", (api) => api.getAll().filter((item) => item.data.layout));

  return {
    dir: { input: "src", output: "_site" },
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
  };
}

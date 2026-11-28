export default function (eleventyConfig) {
  // Files with `draft: true` produce no output and appear in no collection.
  eleventyConfig.addPreprocessor("drafts", "*", (data) => {
    if (data.draft) return false;
  });

  // Date -> "Nov 2026" (UTC, so the day never shifts with the build machine's timezone).
  eleventyConfig.addFilter("displayDate", (date) =>
    new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(date),
  );

  return {
    dir: { input: "src", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}

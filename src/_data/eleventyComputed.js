// Per-page wallpaper naming, available to every template.
// The file on disk uses the raw slug; the URL is percent-encoded so any slug works in CSS.
export default {
  artSlug: (data) => {
    const slug = data.page.fileSlug;
    return !slug || slug === "index" ? "home" : slug;
  },
  artUrl: (data) => `/art/${encodeURIComponent(data.artSlug)}.svg`,
};

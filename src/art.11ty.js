import { art, seedFromString } from "../lib/brush.js";

// Writes one wallpaper SVG per page that uses a layout (home, posts, About, 404).
export default class {
  data() {
    return {
      pagination: { data: "collections.artPages", size: 1, alias: "item" },
      permalink: (data) => `/art/${data.item.data.artSlug}.svg`,
      eleventyExcludeFromCollections: true,
    };
  }

  render({ item }) {
    return art(item.data.mood ?? "mixed", seedFromString(item.data.artSlug));
  }
}

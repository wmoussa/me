// Directory data for every post. A JS file (not posts.json) so the permalink is a
// function and Markdown never has to be run through a template engine.
export default {
  layout: "post.njk",
  tags: "posts",
  permalink: (data) => `/${data.page.fileSlug}/`,
};

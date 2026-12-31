export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/css": "css" });
  eleventyConfig.addPassthroughCopy({ "src/img": "img" });
  eleventyConfig.addPassthroughCopy({ "src/CNAME": "CNAME" });
  eleventyConfig.addPassthroughCopy({ "src/robots.txt": "robots.txt" });

  // ブログ記事（src/blog/*.md）。draft: true の記事は公開しない
  eleventyConfig.addCollection("posts", (api) =>
    api
      .getFilteredByGlob("src/blog/*.md")
      .filter((p) => !p.data.draft)
      .sort((a, b) => b.date - a.date)
  );

  eleventyConfig.addFilter("jaDate", (d) => {
    const dt = new Date(d);
    return `${dt.getFullYear()}年${dt.getMonth() + 1}月${dt.getDate()}日`;
  });
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  // 著作表示の年。公開の作業はUTCで動くので、日本時間の年にそろえる
  eleventyConfig.addGlobalData("year", () =>
    new Intl.DateTimeFormat("en", { timeZone: "Asia/Tokyo", year: "numeric" }).format(new Date())
  );
  // タグが1つでも一致する記事だけを返す（サービスページの「関連する記事」用）
  eleventyConfig.addFilter("withTags", (posts, tags) =>
    posts.filter((p) => (p.data.tags || []).some((t) => tags.includes(t)))
  );
  // 今見ている記事を除き、同じタグの記事を先に並べる（記事末尾の「あわせて読む」用）
  eleventyConfig.addFilter("relatedTo", (posts, url, tags) => {
    const score = (p) => (p.data.tags || []).filter((t) => (tags || []).includes(t)).length;
    return posts.filter((p) => p.url !== url).sort((a, b) => score(b) - score(a) || b.date - a.date);
  });
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v).replace(/</g, "\\u003c"));

  // 「**「強調」**です」のように、かっこと文字が隣り合う日本語の強調は、標準の変換だと ** が画面に残る。
  // 先に <strong> へ置き換えておく
  eleventyConfig.addPreprocessor("ja-strong", "md", (data, content) =>
    content.replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>")
  );
  eleventyConfig.addFilter("limit", (arr, n) => arr.slice(0, n));

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}

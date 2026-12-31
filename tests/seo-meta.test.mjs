import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const distDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "dist"
);

const SITE_ORIGIN = "https://fastcodeguru.org";
const TAGLINE =
  "Software engineering with AI, from first design to tested code";
const SITE_DESC =
  "Engineering articles by Carlos Reyes on software performance, correctness, and AI-assisted development. Explore consulting and tutoring for all ages.";
const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/images/fastcodeguru-logo-1200x630.png`;

let cachedPages;

function decodeHtml(value) {
  return value
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
}

function walkHtmlFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkHtmlFiles(fullPath));
    } else if (entry.name.endsWith(".html")) {
      files.push(fullPath);
    }
  }
  return files;
}

function parseMetaTags(html) {
  const tags = html.match(/<meta\b(?:[^>"']|"[^"]*"|'[^']*')*>/g) ?? [];
  return tags.map(tag => {
    const attrs = {};
    for (const match of tag.matchAll(/([\w:-]+)="([^"]*)"/g)) {
      attrs[match[1]] = decodeHtml(match[2]);
    }
    return attrs;
  });
}

function metaContent(tags, attr, value) {
  return tags.find(tag => tag[attr] === value)?.content;
}

function loadPages() {
  if (cachedPages) return cachedPages;

  if (!existsSync(distDir) || !statSync(distDir).isDirectory()) {
    throw new Error(
      "dist/ does not exist. Run `pnpm run build` before running tests."
    );
  }

  cachedPages = walkHtmlFiles(distDir).map(file => {
    const html = readFileSync(file, "utf8");
    const meta = parseMetaTags(html);
    return {
      file: `/${path.relative(distDir, file).split(path.sep).join("/")}`,
      html,
      title: decodeHtml(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "")
        .replace(/\s+/g, " ")
        .trim(),
      description: metaContent(meta, "name", "description"),
      ogTitle: metaContent(meta, "property", "og:title"),
      ogDescription: metaContent(meta, "property", "og:description"),
      ogUrl: metaContent(meta, "property", "og:url"),
      ogImage: metaContent(meta, "property", "og:image"),
      twitterCard: metaContent(meta, "property", "twitter:card"),
      twitterTitle: metaContent(meta, "property", "twitter:title"),
      twitterDescription: metaContent(meta, "property", "twitter:description"),
      twitterUrl: metaContent(meta, "property", "twitter:url"),
      twitterImage: metaContent(meta, "property", "twitter:image"),
      robots: metaContent(meta, "name", "robots"),
    };
  });

  return cachedPages;
}

function pageByFile(file) {
  return loadPages().find(page => page.file === file);
}

test("build contains the expected pages", () => {
  const files = new Set(loadPages().map(page => page.file));
  assert.ok(files.size > 100, `only found ${files.size} HTML pages`);
  for (const expected of [
    "/index.html",
    "/about/index.html",
    "/posts/index.html",
    "/archives/index.html",
    "/tags/index.html",
  ]) {
    assert.ok(files.has(expected), `missing ${expected}`);
  }
});

test("every page has consistent link-preview metadata", () => {
  const failures = [];

  for (const page of loadPages()) {
    const problems = [];

    if (!page.title) problems.push("missing <title>");
    if (!page.description) problems.push("missing meta description");
    if (page.description !== page.ogDescription) {
      problems.push("og:description differs from meta description");
    }
    if (page.description !== page.twitterDescription) {
      problems.push("twitter:description differs from meta description");
    }
    if (!page.ogTitle) problems.push("missing og:title");
    if (page.ogTitle !== page.twitterTitle) {
      problems.push("twitter:title differs from og:title");
    }
    if (page.ogTitle !== page.title) {
      problems.push("og:title differs from <title>");
    }
    if (page.twitterCard !== "summary_large_image") {
      problems.push("twitter:card is not summary_large_image");
    }

    for (const [name, value] of [
      ["og:url", page.ogUrl],
      ["twitter:url", page.twitterUrl],
    ]) {
      try {
        const url = new URL(value);
        if (url.origin !== SITE_ORIGIN) {
          problems.push(`${name} has wrong origin: ${value}`);
        }
      } catch {
        problems.push(`${name} is not a valid absolute URL: ${value}`);
      }
    }
    if (page.ogUrl !== page.twitterUrl) {
      problems.push("twitter:url differs from og:url");
    }

    if (problems.length > 0) {
      failures.push(`${page.file}: ${problems.join("; ")}`);
    }
  }

  assert.deepEqual(failures, []);
});

test("every page's preview image is absolute, correctly hosted, and exists", () => {
  const failures = [];
  const allowedExtensions = new Set([".png", ".jpg", ".jpeg", ".webp"]);

  for (const page of loadPages()) {
    const problems = [];

    if (!page.ogImage) problems.push("missing og:image");
    if (page.ogImage !== page.twitterImage) {
      problems.push("twitter:image differs from og:image");
    }

    if (page.ogImage) {
      let url;
      try {
        url = new URL(page.ogImage);
      } catch {
        problems.push(`og:image is not a valid absolute URL: ${page.ogImage}`);
      }

      if (url) {
        if (url.protocol !== "https:") {
          problems.push(`og:image is not https: ${page.ogImage}`);
        }
        if (url.origin !== SITE_ORIGIN) {
          problems.push(
            `og:image is hosted on wrong origin (${url.origin}): ${page.ogImage}`
          );
        }
        if (url.pathname.includes("//")) {
          problems.push(`og:image path contains double slash: ${page.ogImage}`);
        }
        if (!allowedExtensions.has(path.extname(url.pathname).toLowerCase())) {
          problems.push(`og:image has unexpected file type: ${page.ogImage}`);
        }

        const imageFile = path.join(distDir, decodeURIComponent(url.pathname));
        if (
          !imageFile.startsWith(distDir + path.sep) ||
          !existsSync(imageFile) ||
          !statSync(imageFile).isFile() ||
          statSync(imageFile).size === 0
        ) {
          problems.push(
            `og:image does not resolve to a non-empty file in dist/: ${url.pathname}`
          );
        }
      }
    }

    if (problems.length > 0) {
      failures.push(`${page.file}: ${problems.join("; ")}`);
    }
  }

  assert.deepEqual(failures, []);
});

test("home page previews show the site tagline and branded image", () => {
  const home = pageByFile("/index.html");
  assert.ok(home, "missing home page");

  const visibleHeading = decodeHtml(
    home.html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? ""
  )
    .replace(/\s+/g, " ")
    .trim();

  assert.equal(visibleHeading, TAGLINE);
  assert.equal(home.description, TAGLINE);
  assert.equal(home.ogDescription, TAGLINE);
  assert.equal(home.twitterDescription, TAGLINE);
  assert.equal(home.ogImage, DEFAULT_OG_IMAGE);
  assert.equal(home.twitterImage, DEFAULT_OG_IMAGE);
  assert.equal(home.ogUrl, `${SITE_ORIGIN}/`);
});

test("default social image is a 1200x630 PNG in the build output", () => {
  const imageFile = path.join(
    distDir,
    "images",
    "fastcodeguru-logo-1200x630.png"
  );
  assert.ok(
    existsSync(imageFile),
    "default social image is missing from dist/"
  );

  const buffer = readFileSync(imageFile);
  const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  assert.deepEqual([...buffer.subarray(0, 8)], pngSignature);
  assert.equal(buffer.readUInt32BE(16), 1200, "unexpected image width");
  assert.equal(buffer.readUInt32BE(20), 630, "unexpected image height");
});

test("sitemap excludes tag pages", () => {
  const sitemapFile = path.join(distDir, "sitemap-0.xml");
  assert.ok(existsSync(sitemapFile), "missing sitemap-0.xml");
  const xml = readFileSync(sitemapFile, "utf8");
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    match => new URL(decodeHtml(match[1])).pathname
  );

  assert.ok(paths.includes("/"), "sitemap is missing the home page");
  assert.ok(
    paths.some(p => p.startsWith("/posts/")),
    "sitemap is missing post pages"
  );
  assert.deepEqual(
    paths.filter(p => p === "/tags" || p.startsWith("/tags/")),
    [],
    "tag pages leaked into the sitemap"
  );
});

test("tag pages are marked noindex, follow and other pages are not", () => {
  const failures = [];

  for (const page of loadPages()) {
    const isTagPage = page.file.startsWith("/tags/");
    if (isTagPage && page.robots !== "noindex, follow") {
      failures.push(
        `${page.file}: expected robots "noindex, follow", got ${JSON.stringify(page.robots)}`
      );
    }
    if (!isTagPage && page.robots !== undefined) {
      failures.push(
        `${page.file}: unexpected robots meta ${JSON.stringify(page.robots)}`
      );
    }
  }

  assert.deepEqual(failures, []);
});

test("non-home pages keep their own descriptions and images", () => {
  const pages = loadPages();
  const nonHomeWithTagline = pages.filter(
    page =>
      page.file !== "/index.html" &&
      [page.description, page.ogDescription, page.twitterDescription].includes(
        TAGLINE
      )
  );
  assert.deepEqual(
    nonHomeWithTagline.map(page => page.file),
    [],
    "tagline leaked onto non-home pages"
  );

  for (const file of [
    "/archives/index.html",
    "/tags/index.html",
    "/posts/index.html",
    "/404.html",
  ]) {
    const page = pageByFile(file);
    assert.ok(page, `missing ${file}`);
    assert.equal(page.description, SITE_DESC, `${file} description`);
  }

  const about = pageByFile("/about/index.html");
  assert.ok(about, "missing about page");
  assert.match(about.description, /^Meet Carlos Reyes/);
  assert.equal(about.ogDescription, about.description);
  assert.equal(about.ogImage, DEFAULT_OG_IMAGE);

  const postWithOwnImage = pages.find(
    page => page.file.startsWith("/posts/") && page.ogImage !== DEFAULT_OG_IMAGE
  );
  assert.ok(postWithOwnImage, "expected a post with its own og:image");
  assert.notEqual(postWithOwnImage.description, SITE_DESC);
  assert.notEqual(postWithOwnImage.description, TAGLINE);
  assert.equal(postWithOwnImage.twitterImage, postWithOwnImage.ogImage);
});

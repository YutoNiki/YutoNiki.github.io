#!/usr/bin/env python3
"""
Import note (WordPress WXR / .xml or .zip) export into the static blog.

Usage:
  python3 scripts/import_wxr.py path/to/note-export.xml
  python3 scripts/import_wxr.py path/to/note-export.zip
  python3 scripts/import_wxr.py --demo
"""

from __future__ import annotations

import argparse
import datetime as dt
import html
import re
import shutil
import sys
import tempfile
import urllib.parse
import xml.etree.ElementTree as ET
import zipfile
from dataclasses import dataclass, field
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
BLOG_DIR = REPO_ROOT / "blog"
POSTS_DIR = BLOG_DIR / "posts"
ASSETS_DIR = BLOG_DIR / "assets"

NS = {
    "content": "http://purl.org/rss/1.0/modules/content/",
    "excerpt": "http://wordpress.org/export/1.2/excerpt/",
    "wp": "http://wordpress.org/export/1.2/",
    "dc": "http://purl.org/dc/elements/1.1/",
}


@dataclass
class Post:
    title: str
    slug: str
    date: dt.datetime
    body_html: str
    excerpt: str
    tags: list[str] = field(default_factory=list)
    source_url: str = ""


def sanitize_slug(raw_slug: str, post_id: str, date: dt.datetime, used: set[str]) -> str:
    decoded = urllib.parse.unquote(raw_slug or "").strip()
    ascii_slug = re.sub(r"[^a-zA-Z0-9_-]+", "-", decoded).strip("-").lower()
    if not ascii_slug:
        base = f"{date.strftime('%Y%m%d')}-{post_id or 'post'}"
    else:
        base = ascii_slug[:80]

    candidate = base
    suffix = 2
    while candidate in used:
        candidate = f"{base}-{suffix}"
        suffix += 1
    used.add(candidate)
    return candidate


def parse_date(wp_date: str | None, pub_date: str | None) -> dt.datetime:
    if wp_date:
        for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%dT%H:%M:%S", "%Y-%m-%d"):
            try:
                return dt.datetime.strptime(wp_date.strip(), fmt)
            except ValueError:
                pass
    if pub_date:
        try:
            from email.utils import parsedate_to_datetime
            parsed = parsedate_to_datetime(pub_date.strip())
            return parsed.replace(tzinfo=None)
        except Exception:
            pass
    return dt.datetime.now()


def clean_html_body(raw_html: str) -> str:
    content = (raw_html or "").strip()

    # Remove <script> and <style> blocks
    content = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", "", content, flags=re.IGNORECASE | re.DOTALL)

    # Rewrite local assets/ paths so they resolve from blog/posts/<slug>.html
    content = re.sub(
        r'((?:src|href)=["\'])(?:\./|/)?(assets/[^"\']+)(["\'])',
        r"\1../\2\3",
        content,
        flags=re.IGNORECASE,
    )

    # Clean empty paragraphs with only <br> or whitespace
    content = re.sub(r"<p>\s*(?:<br\s*/?>\s*)*</p>", "", content, flags=re.IGNORECASE)

    # If content has no block-level HTML tags (plain text / simple line breaks), wrap paragraphs
    if content and not re.search(r"<(?:p|h[1-6]|ul|ol|blockquote|pre|figure|div|table)\b", content, re.IGNORECASE):
        paragraphs = [p.strip() for p in re.split(r"\n{2,}", content) if p.strip()]
        content = "\n".join(f"<p>{p.replace(chr(10), '<br />')}</p>" for p in paragraphs)

    return content


def strip_tags(raw_html: str) -> str:
    text = re.sub(r"<[^>]+>", " ", raw_html or "")
    text = html.unescape(text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def make_excerpt(body_html: str, raw_excerpt: str = "", limit: int = 140) -> str:
    source = strip_tags(raw_excerpt) or strip_tags(body_html)
    if len(source) <= limit:
        return source
    return source[:limit].rstrip() + "…"


def parse_wxr(xml_path: Path, include_drafts: bool = False) -> list[Post]:
    tree = ET.parse(xml_path)
    root = tree.getroot()
    channel = root.find("channel")
    if channel is None:
        raise ValueError("Invalid WXR file: missing <channel> element.")

    posts: list[Post] = []
    used_slugs: set[str] = set()

    for idx, item in enumerate(channel.findall("item"), start=1):
        post_type = (item.findtext("wp:post_type", default="post", namespaces=NS) or "post").strip()
        if post_type not in ("post", ""):
            continue

        status = (item.findtext("wp:status", default="publish", namespaces=NS) or "publish").strip()
        if status != "publish" and not include_drafts:
            continue

        title = (item.findtext("title") or "Untitled").strip()
        post_id = (item.findtext("wp:post_id", default=str(idx), namespaces=NS) or str(idx)).strip()
        raw_slug = (item.findtext("wp:post_name", default="", namespaces=NS) or "").strip()
        wp_date = item.findtext("wp:post_date", default="", namespaces=NS)
        pub_date = item.findtext("pubDate", default="")
        date = parse_date(wp_date, pub_date)

        raw_body = item.findtext("content:encoded", default="", namespaces=NS) or ""
        raw_excerpt = item.findtext("excerpt:encoded", default="", namespaces=NS) or ""
        body_html = clean_html_body(raw_body)
        excerpt = make_excerpt(body_html, raw_excerpt)

        tags: list[str] = []
        for cat in item.findall("category"):
            tag_text = (cat.text or "").strip()
            if tag_text and tag_text not in tags:
                tags.append(tag_text)

        link = (item.findtext("link") or "").strip()
        source_url = link if link.startswith("http") else ""

        slug = sanitize_slug(raw_slug, post_id, date, used_slugs)
        posts.append(
            Post(
                title=title,
                slug=slug,
                date=date,
                body_html=body_html,
                excerpt=excerpt,
                tags=tags,
                source_url=source_url,
            )
        )

    posts.sort(key=lambda p: p.date, reverse=True)
    return posts


def render_header(root_rel: str, is_blog: bool = True) -> str:
    blog_current = ' aria-current="page"' if is_blog else ""
    blog_href = f"{root_rel}blog/"
    return f"""  <header class="site-header">
    <div class="container header-inner">
      <a href="{root_rel}index.html" class="brand">
        <span class="brand-name">Yuto Niki</span>
        <span class="brand-domain">eucaly-labs.net</span>
      </a>

      <nav class="desktop-nav" aria-label="Primary">
        <ul class="nav-links">
          <li><a href="{root_rel}index.html" data-en="Home" data-ja="ホーム">Home</a></li>
          <li><a href="{root_rel}about/" data-en="About" data-ja="自己紹介">About</a></li>
          <li><a href="{root_rel}works/" data-en="Works" data-ja="作品">Works</a></li>
          <li><a href="{blog_href}"{blog_current} data-en="Blog" data-ja="ブログ">Blog</a></li>
          <li><a href="{root_rel}links/" data-en="Links" data-ja="リンク集">Links</a></li>
        </ul>

        <span class="header-updated" data-last-updated></span>

        <div class="lang-switch" role="group" aria-label="Language">
          <button type="button" class="lang-btn" data-lang-choice="en" aria-pressed="true">EN</button>
          <span class="lang-sep" aria-hidden="true">/</span>
          <button type="button" class="lang-btn" data-lang-choice="ja" aria-pressed="false">JA</button>
        </div>
      </nav>

      <div class="mobile-controls">
        <div class="lang-switch" role="group" aria-label="Language">
          <button type="button" class="lang-btn" data-lang-choice="en" aria-pressed="true">EN</button>
          <span class="lang-sep" aria-hidden="true">/</span>
          <button type="button" class="lang-btn" data-lang-choice="ja" aria-pressed="false">JA</button>
        </div>
        <button id="menuToggle" type="button" class="menu-toggle" aria-label="Toggle menu" aria-expanded="false" aria-controls="mobileMenu">
          <span class="menu-icon" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>
      </div>
    </div>

    <nav id="mobileMenu" class="mobile-menu" aria-label="Mobile">
      <div class="container">
        <ul class="mobile-nav-list">
          <li><a href="{root_rel}index.html" data-en="Home" data-ja="ホーム">Home</a></li>
          <li><a href="{root_rel}about/" data-en="About" data-ja="自己紹介">About</a></li>
          <li><a href="{root_rel}works/" data-en="Works" data-ja="作品">Works</a></li>
          <li><a href="{blog_href}"{blog_current} data-en="Blog" data-ja="ブログ">Blog</a></li>
          <li><a href="{root_rel}links/" data-en="Links" data-ja="リンク集">Links</a></li>
        </ul>
        <div class="mobile-updated" data-last-updated></div>
      </div>
    </nav>
  </header>"""


SITE_ORIGIN = "https://eucaly-labs.net"
OG_IMAGE_URL = f"{SITE_ORIGIN}/images/profile.jpg"


def render_head(title: str, description: str, root_rel: str, page_path: str = "blog/", og_type: str = "website") -> str:
    esc_title = html.escape(title)
    esc_desc = html.escape(description)
    page_url = f"{SITE_ORIGIN}/{page_path.lstrip('/')}"
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{esc_title}</title>
  <meta name="description" content="{esc_desc}" />
  <meta property="og:type" content="{og_type}" />
  <meta property="og:site_name" content="Yuto Niki" />
  <meta property="og:title" content="{esc_title}" />
  <meta property="og:description" content="{esc_desc}" />
  <meta property="og:url" content="{html.escape(page_url)}" />
  <meta property="og:image" content="{OG_IMAGE_URL}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{esc_title}" />
  <meta name="twitter:description" content="{esc_desc}" />
  <meta name="twitter:image" content="{OG_IMAGE_URL}" />
  <link rel="icon" href="{root_rel}images/profile.jpg" type="image/jpeg" />
  <link rel="apple-touch-icon" href="{root_rel}images/profile.jpg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Noto+Sans+JP:wght@400;500&family=Shippori+Mincho:wght@500&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="{root_rel}styles.css" />
  <script src="{root_rel}script.js" defer></script>
</head>"""


FOOTER_HTML = """  <footer class="site-footer">
    <div class="container footer-inner">
      <span>© 2026 Yuto Niki</span>
      <span>eucaly-labs.net</span>
    </div>
  </footer>"""


def render_blog_index(posts: list[Post]) -> str:
    # Group posts by year
    years: dict[int, list[Post]] = {}
    for post in posts:
        years.setdefault(post.date.year, []).append(post)

    sections_html: list[str] = []
    if not posts:
        sections_html.append(
            """    <section class="blog-empty">
      <div class="container">
        <p data-en="No articles published yet." data-ja="まだ公開されている記事がありません。">No articles published yet.</p>
      </div>
    </section>"""
        )
    else:
        for year in sorted(years.keys(), reverse=True):
            rows: list[str] = []
            for post in years[year]:
                date_str = post.date.strftime("%Y-%m-%d")
                tags_html = ""
                if post.tags:
                    tag_items = "".join(f'<span class="tag">{html.escape(t)}</span>' for t in post.tags[:5])
                    tags_html = f'<div class="post-row-meta">{tag_items}</div>'
                excerpt_html = f'<p class="post-row-excerpt">{html.escape(post.excerpt)}</p>' if post.excerpt else ""
                rows.append(
                    f"""          <li class="post-row">
            <a href="./posts/{html.escape(post.slug)}.html" class="post-row-link">
              <time class="post-date" datetime="{date_str}">{date_str}</time>
              <div class="post-row-body">
                <h2 class="post-row-title">{html.escape(post.title)}</h2>
                {excerpt_html}
                {tags_html}
              </div>
              <span class="link-arrow" aria-hidden="true">↗</span>
            </a>
          </li>"""
                )

            sections_html.append(
                f"""    <section class="blog-year-group">
      <div class="container section-grid">
        <div class="section-heading">
          <h2 class="blog-year-label">{year}</h2>
        </div>
        <ol class="post-list">
{chr(10).join(rows)}
        </ol>
      </div>
    </section>"""
            )

    head = render_head("Blog | Yuto Niki", "Articles, research notes, and archived posts by Yuto Niki.", "../")
    header = render_header("../", is_blog=True)

    return f"""{head}
<body>
{header}

  <main>
    <section class="blog-header">
      <div class="container">
        <p class="blog-kicker" data-en="Writing &amp; Notes" data-ja="記事・ノート">Writing &amp; Notes</p>
        <h1 class="blog-heading" data-en="Blog" data-ja="ブログ">Blog</h1>
        <p class="blog-lead"
           data-en="Notes on computer networks, medical AI, personal projects, and archived articles from note."
           data-ja="コンピュータネットワーク、医療AI、個人開発に関するメモや、noteからのアーカイブ記事をまとめています。">
          Notes on computer networks, medical AI, personal projects, and archived articles from note.
        </p>
      </div>
    </section>

{chr(10).join(sections_html)}
  </main>

{FOOTER_HTML}
</body>
</html>
"""


def render_post_page(post: Post, prev_post: Post | None, next_post: Post | None) -> str:
    date_str = post.date.strftime("%Y-%m-%d")
    source_html = ""
    if post.source_url:
        source_html = (
            f'<a href="{html.escape(post.source_url)}" target="_blank" rel="noreferrer" '
            f'class="article-source-link" data-en="Original on note ↗" data-ja="元のnote記事 ↗">Original on note ↗</a>'
        )

    tags_html = ""
    if post.tags:
        tag_items = "".join(f'<li class="tag">{html.escape(t)}</li>' for t in post.tags)
        tags_html = f'<ul class="tag-list">{tag_items}</ul>'

    nav_parts: list[str] = []
    if prev_post:
        nav_parts.append(
            f"""        <a href="./{html.escape(prev_post.slug)}.html" class="article-nav-item">
          <span class="article-nav-label" data-en="← Newer" data-ja="← 新しい記事">← Newer</span>
          <span class="article-nav-title">{html.escape(prev_post.title)}</span>
        </a>"""
        )
    else:
        nav_parts.append("        <div></div>")

    if next_post:
        nav_parts.append(
            f"""        <a href="./{html.escape(next_post.slug)}.html" class="article-nav-item article-nav-item--next">
          <span class="article-nav-label" data-en="Older →" data-ja="古い記事 →">Older →</span>
          <span class="article-nav-title">{html.escape(next_post.title)}</span>
        </a>"""
        )
    else:
        nav_parts.append("        <div></div>")

    nav_html = ""
    if prev_post or next_post:
        nav_html = f"""      <nav class="article-nav" aria-label="Post navigation">
{chr(10).join(nav_parts)}
      </nav>"""

    head = render_head(
        f"{post.title} | Yuto Niki",
        post.excerpt or post.title,
        "../../",
        page_path=f"blog/posts/{post.slug}.html",
        og_type="article",
    )
    header = render_header("../../", is_blog=True)

    return f"""{head}
<body>
{header}

  <main class="article-wrap">
    <article class="article-container">
      <a href="../index.html" class="article-back" data-en="← Back to Blog" data-ja="← ブログ一覧へ">← Back to Blog</a>

      <header class="article-header">
        <div class="article-meta">
          <time datetime="{date_str}">{date_str}</time>
          {source_html}
        </div>
        <h1 class="article-title">{html.escape(post.title)}</h1>
        {tags_html}
      </header>

      <div class="article-body">
{post.body_html}
      </div>

{nav_html}
    </article>
  </main>

{FOOTER_HTML}
</body>
</html>
"""


def demo_posts() -> list[Post]:
    return [
        Post(
            title="Multipath TCP の輻輳制御と公平性についてのメモ",
            slug="mptcp-congestion-control-notes",
            date=dt.datetime(2026, 3, 15, 10, 0, 0),
            body_html="""<p>これはブログページのデザイン確認用サンプル記事です。note からエクスポートした WXR（<code>.xml</code> または <code>.zip</code>）を取り込むと、このサンプル記事は自動的に実際の記事へ置き換わります。</p>
<h2>背景</h2>
<p>Multipath TCP（MPTCP）は複数のネットワーク経路を同時に活用してスループットや耐障害性を向上させるプロトコルですが、単一経路の TCP（CUBIC など）とボトルネックを共有する環境では公平性（Fairness）の設計が重要になります。</p>
<blockquote><p>複数経路を使うフローが、単一経路の既存フローから過度に帯域を奪わないようにすることが、結合型輻輳制御（LIA / OLIA 等）の基本要件です。</p></blockquote>
<h2>WXR インポート方法</h2>
<pre><code>python3 scripts/import_wxr.py /path/to/note-export.xml</code></pre>
<p>ZIPファイルのまま指定することも可能です。画像（<code>assets/</code>）が含まれている場合は <code>blog/assets/</code> へ自動的にコピーされます。</p>""",
            excerpt="これはブログページのデザイン確認用サンプル記事です。note からエクスポートした WXR（.xml または .zip）を取り込むと、実際の記事へ置き換わります。",
            tags=["MPTCP", "Network", "Sample"],
        ),
        Post(
            title="ポートフォリオサイトをエディトリアルデザインに刷新した記録",
            slug="portfolio-redesign-log",
            date=dt.datetime(2025, 11, 20, 18, 30, 0),
            body_html="""<p>ポートフォリオのデザインを見直し、紙面のようなオフホワイト背景と細い罫線、ユーカリグリーンの差し色で構成した記録です。</p>
<h2>意識したポイント</h2>
<ul>
  <li>カードやぼかしエフェクトを削ぎ落とし、タイポグラフィと余白で情報を整理する</li>
  <li>背景には3D経緯線と大圏航路によるネットワーク通信アニメーションを控えめに配置する</li>
  <li>静的HTML/CSS/JSのままシンプルに運用できるようにする</li>
</ul>""",
            excerpt="ポートフォリオのデザインを見直し、紙面のようなオフホワイト背景と細い罫線、ユーカリグリーンの差し色で構成した記録です。",
            tags=["Web", "Design", "Sample"],
        ),
    ]


def copy_assets(source_root: Path) -> int:
    copied = 0
    for assets_candidate in source_root.rglob("assets"):
        if assets_candidate.is_dir():
            ASSETS_DIR.mkdir(parents=True, exist_ok=True)
            for item in assets_candidate.rglob("*"):
                if item.is_file():
                    rel = item.relative_to(assets_candidate)
                    dest = ASSETS_DIR / rel
                    dest.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(item, dest)
                    copied += 1
    return copied


def build_blog(posts: list[Post]) -> None:
    BLOG_DIR.mkdir(parents=True, exist_ok=True)
    if POSTS_DIR.exists():
        shutil.rmtree(POSTS_DIR)
    POSTS_DIR.mkdir(parents=True, exist_ok=True)

    (BLOG_DIR / "index.html").write_text(render_blog_index(posts), encoding="utf-8")

    for i, post in enumerate(posts):
        prev_post = posts[i - 1] if i > 0 else None
        next_post = posts[i + 1] if i + 1 < len(posts) else None
        post_html = render_post_page(post, prev_post, next_post)
        (POSTS_DIR / f"{post.slug}.html").write_text(post_html, encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="Import note WXR (.xml or .zip) into static blog.")
    parser.add_argument("input", nargs="?", help="Path to note WXR .xml or .zip export")
    parser.add_argument("--include-drafts", action="store_true", help="Also import draft posts")
    parser.add_argument("--demo", action="store_true", help="Generate sample posts for local design preview")
    args = parser.parse_args()

    if args.demo:
        posts = demo_posts()
        build_blog(posts)
        print(f"Generated {len(posts)} demo posts in {BLOG_DIR}")
        return 0

    if not args.input:
        parser.error("Provide a WXR .xml/.zip path or use --demo.")

    input_path = Path(args.input).expanduser().resolve()
    if not input_path.exists():
        print(f"Error: File not found: {input_path}", file=sys.stderr)
        return 1

    if input_path.suffix.lower() == ".zip":
        with tempfile.TemporaryDirectory() as tmpdir:
            tmp_path = Path(tmpdir)
            with zipfile.ZipFile(input_path, "r") as zf:
                zf.extractall(tmp_path)
            xml_files = list(tmp_path.rglob("*.xml"))
            if not xml_files:
                print("Error: No .xml file found inside the zip archive.", file=sys.stderr)
                return 1
            posts = parse_wxr(xml_files[0], include_drafts=args.include_drafts)
            copied_assets = copy_assets(tmp_path)
    else:
        posts = parse_wxr(input_path, include_drafts=args.include_drafts)
        copied_assets = copy_assets(input_path.parent)

    build_blog(posts)
    print(f"Imported {len(posts)} post(s) and copied {copied_assets} asset file(s) into {BLOG_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

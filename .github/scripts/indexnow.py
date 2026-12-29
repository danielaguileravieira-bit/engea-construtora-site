"""Notify IndexNow after a successful GitHub Pages deployment."""
import json
import os
from pathlib import Path
import subprocess
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

HOST = "engeaconstrutora.com.br"
BASE = "https://" + HOST
KEY = os.environ["INDEXNOW_KEY"]
KEY_FILE = KEY + ".txt"
KEY_URL = BASE + "/" + KEY_FILE


def sitemap_urls(xml):
    root = ET.fromstring(xml)
    return {
        elem.text.strip()
        for elem in root.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")
        if elem.text and urlsplit(elem.text.strip()).netloc == HOST
        and urlsplit(elem.text.strip()).scheme == "https"
    }


def git(*args):
    return subprocess.check_output(["git", *args], text=True)


def source_path(url):
    path = urlsplit(url).path.lstrip("/")
    return path + "index.html" if not path or path.endswith("/") else path


def changed_urls(current):
    before = os.environ.get("BEFORE_SHA", "")
    if os.environ.get("GITHUB_EVENT_NAME") == "workflow_dispatch" or not before or set(before) == {"0"}:
        return current
    try:
        paths = set(git("diff", "--no-renames", "--name-only", before, "HEAD").splitlines())
        previous = sitemap_urls(git("show", before + ":sitemap.xml"))
    except (subprocess.CalledProcessError, ET.ParseError):
        return current
    if KEY_FILE in paths:
        return current
    # New and removed canonical URLs; changed page files.
    urls = (current ^ previous) | {u for u in current | previous if source_path(u) in paths}
    # Shared website styles, scripts, or images may affect any page.
    if any(not p.startswith(".") and p.lower().endswith((".css", ".js", ".png", ".jpg", ".jpeg", ".webp", ".svg", ".avif", ".gif")) for p in paths):
        urls |= current
    return urls


def verify_public_key():
    for attempt in range(6):
        try:
            with urlopen(KEY_URL, timeout=10) as response:
                if response.status == 200 and response.read().decode("utf-8").strip() == KEY:
                    return
        except (URLError, TimeoutError, UnicodeError):
            pass
        if attempt < 5:
            time.sleep(8)
    raise RuntimeError("Published IndexNow key not yet accessible")


def main():
    current = sitemap_urls(Path("sitemap.xml").read_text(encoding="utf-8"))
    if not current:
        raise RuntimeError("No canonical sitemap URLs found")
    urls = sorted(changed_urls(current))
    if not urls:
        print("No changed canonical URLs to notify.")
        return
    verify_public_key()
    for start in range(0, len(urls), 10000):
        batch = urls[start:start + 10000]
        payload = {"host": HOST, "key": KEY, "keyLocation": KEY_URL, "urlList": batch}
        request = Request("https://api.indexnow.org/indexnow", data=json.dumps(payload).encode("utf-8"), headers={"Content-Type": "application/json; charset=utf-8"}, method="POST")
        try:
            with urlopen(request, timeout=25) as response:
                status = response.status
                if status not in (200, 202):
                    raise RuntimeError(f"Unexpected IndexNow status: {status}")
                print(f"IndexNow HTTP {status}: {len(batch)} URLs submitted.")
        except HTTPError as exc:
            raise RuntimeError(f"IndexNow rejected the request: HTTP {exc.code}") from exc


if __name__ == "__main__":
    main()

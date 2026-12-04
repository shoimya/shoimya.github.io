"""Refresh assets/youtube.json with the channel's latest full-length videos.

Run daily by .github/workflows/youtube.yml, and by hand with
`python3 scripts/update_youtube.py`. It reads YouTube's public feed for the
channel (no API key needed) and skips Shorts. The feed only holds the 15 most
recent uploads, so the script merges it with the videos already in the file:
an older video stays listed until five newer full-length videos replace it.
"""
import json
import pathlib
import urllib.request
import xml.etree.ElementTree as ET

CHANNEL_ID = "UCNNC6c0dKZgrbrcMFAlzMFg"  # youtube.com/@44bulldog-e3w
FEED_URL = f"https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL_ID}"
OUTPUT = pathlib.Path(__file__).resolve().parent.parent / "assets" / "youtube.json"
MAX_VIDEOS = 5
NS = {
    "atom": "http://www.w3.org/2005/Atom",
    "yt": "http://www.youtube.com/xml/schemas/2015",
}


def fetch_feed_videos():
    """Return the full-length videos in the channel's feed, Shorts left out."""
    with urllib.request.urlopen(FEED_URL, timeout=30) as response:
        root = ET.fromstring(response.read())

    videos = []
    for entry in root.findall("atom:entry", NS):
        # The feed links a Short as youtube.com/shorts/<id>, a video as /watch?v=<id>
        if "/shorts/" in entry.find("atom:link", NS).get("href"):
            continue
        video_id = entry.find("yt:videoId", NS).text
        videos.append({
            "id": video_id,
            "title": entry.find("atom:title", NS).text,
            "published": entry.find("atom:published", NS).text[:10],
            "link": f"https://www.youtube.com/watch?v={video_id}",
        })
    return videos


def main():
    old_text = OUTPUT.read_text(encoding="utf-8") if OUTPUT.exists() else "[]"

    videos_by_id = {video["id"]: video for video in json.loads(old_text)}
    # The feed's copy wins, so a renamed video picks up its new title
    videos_by_id.update({video["id"]: video for video in fetch_feed_videos()})
    newest = sorted(videos_by_id.values(), key=lambda video: video["published"], reverse=True)
    new_text = json.dumps(newest[:MAX_VIDEOS], indent=2, ensure_ascii=False) + "\n"

    if new_text == old_text:
        print("No new videos.")
        return
    OUTPUT.write_text(new_text, encoding="utf-8")
    print(f"Wrote {len(newest[:MAX_VIDEOS])} videos to {OUTPUT}.")


if __name__ == "__main__":
    main()

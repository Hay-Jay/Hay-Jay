"""Build the studio page: one section per account with its videos, captions and profile kit.

    python3 make_hub.py        ->  build/hub/index.html  (+ videos/ and posters/ beside it)

Reads accounts/<id>/account.json, accounts/<id>/episodes/*.json and the finished
videos in build/<id>/<episode>/<episode>.mp4. Episodes that are not built yet are skipped.
"""
import glob, json, os, shutil, subprocess
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "build", "hub")
LIMIT = 15_000_000  # per-file limit for the published page


def seconds(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                                capture_output=True, text=True, check=True).stdout)


def duration(path):
    s = seconds(path)
    return f"{int(s // 60)}:{int(round(s % 60)):02d}"


def script_of(timeline_path):
    """What is said when, for the retention checker: each line's start/end, scene and its words' start times."""
    if not os.path.exists(timeline_path):
        return None
    tl = json.load(open(timeline_path))
    return {"dur": tl["duration"], "lines": [{"s": ln["start"], "e": ln["end"], "sc": ln["scene"], "tx": ln["text"],
                                              "w": [[w["w"], round(w["s"], 2)] for w in ln.get("words", [])]}
                                             for ln in tl["lines"]]}


def main():
    shutil.rmtree(OUT, ignore_errors=True)
    accounts, files = [], {}
    for acc_path in glob.glob(os.path.join(HERE, "accounts", "*", "account.json")):
        acc = json.load(open(acc_path))
        eps = []
        for ep_path in sorted(glob.glob(os.path.join(os.path.dirname(acc_path), "episodes", "*.json"))):
            name = os.path.splitext(os.path.basename(ep_path))[0]
            src_dir = os.path.join(HERE, "build", acc["id"], name)
            mp4 = os.path.join(src_dir, name + ".mp4")
            if not os.path.exists(mp4):
                print(f"  skip {acc['id']}/{name} (not built yet)")
                continue
            ep = json.load(open(ep_path)); post = ep.get("post", {})
            video_rel, poster_rel = f"videos/{acc['id']}/{name}.mp4", f"posters/{acc['id']}/{name}.jpg"
            os.makedirs(os.path.join(OUT, os.path.dirname(video_rel)), exist_ok=True)
            os.makedirs(os.path.join(OUT, os.path.dirname(poster_rel)), exist_ok=True)
            webcopy = os.path.getsize(mp4) > LIMIT
            if webcopy:   # smaller web copy so the page can host it
                subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", mp4, "-c:v", "libx264", "-preset", "slow", "-crf", "23",
                                "-maxrate", "3200k", "-bufsize", "6400k", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart",
                                os.path.join(OUT, video_rel)], check=True)
            else:
                shutil.copy(mp4, os.path.join(OUT, video_rel))
            Image.open(os.path.join(src_dir, "thumb.png")).convert("RGB").resize((360, 640), Image.LANCZOS) \
                .save(os.path.join(OUT, poster_rel), quality=82)
            if not acc.get("avatar") and (name == acc.get("host_episode") or not acc.get("host_episode")):
                # channel art from the closing scene, where the host fills the frame
                prefs = ([acc["host_image"]] if acc.get("host_image") else []) + ["host.png", "host.jpg", "thumb.png"]
                host = next((os.path.join(src_dir, f) for f in prefs if os.path.exists(os.path.join(src_dir, f))))
                im = Image.open(host).convert("RGB"); fy = acc.get("host_focus_y", acc.get("avatar_focus_y", 1050))
                av_rel, bn_rel = f"posters/{acc['id']}/avatar.jpg", f"posters/{acc['id']}/banner.jpg"
                im.crop((540 - 340, fy - 340, 540 + 340, fy + 340)).resize((320, 320), Image.LANCZOS).save(os.path.join(OUT, av_rel), quality=86)
                top = max(0, min(1920 - 620, fy - 360)); im.crop((0, top, 1080, top + 620)).resize((720, 413), Image.LANCZOS).save(os.path.join(OUT, bn_rel), quality=84)
                acc["avatar"], acc["banner"] = av_rel, bn_rel
                files[av_rel] = os.path.join(OUT, av_rel); files[bn_rel] = os.path.join(OUT, bn_rel)
            files[video_rel] = os.path.join(OUT, video_rel)
            files[poster_rel] = os.path.join(OUT, poster_rel)
            eps.append(dict(id=name, title=ep.get("title", name), video=video_rel, poster=poster_rel,
                            file=(name if name.startswith(acc["id"]) else f"{acc['id']}-{name}") + ".mp4", duration=duration(mp4), seconds=round(seconds(mp4), 1),
                            tiktok=post.get("caption", ""), yt_title=post.get("youtube_title", ""),
                            yt_desc=post.get("youtube_description", ""), tags=ep.get("tags", {}), webcopy=webcopy,
                            script=script_of(os.path.join(src_dir, "timeline.json"))))
        acc["episodes"] = eps
        # brand kit (from make_brand.py): web-friendly JPEGs the page can show and save
        bdir = os.path.join(HERE, "build", "brand", acc["id"])
        if os.path.exists(os.path.join(bdir, "profile.png")):
            os.makedirs(os.path.join(OUT, "brand", acc["id"]), exist_ok=True)
            for src, dst, q in (("profile.png", "profile.jpg", 92), ("banner.png", "banner.jpg", 90)):
                rel = f"brand/{acc['id']}/{dst}"
                Image.open(os.path.join(bdir, src)).convert("RGB").save(os.path.join(OUT, rel), quality=q)
                files[rel] = os.path.join(OUT, rel)
            acc["brand_profile"], acc["brand_banner"] = f"brand/{acc['id']}/profile.jpg", f"brand/{acc['id']}/banner.jpg"
        accounts.append(acc)
    accounts.sort(key=lambda a: a.get("order", 99))
    data = json.dumps({"accounts": accounts}, ensure_ascii=False).replace("</", "<\\/")
    html = open(os.path.join(HERE, "hub", "template.html")).read().replace("/*__DATA__*/null", data)
    open(os.path.join(OUT, "index.html"), "w").write(html)
    json.dump({k: os.path.abspath(v) for k, v in files.items()}, open(os.path.join(OUT, "files.json"), "w"), indent=1)
    total = sum(os.path.getsize(v) for v in files.values())
    print(f"  {sum(len(a['episodes']) for a in accounts)} videos across {len(accounts)} accounts, {total/1e6:.1f} MB -> {OUT}/index.html")


if __name__ == "__main__":
    main()

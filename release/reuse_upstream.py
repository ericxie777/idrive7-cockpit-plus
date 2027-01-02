#!/usr/bin/env python3
"""Reuse only exact pinned official FullView artifacts, with catalog hash validation."""
import hashlib
import json
import pathlib
import re
import subprocess
import sys

REPO = "Hyperionism/idrive7-cockpit-plus"
COMPANION_RELEASES = {
    "--eric-r12-companion": "eric-v0.10.10-r12",
    "--eric-v0.10.12-r1-companion": "eric-v0.10.12-r1",
}

def verify_catalog(cat, pins, base, exclude=(), repo=REPO, tag=None):
    tag = tag or "v" + base
    if cat.get("schema") != 2:
        raise ValueError("Expected Schema 2 upstream catalog")
    expected = {
        "cluster-render": pins["clusterRenderVersion"],
        "waze-on-cluster": pins["wazeOnClusterVersion"],
        "robertn_waze_cluster": pins["robertnWazeAppVersion"],
    }
    if tag in COMPANION_RELEASES.values():
        expected = {"cockpit-fullview": pins["companionVersion"]}
    for cid in exclude:
        expected.pop(cid, None)
    result = []
    for cid, ver in expected.items():
        rows = [x for x in cat["components"] if x.get("id") == cid]
        if len(rows) != 1 or rows[0].get("version") != ver:
            raise ValueError(f"Missing or mismatched upstream {cid} {ver}")
        row = rows[0]
        art = row["artifact"]
        name = art["name"]
        if name != f"{cid}@{ver}.tgz":
            raise ValueError(f"Unexpected artifact: {name}")
        if art["url"] != f"https://github.com/{repo}/releases/download/{tag}/{name}":
            raise ValueError(f"Not an official versioned asset: {name}")
        if not re.fullmatch(r"[0-9a-f]{64}", art["sha256"]) or not isinstance(art["size"], int) or art["size"] <= 0:
            raise ValueError(f"Invalid artifact hash/size: {name}")
        if row.get("icon") and not re.fullmatch(r"[A-Za-z0-9_.-]+\.png", row["icon"]):
            raise ValueError("Invalid icon")
        result.append(row)
    return result

def verify_file(file, sha, size=None):
    data = file.read_bytes()
    if hashlib.sha256(data).hexdigest() != sha or (size is not None and len(data) != size):
        raise ValueError(f"SHA-256 or size mismatch: {file.name}")

def main():
    args = sys.argv[1:]
    exclude = []
    eric_r11 = "--eric-r11-cluster" in args
    if eric_r11:
        args.remove("--eric-r11-cluster")
        exclude.extend(("waze-on-cluster", "robertn_waze_cluster"))
    companion_flags = [flag for flag in args if flag in COMPANION_RELEASES]
    if len(companion_flags) + int(eric_r11) > 1:
        raise ValueError("Choose a single Eric artifact source")
    companion_tag = None
    if companion_flags:
        flag = companion_flags[0]
        args.remove(flag)
        companion_tag = COMPANION_RELEASES[flag]
    pos = []
    i = 0
    while i < len(args):
        if args[i] == "--exclude" and i + 1 < len(args):
            exclude.append(args[i + 1])
            i += 2
        else:
            pos.append(args[i])
            i += 1
    base, dest = pos
    if not re.fullmatch(r"\d+\.\d+\.\d+", base):
        raise ValueError("Invalid upstream release version")
    dest = pathlib.Path(dest)
    dest.mkdir(parents=True, exist_ok=False)
    pins = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(require('./native/fullview-patch.js').UPSTREAM_PINS))"]))
    if companion_tag:
        pins["companionVersion"] = json.loads(pathlib.Path("tools/cockpit-fullview/component.json").read_text())["version"]
    repo = "ericxie777/idrive7-cockpit-plus" if eric_r11 or companion_tag else REPO
    tag = companion_tag or ("eric-v0.10.10-r11" if eric_r11 else "v" + base)

    def get(name):
        subprocess.run(["gh", "release", "download", tag, "--repo", repo, "--pattern", name, "--dir", str(dest)], check=True)
    get("catalog.json")
    path = dest / "catalog.json"
    rows = verify_catalog(json.loads(path.read_text()), pins, base, exclude=exclude, repo=repo, tag=tag)
    downloaded = set()
    for row in rows:
        art = row["artifact"]
        get(art["name"])
        verify_file(dest / art["name"], art["sha256"], art["size"])
        if row.get("icon"):
            icon = row["icon"]
            if icon not in downloaded:
                get(icon)
                downloaded.add(icon)
            verify_file(dest / icon, row["iconSha256"])
        print("Verified and reused", row["id"], row["version"])
    path.write_text(json.dumps({"schema": 2, "components": rows}, indent=2)+"\n")
if __name__ == "__main__":
    main()

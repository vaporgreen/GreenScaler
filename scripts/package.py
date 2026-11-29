#!/usr/bin/env python3
"""Builds out/GreenScaler.zip, the file a release ships and Decky installs. Run `npm run build` first.

The zip holds one folder, GreenScaler/, with exactly what the plugin needs at run time. The plugin's own updater
(Core.check_plugin_zip) refuses a package with anything else in it, so this script checks its result the same way.
"""

import hashlib
import json
import os
import shutil
import sys
import zipfile

ROOT = os.path.normpath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(ROOT, "out")
NAME = "GreenScaler"

FILES = ["main.py", "plugin.json", "package.json", "LICENSE", "README.md", "README.pt-BR.md", "dist/index.js"]
TREES = ["py_modules/greenscaler"]
SKIP_DIRS = {"__pycache__"}
SKIP_EXT = {".pyc"}


def members():
    for rel in FILES:
        yield rel
    for tree in TREES:
        for cur, dirs, files in os.walk(os.path.join(ROOT, tree)):
            dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
            for name in sorted(files):
                if os.path.splitext(name)[1] not in SKIP_EXT:
                    yield os.path.relpath(os.path.join(cur, name), ROOT).replace(os.sep, "/")


def main():
    with open(os.path.join(ROOT, "package.json"), encoding="utf-8") as f:
        version = json.load(f)["version"]
    missing = [rel for rel in FILES if not os.path.isfile(os.path.join(ROOT, rel))]
    if missing:
        sys.exit("missing %s (run `npm run build` first)" % ", ".join(missing))

    shutil.rmtree(os.path.join(OUT, NAME), ignore_errors=True)
    os.makedirs(OUT, exist_ok=True)
    zip_path = os.path.join(OUT, NAME + ".zip")
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for rel in members():
            # A fixed date and mode: the same sources give the same zip, and so the same sha256.
            info = zipfile.ZipInfo("%s/%s" % (NAME, rel), date_time=(2020, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            with open(os.path.join(ROOT, rel), "rb") as f:
                z.writestr(info, f.read())

    sys.path.insert(0, os.path.join(ROOT, "py_modules"))
    from greenscaler.core import check_plugin_zip

    check_plugin_zip(zip_path, version)
    with open(zip_path, "rb") as f:
        digest = hashlib.sha256(f.read()).hexdigest()
    with open(os.path.join(OUT, "SHA256SUMS.txt"), "w", encoding="utf-8", newline="\n") as f:
        f.write("%s  %s.zip\n" % (digest, NAME))
    print("%s %s: %d bytes, sha256 %s" % (NAME, version, os.path.getsize(zip_path), digest))


if __name__ == "__main__":
    main()

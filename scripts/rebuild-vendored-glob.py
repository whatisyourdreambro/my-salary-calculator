"""Build the glob derivative from the official npm tarball with Python 3.

Download https://registry.npmjs.org/glob/-/glob-14.0.7.tgz, then run
python scripts/rebuild-vendored-glob.py /path/to/glob-14.0.7.tgz.
Pass --check to compare the rebuilt archive with the checked-in artifact.
"""

import argparse
import base64
import gzip
import hashlib
import io
import json
from pathlib import Path
import tarfile


VERSION = "14.0.7-moneysalary.1"
UPSTREAM_SHA512 = "ob8P0VbyEjcLG2ycNYmzYhZj65kkcN5b7tt5moGhTq3rkXtuU8MB+i0GIzPtLnSHVF2DkK4M+nQRojDvsOGVJw=="
OUTPUT = Path(__file__).resolve().parents[1] / "vendor" / f"glob-{VERSION}.tgz"


def rebuild(source):
    if hashlib.sha512(source).digest() != base64.b64decode(UPSTREAM_SHA512):
        raise ValueError("Unexpected upstream glob tarball integrity")
    # Published default entries embed an older minimatch. Upstream's raw entries
    # provide the same API and import the matcher from its installed package.
    bundled = {
        f"package/dist/{kind}/index.min.js{suffix}"
        for kind in ("commonjs", "esm")
        for suffix in ("", ".map")
    }
    archive = io.BytesIO()
    with tarfile.open(fileobj=io.BytesIO(source), mode="r:gz") as original:
        if not bundled.issubset(original.getnames()):
            raise ValueError("Missing expected upstream bundles")
        with tarfile.open(fileobj=archive, mode="w", format=tarfile.USTAR_FORMAT) as patched:
            for entry in sorted(original.getmembers(), key=lambda item: item.name):
                if entry.name in bundled:
                    continue
                if not entry.isfile() or not entry.name.startswith("package/"):
                    raise ValueError(f"Unexpected upstream entry {entry.name}")
                data = original.extractfile(entry).read()
                if entry.name == "package/package.json":
                    manifest = json.loads(data)
                    raw = manifest["exports"]["./raw"]
                    manifest["version"] = VERSION
                    manifest["main"] = raw["require"]["default"]
                    manifest["module"] = raw["import"]["default"]
                    manifest["exports"]["."] = raw
                    manifest["tshy"]["exports"]["."] = manifest["tshy"]["exports"]["./raw"]
                    manifest["dependencies"]["minimatch"] = "11.0.10"
                    data = (json.dumps(manifest, indent=2, ensure_ascii=False) + "\n").encode()
                info = tarfile.TarInfo(entry.name)
                info.mode = 0o644
                info.size = len(data)
                patched.addfile(info, io.BytesIO(data))
    out = io.BytesIO()
    with gzip.GzipFile(fileobj=out, mode="wb", compresslevel=9, mtime=0) as compressed:
        compressed.write(archive.getvalue())
    return out.getvalue()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("upstream_tarball", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    rebuilt = rebuild(args.upstream_tarball.read_bytes())
    if args.check:
        if rebuilt != OUTPUT.read_bytes():
            raise SystemExit("Rebuilt glob archive differs from the vendored artifact")
    else:
        OUTPUT.write_bytes(rebuilt)
    print(f"{OUTPUT.name}  sha512-{base64.b64encode(hashlib.sha512(rebuilt).digest()).decode()}")

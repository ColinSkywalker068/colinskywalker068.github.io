"""Stage only the public lock screen and encrypted site for GitHub Pages."""

import argparse
from pathlib import Path
from shutil import copyfile

PUBLIC_FILES = ("index.html", "robots.txt", "site-lock.css", "unlock-site.mjs", "site-lock-worker.js", "site.enc")
SHELL_ROUTES = ("cv", "news", "personal", "projects", "projects/g3vla", "projects/panda-teleop", "publications")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    source = root / "site-lock"
    destination = args.destination

    if destination.exists() and any(destination.iterdir()):
        parser.error("Choose an empty staging directory.")
    with (source / "site.enc").open("rb") as archive:
        if archive.read(4) != b"WEB1":
            parser.error("The site archive is not encrypted.")

    destination.mkdir(parents=True, exist_ok=True)
    for name in PUBLIC_FILES:
        copyfile(source / name, destination / name)
    copyfile(root / "assets/js/lock-crypto.mjs", destination / "lock-crypto.mjs")
    copyfile(source / "index.html", destination / "404.html")
    for route in SHELL_ROUTES:
        directory = destination / route
        directory.mkdir(parents=True, exist_ok=True)
        copyfile(source / "index.html", directory / "index.html")


if __name__ == "__main__":
    main()

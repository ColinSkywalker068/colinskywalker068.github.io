"""Seal the protected Jekyll build for GitHub Pages without storing the password."""

import argparse
from getpass import getpass
from gzip import compress
from hashlib import pbkdf2_hmac
import json
from mimetypes import guess_type
from pathlib import Path
from struct import pack
import sys

from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from encrypt_cv import ITERATIONS, encrypt_bytes, write_encrypted

ENCRYPTED_CV = "assets/pdf/colin-zhao-cv.enc"
AUTHORIZED_CV = "assets/pdf/colin-zhao-cv.pdf"


def decrypt_original_cv(data: bytes, password: str) -> bytes:
    header = data[:32]
    if not header.startswith(b"CV01"):
        raise ValueError("Invalid encrypted CV header.")
    key = pbkdf2_hmac("sha256", password.encode("utf-8"), header[4:20], ITERATIONS, dklen=32)
    return AESGCM(key).decrypt(header[20:32], data[32:], header)


def pack_site(directory: Path, password: str) -> bytes:
    index = []
    payload = bytearray()

    for file in sorted(directory.rglob("*")):
        if not file.is_file():
            continue
        path = file.relative_to(directory).as_posix()
        data = file.read_bytes()
        if path == ENCRYPTED_CV:
            path, data = AUTHORIZED_CV, decrypt_original_cv(data, password)
        mime = {"mjs": "text/javascript", "js": "text/javascript", "woff2": "font/woff2"}.get(
            Path(path).suffix.lstrip("."), guess_type(path)[0] or "application/octet-stream"
        )
        if mime.startswith("text/"):
            mime += "; charset=utf-8"
        index.append(["/" + path, mime, len(payload), len(data)])
        payload.extend(data)

    manifest = json.dumps(index, ensure_ascii=False, separators=(",", ":")).encode()
    return compress(pack(">I", len(manifest)) + manifest + payload, mtime=0)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("build", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    if not (args.build / "index.html").is_file() or not (args.build / ENCRYPTED_CV).is_file():
        parser.error("Generate the protected Jekyll build first.")
    if args.output.suffix != ".enc" or args.output.resolve().is_relative_to(args.build.resolve()):
        parser.error("Choose an .enc output outside the build directory.")
    if not sys.stdin.isatty():
        parser.error("Run from a terminal to enter the password privately.")

    password = getpass("Website password: ")
    if not password or password != getpass("Confirm website password: "):
        parser.error("The passwords must be nonempty and match.")

    encrypted = encrypt_bytes(b"WEB1", pack_site(args.build, password), password)
    write_encrypted(args.output, encrypted)
    print(f"Wrote encrypted website to {args.output}")


if __name__ == "__main__":
    main()

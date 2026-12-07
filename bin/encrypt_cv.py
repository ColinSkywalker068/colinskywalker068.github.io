"""Encrypt a local CV for the browser viewer without writing the password."""

import argparse
from getpass import getpass
from hashlib import pbkdf2_hmac
from pathlib import Path
from secrets import token_bytes
import sys
from tempfile import NamedTemporaryFile

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

VERSION = b"CV01"
ITERATIONS = 1_000_000


def encrypt_bytes(version: bytes, data: bytes, password: str) -> bytes:
    salt = token_bytes(16)
    iv = token_bytes(12)
    header = version + salt + iv
    key = pbkdf2_hmac("sha256", password.encode("utf-8"), salt, ITERATIONS, dklen=32)
    return header + AESGCM(key).encrypt(iv, data, header)


def write_encrypted(output: Path, encrypted: bytes) -> None:
    output.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=output.parent, delete=False) as file:
        file.write(encrypted)

    temporary = Path(file.name)
    try:
        temporary.replace(output)
    finally:
        temporary.unlink(missing_ok=True)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pdf", type=Path, help="Path to the original local PDF")
    parser.add_argument("output", type=Path, help="Path to the encrypted .enc file")
    args = parser.parse_args()

    if args.output.suffix != ".enc":
        parser.error("The output filename must end in .enc.")
    if not sys.stdin.isatty():
        parser.error("Run from a terminal to enter the password privately.")

    pdf = args.pdf.read_bytes()
    if not pdf.startswith(b"%PDF-"):
        parser.error("The input is not a PDF.")

    password = getpass("CV password: ")
    if not password or password != getpass("Confirm CV password: "):
        parser.error("The passwords must be nonempty and match.")

    encrypted = encrypt_bytes(VERSION, pdf, password)
    write_encrypted(args.output, encrypted)
    print(f"Wrote encrypted CV to {args.output}")


if __name__ == "__main__":
    main()

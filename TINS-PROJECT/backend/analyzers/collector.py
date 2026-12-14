"""
ExtensionWatch - Extension Collector Module
Handles CRX / ZIP extraction, manifest normalization, and file tree structuring.
Supports Manifest V2 and Manifest V3.
"""

import os
import zipfile
import json
import hashlib
import shutil
import tempfile
import struct
import re

class ExtensionCollector:
    @staticmethod
    def calculate_sha256(file_path):
        hasher = hashlib.sha256()
        with open(file_path, "rb") as f:
            for chunk in iter(lambda: f.read(65536), b""):
                hasher.update(chunk)
        return hasher.hexdigest()

    @staticmethod
    def unpack_crx_or_zip(file_path, output_dir=None):
        """
        Unpacks either a standard .zip archive or a Chromium .crx package (v2 or v3).
        """
        if output_dir is None:
            output_dir = tempfile.mkdtemp(prefix="extwatch_unpacked_")

        with open(file_path, "rb") as f:
            magic = f.read(4)
            f.seek(0)
            
            # Check if CRX format (magic bytes: Cr24 -> 0x43 0x72 0x32 0x34)
            if magic == b"Cr24":
                # CRX File format handling
                f.seek(4)
                version = struct.unpack("<I", f.read(4))[0]
                if version == 2:
                    pubkey_len = struct.unpack("<I", f.read(4))[0]
                    sig_len = struct.unpack("<I", f.read(4))[0]
                    f.seek(16 + pubkey_len + sig_len)
                    zip_data = f.read()
                elif version == 3:
                    header_size = struct.unpack("<I", f.read(4))[0]
                    f.seek(12 + header_size)
                    zip_data = f.read()
                else:
                    # Fallback seek to PK zip magic if present
                    f.seek(0)
                    raw_data = f.read()
                    pk_idx = raw_data.find(b"PK\x03\x04")
                    if pk_idx != -1:
                        zip_data = raw_data[pk_idx:]
                    else:
                        raise ValueError(f"Unsupported CRX version: {version}")

                # Save temporary zip and unpack
                temp_zip = os.path.join(output_dir, "_archive.zip")
                with open(temp_zip, "wb") as tz:
                    tz.write(zip_data)
                with zipfile.ZipFile(temp_zip, "r") as zf:
                    zf.extractall(output_dir)
                try:
                    os.remove(temp_zip)
                except Exception:
                    pass
            else:
                # Standard ZIP format
                with zipfile.ZipFile(file_path, "r") as zf:
                    zf.extractall(output_dir)

        # Locate manifest.json (could be in root or one subfolder)
        manifest_path = os.path.join(output_dir, "manifest.json")
        if not os.path.exists(manifest_path):
            # Check subdirectories
            for root, dirs, files in os.walk(output_dir):
                if "manifest.json" in files:
                    manifest_path = os.path.join(root, "manifest.json")
                    break

        if not os.path.exists(manifest_path):
            raise FileNotFoundError("Invalid extension package: manifest.json not found.")

        manifest_data = ExtensionCollector._read_json_permissive(manifest_path)
        file_tree = ExtensionCollector._index_files(output_dir)

        return {
            "unpacked_dir": output_dir,
            "manifest_path": manifest_path,
            "manifest": manifest_data,
            "file_tree": file_tree,
            "sha256": ExtensionCollector.calculate_sha256(file_path)
        }

    @staticmethod
    def _read_json_permissive(path):
        """Reads JSON stripping whole-line comments and handling unescaped control chars."""
        with open(path, "r", encoding="utf-8", errors="replace") as f:
            content = f.read()
            # Only strip comments that start at beginning of line or whitespace (not inside URLs like https://)
            content = re.sub(r"^\s*//.*?\n", "\n", content, flags=re.MULTILINE)
            content = re.sub(r"/\*.*?\*/", "", content, flags=re.DOTALL)
            # Remove trailing commas before } or ]
            content = re.sub(r",\s*([}\]])", r"\1", content)
            return json.loads(content, strict=False)

    @staticmethod
    def _index_files(directory):
        files_list = []
        for root, _, files in os.walk(directory):
            for file in files:
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, directory)
                size = os.path.getsize(full_path)
                ext = os.path.splitext(file)[1].lower()
                files_list.append({
                    "relative_path": rel_path.replace("\\", "/"),
                    "size_bytes": size,
                    "extension": ext
                })
        return files_list

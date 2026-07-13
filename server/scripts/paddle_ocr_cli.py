#!/usr/bin/env python3
"""
PaddleOCR CLI for Petrolenz document text extraction.
Usage: python paddle_ocr_cli.py <image_path>
Prints JSON: {"ok": true, "text": "...", "engine": "paddleocr", "lines": N}
See: https://github.com/PaddlePaddle/PaddleOCR
"""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path

# Avoid OneDNN / PIR convert crashes on some Windows CPU builds.
os.environ.setdefault("FLAGS_use_mkldnn", "0")
os.environ.setdefault("FLAGS_onednn", "0")
os.environ.setdefault("PADDLE_PDX_DISABLE_MODEL_SOURCE_CHECK", "1")


def fail(message: str, code: int = 1) -> None:
    print(json.dumps({"ok": False, "error": message, "text": ""}), flush=True)
    raise SystemExit(code)


def _from_mapping(obj) -> list[str]:
    texts: list[str] = []
    if obj is None:
        return texts
    getter = getattr(obj, "get", None)
    keys = ("rec_texts", "texts", "text", "rec_text")
    if callable(getter):
        for key in keys:
            val = getter(key)
            if isinstance(val, list):
                texts.extend(str(x).strip() for x in val if str(x).strip())
            elif isinstance(val, str) and val.strip():
                texts.append(val.strip())
        return texts
    for key in keys:
        if hasattr(obj, key):
            val = getattr(obj, key)
            if isinstance(val, list):
                texts.extend(str(x).strip() for x in val if str(x).strip())
            elif isinstance(val, str) and val.strip():
                texts.append(val.strip())
    return texts


def collect_texts(result) -> list[str]:
    texts: list[str] = []
    if result is None:
        return texts

    if isinstance(result, dict) or hasattr(result, "get") or hasattr(result, "rec_texts"):
        texts.extend(_from_mapping(result))
        if texts:
            return texts

    # Classic ocr.ocr() nested list: [[[box], (text, score)], ...]
    if isinstance(result, list):
        for page in result:
            if page is None:
                continue
            page_texts = _from_mapping(page)
            if page_texts:
                texts.extend(page_texts)
                continue
            if not isinstance(page, (list, tuple)):
                # OCRResult-like object without mapping API
                if hasattr(page, "__dict__"):
                    texts.extend(_from_mapping(getattr(page, "__dict__", {})))
                continue
            for item in page:
                if not item:
                    continue
                item_texts = _from_mapping(item)
                if item_texts:
                    texts.extend(item_texts)
                    continue
                if isinstance(item, (list, tuple)) and len(item) >= 2:
                    payload = item[1]
                    if isinstance(payload, (list, tuple)) and payload:
                        texts.append(str(payload[0]).strip())
                    elif isinstance(payload, str):
                        texts.append(payload.strip())
                elif isinstance(item, str):
                    texts.append(item.strip())
    return [t for t in texts if t]


def run_ocr(image_path: str) -> str:
    try:
        from paddleocr import PaddleOCR  # type: ignore
    except Exception as exc:  # noqa: BLE001
        fail(f"paddleocr not installed: {exc}")

    # Prefer lightweight English pipeline. PaddleOCR 3.x rejects unknown kwargs.
    candidates = (
        {"lang": "en", "use_textline_orientation": True, "enable_mkldnn": False},
        {"lang": "en", "use_textline_orientation": True},
        {"lang": "en", "enable_mkldnn": False},
        {"lang": "en"},
    )
    ocr = None
    last_err = None
    for kwargs in candidates:
        try:
            ocr = PaddleOCR(**kwargs)
            break
        except TypeError as exc:
            last_err = exc
            continue
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            continue
    if ocr is None:
        fail(f"PaddleOCR init failed: {last_err}")

    errors: list[str] = []
    result = None

    if hasattr(ocr, "predict"):
        try:
            result = ocr.predict(image_path)
        except Exception as exc:  # noqa: BLE001
            errors.append(f"predict: {exc}")
            result = None

    if (result is None or collect_texts(result) == []) and hasattr(ocr, "ocr"):
        try:
            result = ocr.ocr(image_path)
        except TypeError:
            try:
                result = ocr.ocr(image_path, cls=True)
            except Exception as exc:  # noqa: BLE001
                errors.append(f"ocr: {exc}")
                result = None
        except Exception as exc:  # noqa: BLE001
            errors.append(f"ocr: {exc}")
            result = None

    if result is None:
        fail("; ".join(errors) or "paddleocr returned no result")

    texts = collect_texts(result)
    if not texts and isinstance(result, list):
        # Some builds return [OCRResult, ...]
        for page in result:
            texts.extend(collect_texts(page))
            if hasattr(page, "json"):
                try:
                    texts.extend(collect_texts(page.json))
                except Exception:
                    pass
            if hasattr(page, "res"):
                texts.extend(collect_texts(getattr(page, "res")))

    return "\n".join(dict.fromkeys(t for t in texts if t)).strip()


def main() -> None:
    if len(sys.argv) < 2:
        fail("usage: paddle_ocr_cli.py <image_path>")

    image_path = Path(sys.argv[1])
    if not image_path.is_file():
        fail(f"image not found: {image_path}")

    try:
        text = run_ocr(str(image_path))
    except SystemExit:
        raise
    except Exception as exc:  # noqa: BLE001
        fail(f"paddleocr failed: {exc}")

    print(
        json.dumps(
            {
                "ok": True,
                "engine": "paddleocr",
                "text": text,
                "lines": len([ln for ln in text.splitlines() if ln.strip()]),
            }
        ),
        flush=True,
    )


if __name__ == "__main__":
    main()

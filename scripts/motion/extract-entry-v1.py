"""Offline: preserve the vendor-neutral composited GIF poses as lossless WebP."""
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageSequence

source = Path(sys.argv[1])
output = Path(sys.argv[2])
output.mkdir(parents=True, exist_ok=True)
with Image.open(source) as original:
    if original.format != "GIF" or original.n_frames != 6 or original.size != (380, 679):
        raise ValueError("Unexpected master: use the approved 380x679 six-frame GIF")
    for index, frame in enumerate(ImageSequence.Iterator(original)):
        pose = frame.convert("RGBA")
        destination = output / f"frame-{index}.webp"
        pose.save(destination, format="WEBP", lossless=True, method=6, exact=True)
        with Image.open(destination) as decoded:
            diff = ImageChops.difference(pose, decoded.convert("RGBA"))
            assert all(channel.getbbox() is None for channel in diff.split()), destination

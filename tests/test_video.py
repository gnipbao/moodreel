"""Raw analysis frames stay in order, writable for stabilisation, including across read boundaries."""
import shutil
import subprocess
import sys

import numpy as np
import pytest

from moodreel import sheet, video


@pytest.mark.skipif(not (shutil.which("ffmpeg") and shutil.which("ffprobe")), reason="needs ffmpeg and ffprobe")
def test_decode_preserves_the_full_rgb_buffer(tmp_path):
    path = str(tmp_path / "clip.mkv")
    subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "testsrc2=size=320x180:rate=24:duration=0.5",
                    "-c:v", "ffv1", path], check=True)
    reference = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-vf", "scale=256:144:flags=area",
                                         "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
    clip = video.load(path, width=256)
    assert clip.frames.shape == (12, 144, 256, 3)
    assert clip.frames.tobytes() == reference
    assert clip.scale == 1.25 and clip.fps == 24
    clip.frames[1] = clip.frames[0]
    assert np.array_equal(clip.frames[0], clip.frames[1])


@pytest.mark.skipif(not shutil.which("ffmpeg"), reason="needs ffmpeg")
def test_parallel_seeks_keep_the_requested_order_and_skip_missing_frames(tmp_path):
    path = str(tmp_path / "counter.mkv")
    frames = np.zeros((6, 48, 64, 3), np.uint8)
    frames[:, :, :, 0] = (np.arange(6) * 40)[:, None, None]
    subprocess.run(["ffmpeg", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "64x48", "-r", "10", "-i", "-",
                    "-c:v", "ffv1", path], input=frames.tobytes(), check=True)
    got = sheet.video_frames(path, [0.4, 1.0, 0.0, 0.2, 0.4])
    assert np.array_equal(got, frames[[4, 0, 2, 4]])
    assert np.array_equal(sheet.video_frames(path, [0.2]), frames[[2]])


def test_failed_decode_raises_even_after_partial_output():
    cmd = [sys.executable, "-c", "import sys; print('partial'); sys.exit('decoder failed')"]
    with pytest.raises(subprocess.CalledProcessError) as error:
        video._decode(cmd)
    assert error.value.stderr.strip() == b"decoder failed"

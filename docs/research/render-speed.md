# 渲染加速：瓶颈在哪、试过什么

> 日期：2026-10-23 · 代码：[render/render.mjs](../../render/render.mjs) · 测试：[tests/test_render.py](../../tests/test_render.py) · 机器：Apple M3 Pro（11 核），Chrome for Testing 154

## 结论

1. **慢在等帧，不在截图本身。** 旧渲染器每帧约 42 ms，720p 和 1080p 一样，JPEG、PNG、WebP 也一样；关掉 Chrome 按显示器 60 Hz 出帧的节拍（`--disable-gpu-vsync --disable-frame-rate-limit`）后，同一张截图只要 7–11 ms（扁平画面）到 18 ms（满屏颗粒，720p JPEG）。
2. **关掉节拍后每张截图仍是刚画的那一帧。** 五条示例片各取 40 个连续帧，截图与画布自己的像素逐一比对，200 帧全部一致；`tests/test_render.py` 用逐帧灰度不同的页面守住这一点。
3. **每个 worker 一个 Chrome。** 同一站点的标签页共用一个渲染进程，多 worker 会轮流占用它的主线程；改成各自的浏览器后，worker 数才真正起作用。
4. **整片对比**（1920×1080，24 fps，2 个 worker，含启动和拼接）：

| 示例片 | 旧版 | 新版 | 倍数 | 画面 |
|---|---|---|---|---|
| swiss-programme（360 帧） | 12.4 s | 3.5 s | 3.5× | 逐帧一致 |
| morning（288 帧） | 10.3 s | 3.7 s | 2.8× | 与旧版两次渲染之间的差异同级（≥ 59 dB，见下） |
| boot（240 帧） | 8.3 s | 3.8 s | 2.2× | 逐帧一致 |
| shipped（240 帧） | 8.6 s | 4.2 s | 2.0× | 逐帧一致 |
| first-light（288 帧） | 16.9 s | 9.4 s | 1.8× | 逐帧一致 |

first-light 满屏颗粒：crf 14 下 x264 编码本身就占满全部核心（288 帧 6.6 s，约 56 Mbps），加 worker 不再变快，这时瓶颈是编码器。

## 试过但没用的

- **画布直读（getImageData）+ 回传原始 RGBA。** 绕开截图，帧是无损的。但字节要从页面送回 Node：`fetch` 上传约 36 MB/s（720p 一帧 103 ms），经 DevTools 协议传 base64 约 100 ms，WebSocket 最快，单帧 15 ms，可每帧都经过浏览器进程中转（实测它占 124% CPU），多个 worker 叠加后总吞吐卡在约 135 MB/s；1080p 单 worker 22.8 s，反而比关掉节拍的截图慢。放弃。
- **`HeadlessExperimental.beginFrame`（按需出帧，headless shell）。** 在 macOS 上不可用：Chrome 报 "BeginFrameControl is not supported on MacOS yet"。Linux 上可以再试。
- **截图格式和 `optimizeForSpeed`。** 节拍没关时都是约 42 ms，几乎没有差别；关掉后 JPEG q95 仍最快，PNG 在颗粒画面上要慢一倍（36 ms 对 18 ms）。保留 JPEG q95，另加 `optimizeForSpeed`。

## 顺带发现

morning 用旧渲染器连渲两次，从第 25 帧起有细微差异（PSNR ≥ 59 dB，肉眼不可见）；shipped 在 1280×720 下连渲两次也有 57/240 帧不同（≥ 61.7 dB）。差异虽然看不见，却足以让往返测试里几个处在边界上的读数（未认定的猜测、shipped 的出场时长）在两次运行之间翻转。

原因是 2D 画布在 GPU 上光栅化：阴影（`shadowBlur`）和模糊的结果在两次渲染之间会差一两级。现在渲染器加了
`--disable-accelerated-2d-canvas`，2D 画布改在 CPU 上画，shipped 连渲三次逐位一致（和完全关掉 GPU 的结果也逐位一致），
WebGL 仍走 GPU。代价不大：shipped 720p 2.2 → 2.8 s，first-light 1080p 9.5 → 10.3 s，swiss-programme 1080p 3.9 → 3.5 s。
CPU 和 GPU 画出的像素本身略有不同（42–52 dB），换过来之后往返测试的数字会有一次性的小变动。

## FrameVelo 引擎（2026-10-24）

[FrameVelo](https://github.com/gnipbao/framevelo) 把帧留在 GPU 上：舞台画布直接变成 VideoFrame，交给 WebCodecs 的硬件
H.264 编码器（VideoToolbox），再无损封装成 MP4，帧不经过 Node、JPEG 和 x264。`render.mjs video --engine framevelo`
用一个入口页渲染片子：先设 `window.VARIANT`，再载入 `main.js`，片子 READY 后把 `render(t)` 交给 FrameVelo 逐帧调用；
页面出错时 seek 直接抛错，渲染立即停止。默认 `--engine auto`：装了 FrameVelo 且在 macOS 上就用它，否则用 Chrome 引擎。

六部示例片，1920×1080，Chrome 引擎 3 个 worker，含启动和封装：

| 示例片 | Chrome 引擎 | FrameVelo | 快 | CPU（user） | 与 Chrome 引擎 PSNR（平均 / 最低） |
|---|---|---|---|---|---|
| quiz-night（288 帧） | 4.3 s | 2.3 s | 1.8× | 23.9 → 2.3 s | 42.3 / 41.3 dB |
| tide-town（240 帧，WebGL） | 5.7 s | 2.1 s | 2.7× | 35.6 → 2.6 s | 43.8 / 42.8 dB |
| every-style（300 帧，素材） | 7.8 s | 2.5 s | 3.1× | 44.9 → 2.7 s | 43.2 / 42.2 dB |
| opening-night（384 帧，颗粒和模糊） | 14.5 s | 3.4 s | 4.3× | 114.9 → 3.1 s | 37.1 / 35.6 dB |
| first-save（240 帧，像素） | 3.9 s | 2.1 s | 1.8× | 18.6 → 2.1 s | 41.7 / 39.9 dB |
| harbour-dawn（240 帧，笔触） | 4.4 s | 2.2 s | 2.0× | 21.5 → 2.1 s | 40.2 / 39.9 dB |

画面相同，逐帧对齐（每部片的最低 PSNR 都接近平均值，切换和动作处没有跌落）。opening-night 低一些：满屏的胶片颗粒在
硬件编码器的码率下被抹平（文件 32 MB，x264 crf 14 是 92 MB），而且 GPU 和 CPU 画的颗粒叠加和半像素模糊本身略有差别；
码率提到 80 Mbps 也只到 39.2 dB，肉眼看不出。颗粒重的片子交付时可以加 `--bitrate`。

基准（运动测试片、往返测试）仍用 Chrome 引擎：GPU 上的 2D 画布不保证两次渲染逐位一致，而基准的报告要求每次都一样。

## 2026-12-12 视频分析与短片渲染复测

在同一台 macOS 机器上交替运行基线 `b2193a5` 和本次修改，各取三次的中位数。环境为 Python 3.12.11、NumPy 2.5.4、OpenCV 5.0.0、FFmpeg 7.0.2、Node.js 22.23.2 和 Chrome for Testing 154。测试使用仓库自带的两段素材。

| 测试 | 基线 | 优化后 | 核对结果 |
| --- | ---: | ---: | --- |
| 蝶翼片段，`compare --motion` 输出三个窗口的报告 | 9.11 s | 3.28 s | 控制台输出与 JSON 逐字节相同 |
| 蝶翼参考片，`video.load` 解码 360 帧，Python 进程峰值常驻内存 | 862 MiB | 272 MiB | 640 × 360 的完整 RGB 数组 SHA-256 相同 |
| First Light 片段，启用 CSD 的 `measure` | 15.50 s | 11.46 s | `MEASURE.md` 与所有证据图片逐字节相同 |
| First Light 片段，Chrome 单个 worker 渲染 48 帧 | 3.62 s | 3.31 s | FFmpeg `framemd5` 的像素校验值与时间戳全部相同 |

表中列出最终复测数据。开发期间另一轮三次对照中，同一段蝶翼的运动报告从 5.90 s 降到 1.90 s，Chrome 预览从 2.64 s 降到 2.24 s。短片耗时会波动，两轮渲染分别节省约 8% 和 15%。

### 复测方法

1. 用[蝶翼案例里的 FFmpeg 裁切命令](../assets/remakes/README.md#reproduce-the-measurements)生成两段 6 秒 FFV1 视频。下面的命令让三个窗口都输出运动细节。比较计时从启动 Python 到报告写完，包含子进程和 JSON 输出。单独测解码内存时，在新 Python 进程中读取参考片，取 `resource.getrusage(resource.RUSAGE_SELF).ru_maxrss`，macOS 下除以 1024² 得到 MiB。FFmpeg 子进程的内存另计。

   ```sh
   uv run moodreel compare out/showcase-check/butterfly-ref.mkv out/showcase-check/butterfly-remake.mkv \
     --every 2 --motion 0.0,2.0,4.0 --json out/showcase-check/motion.json
   ```

2. 对 First Light 的第 1～3 秒计时，包含 Node 启动、Chrome 页面准备、截图、编码和退出。旧版日志从页面准备完成后才开始计时，因此两版统一用外部计时。单分片 MP4 省去了第二次启动 FFmpeg 的开销。长片和多 worker 渲染的收益会随启动开销占比变化。

   ```sh
   node render/render.mjs video examples/first-light --size 1280x720 --fps 24 --engine chrome \
     --from 1 --to 3 --out out/preview.mp4
   ffmpeg -v error -i out/preview.mp4 -f framemd5 -
   ```

3. 用同一份 `preview.mp4` 执行 `uv run moodreel intake out/study out/preview.mp4`。每次用新 Python 进程计时 `moodreel.measure.run.measure(Path("out/study"))`，包括读取本地 CSD 权重，排除导入素材与安装模型的时间。两版的风格相似度摘要及判定门槛相同。CSD 注意力计算恢复为 float32 后，`style.json` 中保留五位小数的向量分量最大差异为 0.00001。

解码按块读取后仍保留整段视频的分析帧供跟踪和稳像使用，内存需求随总帧数增长。比较时只对指定窗口复用光流，普通 `compare` 没有重复计算运动报告的开销。上述 Chrome 数据只覆盖这段预览，FrameVelo 的编码路径未变。

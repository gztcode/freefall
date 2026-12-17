<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/freefall-logo-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="assets/freefall-logo-light.png">
    <img src="assets/freefall-logo-light.png" alt="Freefall" width="320">
  </picture>
</h1>

<p align="center">
  <a href="https://github.com/gztcode/freefall/actions/workflows/ci.yml"><img src="https://github.com/gztcode/freefall/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/macOS-14%2B-black?logo=apple" alt="macOS 14 or later">
</p>

<p align="center"><b>OpenAI Skydive 的头号开源替代品。你说，它来点。</b></p>

<p align="center">
  <a href="README.md">English</a> · <b>简体中文</b>
</p>

<p align="center">
  <a href="https://gztcode.github.io/freefall/">在线文档</a> ·
  <a href="https://github.com/gztcode/freefall/wiki">Wiki</a> ·
  <a href="https://github.com/gztcode/freefall">源码仓库</a>
</p>

<p align="center">
  <img src="assets/freefall-hook-talk-small.gif" alt="Freefall 正在工作：你说出想要什么，Freefall 小助手飞到屏幕上的正确位置并完成操作。" width="420">
</p>

Freefall 是一个适用于 macOS 的语音与屏幕智能体，支持任意模型：OpenAI、Anthropic、Google Gemini、OpenRouter，或运行在你自己机器上的模型。它会持续传输你的屏幕和声音，在你还在说话时就开始操作，并把快速判断交给速度更快的决策模型，让大模型只负责规划。

## 安装

这是 [gztcode/freefall](https://github.com/gztcode/freefall)：在上游 [walidboulanouar/freefall](https://github.com/walidboulanouar/freefall) 的基础上加入了完整的简体中文界面。每个版本都提供打好包的 macOS DMG，见 [Releases](https://github.com/gztcode/freefall/releases)；Windows 和 Linux 不提供安装包。

需要 Apple 芯片上的 macOS 14 或更高版本；Intel Mac 见[常见问题](#intel-mac)。

### 下载 DMG（推荐）

<p>
  <a href="https://github.com/gztcode/freefall/releases/latest/download/Freefall-macOS.dmg"><img src="https://img.shields.io/badge/Download-Freefall%20for%20macOS-black?style=for-the-badge&logo=apple" alt="下载 Freefall for macOS（DMG）"></a>
</p>

DMG 里是应用和它自己的 Python 大脑：装完不需要 Python、命令行工具，也不用克隆仓库。同一个发布的 `SHA256SUMS` 写着校验值：

```bash
shasum -a 256 Freefall-macOS.dmg   # 与发布页 SHA256SUMS 里的那一行比较
```

应用没有 Apple Developer ID 签名，也没有公证，所以 macOS 会拦住第一次打开：

1. 把 Freefall 拖到“应用程序”，打开一次，macOS 提示无法检查它。
2. 打开“系统设置”>“隐私与安全性”，点击**仍要打开**（macOS 14 上也可以右键点击应用选择**打开**）。

只需一次。

### 从源码构建

一次性准备：命令行工具（运行 `xcode-select --install`，不需要 Xcode），以及 Python 3.11+ 或 [uv](https://docs.astral.sh/uv/)：

```bash
git clone https://github.com/gztcode/freefall && cd freefall
make app                      # Python 大脑放入 .venv，并生成 Freefall.app，一条命令完成
open app/build/Freefall.app
```

`make app` 生成的应用没有 Apple Developer ID 签名，第一次打开会被 macOS 拦下：

1. 右键点击 `Freefall.app`，选择**打开**，再在弹窗里确认**打开**。
2. 若仍被阻止，打开“系统设置”>“隐私与安全性”，在底部点击**仍要打开**（macOS 14）。

只需一次，之后重新运行 `make app` 不会重复。不需要把应用拖进“应用程序”：直接运行 `app/build/Freefall.app` 即可，想放到 `~/Applications` 也可以。

应用会启动自己的大脑。初始设置会请求三项权限，让你选择模型并粘贴密钥（保存在登录钥匙串中），明确告诉你它会发送什么、发送给谁（见[离开你电脑的内容](#what-leaves-your-computer)），然后运行一次**试运行**：Freefall 在你真实的屏幕上规划步骤并显示它将在哪里操作，但不点击任何东西。还没有密钥？选择 **Demo**，一个无需密钥、无需网络的脚本模型。

### 配置

- **应用内设置**：模型、语音、隐私都在设置窗口里。“设置 > 通用 > 语言 > 界面”可以选“跟随系统 / English / 简体中文”，切换后点旁边的**重启 Freefall** 生效。密钥保存在登录钥匙串（service `ai.freefall.app`），不会写进任何文件或日志。
- **配置文件（可选）**：`~/.config/freefall/config.toml`，用来设默认模型、`data_dir`、语音语言等。当前目录下的 `freefall.toml` 也会被读取，但出于安全考虑不能改服务商、语音、密钥来源与安全设置。命令行标志和 `FREEFALL_*` 环境变量优先于文件。
- **运行数据**：默认在 `~/.freefall/`，每次操作的时间线在 `runs/`，单应用说明在 `app-notes.json`。
- **自检**：`freefall doctor` 用简单的话说明权限、密钥和缺失项；`freefall doctor --ping` 会用真实请求测试服务商连通性，可能产生费用。只测一个模型时用 `freefall doctor --ping --ping-spec gemini:YOUR_MODEL_ID`；一次 ping 在 20 个 token 内没有返回文本，则无法判断模型是否可访问，会显示为检查失败。

只想要命令、不构建应用时，用 `make brain-only` 把 `freefall` 装进 `.venv`，然后：

```bash
make demo                     # 脚本化试运行，无需密钥
make doctor                   # 用简单的话说明缺什么、怎么修
```

想从命令行体验同样的演示，运行 `freefall run --provider fake:demo --decider local --text hi`。如果演示通常的点击位置落在截图之外，它会改用中心点。

想自己打包 DMG 或发布成品包，见仓库里的 `scripts/build_dmg.sh` 和 `.github/workflows/release.yml`：打标签前只会生成草稿发布，由维护者检查后再发布。

## 工作原理

<p align="center">
  <img src="assets/freefall-feature-how-it-works.png" alt="Freefall 如何工作：屏幕流和语音输入给规划模型，规划模型每行写一条命令，快速决策模型回答简短问题，每一行都经过安全闸门并交给 Mac 上的执行器，新的画面再流回来。按两次 Esc 停止一切；触碰鼠标或键盘会暂停。">
</p>

```mermaid
flowchart LR
    S[Screen stream<br/>change-gated, timestamped] --> P
    V[Voice<br/>partial transcripts] --> D
    D{Decision model<br/>for me? done? risky?} --> P
    P[Planner model<br/>one command per line] -->|each line as it is written| G
    D --> G
    G[Safety gate<br/>rules, risk, confirmation] --> E[Executor<br/>mouse and keyboard]
    E --> M[Your Mac]
    M -->|fresh frames| S
    U[You: Esc twice,<br/>mouse or keyboard] -.->|stop or pause| E
```

## 功能

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/freefall-readme-hero-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="assets/freefall-readme-hero-light.png">
    <img src="assets/freefall-readme-hero-light.png" alt="你说，它来点。一句语音请求“在 Directory 里找 Jev”，Freefall 光标移动到 Mac 上联系人应用的搜索框。">
  </picture>
</p>

- **原生 macOS 应用。** 一个菜单栏应用，支持按住说话（按住说话快捷键，默认 ⌃Space）、在屏幕上显示即将操作位置的伴随小助手，以及四种输入模式：试运行、后台（在你的指针保持不动的情况下于另一个应用内操作）、驾驶和引导（讲解、指向并绘图，从不直接操作）。见 [macOS 应用](#the-macos-app)。
- **语音播报回复，默认关闭。** 答案会显示在屏幕上。开启“朗读回复”（设置 > 语音）后，每条回复在到达时都会朗读：在这台 Mac 上完成，无需密钥、无需网络。OpenAI 语音是可选项。说话快捷键（默认 ⌃Space）或 Esc 可立即停止。
- **任意模型。** 一个 `vendor:model` 字符串即可选择规划模型：OpenAI、Anthropic、Gemini、OpenRouter、Magpie（本机 `127.0.0.1:3425`，默认密钥 `magpie`，模型名自己填，例如 `group/free`）、Ollama、LM Studio、vLLM 或任何兼容 OpenAI 的服务器。也可以使用你的 ChatGPT 方案，无需 API 密钥，通过你已登录的 Codex CLI 完成。没有厂商 SDK；每个适配器都是一个轻量 HTTP 客户端。
- **连续屏幕。** 基于 ScreenCaptureKit 的捕获，只发送发生变化的画面，并做缩放和时间戳。支持 Retina 和多显示器。可用 `--exclude-app <bundle id>` 将任意应用从捕获中隐藏。
- **语音输入。** 实时麦克风或 WAV 文件。你说话时就会检查部分转写，请求一完整智能体就开始工作。
- **语音留在这台 Mac 上。** `--stt whisper-local`（设置 > 语音 >“语音保留在这台 Mac”）在本机 127.0.0.1 的 Whisper 服务器上把语音转成文字；其他主机、重定向和代理都会被拒绝。见[语音留在这台 Mac 上](#voice-that-stays-on-your-mac)。
- **说你自己的语言。** `--stt-language es`（或 fr、de、pt-BR、ar、hi、zh、ja、ko、ru……）会传给语音转文字并告诉规划模型如何理解你；命令本身仍是英文。
- **即时命令，无需模型。** “向下滚动”“下一个标签页”“放大”“按 cmd+t”“点击”“输入 hello”“打开 Safari”，以及滚动后的“再来一次”或“再多一点”，都会在约一毫秒内完成，不调用模型、不需要密钥，并且和其他操作一样经过安全闸门和当前模式。其他请求则交给模型。见[命令语法](#command-grammar)。
- **命令随流执行。** 规划模型每行写一条命令（`click`、`type`、`press`、`drag`、`scroll`……），每一行在完整时立即执行。
- **快速决策模型。** 有界问题（这句话是对我说的吗、这一步完成了吗、这个操作有风险吗、计划过期了吗）会交给类型化决策后端：OpenAI Decisions、任意服务商的结构化输出、TypeSafe，或离线启发式。
- **实时与 computer-use 模型。** 支持 OpenAI Realtime、Gemini Live 和 Gemini Computer Use。
- **实时模式（预览）。** 一个常开的语音与屏幕会话：一个实时模型听你说话、观看屏幕并在你说话时通过工具操作。见[实时模式](#live-mode-preview)。
- **六个时钟。** 每个操作都会把观察、传输、推理、分发、应用响应和反馈时间记录到本地 JSONL。`freefall replay` 打印表格；`freefall bench` 测量捕获和服务商延迟。
- **MCP 服务器。** `freefall mcp` 让其他智能体（Claude Code、Codex、Cursor）通过同一安全闸门观看屏幕、启动任务并发送命令。见[从其他智能体使用](#use-it-from-other-agents-mcp)。
- **大脑服务器。** `freefall serve` 在本地 WebSocket 后面运行规划模型、决策模型、安全闸门和任务列表。macOS 应用向它传输画面和音频。
- **不挡路。** 应用默认在后台模式操作，只在发送、删除、付款或输入密码前询问。按两次 Esc 停止一切。命令行默认保持试运行，除非传入 `--live`。见[安全](#safety)。

## 命令行

`make app`（或 `make brain-only` 跳过应用）会把 `freefall` 命令放进 `.venv`。手动安装则：

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"            # add ,voice for the microphone: ".[dev,voice]"
```

给你运行它的终端授予屏幕录制、辅助功能和输入监控权限，然后检查配置。`doctor` 会显示权限、它能看到的 API 密钥（只显示名称，从不显示值）、所选模型及其密钥是否可用（本地和应用内），以及哪些模型有响应，然后用简单的话列出需要修复的内容，并给出要打开的系统设置页面：

```bash
freefall doctor
```

在你真实的屏幕上试运行。它会打印命令及其将导致的系统事件，不注入任何内容：

```bash
export OPENROUTER_API_KEY=...       # and OPENAI_API_KEY for the decision model
freefall run --dry-run --text "search for Jev in the browser" \
  --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
```

试运行看起来没问题后，切换到实际执行。Freefall 会先请你确认。在一秒内按 **两次 Esc** 停止一切；触碰鼠标或键盘会暂停智能体。

```bash
freefall run --live --text "search for Jev in the browser" \
  --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
```

用说话代替输入：

```bash
freefall run --voice --provider gemini:gemini-3.1-flash-lite           # microphone
freefall run --voice-file hello.wav --provider gemini:gemini-3.1-flash-lite
freefall run --voice-file hola.wav --stt whisper-local --stt-language es   # voice stays on this Mac (below)
freefall replay runs/                                                  # timing table of the last run
```

<a id="voice-that-stays-on-your-mac"></a>### 语音留在这台 Mac 上

`--stt whisper-local`（应用内：设置 > 语音 >“语音保留在这台 Mac”）会在这台 Mac 的 Whisper 服务器上把语音转成文字。Freefall 只把音频发送到字面回环地址（127.0.0.1 或 ::1），从不跟随重定向，此调用忽略代理设置，也不发送密钥。开启期间会拒绝实时模式，因为实时模式会把麦克风音频流式发送给模型。你的请求文字仍会发送给你选择的模型。不捆绑任何模型；请安装一次服务器（已用 whisper.cpp v1.9.5、提交 `d1be6fde11ac6e0407606b4e42fe72d34add8037` 测试）：

```bash
git clone --depth 1 --branch v1.9.5 https://github.com/ggml-org/whisper.cpp
cmake -S whisper.cpp -B whisper.cpp/build -DCMAKE_BUILD_TYPE=Release -DWHISPER_BUILD_SERVER=ON -DWHISPER_SDL2=OFF -DWHISPER_CURL=OFF
cmake --build whisper.cpp/build -j 8 --target whisper-server
curl -L --fail -o whisper.cpp/models/ggml-base.bin \
  https://huggingface.co/ggerganov/whisper.cpp/resolve/5359861c739e955e79d9a303bcbc70fb988958b1/ggml-base.bin
shasum -a 256 whisper.cpp/models/ggml-base.bin   # 60ed5bc3dd14eea856493d334349b405782ddcaf0028d4b5df4088345fba2efe
whisper.cpp/build/bin/whisper-server --host 127.0.0.1 --port 8178 \
  --inference-path /v1/audio/transcriptions -l auto -m whisper.cpp/models/ggml-base.bin
freefall doctor --stt whisper-local --stt-language es   # does the local server answer?
```

其他语言请使用多语言模型（不是 `.en`），并使用 `-l auto`（服务器自身默认是英语）。换端口：`FREEFALL_WHISPER_LOCAL_BASE_URL=http://127.0.0.1:PORT/v1`。`--stt-language` 接受 ISO 639-1 代码（`es`、`fr`、`de`、`pt-BR`、`ar`、`hi`、`zh`、`ja`、`ko`、`ru`……）。

单应用说明是模型只在某一个应用中遵循的指令。只有当该应用是目标应用或位于最前面时，它们才会随请求发送，绝不用于其他应用，也永远不会关闭确认。最多 10 个应用，每个 5 条说明；存储在 `~/.freefall/app-notes.json`。应用内：设置 > 隐私 > 单个应用的说明，这里列出正在运行的应用，名称使用你 Mac 给出的名称（所以在法语 Mac 上，Mail 叫 Courrier）。在配置中设置 `app_notes = false` 可永不发送：

```bash
freefall notes add Mail "Sign emails with 'Best, Sam'"
freefall notes                                                         # list them
freefall notes remove Mail                                             # or: freefall notes clear
```

<a id="live-mode-preview"></a>## 实时模式（预览）

实时模式保持一个实时多模态模型连接：它持续听你说话，在屏幕变化时观看（你说话时约每秒一帧，空闲时更少），并在你还在说话时通过工具调用操作。它与 `--live` 标志不同，后者只是关闭试运行。

- **工具。** `act` 运行命令行，`find` 先从目标应用的辅助功能树中解析描述的目标，再回退到 grounding 模型，`check` 询问决策模型某事是否完成，`say` 在对话气泡中显示文字，`task` 把更长的多步工作交给普通规划模型。
- **同样的安全。** 每个操作都经过与 Freefall 其余部分相同的闸门：发送、删除、付款和凭据需要确认，试运行、后台和驾驶模式，以及两次 Esc。原始坐标只在 `find` 返回的目标附近被接受。
- **隐私。** 实时模式开启时会把你的声音和整个屏幕流式发送给实时模型。私密模式下只捕获和读取你选择的应用：辅助功能查询只读取该应用，其窗口之外的一切都会从画面中遮蔽。两种模式下都不会读取密码框的值。
- **服务商。** `freefall.toml` 中的 `live_provider`：`gemini-live:<model>`（默认）或 `openai-realtime:<model>`。`qwen:<model>`（Qwen Omni 实时）是实验性的、未经测试：CLI 可以使用，应用从不提供。`fake:fixture` 用于离线测试。

在应用弹出面板中点击 **实时** 开启，或无界面运行 `app/build/freefall-client connect --target-app FixtureApp --mode background --live`。无界面客户端不发送麦克风音频：实时模式能看到屏幕但听不到你，因此它用于测试和基准。它可选的小助手浮层也从不显示“聆听中”。要和实时模式对话，请使用应用。`freefall bench live` 在 `FixtureApp` 上比较实时模式与规划循环。它会报告运行次数、成功率以及中位数和 p95 延迟。对于第一个操作，它还会把时间拆分为捕获到模型响应、模型响应到输入发布、发布到结果返回。加上 `--clients headless,overlay` 可用应用显示的伴随浮层运行同样的请求。每次运行（包括失败）都会写入 `results.json`。

实时模式是预览版。使用真实模型的结果仍在测量中，OpenAI Realtime 后端尚未针对真实 API 运行。

<a id="the-macos-app"></a>## macOS 应用

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/freefall-app-popover-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="assets/freefall-app-popover-light.png">
    <img src="assets/freefall-app-popover-light.png" alt="Freefall 菜单栏弹出面板：让 Freefall 做点什么的输入框和 Control-Space 提示，试运行、后台和驾驶模式切换，以及正在运行的任务“Search for Jev”，显示已完成步骤、等待 3 秒的 Press Search 步骤和停止按钮。" width="360">
  </picture>
  <img src="assets/freefall-app-onboarding-light.png" alt="Freefall 初始设置第 4 步（共 6 步）：选择模型，包含服务商菜单、模型名称、粘贴密钥到钥匙串的输入框，以及改用演示模型的链接。" width="440">
</p>

Freefall for Mac 是 `app/` 中的菜单栏应用（Swift，macOS 14 或更高版本）。它捕获屏幕，把屏幕和你的声音传输给 Freefall 大脑，并执行大脑的命令。使用命令行工具构建即可；不需要 Xcode。

```bash
make app                             # .venv brain + app/build/Freefall.app, ad-hoc signed
make app-debug                       # same with a faster debug build
```

每次 ad-hoc 构建都会产生新的签名，而 macOS 会把屏幕录制、辅助功能、输入监控和麦克风权限绑定到该签名上，因此重新构建后这些权限会悄悄失效（系统设置仍显示为开启，但那是针对旧构建）。如果你经常重新构建，请使用 `make app-stable`：它会在首次运行时于自己的钥匙串中创建一个自签名身份（`app/scripts/local-identity.sh`），并用该身份签名之后的所有构建，从而保留你授予过一次的权限。该身份只留在你的 Mac 上，不是 Developer ID。把现有安装从 ad-hoc 切换到 `make app-stable` 需要最后再授予一次权限。

当大脑地址没有响应时（默认 `ws://127.0.0.1:8765/v1/session`），应用会用你选择的模型从该文件夹的 `.venv`（或使用 `uv run`）启动大脑，并在你退出时停止它。你在初始设置或设置中粘贴的密钥存储在登录钥匙串中，只会作为该大脑进程的环境变量交给它：从不通过网络发送，从不写入文件或日志。保存密钥或选择其他模型会重新启动该大脑，因此粘贴的密钥会立即生效。如果缺少什么，弹出面板会说明要运行什么。大脑日志位于 `~/Library/Logs/Freefall/brain.log`。

如果你想自己运行大脑（其他端口、远程机器、使用环境变量中的自己的密钥），请先启动它，应用会直接使用，或在设置中关闭“自动启动大脑”。应用中保存的密钥不会发送给你自己启动的大脑；请在 `freefall serve` 前导出它们：

```bash
freefall serve --provider openrouter:anthropic/claude-haiku-5.5 --decider openai:gpt-6-luna
```

**说话：按住 ⌃Space**（Control 和空格），说完后松开。在有多个键盘布局的 Mac 上，默认是 ⌃⇧Space（Control+Shift+Space），因为 macOS 在那里用 ⌃Space 切换输入源。也可以在弹出面板中输入。快捷键会显示在初始设置的最后一个屏幕、弹出面板输入框下方以及设置 > 快捷键中。在拥有模型密钥之前，可以试试初始设置试运行中的即时命令，例如“向下滚动”。

如果短按说话片段被转写成错误的语言，请在大脑的 `~/.config/freefall/config.toml` 顶层添加 ISO 639-1 语言代码（例如法语 `fr`、中文 `zh`）：

```toml
stt_language = "fr"
```

重新启动大脑使更改生效（如果应用替你启动大脑，请退出并重新打开应用）。对于你自己启动的大脑，也可以设置 `FREEFALL_STT_LANGUAGE=fr`。该代码会传给语音转文字（OpenAI、Groq、兼容服务器、whisper-local 或 Gemini），并告诉规划模型如何理解你；实时模式会自行检测语言。留空或不设置则保持自动语言检测。

设备端 Canary 模型对英语（`en`）、法语（`fr`）、德语（`de`）和西班牙语（`es`）使用此设置。使用 `auto` 或其他语言时，Canary 保持其通常的语言偏好。设备端 Parakeet 和 Whisper 仍会自行检测语言。

**权限。** 初始设置会带你逐一完成，并打开正确的系统设置页面。

| 权限 | 用途 |
|---|---|
| 屏幕录制 | 为模型提供画面 |
| 辅助功能 | 按下按钮、聚焦输入框和插入文字；发布输入；察觉你触碰鼠标或键盘 |
| 麦克风 | 按住说话，只在你按住说话快捷键（默认 ⌃Space）时打开 |
| 输入监控 | 仅在 macOS 拒绝仅监听的输入监听器时使用 |

如果屏幕捕获无法启动，浮层会说明原因。在系统设置 > 隐私与安全性中检查 Freefall 的屏幕录制权限；授予后，请退出并重新打开 Freefall，因为 macOS 只会在新的启动中应用该权限。私密模式下，选择一个应用并让它的窗口在当前桌面可见，然后重新连接。私密模式永远不会回退到共享整个显示器。

**四种模式。** 在弹出面板中选择。

<p align="center">
  <img src="assets/freefall-feature-modes.png" alt="三种模式。试运行展示它将要做什么，不点击任何东西。后台在目标应用内操作，你的指针从不动。驾驶使用你真实的鼠标和键盘，你移动即可接管。两次 Esc 停止一切。">
</p>

| 模式 | 作用 | 你的指针 | 当你触碰鼠标或键盘时 |
|---|---|---|---|
| 试运行 | 规划输入并在目标位置显示小助手。不发布任何内容。 | 不动 | 当前命令停止 |
| 后台（应用默认） | 通过辅助功能在它正在处理的应用中操作（按下、聚焦、插入文字），否则只把输入发送到该应用。其他应用可以保持在前台。 | 从不移动 | 不受影响：继续在其他应用中工作 |
| 驾驶 | 像人一样使用真实的鼠标和键盘。需要在设置中开启“允许驾驶模式”。 | 移动 | 你接管：命令停止，按住的按键和鼠标按钮会被释放 |
| 引导 | 大声回答“我该怎么做……？”，然后让小助手飞到正确位置并显示标签，还可以画圈、高亮或画箭头。从不点击或输入：应用在此模式下拒绝所有操作命令。 | 从不移动 | 不受影响：你就是用来跟着学的 |

在驾驶和试运行模式下，模型仍在规划时移动鼠标或打字可以中断请求。当 Freefall 请求批准时，请正常使用确认提示。

在所有模式下，在一秒内按**两次 Esc** 会停止一切。需要你确认的操作会显示带“取消”和“现在”的倒计时提示：

<p align="center">
  <img src="assets/freefall-app-confirm-light.png" alt="Directory 窗口上方的确认提示：30 秒后按下搜索，带有取消和现在按钮，暂停的 Freefall 小助手等待在搜索按钮上。" width="600">
</p>

小助手一眼就能看出 Freefall 在做什么：

<p align="center">
  <img src="assets/freefall-app-states-dark.png" alt="Freefall 小助手的七种状态：空闲时跟随你的指针，聆听时光环随你的声音起伏，思考时微光闪烁，操作时飞行并留下轨迹，暂停时呈琥珀色静止，出错时晃动一下并给出简单说明，完成时已降落并确认。">
</p>

在后台模式下，Freefall 会在替换文本字段内容之前检查 Cmd+A 是否选中了整个输入框。

后台模式针对包内的小型测试应用 `FixtureApp` 做了端到端测试：Freefall 在其搜索框中输入并按下搜索，结果标签通过辅助功能读回“Results for Jev”，并且最前面的应用保持不变。

对于脚本和 CI，有一个使用相同技术栈但没有界面的无界面客户端：

```bash
app/build/freefall-client doctor           # permissions, displays, keyboard layout
app/build/freefall-client connect --brain ws://127.0.0.1:8765 --mode background --target-app FixtureApp
```

Swift 测试离线运行（不捕获屏幕、不使用麦克风、不发布输入；如果 `.venv` 存在，有一个测试会在空闲本地端口上启动大脑）：

```bash
cd app && ./scripts/test.sh                # use this rather than plain `swift test` with only the Command Line Tools
```

<a id="use-it-from-other-agents-mcp"></a>## 从其他智能体使用（MCP）

`freefall mcp` 通过 stdio 提供 MCP。如需 HTTP，请把 `FREEFALL_MCP_TOKEN` 设为用 `openssl rand -hex 32` 生成的随机密钥，启动 `freefall mcp --http 127.0.0.1:8766`，并在每次请求 `http://127.0.0.1:8766/mcp` 时发送 `Authorization: Bearer <token>`。把你的服务商密钥放进服务器启动时的环境中。如果客户端找不到 `freefall`，请使用 `command -v freefall` 得到的完整路径。

Claude Code：

```bash
claude mcp add freefall -- freefall mcp
```

Codex（`~/.codex/config.toml`）：

```toml
[mcp_servers.freefall]
command = "freefall"
args = ["mcp"]
```

Cursor（`.cursor/mcp.json`）：

```json
{ "mcpServers": { "freefall": { "command": "freefall", "args": ["mcp"] } } }
```

工具：

| 工具 | 作用 |
|---|---|
| `freefall_observe` | 最新屏幕画面，加上标签、模式和任务 |
| `freefall_run_task` | 启动任务（`text`、`mode`，可选 `provider` 和 `decider`）；返回任务 ID |
| `freefall_task_status`, `freefall_tasks` | 跟踪一个任务或列出任务 |
| `freefall_act` | 发送命令行，经过校验并通过安全闸门 |
| `freefall_decide` | 就当前画面向决策模型提出类型化问题 |
| `freefall_point` | 把一个鼠标步骤（`Click the "Apply" button`）交给可选的指针通道 |
| `freefall_stop` | 停止规划模型并取消待处理命令 |
| `freefall_set_mode` | 空闲时在 `dry-run`、`background`、`drive` 和 `guide` 之间切换 |

在应用连接的情况下运行 `freefall serve`，MCP 服务器会通过同一个大脑驱动应用。没有应用连接时，它自己捕获屏幕，并且只以试运行方式运行。

## 使用任意模型

| 服务商字符串 | 用途 |
|---|---|
| `openai:<model>` | OpenAI Responses API，流式 |
| `openai-realtime:<model>` | 基于 WebSocket 的 OpenAI Realtime |
| `anthropic:<model>` | Anthropic Messages API，流式 |
| `gemini:<model>` | Google Gemini，流式 |
| `gemini-live:<model>` | Gemini Live API（输入音频和画面） |
| `gemini-computer-use:<model>` | Gemini Computer Use，把动作转换为命令 |
| `openrouter:<model id>` | OpenRouter 上的任意模型，例如 `openrouter:anthropic/claude-haiku-5.5` |
| `deepseek:<model>` | DeepSeek Chat Completions，关闭思考的流式，例如 `deepseek:deepseek-flash`（`deepseek-v4-pro` 无法读取图像） |
| `magpie:<model>` | 本机的 Magpie 网关（默认 `http://127.0.0.1:3425/v1`，默认密钥 `magpie`），例如 `magpie:group/free`；`FREEFALL_MAGPIE_BASE_URL` 或 `[base_urls]` 可改地址，`MAGPIE_API_KEY` 可改密钥 |
| `ollama:<model>`, `lmstudio:<model>`, `vllm:<model>`, `openai-compatible:<model>` | 本地或自托管服务器 |
| `chatgpt:` 或 `chatgpt:<model>` | 你的 ChatGPT 方案，无需 API 密钥：运行你已安装并登录的 Codex CLI（`codex login`），并锁定（无 shell、应用、网络搜索或 MCP 服务器，只读、临时）到只返回命令行的单一工具。应用内：设置 > 模型 > 使用我的 ChatGPT 方案 |

决策模型（`--decider`）：`openai:gpt-6-luna`（OpenAI Decisions API）、`structured:<provider string>`（来自上述任意服务商的 JSON 答案）、`jev`（TypeSafe）、`jev:openrouter:typesafe/jev-1.14`（通过 OpenRouter 的 Decisions API 使用 Jev，与规划模型共用 OpenRouter 密钥）、`nemotron`（在你自己的 vLLM 或 SGLang 服务器上运行 NVIDIA Nemotron 3.5 Decision 8B，无需密钥，仅文本：不发送画面，安全闸门将其离线检查保留为底线，回复格式错误或为空时会先询问而不是执行，实时模式的 `check` 工具和 MCP `decide` 不可用；`FREEFALL_NEMOTRON_BASE_URL`，默认 `http://127.0.0.1:8000/v1`）、`local`（离线启发式，未设置密钥时使用）。

使用 `run --voice` 时，如果语音转文字失败，或决策模型无法判断你是否在对它说话，Freefall 会继续聆听。在等待第一个请求期间，它会对每种失败只报告一次，并指向 `--stt` 或 `--decider`。

使用 `run --voice-file` 时，决策模型会检查你是否在对 Freefall 说话。如果模型没有回答，Freefall 会跳过该语句并继续聆听。当文件结束仍没有接受的请求时，如果转写或决策失败，命令以代码 3 退出；如果只是静音或背景语音，则以代码 1 退出。

按住说话的语音转文字（`--stt`）：默认 `openai:gpt-4o-mini-transcribe`、`deepseek:asr`、`gemini:<model>`，或在本机无需密钥运行（下表）。当 DeepSeek 是模型且未设置 OpenAI 密钥时，`freefall serve` 和应用会自动使用 `deepseek:asr`。

| 模型 | 下载 | 说明 |
|---|---|---|
| `parakeet:v3` | 670 MB | 推荐，25 种欧洲语言 |
| `canary:180m-flash` | 580 MB | 英语、法语、德语或西班牙语，由 `stt_language` 或系统偏好选择 |
| `whisper:small` | 250 MB | 99 种语言，对单个词较弱 |
| `whisper:turbo` | 1.1 GB | 99 种语言，在 Intel Mac 上较慢 |

在应用中，请在设置 > 语音中下载并选择。从命令行：`freefall speech-model install parakeet:v3`，然后 `freefall serve --stt parakeet:v3`。语音引擎（ONNX Runtime，约 121 MB）随 Freefall.dmg 一起提供；源码安装会在 Python 为 3.12 或 3.13 时添加它（`make app`，或 `pip install -e '.[local-stt]'`）。之后不会安装任何 Python 包：设置 > 语音只会下载模型。使用此处的模型时，你的语音留在这台 Mac 上，实时模式保持关闭。文件来自 Hugging Face，固定到某个修订版本并通过 SHA-256 校验；Handy 已下载的副本会被复用。此后转写完全离线。Parakeet 和 Canary 由 NVIDIA 提供（CC BY 4.0），Whisper 由 OpenAI 提供；ONNX 文件由 istupakov 和 onnx-community 提供。

要移除已下载的模型，运行 `freefall speech-model remove <model>`，例如 `freefall speech-model remove parakeet:v3`。如果 Windows 提示文件正在使用，请关闭正在使用该模型的程序并重试。模型文件夹删除后，命令会打印 `missing`。

密钥在调用时从环境变量读取（`OPENAI_API_KEY`、`ANTHROPIC_API_KEY`、`GEMINI_API_KEY`、`OPENROUTER_API_KEY`、`DEEPSEEK_API_KEY`……），从不写入磁盘。使用 `--key-env anthropic=MY_CLAUDE_KEY` 可换成其他变量名。见 `.env.example`。

指针通道（可选）：设置 `FREEFALL_POINTER=dexter` 和 `FREEFALL_DEXTER_URL=ws://host:port/ws` 指向运行中的 Dexter-1 服务器后，规划模型可以写 `point "Click the \"Apply\" button"`，由一个小型指针模型找到目标。它返回的点击、滚动和拖动都经过同一安全闸门和模式。它只会看到客户端所针对的那个应用的画面。在 M1 Pro（MLX）上一步约 0.95 秒；4090 级 GPU 约为 0.13 秒。`freefall doctor` 会检查连接。指令文本和应用画面会发送到该服务器：对于远程服务器，请使用 `wss://` 或 SSH 隧道，并设置 `DEXTER_SERVER_KEY`（服务器）和 `FREEFALL_DEXTER_KEY`（Freefall）；除非设置 `FREEFALL_DEXTER_ALLOW_CLEARTEXT=1`，否则到其他主机的 `ws://` 会被拒绝。

## 为什么它感觉很快

- **连续屏幕，而不是一轮轮截图。** 屏幕变化时画面就会流入，因此规划模型总能立即看到最近的画面，而无需等待捕获步骤。
- **命令逐行分发。** 第一次点击在模型还在写第二行时就已执行。
- **快速判断交给决策模型。** 是/否和单选问题交给专为此构建的模型，而不是规划模型。在一张截图上，五次类型化判断在 OpenAI Decisions API 上耗时 736 毫秒，而在 Responses API 上获得首个文本耗时 2,619 毫秒（单次运行，非基准）。
- **风险检查与流式传输重叠。** 每条命令在到达时立即评估，因此安全不会等待整个回复。

从说完到反馈、到第一个操作和第一个答案的测量结果：[BENCHMARKS.md](BENCHMARKS.md)。基准测试离线运行，不使用模型或网络（`make bench-speed`），页面由提交的原始运行记录渲染。

## Freefall 对比

<p align="center">
  <img src="assets/freefall-feature-compare.png" alt="Freefall 与下表中的两个产品在开源、模型、平台和价格上的对比。Freefall：MIT、任意模型、macOS，除模型用量外免费。">
</p>

| | Freefall | OpenAI Skydive | HeyClicky |
|---|---|---|---|
| 开源 | 是，MIT | 否 | 否（存在旧的 MIT 快照） |
| 模型 | 任意：OpenAI、Anthropic、Gemini、OpenRouter、本地 | 仅 OpenAI | 由厂商选择 |
| 平台 | macOS；Windows 和 Linux 预览 | macOS | macOS 和 Windows |
| 价格 | 免费，模型用量自付 | ChatGPT Pro，每月 $100 起 | 免费档，$20 和 $100 套餐 |

其他产品的信息截至 2026 年 12 月。

<a id="command-grammar"></a>## 命令语法

```
move X Y            click X Y [left|right|middle] [xN]     double X Y
drag X1 Y1 X2 Y2    scroll X Y DX DY                        type "text"
press KEY[+KEY]     hold KEY | release KEY                  wait MS
hold mouse [left|right|middle] | release mouse
inspect X Y W H     say "short spoken reply"                done "summary"
task add "..." | task activate ID | task done ID | note "..."
point "Click the \"Apply\" button"   (pointer lane, when configured)
press #N            type #N "text"      focus #N             (accessibility element N)
open "Safari"       open "Downloads"                        (open an app or a folder)
open "https://example.com"   open "mailto:hello@example.com"  (Mac app, web page or mail draft)
point X Y ["label"] | point #N ["label"]                     (Guide mode: show, never act)
circle X Y R        arrow X1 Y1 X2 Y2   highlight X Y W H    clear   (ink on the overlay)
```

**即时命令。** 这些请求会跳过模型：大脑先匹配它们，然后通过同一安全闸门和模式发送上面的命令行。

| 说出或输入 | 执行 |
|---|---|
| scroll up / down [N], scroll down a bit | 在指针处（按住说话）或屏幕中心执行 `scroll` |
| next tab, previous tab | `press control+tab`、`press control+shift+tab` |
| zoom in, zoom out | `press cmd+=`、`press cmd+-` |
| press cmd+t, press return | `press ...` |
| click, double click, right click | 松开说话快捷键（默认 ⌃Space）时在指针处执行 |
| type hello, type "see you at 5, ok" | `type "..."`（看起来像任务的文字请加引号） |
| open Safari, open the Downloads folder | `open "..."`：后台模式打开时不夺取焦点，驾驶模式把它带到前面，试运行只检查名称 |
| open example.com, open github.com/trending | Mac 应用会为带有真实顶级域名的裸域名补上 `https://` 并在默认浏览器中打开。句末的一个语音句号会被去掉（“Open Amazon.com.”）；像“Open Notes.”这样的应用名仍会打开应用。私密模式要求使用共享的浏览器。 |
| open mailto:hello@example.com?subject=Hello%20there | 在默认邮件应用中开始一封草稿。仅支持 `subject` 和 `body`。私密模式拒绝邮件草稿。 |
| again, a little more | 在 15 秒内重复上一次滚动（或其一半） |

在 macOS 上，`open` 可以使用应用的本地化显示名称，即使 Mac 使用其他语言。在尝试文件名和正在运行的应用后，Freefall 会检查常用“应用程序”文件夹中的名称和 bundle identifier。翻译名称永远不会优先于其他应用的文件名、bundle identifier 或 Info.plist 名称。如果多个已安装应用在同一层级匹配，则不会打开任何东西：请使用确切文件名或 bundle identifier。在私密模式下，`open` 仍只打开共享的应用，无论你使用它的哪个名称。

坐标是截图像素；执行器会把它们映射到屏幕点。当应用限制自己只针对一个目标应用时，每一轮还会把该应用的辅助功能元素列为 `#N`，模型可以按编号操作元素，而不是猜测像素。应用会在操作前再次检查元素，若已变化则拒绝。

对于使用 0–1000 网格的模型，引导会把画笔或标记笔的每个点缩放到截图。它会把方框、高亮、椭圆和橡皮擦痕迹的边界裁剪到画面内。如果一条线或箭头的两端落在同一个像素上，引导会拒绝它。

<a id="what-leaves-your-computer"></a>## 离开你电脑的内容

Freefall 运行时，会像其他屏幕智能体一样把你的屏幕流式发送给你选择的模型。第一次会有一个屏幕在任何画面发送前说明这一点：“Freefall 运行期间会把你的屏幕、你的声音和你正在使用的应用的文字发送到 <provider>。”你接受一次即可。连接期间，菜单栏会显示内容去向：工作时显示“Screen → OpenAI”，空闲时显示“Shared with OpenAI when you ask”，当路由器转发你的请求时显示“OpenRouter (Google model)”。

| 内容 | 整个屏幕（默认） | 私密模式（单个应用） |
|---|---|---|
| 屏幕画面 | 你所用显示器上的每个窗口 | 仅该应用的窗口，其余遮蔽 |
| 声音 | 你按住说话快捷键（默认 ⌃Space）期间，或实时模式开启时始终 | 相同 |
| 辅助功能文字 | 正在操作的应用；绝不包含密码框 | 仅该应用；绝不包含密码框 |

| 接收方 | 内容 | 频率 |
|---|---|---|
| 你的模型（OpenRouter、OpenAI、Anthropic、Google、DeepSeek） | 最新画面、任务、辅助功能文字、你为正在使用的应用写的说明 | 每个规划轮次一次 |
| 实时模型（默认 Google，或 OpenAI） | 声音和屏幕 | 实时模式开启期间：你说话时约每秒 1 帧 |
| DeepSeek（如果它是你的模型、未保存 OpenAI 密钥且未选择本机语音模型） | 按住说话音频 | 每次按住说话 |
| OpenAI（如果已保存其密钥） | 按住说话音频，除非选择了本机语音模型；用于安全检查的操作和画面 | 每次按住说话；每次点击或输入文字 |

本地模型会把一切留在你的 Mac 上。设置 > 隐私可在整个屏幕和私密模式之间切换。

<a id="safety"></a>## 安全

Freefall 替你操作、不挡你的路，而且你随时可以停止它：

- **应用默认后台模式。** 它在你的应用中操作，而你的指针保持不动。试运行（只规划，不发布任何内容）和驾驶（真实鼠标和键盘，需在设置中单独开启）都只有一键之遥。命令行默认保持试运行，除非传入 `--live` 并确认。
- **只在你无法撤销的事情前询问。** 发送消息或邮件、删除、购买和付款、输入凭据前会先询问。其他操作直接执行，不再提示。设置 > 安全可以完全关闭确认。
- **两次 Esc 停止一切。** 在一秒内按两次；按住的键会被释放。如果 `--live` 无法监听此操作，它会拒绝启动。
- **你的输入优先。** 在 CLI 以及应用的驾驶和试运行模式下，移动鼠标或打字会停止智能体。在后台模式下，它操作时你仍可在其他应用中工作，两次 Esc 仍会停止它。使用游戏手柄、头部指针或其他辅助指针时，请把设置 > 安全 > 指针容差设为“辅助”：指针漂移不再被视为接管，而有意的移动、点击或按键仍会。
- **密码不会外泄。** 密码和安全输入框的值永远不会被读取或发送。
- **无遥测。** 计时日志留在你的机器上，位于 `runs/`。画面只发送给你选择的服务商；如果这不可接受，请使用本地模型。
- **MCP 保持本地。** HTTP 绑定到 `127.0.0.1` 并要求 bearer token。任何持有该 token 的人都能使用同一个大脑并查看屏幕图像。只与你信任的客户端共享。

请私下报告漏洞；见 [SECURITY.md](SECURITY.md)。

## 常见问题

**我需要 API 密钥吗？** 试用不需要：演示模型是脚本化的，可离线运行；通过 Ollama 使用的本地模型也无需密钥。真正干活时，一个 OpenRouter 密钥就能使用大多数模型；OpenAI、Anthropic 和 Gemini 的密钥可直接使用。

**我的密钥去了哪里？** 应用把它们保存在你的登录钥匙串中，并把大脑需要的密钥（你的模型密钥、实时模型密钥，以及用于语音的 OpenAI 密钥）作为该单个进程的环境变量交给它启动的大脑。你自己启动的大脑和命令行则读取你的环境。密钥永远不会写入文件或日志，服务商错误里回显的密钥会在显示或记录前被清除。

**什么会离开我的 Mac？** Freefall 运行时你的整个屏幕（私密模式下是单个应用的窗口）、你按住说话快捷键（默认 ⌃Space）期间或实时模式开启时的声音，以及你正在使用的应用的文字，发送给你选择的服务商。见[离开你电脑的内容](#what-leaves-your-computer)。没有遥测。如果什么都不该离开这台机器，请选择本地模型。

**它会接管我的鼠标吗？** 只在驾驶模式下，而且你必须在设置中允许。试运行不发布任何内容，后台模式在你的应用中操作而指针保持不动。两次 Esc 在所有模式下都会停止一切。

**`freefall models` 中的 `network (cache write failed)` 是什么意思？** 列表是新的，但 Freefall 无法把它保存下来供离线使用。请检查你所配置的 `data_dir` 下的 `catalog` 文件夹是否可写，然后用 `--refresh` 重试。

**我需要 Xcode 吗？** 不需要。命令行工具可以构建和测试一切。

**应用说找不到它的大脑。** 在 Freefall 文件夹中运行 `make app`（它会记录大脑所在位置），然后点击重试。`make doctor` 会说明其他缺失的内容。

**Windows 或 Linux？** 本仓库只覆盖 macOS：代码在这里，但既不构建也不发布 MSI 或 AppImage。需要这些平台时，请按上游 [walidboulanouar/freefall](https://github.com/walidboulanouar/freefall) 的说明自行构建，并注意上游版本不含中文界面。

<a id="intel-mac"></a>**Intel Mac？** 不支持，也未测试：本仓库只构建 Apple 芯片版本。源码安装（`make app`）会停在 `cryptography` 包：自版本 49 起，它不再为 Intel Mac 提供现成 wheel，因此 pip 会自行构建，这需要 Rust 工具链和 OpenSSL 3（macOS 只有 LibreSSL）。Freefall 不会固定到较旧的 `cryptography`，因为那些版本有已知安全公告。若仍想尝试，风险自负：使用 [rustup](https://rustup.rs) 安装 Rust，并安装 OpenSSL 3（例如 Homebrew 的 `openssl@3` formula），然后运行 `export OPENSSL_DIR="$(brew --prefix openssl@3)"` 和 `make app`（详情见 [cryptography 安装文档](https://cryptography.io/en/latest/installation/#building-cryptography-on-macos)）。其他部分在 Intel Mac 上仍可能无法工作。

## 路线图

- 签名并公证的应用下载，这样你无需自己构建应用。
- MCP 服务器：更多工具和远程大脑。
- 更多服务商和决策后端。
- 发布跨模型的延迟基准。

## 贡献

欢迎提交 Pull Request。测试离线运行，无网络、无真实输入。请阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 了解安装配置以及保证在他人机器上安全运行的规则。

```bash
make test                     # Python tests, then Swift tests (CI runs the same on macOS)
```

## 许可证

MIT。见 [LICENSE](LICENSE)。

可选的指针通道与 Steelman Labs 的 [Dexter-1 0.8B](https://huggingface.co/SteelmanLabs/Dexter-1-0.8B) 通信，其模型和[服务器代码](https://github.com/Steelman-Labs/dexter)采用 Apache 2.0 许可。两者均不捆绑；服务器由你自己运行。

import { pagePath } from "../content";
import { Cards, Clip, Still, StillPair } from "../guides/visuals";
import type { WlshareText } from "./text";

const WLSHARE = "https://github.com/andrewtheguy/wlshare";
const guide = pagePath("zh-CN", "wlshare-guide");

const text: WlshareText = {
  title: "wlshare",
  description:
    "用 wlshare 共享 Linux Wayland 桌面。这款 VNC 服务器支持 sway、labwc 等 wlroots 合成器，配合 zDesk 可使用 HiDPI 缩放、音频和双显示器。",
  tagline: "为 zDesk 打造、适用于 wlroots 桌面的 Linux VNC 服务器。",
  intro: (
    <>
      在 sway 或 labwc 会话中运行 wlshare。通过 zDesk
      连接后，你可以收听桌面音频，使用浏览器的摄像头和麦克风，或在另一个标签页打开第二个显示器。wlshare
      采用 <a href={`${WLSHARE}/blob/main/LICENSE`}>MIT 许可证</a>开源。
    </>
  ),
  rolling: "wlshare 采用滚动发布方式，安装前请选择版本。",
  packages: (
    <>
      wlshare 需要 wlroots 0.19 或更高版本来捕获指针。发行版自带的 wlroots 0.19
      或更高版本即可，Ubuntu 26.04 已自带所需版本。Debian trixie 用户请从{" "}
      <a href="#install">wlshare 的 APT 仓库</a>安装 wlroots 以及基于它构建的
      sway 或 labwc，它们都是原样重新构建的。
    </>
  ),
  heroCaption:
    "在 Mac 的 Chrome 中以 Retina 分辨率观看 sway 桌面上播放的视频。",
  demoHeading: "演示",
  demoIntro:
    "在 Mac 的 Chrome 中录制的 zDesk 会话：浏览器进入和退出全屏时，Linux 桌面随之调整大小。",
  features: [
    {
      icon: "size",
      title: "HiDPI 缩放",
      body: (
        <>
          合成器支持 wlr-output-management
          时，无头显示器会匹配浏览器窗口的大小和像素密度。实体显示器保留原有缩放比例。
        </>
      ),
    },
    {
      icon: "picture",
      title: "视频与无损模式",
      body: (
        <>
          全屏 H.264 视频由主机的硬件编码器或 libx264
          编码，并根据网络状况调整。要让文字更清晰，可试用 4:4:4
          色彩模式（alpha），通过三路 H.264 或 Mac 编码代理提供的 HEVC
          传输。使用 Wi-Fi
          时，可用无损图块显示静态画面，只在动态区域传输视频。有线网络还可以试用全无损图块（实验性功能）。
        </>
      ),
    },
    {
      icon: "sound",
      title: "桌面音频",
      body: (
        <>
          启用音频后，wlshare 会成为 PipeWire 的默认输出设备，并以 Opus 或无损
          FLAC 格式传输使用该设备的应用声音。无头桌面无需声卡。
        </>
      ),
    },
    {
      icon: "camera",
      title: "摄像头和麦克风（实验性功能）",
      body: (
        <>
          通过 PipeWire
          将摄像头和麦克风共享给远程应用。只有应用使用相应设备时，浏览器才会启用它。
        </>
      ),
    },
    {
      icon: "displays",
      title: "双显示器（测试版）",
      body: (
        <>
          选择要共享的显示器。第二个连接会显示第一个旁边的另一个显示器，zDesk
          会在单独的标签页中打开它。在 sway 上请求两个虚拟显示器时，wlshare
          会创建第二个无头输出。
        </>
      ),
    },
    {
      icon: "lock",
      title: "两种登录方式",
      body: (
        <>
          可通过 PAM 验证系统账户，也可以设置单独的密码，以 Argon2
          哈希形式保存。两种方式都使用 RSA-AES。wlshare 不支持传统的
          VncAuth：它会把密码截断为八个字符，并让会话以明文传输。
        </>
      ),
    },
    {
      icon: "monitor",
      title: "有无显示器均可使用",
      body: (
        <>
          使用 sway、labwc 或其他支持
          <a href={`${guide}#what-it-needs`}>所需 wlroots 协议</a>
          的合成器，无头运行或接显示器均可。客户端会在桌面画面之外单独绘制指针。
        </>
      ),
    },
    {
      icon: "key",
      title: "一次只允许一个客户端连接",
      body: (
        <>
          新连接登录后会接管桌面，原客户端随即断开。如果客户端崩溃，重新连接即可恢复控制。
        </>
      ),
    },
  ],
  sections: [
    {
      id: "where-it-runs",
      title: "桌面部署方式",
      body: (
        <>
          <Cards
            items={[
              {
                title: "开机启动无头桌面",
                body: (
                  <>
                    启用 lingering，并将 sway 或 labwc 设为 systemd
                    用户服务。这样即使无人登录，桌面和 wlshare 也能随系统启动。
                    <a href={`${guide}#headless`}>设置无头桌面</a>
                  </>
                ),
              },
              {
                title: "切换本地和远程桌面",
                body: (
                  <>
                    配置 <code>wlshare watch</code>
                    ，让它在连接时关闭实体显示器并将窗口移到虚拟显示器，断开后自动恢复。
                    <a href={`${guide}#at-the-console`}>配置自动切换</a>
                  </>
                ),
              },
              {
                title: "在 labwc 上运行 LXQt",
                body: (
                  <>
                    在 labwc 上运行
                    LXQt，使用可重叠的窗口、面板、应用菜单和文件管理器。
                  </>
                ),
              },
              {
                title: "解锁登录密钥环",
                body: (
                  <>
                    在无头桌面上，可以配置
                    PAM，在你使用系统密码登录时解锁密钥环。
                    <a href={`${guide}#keyring`}>设置密钥环访问</a>
                  </>
                ),
              },
              {
                title: "用一个网关连接多个桌面",
                body: (
                  <>
                    在同一个 zDesk 网关中，将每个 Linux 桌面与 Windows 和 Mac
                    一样分别添加为目标。网关可在容器或 Kubernetes Pod 中运行。
                  </>
                ),
              },
            ]}
          />
          <Still
            name="wlshare-lxqt"
            caption="在 Chrome 中以 2× 缩放显示运行在 labwc 上的 LXQt 桌面，已打开文件管理器和终端。"
          />
        </>
      ),
    },
    {
      id: "through-zdesk",
      title: "通过 zDesk 使用",
      body: (
        <>
          <p>
            在 zDesk 的 <code>vnc</code> 目标中设置{" "}
            <code>subtype = "wlshare"</code>
            ，即可启用缩放、音频和显示器选择。省略此项时，zDesk 使用标准 VNC，以
            1× 显示且没有声音。
          </p>
          <StillPair
            items={[
              {
                name: "wlshare-sway",
                caption: "设置 wlshare 子类型后，窗口以 2× 显示整个桌面。",
              },
              {
                name: "wlshare-plain-vnc",
                caption:
                  "标准 VNC 以 1× 显示，同一窗口只能显示四分之一的桌面。",
              },
            ]}
          />
          <Clip
            name="wlshare-two-outputs"
            caption="在两个 Chromium 窗口中分别显示 sway 的两个输出，将视频从一个输出移到另一个再移回。"
          />
        </>
      ),
    },
    {
      id: "vnc-client",
      title: "使用其他 VNC 客户端",
      body: (
        <>
          <p>
            TigerVNC 等 RFB 3.8
            客户端可以显示桌面，但不支持音频、摄像头和麦克风。启用身份验证后，客户端必须支持
            RSA-AES。<a href={`${guide}#vnc-client`}>使用 TigerVNC 连接</a>
          </p>
          <Still
            name="wlshare-tigervnc"
            caption="TigerVNC 将无头桌面调整到查看器窗口大小，以 1× 显示。"
          />
        </>
      ),
    },
    {
      id: "install",
      title: "安装",
      body: (
        <>
          <p>
            根据发行版选择以下一组命令（amd64 或 arm64）。把 <code>0.0.x</code>{" "}
            替换为 <a href={`${WLSHARE}/releases`}>wlshare 版本号</a>
            。两个示例均安装 sway。如需使用 labwc，请将 <code>
              sway
            </code> 换成 <code>labwc</code>。
          </p>
          <p>
            <strong>Debian trixie</strong> 需要从 wlshare 的 APT 仓库安装
            wlroots 0.19。
          </p>
          <pre>
            <code>{`sudo mkdir -p /etc/apt/keyrings
sudo curl -fsSL -o /etc/apt/keyrings/wlshare.gpg https://andrewtheguy.github.io/wlshare/wlshare.gpg
sudo tee /etc/apt/sources.list.d/wlshare.sources <<'EOF'
Types: deb
URIs: https://andrewtheguy.github.io/wlshare
Suites: trixie
Components: main
Signed-By: /etc/apt/keyrings/wlshare.gpg
EOF
sudo apt update && sudo apt install sway
curl -fsSLO ${WLSHARE}/releases/download/v0.0.x/wlshare-trixie-$(dpkg --print-architecture).deb
sudo apt install ./wlshare-trixie-$(dpkg --print-architecture).deb`}</code>
          </pre>
          <p>
            <strong>Ubuntu 26.04</strong> 自带所需的 wlroots 软件包。
          </p>
          <pre>
            <code>{`sudo apt update && sudo apt install sway
curl -fsSLO ${WLSHARE}/releases/download/v0.0.x/wlshare-resolute-$(dpkg --print-architecture).deb
sudo apt install ./wlshare-resolute-$(dpkg --print-architecture).deb`}</code>
          </pre>
          <p>
            <strong>启动 wlshare</strong> 前，请先启动 sway 或 labwc 会话，确认
            systemd 用户管理器已收到 <code>WAYLAND_DISPLAY</code>
            ，再在会话中运行以下命令。仅安装合成器不会启动会话，没有会话时
            wlshare 会在开始监听之前退出。新机器或无头机器请先
            <a href={`${guide}#headless`}>设置无头桌面</a>。
          </p>
          <pre>
            <code>{`systemctl --user enable --now wlshare.service`}</code>
          </pre>
          <p>
            wlshare 默认监听 <code>127.0.0.1:5900</code>
            ，无需身份验证。如果网关在另一台机器上，请参阅
            <a href={`${guide}#who-may-connect`}>访问设置</a>和{" "}
            <a href={`${guide}#through-zdesk`}>zDesk 目标配置</a>。
          </p>
        </>
      ),
    },
  ],
};

export default text;

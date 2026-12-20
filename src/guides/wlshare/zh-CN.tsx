import Flow from "../../Flow";
import { pagePath } from "../../content";
import ICON from "../icons";
import { type GuideText } from "../links";
import { Clip, Compare, Mark, Still, StillPair, Table, Tag } from "../visuals";
import { Mockup, MockupPair } from "../mockups";

const WLSHARE = "https://github.com/andrewtheguy/wlshare";
const RELEASES = `${WLSHARE}/releases`;
const wl = (path: string) => `${WLSHARE}/blob/main/${path}`;
const zdeskGuide = pagePath("zh-CN", "zdesk-guide");

const guide: GuideText = {
  intro: (
    <>
      如何在 sway 或 labwc 等 wlroots 合成器上设置和使用{" "}
      <a href={pagePath("zh-CN", "wlshare")}>wlshare</a>，即 zDesk 连接 Linux
      桌面所经由的 VNC 服务器：它需要什么、谁可以连接、通过 zDesk 或其他 VNC
      客户端连接、无人登录时也在开机后就绪的桌面，以及它承载的内容。所有设置项都在带注释的{" "}
      <a href={wl("wlshare.example.toml")}>
        <code>wlshare.example.toml</code>
      </a>
      中，工作原理见<a href={wl("docs/architecture.md")}>架构</a>。
    </>
  ),
  sections: [
    {
      id: "what-it-needs",
      title: "它需要什么",
      body: (
        <>
          <p>
            wlshare 运行在它所共享的 Wayland
            会话之内，以拥有该会话的用户身份运行，并通过 wlroots
            的公开协议与合成器通信。任何提供这些协议的 wlroots
            合成器都是同一类对等方：
          </p>
          <Table
            head={["协议", "用途"]}
            rows={[
              [<code>wlr-screencopy</code>, "画面，版本 2 或更高；必需"],
              [
                <>
                  <code>ext-image-copy-capture</code> 及{" "}
                  <code>ext-image-capture-source</code> 的输出来源
                </>,
                "指针的图像，与画面分开捕获；两者都必需",
              ],
              [
                <code>xdg-output</code>,
                "每个输出在布局中的位置，指针按此定位；版本 3，必需",
              ],
              [
                <code>wl_output</code>,
                "每个输出的名称，版本 4；必需：没有名称的输出无法共享",
              ],
              [
                <code>wlr-output-management</code>,
                "为客户端调整无头输出的尺寸和缩放",
              ],
              [<>虚拟键盘和虚拟指针</>, "客户端的键盘和鼠标"],
              [<code>wlr-data-control</code>, "双向剪贴板"],
            ]}
          />
          <p>
            指针从不出现在捕获的像素中：wlshare
            按输出的密度单独发送它的图像，客户端移动指针时无需等待新的一帧。在无头输出上，这需要
            wlroots 0.19，它是第一个让无头后端把光标放在独立平面上的版本；0.18
            会把光标画进捕获的画面。声音、摄像头和麦克风都经由
            PipeWire，软件包依赖它。
          </p>
          <p>
            wlshare 在 sway 上能做的最多，因为 sway
            接受的每条命令都可以在运行时通过它的 IPC
            发送：客户端的第二个虚拟显示器主流 Wayland
            协议没有简便的办法实现，在 sway
            上无需再安装任何东西即可获得。wlshare 用 sway 做什么，以及示例，见{" "}
            <a href={wl("docs/sway.md")}>Sway（英文）</a>。
          </p>
          <Still
            name="wlshare-sway"
            caption={
              <>
                在 Chrome 中以 Mac 的 Retina 密度通过 wlshare 显示 Sway：
                <code>wlr-randr</code> 报告无头输出的缩放为 2，
                <code>wpctl</code> 显示浏览器收听时 wlshare 自己的音频输出设备。
              </>
            }
          />
        </>
      ),
    },
    {
      id: "installing",
      title: "安装",
      body: (
        <>
          <p className="warning">
            <strong>不保证向后兼容。</strong>wlshare
            的某个发布可能会更改或移除某个设置项、某个私有扩展的传输格式或某项功能，并且不再读取旧的形式。升级时，请对照{" "}
            <code>/usr/share/doc/wlshare/wlshare.example.toml</code>{" "}
            检查你的配置。
          </p>
          <p>
            Debian trixie 提供基于 wlroots 0.18 的 sway 1.10 和 labwc
            0.8.3。wlshare 自己的签名 APT 仓库提供依据 Debian 的打包为 trixie
            原样重新构建的 sway 1.11、labwc 0.9.7 和 wlroots 0.19，支持 amd64 和
            arm64，各自的用途如下：
          </p>
          <Table
            head={["软件包", "用途"]}
            rows={[
              [
                <>wlroots 0.19</>,
                "wlshare 缺少就无法启动的指针图像捕获（ext-image-copy-capture），以及在无头输出上让指针不进入画面，0.18 会把指针画进每一次捕获。wlshare 的软件包依赖它。",
              ],
              [
                <>sway 1.11、labwc 0.9.7</>,
                "基于 wlroots 0.19 构建的版本：trixie 的 sway 1.10 和 labwc 0.8.3 链接的是 0.18，wlshare 在其上无法启动。",
              ],
            ]}
          />
          <p>它们的版本号排在 trixie 的版本之上，因此无需设置 pin：</p>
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
sudo apt update && sudo apt install sway  # or labwc`}</code>
          </pre>
          <p>
            Ubuntu 26.04（resolute）自带基于 wlroots 0.19.2 的 sway 1.11 和
            labwc 0.9.3，wlshare
            可以直接在其上运行，因此该仓库没有为它提供任何软件包：从 Ubuntu 安装
            sway 或 labwc 即可。
          </p>
          <p>
            wlshare 的指针不绑定任何输出，而是对整个布局定位，因此 sway 或 labwc
            重新加载配置（<code>swaymsg reload</code>、
            <code>labwc --reconfigure</code>
            ）虽然会把每个指针重新映射到它所指明的输出、解除用输出创建的指针的绑定，对它却没有任何影响，在
            trixie 和 Ubuntu 26.04 上都一样。
          </p>
          <p>
            wlshare 本身是其<a href={RELEASES}>发布页面</a>
            上的软件包，不在该仓库中，每个发行版各有一个：<code>
              trixie
            </code> 和 <code>resolute</code>，各自依赖自己发行版的库。把{" "}
            <code>0.0.x</code> 换成实际版本；在 Ubuntu 26.04 上，把{" "}
            <code>trixie</code> 换成 <code>resolute</code>；在 arm64 主机上，把{" "}
            <code>amd64</code> 换成 <code>arm64</code>：
          </p>
          <pre>
            <code>{`curl -fsSLO ${RELEASES}/download/v0.0.x/wlshare-trixie-amd64.deb
sudo apt install ./wlshare-trixie-amd64.deb`}</code>
          </pre>
          <p>
            它依赖 <code>libwlroots-0.19</code>（在 trixie
            上由上面的仓库提供，Ubuntu 则自带），以及 <code>pipewire</code>、
            <code>wireplumber</code> 和 <code>pipewire-pulse</code>。它推荐安装{" "}
            <code>xdg-desktop-portal-gtk</code>
            ，让桌面上的浏览器能找到客户端的摄像头，以及{" "}
            <code>va-driver-all</code>，用于主机的硬件 H.264 编码器。
          </p>
          <p>
            zDesk 网关和 wlshare 必须使用同一个版本的 wlshare 协议，
            <code>wlshare --version</code> 会给出该版本。连接到另一个版本的
            wlshare
            时，会话会在连接时失败，并指明两个版本；把两者中较旧的那一个升级即可。不改动协议的发布会保持其版本不变。
          </p>
        </>
      ),
    },
    {
      id: "running",
      title: "运行",
      body: (
        <>
          <p>
            配置是一个 TOML 文件，默认为{" "}
            <code>$XDG_CONFIG_HOME/wlshare/config.toml</code>
            ，空文件即采用所有默认值。软件包安装了一个 systemd
            用户单元，在图形会话把 <code>WAYLAND_DISPLAY</code>{" "}
            交给用户管理器之后随会话启动：
          </p>
          <pre>
            <code>{`mkdir -p ~/.config/wlshare
cp /usr/share/doc/wlshare/wlshare.example.toml ~/.config/wlshare/config.toml
systemctl --user enable --now wlshare.service
journalctl --user -u wlshare -f`}</code>
          </pre>
          <p>
            手动运行时，需指明会话的套接字：
            <code>WAYLAND_DISPLAY=wayland-1 wlshare</code>。它监听{" "}
            <code>listen</code>，未设置时为 <code>127.0.0.1:5900</code>
            ，并共享合成器的第一个输出，或 <code>output</code> 指定的那个输出。
          </p>
          <p>
            同一时间只有一个客户端在桌面上。完成握手（包括登录）的连接会从当前持有者手中接管桌面，就像
            Windows
            远程桌面那样。被接管的客户端会被断开，但不会得知是谁接管了它；守护进程的日志会在它的连接编号下记录{" "}
            <code>client N took the desktop</code>。RFB 的 shared
            标志不起任何作用。因此崩溃的客户端不会留下任何残留：再次连接即可取回桌面，旧连接按住的按键和鼠标按钮都会被释放。唯一的例外是持有者自己的第二个连接，它会显示另一个输出（见
            <a href="#outputs">输出</a>）。
          </p>
        </>
      ),
    },
    {
      id: "who-may-connect",
      title: "谁可以连接",
      body: (
        <>
          <p>一个设置，三种选择。任何一种都不提供经典 VncAuth。</p>
          <Compare
            level={3}
            items={[
              {
                title: "不要求登录",
                sub: "两个表都不设置。",
                rows: [
                  ["登录", <Mark value="no">无</Mark>],
                  ["加密", <Mark value="no">否</Mark>],
                  [
                    "适用于",
                    <>
                      <code>listen</code> 位于回环地址或 VPN 地址上，或在 SSH
                      隧道之后
                    </>,
                  ],
                ],
              },
              {
                title: "系统登录",
                sub: <code>[pam]</code>,
                rows: [
                  ["登录", "wlshare 运行所用账户的用户名和密码，由 PAM 校验"],
                  ["加密", <Mark value="yes">RSA-AES</Mark>],
                  ["适用于", "以账户密码作为入口、并能用它解锁密钥环的桌面"],
                ],
              },
              {
                title: "独立的密码",
                sub: <code>[password]</code>,
                rows: [
                  ["登录", "一个密码，与配置中的 Argon2 哈希比对"],
                  ["加密", <Mark value="yes">RSA-AES</Mark>],
                  ["适用于", "不应以任何系统账户的密码作为入口的主机"],
                ],
              },
            ]}
          />
          <pre>
            <code>{`listen = "[::]:5900"

[pam]
# service = "wlshare"   # /etc/pam.d/wlshare, from the package`}</code>
          </pre>
          <p>
            在 <code>[pam]</code> 下，wlshare
            运行所用账户之外的任何用户名都会在询问 PAM
            之前被拒绝，因为端口背后的桌面属于这一个用户。对于{" "}
            <code>[password]</code>，<code>wlshare hash-password</code>{" "}
            会询问密码，并输出要作为 <code>hash</code>{" "}
            粘贴的哈希；密码本身从不写下来。无论哪种方式，服务器的 RSA
            密钥都会在首次启动时生成在配置旁边，其指纹会写入日志，供与客户端显示的指纹比对：zDesk
            网关会在日志中记录它看到的指纹。
          </p>
          <h3 id="keyring">由登录解锁的密钥环</h3>
          <p>
            由 systemd
            启动的无头桌面没有显示管理器把登录密码交给密钥环，因此登录密钥环会一直锁定，直到有程序请求它并有人在提示框中输入密码。在{" "}
            <code>[pam]</code> 下，PAM 刚校验过的密码可以完成这件事：在{" "}
            <code>/etc/pam.d/wlshare</code> 的 auth 栈中、
            <code>common-auth</code> 之后加一行 <code>pam_exec</code>
            ，把密码交给一个脚本，由它先后启动{" "}
            <code>gnome-keyring-daemon --login</code> 和 <code>--start</code>
            ，即 <code>pam_gnome_keyring</code> 会做的两部分工作，因为 wlshare
            不打开 PAM 会话，其 session 钩子无处运行：
          </p>
          <pre>
            <code>{`@include common-auth
auth    optional    pam_exec.so expose_authtok quiet /usr/local/lib/wlshare/unlock-keyring
@include common-account`}</code>
          </pre>
          <p>wlshare 及其软件包都不提供这个脚本，内容如下：</p>
          <pre>
            <code>{`#!/bin/sh
# /usr/local/lib/wlshare/unlock-keyring: run by pam_exec from /etc/pam.d/wlshare
# with the password PAM has just checked on stdin. It starts the keyring daemon
# with it, both halves of what pam_gnome_keyring does, since wlshare opens no
# PAM session.
set -eu
XDG_RUNTIME_DIR="/run/user/$(id -u)"
DBUS_SESSION_BUS_ADDRESS="unix:path=$XDG_RUNTIME_DIR/bus"
export XDG_RUNTIME_DIR DBUS_SESSION_BUS_ADDRESS

# A daemon already holding the Secret Service: an earlier login unlocked it.
owner=$(busctl --user list --no-legend 2>/dev/null |
    awk '$1 == "org.freedesktop.secrets" && $2 != "-" { print $2 }')
[ -z "$owner" ] || exit 0

# In a scope of its own, so that restarting wlshare does not take it down.
systemd-run --user --scope --quiet --collect --unit=gnome-keyring-login \\
    /usr/bin/gnome-keyring-daemon --daemonize --login --components=pkcs11,secrets

# --start only once that daemon listens, or it starts a second one.
i=0
while [ ! -S "$XDG_RUNTIME_DIR/keyring/control" ] && [ "$i" -lt 50 ]; do
    i=$((i + 1)); sleep 0.1
done
[ -S "$XDG_RUNTIME_DIR/keyring/control" ] || exit 0
exec /usr/bin/gnome-keyring-daemon --start >/dev/null 2>&1`}</code>
          </pre>
          <p>
            把它安装到上面那一行指定的位置，同时安装密钥环的软件包，并屏蔽守护进程的按需激活：
          </p>
          <pre>
            <code>{`sudo apt install gnome-keyring libpam-gnome-keyring
sudo install -D -m 755 unlock-keyring /usr/local/lib/wlshare/unlock-keyring
systemctl --user mask gnome-keyring-daemon.socket gnome-keyring-daemon.service`}</code>
          </pre>
          <p>
            设为 <code>optional</code>
            ，这样打不开的密钥环只会让会话内多一个提示框，而不会让 VNC
            登录失败。屏蔽（mask）<code>
              gnome-keyring-daemon.socket
            </code> 和 <code>.service</code>
            ，以免某个由激活启动的守护进程在持有密码的那个守护进程之前占用
            Secret Service。用 <code>passwd</code> 更改账户密码，它会通过 PAM
            重新加密密钥环；以其他方式写入 <code>/etc/shadow</code>{" "}
            的哈希会让密钥环仍停留在旧密码之下。
          </p>
        </>
      ),
    },
    {
      id: "through-zdesk",
      title: "通过 zDesk 连接",
      body: (
        <>
          <p>
            zDesk 以带 <code>subtype = "wlshare"</code> 的 <code>vnc</code>{" "}
            目标连接 wlshare，这让网关请求 wlshare
            的密度、输出、画面、声音、摄像头和麦克风：
          </p>
          <pre>
            <code>{`[[targets]]
name = "wayland"
protocol = "vnc"
subtype = "wlshare"
host = "192.0.2.12"
username = "me"          # leave out under [password]
password_ref = "wayland"
# virtual_displays = 2   # on sway, a second headless output`}</code>
          </pre>
          <Mockup
            name="wlshare-picker"
            locale="zh-CN"
            caption={
              <>
                <code>wlshare</code> 目标上的选择器：跟随窗口的尺寸、Opus 或
                FLAC 的声音、摄像头和麦克风，以及分为两类的 wlshare 画面：选中{" "}
                <em>自适应</em>，其下选中 <em>视频</em>。
              </>
            }
          />
          <p>
            会话以哪些选项启动，见 zDesk 指南中的{" "}
            <a href={`${zdeskGuide}#wlshare`}>wlshare</a>。
          </p>
          <p>
            没有 zDesk 时，也可以用其他 VNC 客户端作为备用方式连接：见{" "}
            <a href="#vnc-client">用 VNC 客户端连接</a>。
          </p>
        </>
      ),
    },
    {
      id: "headless",
      title: "开机即启动的无头桌面",
      body: (
        <>
          <p>
            wlroots
            的无头后端不驱动任何显示器，也不打开任何输入设备，因此合成器不需要
            seat，也不需要 logind 会话：它可以作为 systemd 用户服务运行，开启
            lingering 后，无需任何人登录即可在开机时启动。它创建一个输出{" "}
            <code>HEADLESS-1</code>，由 wlshare
            共享，并为每个客户端调整尺寸。演示中的 sway 和 LXQt
            桌面就是这样运行的。
          </p>
          <Flow
            stages={[
              {
                icon: ICON.terminal,
                title: "用户管理器",
                body: (
                  <p>
                    由 <code>loginctl enable-linger</code>{" "}
                    在开机时启动，并启动合成器的单元
                  </p>
                ),
              },
              {
                icon: ICON.monitor,
                title: "合成器",
                body: (
                  <p>
                    设置了 <code>WLR_BACKENDS=headless</code> 的 sway 或
                    labwc；套接字创建后，它启动自己的会话 target
                  </p>
                ),
              },
              {
                icon: ICON.gateway,
                title: "wlshare",
                body: (
                  <p>
                    <code>wlshare.service</code>，由{" "}
                    <code>graphical-session.target</code> 拉起，会话 target
                    绑定到后者
                  </p>
                ),
              },
            ]}
            hops={["开机时，经由 lingering", "随会话启动"]}
          />
          <pre>
            <code>{`# ~/.config/systemd/user/sway-headless.service
[Unit]
Description=sway (headless)
After=dbus.socket

[Service]
Environment=WLR_BACKENDS=headless
Environment=WLR_LIBINPUT_NO_DEVICES=1
ExecStart=/usr/bin/sway
# graphical-session.target is what wlshare is reached through: stop it with the compositor
ExecStopPost=-/usr/bin/systemctl --user stop graphical-session.target
Restart=on-failure

[Install]
WantedBy=default.target`}</code>
          </pre>
          <pre>
            <code>{`# ~/.config/systemd/user/sway-session.target
[Unit]
Description=sway session
BindsTo=graphical-session.target`}</code>
          </pre>
          <p>
            合成器在 sway
            配置的末尾把自己的环境交给用户管理器，并在套接字创建后启动该
            target：
          </p>
          <pre>
            <code>{`exec systemctl --user import-environment WAYLAND_DISPLAY SWAYSOCK XDG_CURRENT_DESKTOP \\
    && systemctl --user start sway-session.target`}</code>
          </pre>
          <p>
            labwc 在套接字创建后用 <code>sh</code> 运行{" "}
            <code>~/.config/labwc/autostart</code>，因此那里的两条命令不带 sway
            的 <code>exec</code>：在 shell 脚本中，<code>exec</code> 会在 target
            启动之前替换掉脚本。它的单元和 target 与 sway 的相同，只是把 sway
            换成 labwc：运行 <code>/usr/bin/labwc</code> 的{" "}
            <code>labwc-headless.service</code>，以及{" "}
            <code>labwc-session.target</code>。
          </p>
          <pre>
            <code>{`# ~/.config/labwc/autostart
wlr-randr --output HEADLESS-1 --pos 0,0
systemctl --user import-environment WAYLAND_DISPLAY XDG_CURRENT_DESKTOP \\
    && systemctl --user start labwc-session.target`}</code>
          </pre>
          <pre>
            <code>{`loginctl enable-linger "$USER"
systemctl --user daemon-reload
systemctl --user enable --now sway-headless.service wlshare.service   # labwc 上为 labwc-headless.service`}</code>
          </pre>
          <p>
            退出时如果只停止会话 target，wlshare
            会对着已经消失的合成器不断重启，所以合成器的单元自己停止{" "}
            <code>graphical-session.target</code>。把 <code>HEADLESS-1</code>{" "}
            固定在原点，让其他输出落在它的右边：在 sway 上，于其配置中写{" "}
            <code>output HEADLESS-1 position 0 0</code>，wlshare 会让 sway
            为第二个显示器创建输出；labwc 的配置不安排输出，因此在上面的
            autostart 中用 <code>wlr-randr</code> 固定，第二个显示器则是其单元中{" "}
            <code>WLR_HEADLESS_OUTPUTS=2</code> 请求的输出。
          </p>
          <Still
            name="wlshare-lxqt"
            caption={
              <>
                labwc（一个堆叠式合成器）上的
                LXQt，在用户管理器下无头运行，通过同一个 wlshare，以缩放 2
                显示。
              </>
            }
          />
        </>
      ),
    },
    {
      id: "outputs",
      title: "输出",
      body: (
        <>
          <p>
            每个连接显示一个输出；输出从不合并成一个帧缓冲区。像 zDesk
            这样提出请求的客户端会收到会话的输出列表，并在其间切换；同一客户端的第二个连接会在第一个旁边显示另一个输出，有自己的尺寸和密度：最多同时两个。普通
            VNC 客户端只能看到一个，即 <code>output</code>{" "}
            指定的那个，或上一个客户端选择的那个。
          </p>
          <p>
            只有 <code>HEADLESS-*</code>{" "}
            输出会为客户端调整尺寸或缩放；显示器保持其自身的模式。
            <code>output</code>{" "}
            表示偏好而非要求：合成器没有该名称的输出时，共享的是另一个输出，等它出现后桌面再移到它上面。
          </p>
          <h3 id="virtual-displays">
            两个虚拟显示器 <Tag kind="beta">beta</Tag>
          </h3>
          <p>
            客户端可以请求一个或两个虚拟显示器，就像 RDP 客户端向 Windows
            主机请求其显示器那样。在 sway 上，wlshare 通过 <code>SWAYSOCK</code>{" "}
            中给出的 sway IPC
            创建和拔除无头输出，直到数量符合请求，无需任何配置：设置了{" "}
            <code>virtual_displays = 2</code> 的 zDesk
            目标会得到第二个输出，下一个只请求一个的会话会让它被拔除。在其他合成器上，输出就是合成器已有的那些。
          </p>
          <Clip
            name="wlshare-two-outputs"
            caption={
              <>
                无头 sway 的两个输出显示在两个 Chromium
                窗口中，每个窗口与各自输出的尺寸相同：一段视频用 <kbd>$mod</kbd>
                +<kbd>Shift</kbd>+<kbd>→</kbd> 移到第二个输出再移回来。
              </>
            }
          />
        </>
      ),
    },
    {
      id: "at-the-console",
      title: "也在控制台使用的桌面",
      body: (
        <>
          <p>
            接在真实显示器上的桌面可以作为一个与客户端尺寸和密度相同的无头输出交给客户端：在别处观看时显示器关闭，离开后显示器恢复。wlshare
            在 <code>state_socket</code> 上报告是否有客户端在桌面上，
            <code>wlshare watch</code>{" "}
            在单独的进程中跟踪这一状态，并为每种状态运行一条命令：
          </p>
          <pre>
            <code>{`# config.toml
output = "HEADLESS-1"
state_socket = "wlshare/state.sock"
output_wait_secs = 5`}</code>
          </pre>
          <pre>
            <code>{`wlshare watch \\
    --held "swaymsg 'output HEADLESS-1 enable, output DP-1 disable'" \\
    --free "swaymsg 'output DP-1 enable, output HEADLESS-1 disable'"`}</code>
          </pre>
          <ul>
            <li>
              <code>--held</code> 在客户端接管桌面时运行，<code>--free</code> 在{" "}
              <code>--free-after-secs</code>
              （5）秒内无人持有桌面时运行，因此在等待时间内重新连接的客户端不会触发任何一条。接管不算状态变化。
            </li>
            <li>
              sway
              会把被禁用输出上的工作区移到已启用的输出上，因此窗口会跟着移到无头输出上。设置{" "}
              <code>output_wait_secs</code> 后，接管桌面的客户端会等待{" "}
              <code>HEADLESS-1</code> 启用，并从它而不是显示器开始。
            </li>
            <li>
              守护进程退出时，无论以何种方式退出，套接字都会关闭，监视进程会将其视为桌面已被离开：即使
              wlshare
              在有客户端在桌面上时被杀死，显示器也会恢复。监视进程每次启动时都会按桌面当前的状态运行对应的命令，因此两条命令都必须能安全地重复运行。
            </li>
            <li>
              在会话开始时创建 <code>HEADLESS-1</code>（
              <code>swaymsg create_output</code>
              ），放在不与任何显示器相邻的位置，远在它们的左侧，这样指针不会从控制台游移到它上面。
            </li>
          </ul>
          <p>
            保持关闭的桌面可以在控制台或通过 SSH 恢复，需设置{" "}
            <code>SWAYSOCK</code>：<code>swaymsg 'output * enable'</code>
            。把监视进程作为用户单元与 wlshare 的单元并列运行，作为{" "}
            <code>graphical-session.target</code>{" "}
            的一部分，让它随会话启动和停止。
          </p>
        </>
      ),
    },
    {
      id: "sound-camera-microphone",
      title: "声音、摄像头和麦克风",
      body: (
        <>
          <p>
            始终开启，无需任何配置：客户端逐项请求，zDesk
            在勾选了它们启动的会话中会请求。
          </p>
          <Table
            head={["设备", "在桌面上", "何时存在"]}
            rows={[
              [
                "声音",
                <>
                  一个 PipeWire 音频输出设备 <em>wlshare remote audio</em>
                  ，设为默认；其监听流按客户端的请求以 FLAC 或 Opus 发送
                </>,
                "有客户端收听时",
              ],
              [
                "摄像头",
                <>
                  一个 PipeWire 视频源 <em>wlshare remote camera</em>
                  ，来自客户端的 H.264，由系统的 libavcodec 解码
                </>,
                "有程序打开它时",
              ],
              [
                "麦克风",
                <>
                  一个 PipeWire 音频源 <em>wlshare remote microphone</em>
                  ，来自客户端的 16 位 PCM
                </>,
                "有程序录音时",
              ],
            ]}
          />
          <p>
            有客户端收听时，每个跟随默认设备的音频流都播放到 wlshare
            的输出设备，在主机上静音；固定到主机某个输出设备的程序仍在主机上播放。最后一个收听者离开后，该输出设备随之消失，主机自己的设备重新成为默认。无头桌面不需要声卡。
          </p>
          <p>
            桌面上的浏览器通过 <code>xdg-desktop-portal</code> 的 Camera
            接口访问摄像头，该接口只在有实现 Access 的后端（例如{" "}
            <code>xdg-desktop-portal-gtk</code>）时提供； 只有{" "}
            <code>xdg-desktop-portal-wlr</code> 是不够的。Chrome 还需要打开{" "}
            <code>chrome://flags/#enable-webrtc-pipewire-camera</code>。直接打开{" "}
            <code>/dev/video*</code>{" "}
            的程序看不到它。麦克风两者都不需要：它是一个普通的 PipeWire 音频源。
          </p>
        </>
      ),
    },
    {
      id: "keyboard",
      title: "键盘",
      body: (
        <>
          <p>
            客户端发送 keysym，wlshare 通过它作为虚拟键盘的 keymap
            上传给合成器的那个 keymap，把它们转换为
            keycode，因此会话的输入也按这个 keymap 进行。自定义布局放在{" "}
            <code>[xkb]</code> 下，并在单元的环境中用{" "}
            <code>XKB_CONFIG_EXTRA_PATH</code> 指定存放它的目录：
          </p>
          <pre>
            <code>{`[xkb]
layout = "swayvnc"`}</code>
          </pre>
          <pre>
            <code>{`systemctl --user edit wlshare.service
# [Service]
# Environment=XKB_CONFIG_EXTRA_PATH=/etc/xkb`}</code>
          </pre>
          <p>
            每个键都必须保留自己的 keysym，只能增加动作，因为传入的 keysym
            是在同一个 keymap 中查找的。远程桌面上把 sway 的修饰键移到右 Alt
            就是这样做的：用一个布局，而不是一行 <code>xkb_options</code>，因为
            sway 对虚拟键盘会忽略它。锁定键不能作为修饰键：Caps Lock
            在任何内容发送之前就会锁定客户端自己的大写状态。
          </p>
          <p>
            布局不必与客户端的相同。zDesk
            发送的是浏览器自己的布局输入的字符；wlshare 会按 keymap
            的需要在字符所在键的前后按下或松开 Shift 或 AltGr，并把 keymap
            中没有键的字符绑定到一个空闲键上输入，因此捷克语浏览器也能在美式布局的会话中输入
            ě。
          </p>
        </>
      ),
    },
    {
      id: "the-picture",
      title: "画面",
      body: (
        <>
          <p>
            wlshare 会告诉提出请求的客户端帧缓冲区按什么密度绘制，这是标准 RFB
            做不到的。在合成器提供 wlr-output-management
            时，它把客户端的密度作为无头输出的缩放：2x 的浏览器得到缩放为 2
            的输出，按真实尺寸清晰显示。显示器保持其设定的缩放，因此 2x
            的浏览器连到缩放为 1 的显示器时得到的是 1x 的桌面。普通 VNC
            客户端收到同样的像素但没有密度信息，按 1x 显示。
          </p>
          <StillPair
            items={[
              {
                name: "wlshare-sway",
                caption: (
                  <>zDesk 会话：缩放为 2 的输出按 2x 显示，完整显示在窗口中。</>
                ),
              },
              {
                name: "wlshare-plain-vnc",
                caption: (
                  <>
                    同一桌面作为普通 VNC，没有 <code>subtype = "wlshare"</code>
                    ：其像素按 1x 显示，尺寸变为两倍，窗口中只能显示四分之一。
                  </>
                ),
              },
            ]}
          />
          <p>
            除了标准的 Raw 和 ZRLE，提出请求的客户端会收到 wlshare
            自己的某种画面，zDesk 把它们作为选择器的“画面”组提供（见
            <a href={`${zdeskGuide}#wlshare`}>zDesk 指南中的 wlshare</a>
            ）：按链路调整的整个桌面的 H.264；4:4:4 的这路视频，编码为三个平面的
            H.264，或由 Mac 上的编码代理编码为
            HEVC；每个运动区域各有一路视频流的无损 WebP
            图块；或者无论静止还是运动都无损的图块，运动的部分用中值预测器编码。
          </p>
          <p>
            H.264，无论是整个桌面的还是运动区域的，在 VA-API
            找到硬件编码器时由主机的硬件编码器编码，否则由 libx264 编码；
            <code>video_encoder = "prefer-software"</code> 跳过硬件；默认的{" "}
            <code>"prefer-hardware"</code> 在没有硬件编码器时回退到
            libx264。启用编码代理时，这些全部改在代理上编码，选择方式相同；未启用时则一路也不交给代理。4:4:4
            的视频是三路流，画面的每个平面各一路，每一路都像视频一样，由视频所用的编码器编码。驱动同时提供
            Intel
            的两种编码器时，启动时的探测会先尝试着色器编码器，再尝试低功耗编码器，因为前者用更少的字节送出更接近原样的画面；无论用哪一种，都要求它的最高质量级别，并把找到的结果写入日志：
          </p>
          <pre>
            <code>{`journalctl --user -b -u wlshare | grep h264
# hardware H.264: /dev/dri/renderD128 through VA-API, its shader encoder`}</code>
          </pre>
          <p>
            没有视频编码器的虚拟机（例如使用 VirGL
            的虚拟机）以软件编码每一帧：输出越大，占用的主机处理器越多。作为实验性功能，它可以改为把编码委托给宿主机：见
            <a href="#encoding-agent">委托编码</a>。<code>max_fps</code>（默认
            30）限制捕获的帧数；zDesk 页面最多绘制 30 帧。
          </p>
          <p>
            WebP
            图块只把以无损静态图块发送代价更高的部分作为视频发送，因此转圈指示器、进度条或横向滑动的一行文字在运动时仍保持无损。要查看哪些部分被当作视频，可设置{" "}
            <code>motion_debug = true</code>，让 zDesk
            页面描出每个区域中运动部分的轮廓：因图块持续变化而成为视频的为洋红色，由一次大幅变化引起的为橙色。轮廓画在画面之上，围绕发生变化的像素，不属于画面本身：开启与否，画面完全相同。区域结束时，也就是停止运动片刻之后，轮廓随之消失。默认关闭。
          </p>
        </>
      ),
    },
    {
      id: "encoding-agent",
      title: "委托编码",
      body: (
        <>
          <p>
            <Tag kind="experimental">实验性</Tag> wlshare
            可以把编码工作委托给另一台机器，那台机器运行编码代理{" "}
            <code>wlshare-enc-agent</code>：它拥有 wlshare 所在机器缺少的
            GPU，或者有富余的处理器。这适用于非常快的有线链路，首先是虚拟机把编码委托给它所在的宿主机：画面只经过同一台机器内部的网桥，不受任何网卡速度的限制。另一种情况是局域网上两台有线连接的机器：千兆或更快的局域网，wlshare
            在发送前压缩画面。它不适用于
            Wi-Fi、跨站点的链路或互联网。代理用相同的编码器、按同一个{" "}
            <code>video_encoder</code> 编码 wlshare
            本来要编码的每一幅画面：H.264 在它有硬件编码器时用硬件，没有时用
            libx264；4:4:4 的视频每个平面一路 H.264 流。搭载 Apple 芯片的 Mac
            上的代理可以改为把这个 4:4:4 视频编码为一路 HEVC
            流，发给能接受它的浏览器，三个平面是后备方案（见{" "}
            <a href="#encoding-agent-mac">Mac 与其上的 Linux 虚拟机</a>）。
          </p>
          <Flow
            stages={[
              {
                icon: ICON.monitor,
                title: "虚拟机",
                body: <p>wlshare：把每幅画面中变化的部分压缩后发给代理</p>,
              },
              {
                icon: ICON.graphics,
                title: "宿主机",
                body: (
                  <p>
                    <code>wlshare-enc-agent</code>：通过 VA-API 在 GPU 上，或用
                    libx264 编码，并把帧发回
                  </p>
                ),
              },
            ]}
            hops={["两者之间的网桥"]}
          />
          <p>
            链路需要多快，取决于画面中运动的内容。发送的只是画面中变化的部分，所以静止的桌面什么也不发送，输入一个字母只有几千字节；而铺满屏幕的视频每一帧都是整幅画面。在
            1920×1080 下每帧是 3 MB，每秒 30 帧时约 750 Mbit/s，3840×2160
            则是它的四倍，这是 H.264 4:2:0 的数字；4:4:4
            的画面完整保留颜色，H.264
            的三个平面不压缩时是它的三倍，两者都压缩后约为 4:2:0 视频的 1.6
            倍。实测的视频样本压缩后约为一半或更少；采样值与相邻采样值的预测相差很大的画面（例如噪点）压缩不了，甚至会略多一些。具体数字见{" "}
            <a href="#encoding-agent-lan">两台有线连接的机器</a>
            。选用之前要知道：
          </p>
          <ul>
            <li>
              <strong>全部或全不，没有后备。</strong>设置了代理的 wlshare
              自己什么也不编码，没有设置代理的 wlshare
              什么也不交给它。代理不在时，会话会结束，下一个会话再去尝试代理。
            </li>
            <li>
              <strong>一个代理对应一个 wlshare。</strong>
              一个代理同一时间只为一个 wlshare 编码：给每个 wlshare 各配一个。
            </li>
            <li>
              <strong>明文传输。</strong>
              两端共用的密钥只用来向对方证明自己，不加密任何内容，所以两者之间的链路必须是你信任的。
            </li>
            <li>
              <strong>两端使用同一个发布版本。</strong>代理和 wlshare
              的链路版本不同时会互相拒绝：两者要一起升级。
            </li>
          </ul>
          <h3 id="encoding-agent-vm">虚拟机与它的宿主机</h3>
          <p>
            wlshare
            运行在虚拟机里，代理运行在宿主机上。容器与虚拟机相同；旁边另一个直通了宿主机
            GPU
            的虚拟机或容器，也可以代替宿主机运行代理。两者通过虚拟化软件分给虚拟机的网桥互相连接，所以两个地址都是这个网桥上的地址：这里宿主机在网桥上是{" "}
            <code>192.168.1.20</code>，虚拟机是 <code>192.168.1.10</code>。用
            DHCP 保留或静态地址给虚拟机一个固定的地址，因为要把它告诉代理。
          </p>
          <p>
            <strong>在宿主机上</strong>，代理用 libx264
            编码，它随代理的软件包一起安装。要在 GPU 上编码 H.264，需要有 VA-API
            的 H.264 编码器及其驱动：Intel 的（
            <code>intel-media-va-driver</code>，某些芯片需要{" "}
            <code>intel-media-va-driver-non-free</code>）或 AMD 所用的 Mesa
            驱动（
            <code>mesa-va-drivers</code>）。H.264 配置旁边带有{" "}
            <code>VAEntrypointEncSlice</code> 或{" "}
            <code>VAEntrypointEncSliceLP</code>{" "}
            的一行，就是代理可以使用的编码器：
          </p>
          <pre>
            <code>{`sudo apt install vainfo
vainfo --display drm --device /dev/dri/renderD128 | grep H264`}</code>
          </pre>
          <p>
            从 0.0.133 起，代理是 wlshare <a href={RELEASES}>发布页面</a>
            上一个独立的软件包，支持的发行版和架构与 wlshare
            的软件包相同；它为之编码的 wlshare 也要是 0.0.133
            或更新的版本。它依赖 libva 和 libx264，不带 wlshare
            的其他任何东西，安装它不会启动任何服务：
          </p>
          <pre>
            <code>{`curl -fsSLO ${RELEASES}/download/v0.0.x/wlshare-enc-agent-trixie-amd64.deb
sudo apt install ./wlshare-enc-agent-trixie-amd64.deb`}</code>
          </pre>
          <p>
            它的单元从 <code>/etc/default/wlshare-enc-agent</code>{" "}
            读取两个值，两者都必须设置：<code>LISTEN</code>
            ，即宿主机在网桥上的地址和你选定的端口；<code>ALLOW</code>，即
            wlshare 从哪里连接过来，写成 CIDR 网段。写虚拟机自己的地址，即一个{" "}
            <code>/32</code>
            ，而不是它所在的网络：来自其他任何地方的连接，代理不作回应就直接关闭。
          </p>
          <pre>
            <code>{`# /etc/default/wlshare-enc-agent
LISTEN=192.168.1.20:5990
ALLOW=192.168.1.10/32`}</code>
          </pre>
          <pre>
            <code>{`sudo systemctl enable --now wlshare-enc-agent
journalctl -u wlshare-enc-agent
# hardware H.264: /dev/dri/renderD128 through VA-API, its shader encoder
# H.264 by that hardware for a daemon that prefers it and by libx264 at superfast for one that does not
# encoding agent on 192.168.1.20:5990, for a daemon at 192.168.1.10/32: experimental, the pictures in the clear
sudo cat /var/lib/wlshare-enc-agent/enc_agent.key`}</code>
          </pre>
          <p>
            最后一行打印出代理首次启动时生成的密钥，虚拟机需要它。监听网桥上的地址而不是{" "}
            <code>0.0.0.0</code>
            ，可以让这个端口不出现在宿主机的其他网络上；如果宿主机运行着防火墙，就在网桥上对虚拟机的地址开放这个端口。
          </p>
          <p>
            <strong>在虚拟机里</strong>，以运行 wlshare
            的账户把密钥保存在配置文件旁边，并在 <code>config.toml</code>{" "}
            中指明代理。<code>address</code> 是代理自己的地址，也就是它的{" "}
            <code>LISTEN</code>；<code>enabled</code> 是必填项：
            <code>true</code> 使用代理，<code>false</code> 保留该表但不使用。
            <code>video_encoder</code>{" "}
            在有代理和没有代理时含义相同，由代理按它选择编码器。
          </p>
          <pre>
            <code>{`install -m 600 /dev/stdin ~/.config/wlshare/enc_agent.key   # 粘贴，然后按 Ctrl-D`}</code>
          </pre>
          <pre>
            <code>{`[enc_agent]
enabled = true
address = "192.168.1.20:5990"`}</code>
          </pre>
          <pre>
            <code>{`systemctl --user restart wlshare
journalctl --user -b -u wlshare | grep h264
# H.264: the agent at 192.168.1.20:5990, experimental, by its hardware where it has some, libx264 where not`}</code>
          </pre>
          <p>
            代理没有回应时，wlshare
            照样启动，并在日志中写下说明原因的警告。升级代理的软件包会重启正在运行的代理，它正在为之编码的会话随之结束；卸载软件包会停止代理，
            <code>apt purge</code> 还会删除密钥。
          </p>
          <h3 id="encoding-agent-shared-memory">与虚拟机共享内存</h3>
          <p>
            从 0.0.135 起，QEMU 虚拟机（包括 Proxmox
            的）可以与宿主机上、或宿主机上某个容器里的代理共享内存，完全不必把画面发给它：wlshare
            把每幅画面变化的部分写进代理也映射着的内存，主机为每一帧花费的处理器时间（连同画面的转换）因此少了三分之一多一点。这块内存是
            QEMU 的 <code>ivshmem-plain</code> 设备：<code>[enc_agent]</code>{" "}
            表中的 <code>shared_memory</code> 指明它在虚拟机里的内存，代理的{" "}
            <code>SHARED_MEMORY</code>{" "}
            指明宿主机上它背后的文件。虚拟机要关闭安全启动（Secure
            Boot）才能启动，而让别人看不到画面的，是这个文件的权限。从 0.0.139
            起，内存放不下的流会被拒绝，而不再像以前那样改经网络发送画面：被拒绝的若是整个桌面的视频流，或图块会话中为它发现的运动而开的
            H.264
            区域，会话随之结束；若是为一次性出现的变化而开的区域，这些图块改为以静止图块发送。64
            MiB 可以放下二十幅 1920×1080 的画面或五幅 3840×2160 的画面。从
            0.0.143 起，4:4:4
            的会话的视频要占三幅，每个平面一幅，因此两个都用它的 3840×2160
            显示器需要 128 MiB。具体步骤（包括 Proxmox 的）见{" "}
            <a href={wl("docs/enc-agent.md#shared-memory-with-the-guest")}>
              与虚拟机共享内存
            </a>
            （英文）。
          </p>
          <h3 id="encoding-agent-mac">Mac 与其上的 Linux 虚拟机</h3>
          <p>
            从 0.0.146 起，搭载 Apple 芯片、macOS 15 或更新版本的 Mac
            也能运行代理，为其上 Linux 虚拟机（UTM、Parallels、VMware
            Fusion）里的 wlshare 编码：
            <code>video_encoder</code> 偏好硬件时，H.264 由 Mac 的硬件编码器通过
            VideoToolbox 编码，偏好软件时由 libx264
            编码。无损图块中运动区域的视频流则无论如何都由 libx264
            编码：区域的大小随运动而变，其中有些形状 VideoToolbox
            不接受。它只经网桥接收画面，因为共享内存是 Linux
            才有的，所以虚拟机的 <code>[enc_agent]</code> 表中不写{" "}
            <code>shared_memory</code>
            。从 0.0.147 起，它还用这一硬件把 4:4:4 的视频编码为
            HEVC：整个画面一路流，取代三个平面的 H.264，发给能解码 4:4:4 HEVC
            的浏览器，即桌面电脑上的 Chrome、Edge 或
            Firefox，由浏览器自带的解码器或网关的软件解码器解码。Safari
            收到的是三个平面，因为它显示 4:4:4 的 HEVC
            时每四个像素共用一个颜色； 设为 <code>"prefer-software"</code>
            时，或桌面超过约 3560 万像素（HEVC 的 6.2
            级）时，所有浏览器收到的也都是三个平面。它属于尽力而为：三个平面才是在任何地方都能用的画面。发布中的{" "}
            <code>wlshare-enc-agent-macos-arm64.tar.gz</code>{" "}
            包含代理，以及一个在登录时启动它的 launchd 代理；它链接来自 Homebrew
            的 libx264。在 UTM 的共享网络下，Mac 在网桥上是{" "}
            <code>192.168.64.1</code>，虚拟机是其后的某个地址：
          </p>
          <pre>
            <code>{`brew install x264
curl -fsSLO ${RELEASES}/download/v0.0.x/wlshare-enc-agent-macos-arm64.tar.gz
tar xzf wlshare-enc-agent-macos-arm64.tar.gz
sudo install -m 755 wlshare-enc-agent-macos-arm64/wlshare-enc-agent /usr/local/bin/
wlshare-enc-agent --listen 192.168.64.1:5990 --allow 192.168.64.2/32
# hardware H.264: VideoToolbox
# hardware HEVC at 4:4:4: VideoToolbox
cat ~/.config/wlshare/enc_agent.key`}</code>
          </pre>
          <p>
            用浏览器下载的副本会先被隔离：用{" "}
            <code>xattr -d com.apple.quarantine wlshare-enc-agent</code>{" "}
            解除。虚拟机一端的设置同上，<code>address</code> 写 Mac
            的地址。launchd 代理及其余内容见{" "}
            <a href={wl("docs/enc-agent.md#on-a-mac")}>On a Mac</a>（英文）。
          </p>
          <h3 id="encoding-agent-lan">两台有线连接的机器</h3>
          <p>
            步骤相同，<code>LISTEN</code>、<code>ALLOW</code> 和{" "}
            <code>address</code>{" "}
            换成两台机器的局域网地址，并且要在千兆或更快的有线局域网上。
          </p>
          <p>
            wlshare
            在发送前把每幅画面压缩，完全无损，每个采样值都不变，所以千兆局域网也可以。从
            0.0.139 起 <code>compress</code> 默认开启，除非把它关掉；0.0.137 和
            0.0.138 则是默认关闭，除非把它打开。实测的视频样本在 1920×1080
            时字节数约为原来的一半，在 3840×2160 时不到五分之二，每秒 30
            帧时分别约 360 Mbit/s 和 1120 Mbit/s，代价是每幅 1920×1080
            的画面占用 wlshare
            的处理器一到两毫秒（视处理器而定），代理的略多一些。能压缩多少取决于画面内容：采样值与由相邻采样值预测出的值相差越大，压缩得越少。千兆链路大约能承载
            940 Mbit/s 的画面数据：每秒 30 帧时，任何 1920×1080 的 H.264 4:2:0
            视频都在此之内，3840×2160 的视频则要压缩到原来的 31%
            或更少才行，实测的视频样本高于此，所以铺满 3840×2160
            屏幕的视频需要更快的链路。压缩后的码率超过链路所能承载的，帧率会下降。
          </p>
          <p>
            只有在确定链路能持续（而不只是瞬间）承载不压缩的画面时才关掉它：上述视频在
            1920×1080 时为 750 Mbit/s，在 3840×2160 时为 3 Gbit/s；4:4:4
            的视频以 H.264
            的三个平面发送，是它的三倍。虚拟机到它所在宿主机的网桥就是这样的链路，在那里压缩每帧
            1920×1080 的画面要占用宿主机的处理器约 3 毫秒（与 0.0.138
            不压缩直接发送相比），关闭压缩后约 0.6
            毫秒；在那里使用上面的共享内存则完全不用发送画面，只有编码后的帧传回。不确定时请保持开启。代理端两种情况都无需配置。数据见{" "}
            <a href={wl("docs/enc-agent.md#turning-it-off")}>关闭压缩</a>
            （英文）。
          </p>
          <pre>
            <code>{`[enc_agent]
enabled = true
address = "192.168.1.20:5990"
compress = false`}</code>
          </pre>
          <h3 id="encoding-agent-trouble">不工作时</h3>
          <Table
            head={["日志内容", "含义"]}
            rows={[
              [
                <>
                  代理：<code>no hardware H.264 encoder here</code>
                </>,
                <>
                  没有找到 VA-API 的 H.264
                  编码器，或者代理的账户打不开渲染节点，因此代理用 libx264 编码
                  H.264。宿主机有 GPU 时，检查 <code>vainfo</code> 和驱动。
                </>,
              ],
              [
                <>
                  代理：
                  <code>
                    closed unanswered, being from nowhere this agent allows
                  </code>
                </>,
                <>
                  连接来自 <code>ALLOW</code>{" "}
                  没有包含的地址。这一行开头就是代理看到的地址，把它加入允许范围即可。
                </>,
              ],
              [
                <>
                  代理：<code>its key is not this agent's</code>，或 wlshare：
                  <code>its key is not this daemon's</code>
                </>,
                "两个密钥文件不一致。重新复制代理的密钥。",
              ],
              [
                <>
                  wlshare：<code>connecting: Connection refused</code>，或者超时
                </>,
                <>
                  <code>address</code> 上没有程序在监听：代理没有运行，
                  <code>LISTEN</code> 是别的地址或端口，或者被防火墙挡住了。
                </>,
              ],
              [
                <>
                  wlshare：<code>not done within 5s</code>
                </>,
                "代理在编码途中不再回应，或者链路太慢，传不了这些画面。会话结束。",
              ],
            ]}
          />
          <p>
            其余内容，包括不用软件包运行代理，见
            <a href={wl("docs/enc-agent.md")}>设置编码代理</a>
            （英文）；链路的工作原理见{" "}
            <a href={wl("docs/architecture.md#the-encoding-agent")}>架构</a>。
          </p>
        </>
      ),
    },
    {
      id: "vnc-client",
      title: "用 VNC 客户端连接",
      body: (
        <>
          <p>
            手边没有 zDesk 时，任何其他列出 Cursor 伪编码并能绘制 Raw 矩形的 RFB
            3.8 客户端都可以连接，按输出自身的像素显示，没有声音。之所以需要
            Cursor，是因为指针从不出现在帧缓冲区中；不列出 wlshare
            扩展的客户端不会收到这些扩展。TigerVNC 的查看器（1.13
            或更高版本）就是其中之一，因为它支持 RSA-AES。它的{" "}
            <code>vncviewer</code>{" "}
            在两个冒号之后写端口；只写一个冒号时，后面是从 5900 起算的显示编号：
          </p>
          <pre>
            <code>{`sudo apt install tigervnc-viewer   # Debian, Ubuntu
vncviewer 192.0.2.12::5900`}</code>
          </pre>
          <p>
            在 <code>[pam]</code> 或 <code>[password]</code>{" "}
            下，它会先显示服务器密钥的指纹，该指纹应与 wlshare
            启动时记入日志的相同。随后，在 <code>[pam]</code>{" "}
            下它询问账户的用户名和密码，在 <code>[password]</code>{" "}
            下只询问密码。
          </p>
          <MockupPair
            locale="zh-CN"
            items={[
              {
                name: "tigervnc-fingerprint",
                caption: (
                  <>
                    TigerVNC 显示的指纹：即 wlshare 生成密钥时记入日志的那个。
                  </>
                ),
              },
              {
                name: "tigervnc-login",
                caption: (
                  <>
                    <code>[pam]</code> 下询问账户的用户名和密码，此时连接已由
                    RSA-AES 加密。
                  </>
                ),
              },
            ]}
          />
          <p>
            两个表都未设置时，TigerVNC
            不询问任何内容就连接，且不加密，因此应通过 SSH 连接位于回环地址上的{" "}
            <code>listen</code>。<code>-via</code>{" "}
            会建立隧道并经由它连接，其后的主机名按隧道远端看到的来解析，所以{" "}
            <code>localhost</code> 指的是桌面所在的机器：
          </p>
          <pre>
            <code>{`vncviewer -via me@192.0.2.12 localhost::5900`}</code>
          </pre>
          <p>
            只提供经典 VncAuth
            的客户端找不到共同的安全类型，会在任何登录之前被拒绝：限定为 VncAuth
            的 TigerVNC 会报告 <em>No matching security types</em>。
          </p>
          <p>
            连接之后，TigerVNC 会请求与其窗口相同的尺寸，wlshare
            将无头输出调整到该尺寸，缩放为
            1。剪贴板双向互通。客户端只看到一个输出（见{" "}
            <a href="#outputs">输出</a>
            ），没有声音、摄像头和麦克风。和任何客户端一样，它在登录完成后就从当前持有者手中接管桌面。
          </p>
          <Still
            name="wlshare-tigervnc"
            caption={
              <>
                X 桌面上的 TigerVNC，以 <code>[pam]</code> 登录：sway
                的无头输出已调整为查看器窗口的尺寸，1520×940、缩放为 1，wlshare
                的日志中记有查看器显示的指纹。
              </>
            }
          />
        </>
      ),
    },
  ],
};

export default guide;

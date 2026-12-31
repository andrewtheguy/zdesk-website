import Flow from "../../Flow";
import { pagePath, REPO } from "../../content";
import ICON from "../icons";
import { repo, type GuideText } from "../links";
import {
  Clip,
  Compare,
  Groups,
  Keys,
  Mark,
  Options,
  Part,
  Routes,
  Still,
  Table,
  Tag,
  TwoDisplays,
} from "../visuals";
import { Mockup, MockupPair } from "../mockups";

const guide: GuideText = {
  intro: (
    <>
      <a href={repo("docs/install.zh-CN.md")}>安装 zDesk</a>{" "}
      后，配置目标并从浏览器连接。完整配置项见{" "}
      <a href={repo("zdesk.example.toml")}>
        <code>zdesk.example.toml</code>
      </a>
      。<a href={repo("docs/architecture.md")}>架构文档（英文）</a>
      介绍了网关的工作原理。本页链接的其他文档除安装文档外也都只有英文版。本页引用的页面和
      TUI 上的文字，是语言设为简体中文时显示的文字（设置方法见
      <a href="#language">语言</a>）。
    </>
  ),
  sections: [
    {
      id: "the-client",
      title: "客户端",
      body: (
        <>
          <p>客户端就是网关提供的页面，编译在网关的二进制文件中。它需要：</p>
          <p>
            <strong>安全上下文。</strong>网关只使用纯 HTTP，没有 TLS
            监听器，因此需要通过回环地址（<code>localhost</code>、
            <code>127.0.0.1</code>、<code>[::1]</code>、任何{" "}
            <code>.localhost</code> 名称）或终止 TLS 的反向代理访问。通过纯{" "}
            <code>http://</code> 访问局域网地址会被拒绝，页面会说明原因。
          </p>
          <Routes
            routes={[
              {
                ok: true,
                title: "回环地址",
                body: (
                  <>
                    <code>localhost</code>、<code>127.0.0.1</code>、
                    <code>[::1]</code> 或任何 <code>.localhost</code>{" "}
                    名称，在网关所在的机器上，或通过连到其端口的 SSH 隧道
                  </>
                ),
              },
              {
                ok: true,
                title: "终止 TLS 的反向代理",
                body: "你自己在网关前面提供的 HTTPS",
              },
              {
                ok: false,
                title: (
                  <>
                    通过纯 <code>http://</code> 访问局域网地址
                  </>
                ),
                body: "被拒绝，并说明原因",
              },
            ]}
          />
          <p>
            代理也可以把网关放在某个网站的路径下提供，例如{" "}
            <code>https://example.com/zdesk/</code>，而不必给它单独的源：设置{" "}
            <code>[server].base_path = "/zdesk"</code>
            ，并按完整路径段、区分大小写地原样转发该路径（在 Caddy 中用{" "}
            <code>@zdesk path_regexp ^/zdesk(/|$)</code> 配合{" "}
            <code>handle @zdesk</code>，而不是 <code>handle_path</code>
            ）。网关随后只在该路径下响应，因此本指南给出的每个路径（如{" "}
            <code>/display/2</code>）都在它之下：<code>/zdesk/display/2</code>。
          </p>
          <p>
            路径不是安全边界：同一个源上提供的其他任何内容都可以带着你的登录调用网关。只和你像信任网关一样信任的网站共用一个源，否则请给网关单独的源。
          </p>
          <h3 id="proxy-login">把登录交给代理</h3>
          <p>
            已经负责让你登录的代理（例如位于 Auth0 前面的
            oauth2-proxy）可以接管网关的登录，这样你只需登录一次，而不是两次。用{" "}
            <code>[server].auth_secret_hash</code> 取代{" "}
            <code>site_username</code> 和 <code>site_passwd_hash</code>
            ，它保存代理在每个请求的 <code>Zdesk-Auth-Secret</code>{" "}
            请求头中加上的密钥的 SHA-256，用 <code>[master]</code>{" "}
            加密，因此无法从配置中读回密钥本身。
            <code>zdesk password auth-secret -c zdesk.toml</code>{" "}
            生成该密钥，先输出供代理使用的请求头行，再输出供配置使用的值。密钥只输出这一次，不会保存在任何地方。
          </p>
          <pre>
            <code>{`Zdesk-Auth-Secret: …

[server]
auth_secret_hash = "$ZD;1;AES-256-GCM;…"
sign_out_url = "/oauth2/sign_out"`}</code>
          </pre>
          <p>
            <strong>只放行一个账户。</strong>
            密钥只能证明请求经过了代理，不能证明是谁登录了代理：代理放行的每个人，网关都会放行，连同你的桌面及其密码。请把代理设置为只接受你自己的账户（在
            oauth2-proxy 中，用 <code>--authenticated-emails-file</code>{" "}
            只列出你的邮箱地址，并且不设置 <code>--email-domain</code>
            ），也不要把网关放在组织中其他用户也会登录的代理后面。
          </p>
          <p>
            此后，除 <code>/api/health</code>{" "}
            外，网关不放行任何不带该密钥的请求，也不放行任何不是通过 HTTPS
            到达代理的请求。代理负责设置该请求头，替换浏览器发送的同名请求头而不是追加，并写明{" "}
            <code>X-Forwarded-Proto: https</code>。通过纯 HTTP
            加载的页面会被转到 HTTPS，其他请求一律拒绝。页面不显示登录界面。
            <em>退出登录</em>会结束会话，然后在设置了 <code>sign_out_url</code>
            （代理自己的退出地址）时转到该地址；未设置时，代理会立刻让页面重新登录。在
            oauth2-proxy 的 alpha 配置中，该请求头写为：
          </p>
          <pre>
            <code>{`injectRequestHeaders:
  - name: Zdesk-Auth-Secret
    values:
      - secretSource:
          fromFile: /run/secrets/zdesk_auth_secret`}</code>
          </pre>
          <p>
            该文件只包含密钥本身，即 <code>Zdesk-Auth-Secret: </code>{" "}
            之后输出的部分，而不是整个请求头行，其后也没有换行。请像其他密钥一样提供它：通过容器或
            Kubernetes 的 secret，或密钥管理工具，只让代理的账户可以读取；不要在
            shell 中输入它，否则 shell 的历史记录会保留它。
          </p>
          <p>
            密钥以未加密的形式到达网关，因此代理应通过回环地址、网关的 Unix
            套接字或私有网络访问网关。密钥一旦泄露，请重新生成。
          </p>
          <p>
            <strong>WebCodecs</strong>，用于远程以视频形式发送的画面：
            <code>VideoDecoder</code> 用于 wlshare 的 H.264、高性能模式 Mac 的
            HEVC 或 H.264，以及 RDP 主机的 H.264。页面的合成器则需要 WebGL 2
            和跨源隔离的页面（见 <a href="#windows">Windows</a>
            ），它合成 <em>高质量</em> 或 <em>H.264 区域</em> 下的 RDP
            管道，以及 wlshare 的 <em>图块</em>、<em>完全无损</em> 和{" "}
            <em>视频 4:4:4</em>
            。两者都没有时，客户端仍然可以启动，网关的图块和标准模式 Mac 的
            Adaptive 画面在任何浏览器中都能工作。浏览器的解码器拒绝 Mac 的 HEVC
            时，如果网关提供可选的软件解码器，且浏览器支持
            WebCodecs、WebAssembly SIMD、支持 Display P3 的 WebGL 2
            和跨源隔离，页面可以自己解码它。
          </p>
          <Groups
            groups={[
              {
                title: (
                  <>
                    需要 <code>VideoDecoder</code>
                  </>
                ),
                items: [
                  "wlshare 的 H.264（包括 4:4:4 的）",
                  "高性能模式 Mac 的 H.264，以及页面不自行解码时的 HEVC",
                  "RDP 主机的 H.264",
                ],
              },
              {
                title: "需要 WebGL 2 和跨源隔离",
                items: [
                  "高质量或 H.264 区域下的 RDP 管道",
                  "wlshare 的图块和完全无损",
                ],
              },
              {
                title: "在任何浏览器中都能工作",
                items: ["网关的图块", "标准模式 Mac 的 Adaptive 画面"],
              },
              {
                title: (
                  <>
                    需要 <code>AudioDecoder</code>
                  </>
                ),
                items: [
                  "Opus",
                  "Mac 的 AAC-ELD",
                  "FLAC，Safari 的解码器截至 27.2 无法解码",
                ],
              },
            ]}
          />
          <p>
            页面会事先询问浏览器的解码器能否解码 Mac 的 HEVC 和 RDP 主机的
            H.264：解码器拒绝时（HEVC
            则是页面也无法自己解码时），选择器将其置灰并说明原因。它也会询问
            wlshare 的 H.264，即 wlshare 编码所用的 High
            profile：解码器拒绝它时，<code>wlshare</code> 目标的 <em>视频</em>{" "}
            和 <em>逐渐无损</em>{" "}
            会被置灰；页面能够合成时，仍可使用它的图块，由页面自己解码。
            <em>视频 4:4:4</em> 就是三路 wlshare 的
            H.264，因此在视频被置灰的地方它也被置灰，页面没有 WebGL 2
            来拼合它的平面时同样如此；wlshare 改在 Mac 上把它编码为 HEVC
            时，只有浏览器能解码这种 HEVC 才会这样请求它。Mac 的 H.264
            不事先询问：它提供给所有具备 <code>VideoDecoder</code>{" "}
            的浏览器，没有 <code>VideoDecoder</code>{" "}
            时置灰，解码器不接受它时会在会话中通过解码器的错误说明。
            <code>AudioDecoder</code> 播放 Opus、Mac 的 AAC-ELD 和
            FLAC；没有它的浏览器（Safari 16.4 到 18）不播放声音，而更新的 Safari
            的 <code>AudioDecoder</code> 截至 27.2 无法解码 FLAC，可以播放 Opus
            和 Mac 的声音。
          </p>

          <h3>在桌面、手机或平板上</h3>
          <p>
            在桌面上使用时，请在 Chrome 或 Edge
            中把页面安装为应用。应用窗口会把普通标签页自己保留的组合键（⌘W、⌘T、⌘N
            等）交给页面。在标签页中，<strong>菜单 → 沉浸式全屏</strong>{" "}
            也能做到这一点；浏览器授予键盘锁定（Keyboard
            Lock）时，还能拿到窗口通常拿不到的按键，例如 Super 键和
            Alt+Tab。没有键盘锁定的浏览器只提供普通的 <strong>全屏</strong>
            ，拒绝锁定的浏览器则会让这些按键仍归本机所有。
          </p>
          <p>
            不同类型的目标各有自己的输入方式。<code>wlshare</code>{" "}
            目标按浏览器自己的键盘布局输入，与 wlshare 自己的布局无关：AltGr
            和死键的效果与本机相同，Mac 的 Option 输入它的 ASCII 字符（例如德语
            Mac 的 @），其余情况下作为 Alt。Windows 主机按其 Windows
            会话的布局解释每个键：zDesk
            新建的会话采用账户设置的布局，已经登录的会话保留自己的布局，因此键盘布局与远程不同时，输入的是远程布局中的字符。要按自己的键盘输入，请在远程
            Windows 的语言设置中添加该键盘，再从任务栏切换过去，浏览器会传递
            Win+空格键时也可以用它切换；对已经登录的会话同样有效。Mac 和普通 VNC
            服务器收到的是美式键盘上每个键对应的字符。开启{" "}
            <strong>Mac 按键转换</strong>时，Mac 的 Command
            组合键按布局输入的字母转换为 Control 组合键，随后在{" "}
            <code>wlshare</code>{" "}
            目标上以该键的字符发送，在其他目标上则以该键的位置发送：德语 Mac 的
            ⌘Z 在 wlshare 上是 Ctrl+Z，在美式布局的 Windows 会话中却是
            Ctrl+Y，法语 Mac 的 ⌘Z 在那里则是 Ctrl+W。
          </p>
          <p>
            桌面按 100%
            显示，从不缩放以适应窗口：较大的桌面会滚动；而在以跟随窗口方式启动的会话中，则由窗口决定远程的尺寸。手机或平板按宽度适配并支持双指缩放，手指作为触控板，并提供软键盘。在手机或平板上，启动
            RDP 主机时请把 <strong>图形</strong> 设为 <em>H.264 全屏</em>
            ，它占用的内存最少（见<a href="#graphics">图形</a>），
            <code>wlshare</code> 目标的画面则保持为 <em>自适应</em>。
          </p>
          <Still
            name="ipad-soft-keyboard"
            caption="iPad 上的 Safari，按宽度适配，软键盘带有功能键、导航键和粘滞修饰键。"
          />
          <p>
            已安装的应用有{" "}
            <strong>
              窗口 → 调整为 <em>宽</em>×<em>高</em>
            </strong>
            ，它通过{" "}
            <a href="https://developer.mozilla.org/en-US/docs/Web/API/Window/resizeTo">
              <code>window.resizeTo()</code>
            </a>{" "}
            把本地窗口调整为远程桌面的尺寸。它只调整本地窗口，从不缩放或调整远程桌面。它在已安装的
            Chrome 和 Edge
            应用窗口中有效，在其他浏览器中尽力而为；普通标签页无法调整其窗口的尺寸，移动浏览器会忽略这一请求。
          </p>
          <p>
            在 macOS
            上，窗口的圆角会遮住页面，因此与桌面同尺寸的窗口会丢失帧缓冲四角的像素。圆角半径是系统范围的设置；设为
            1 点就足够方正，每个像素都能看到：
          </p>
          <pre>
            <code>defaults write -g NSConvolutionOverride1 -float 1</code>
          </pre>
          <p>
            退出并重新打开浏览器应用后生效。
            <code>defaults delete -g NSConvolutionOverride1</code> 恢复 Apple
            的半径：macOS 26 上为 26 点，之前为 10 点。
          </p>

          <h3 id="language">语言</h3>
          <p>
            页面、TUI 和命令行帮助可以使用英语、简体中文或繁体中文：
            <code>en</code>、<code>zh-CN</code> 或 <code>zh-TW</code>
            。语言不从浏览器或系统获取，而是由设置决定，默认为英语。
          </p>
          <Table
            head={["对象", "语言的设置"]}
            rows={[
              [
                "独立网关的页面",
                <>
                  其配置中的 <code>[server].language</code>，例如{" "}
                  <code>language = "zh-CN"</code>
                </>,
              ],
              [
                "TUI、它的首页和 PIN 页面，以及每个实例的页面",
                <>
                  <code>tui.toml</code> 中的 <code>language</code>，TUI
                  首次启动时询问，之后按 <kbd>L</kbd> 更改（见
                  <a href="#local-instances">本地实例</a>）
                </>,
              ],
              [
                "命令行帮助",
                <>
                  <code>--lang</code>，例如{" "}
                  <code>zdesk --lang zh-CN --help</code>
                </>,
              ],
            ]}
          />
          <p>
            实例的配置没有 <code>[server]</code>
            ，因此没有自己的语言：它的页面使用 TUI
            的语言，更改后从下次启动起生效。<code>--lang</code>{" "}
            只改变帮助的语言；英文帮助的第一行会向中文读者指出这个选项。
          </p>
        </>
      ),
    },
    {
      id: "starting-a-session",
      title: "启动会话",
      body: (
        <>
          <p>
            登录后页面显示目标选择器。点选一个目标会将其展开，其下显示选项，点击“开始”即以这些选项连接。这些选项按会话选择，在会话期间保持不变，并由浏览器按目标记住；它们都不是配置项。
          </p>
          <p>
            选择器按配置中的 <code>name</code> 列出每个目标：名称最多 32
            个字符，可以使用英文字母、数字、空格和标点，或中文、日文、韩文，不能使用表情符号或带重音符号的字母。
          </p>
          <Mockup
            name="rdp-picker"
            locale="zh-CN"
            caption={
              <>
                <code>rdp</code> 目标的选择器：尺寸跟随窗口，声音使用
                FLAC，图形管道始终直通，并以高质量绘制。
              </>
            }
          />
          <Options
            items={[
              {
                id: "size",
                icon: "size",
                title: "尺寸",
                body: "保持一个尺寸，或跟随窗口",
              },
              {
                id: "sound",
                icon: "sound",
                title: "声音",
                body: "关、Opus 或无损的 FLAC",
              },
              {
                id: "passthrough",
                icon: "picture",
                title: "直通",
                body: "远程自己的流，或网关的图块",
              },
              {
                id: "displays",
                icon: "displays",
                title: "显示器",
                body: "Mac 的屏幕，一次一个或合并显示",
              },
              {
                id: "graphics",
                icon: "graphics",
                title: "图形",
                body: "RDP 主机如何绘制其管道",
              },
              {
                id: "devices",
                icon: "camera",
                title: "摄像头和麦克风",
                body: "本浏览器的设备，提供给远程",
              },
            ]}
          />
          <Table
            head={["目标", "窗口决定尺寸", "声音", "直通", "图形"]}
            rows={[
              [
                <code>rdp</code>,
                <Mark value="yes">是</Mark>,
                "关、Opus 或 FLAC",
                "图形管道，始终直通",
                "高质量、H.264 全屏（beta）或 H.264 区域（alpha）",
              ],
              [
                <>
                  <code>rdp</code> 且 <code>egfx = false</code>
                </>,
                <Mark value="no">否</Mark>,
                "关、Opus 或 FLAC",
                <Mark value="none" />,
                <Mark value="none" />,
              ],
              [
                <code>vnc</code>,
                <Mark value="no">否</Mark>,
                "无",
                <Mark value="none" />,
                <Mark value="none" />,
              ],
              [
                <>
                  <code>vnc</code>，<code>wlshare</code>
                </>,
                <Mark value="yes">仅无头输出</Mark>,
                "关、Opus 或 FLAC",
                "自适应：其视频，4:2:0 或 4:4:4（alpha）；或无损：逐渐无损或完全无损（实验性），始终直通",
                <Mark value="none" />,
              ],
              [
                <>
                  <code>vnc</code>，<code>ard</code>
                </>,
                <Mark value="no">否</Mark>,
                "无",
                "Mac 的 Adaptive 画面直通，或不直通：网关对 Mac Full 质量编码的图块",
                <Mark value="none" />,
              ],
              [
                <>
                  <code>vnc</code>，<code>ard</code> 且{" "}
                  <code>virtual_display</code>
                </>,
                <Mark value="yes">是</Mark>,
                "无",
                <>
                  同 <code>ard</code>
                </>,
                <Mark value="none" />,
              ],
              [
                <>
                  <code>vnc</code>，<code>ard-high-performance</code>
                </>,
                <Mark value="yes">是</Mark>,
                "始终传输",
                "Mac 的 HEVC，或其 H.264（beta），始终直通",
                <Mark value="none" />,
              ],
            ]}
          />

          <Part id="size" icon="size">
            尺寸
          </Part>
          <p>
            桌面要么保持一个尺寸，要么跟随窗口：要求远程按窗口的尺寸和浏览器的像素密度渲染，而不是在客户端缩放。保持的尺寸同样跟随浏览器的密度。可调整尺寸的目标未设置尺寸时，桌面浏览器只提供“此窗口的尺寸”，平板只提供“此屏幕的尺寸”；目标的{" "}
            <code>size = "1920x1080"</code>{" "}
            会把该尺寸放在它旁边，并默认选中。手机只提供保持尺寸的方式：目标的{" "}
            <code>size</code> 加上 1440×900 默认尺寸，未设置时只有默认尺寸。普通{" "}
            <code>vnc</code> 目标以及使用 Mac 物理显示器的 <code>ard</code>{" "}
            按远程自身的尺寸显示，不接受 <code>size</code>。wlshare
            上的显示器保持其自身的模式：只有无头输出会跟随窗口。
          </p>
          <p>
            跟随窗口的 Windows
            桌面一开始就以浏览器窗口的尺寸打开。已打开的窗口（例如文件资源管理器）如果大于该桌面，Windows
            会将其缩小，因此浏览器窗口较小时，它可能会变小。
          </p>

          <Part id="sound" icon="sound">
            声音
          </Part>
          <p>
            Opus，或无损的
            FLAC。不带声音启动的会话不向远程请求声音，因此主机会继续在原来的地方播放。会话中的“静音”和“取消静音”只改变本浏览器是否收听。手机、平板和
            Safari 以静音启动。没有 <code>AudioDecoder</code>{" "}
            的浏览器会把“声音”置灰；Safari 的 <code>AudioDecoder</code> 截至
            27.2 版无法解码 FLAC：页面会事先试解一段 FLAC 样本，解码失败时将
            FLAC 置灰并说明原因，因此在那里勾选“声音”即使用 Opus。在高性能模式
            Mac 上，没有 <code>AudioDecoder</code>{" "}
            的浏览器中菜单的“音频”按钮显示 <em>不支持音频</em>，无法解码 Mac 的
            AAC-ELD 的浏览器中则显示 <em>不支持 AAC-ELD</em>。
          </p>

          <Part id="passthrough" icon="picture">
            直通
          </Part>
          <p>
            把远程自己的流原样发送给浏览器，而不是由网关编码成图块。高性能模式
            Mac 的画面始终直通，可以选择的是哪一路流：其
            HEVC，浏览器无法接收时置灰；或其 H.264（beta），它提供给所有具备{" "}
            <code>VideoDecoder</code> 的浏览器，页面中不需要 HEVC
            解码器。在启用管道的 <code>rdp</code>{" "}
            目标上，这不是一个选项：选择器会说明它始终直通，没有可勾选的框。无法合成管道的浏览器如果能解码主机的
            H.264，就以 <em>H.264 全屏</em> 启动该目标，否则不能启动。直通的 RDP
            管道会跟随浏览器的链路：浏览器跟不上时，Windows
            主机会绘制更少的帧，选择任一种 H.264 方式时还会更粗糙。高性能模式
            Mac 直通的流则不会：Mac
            按自己的速率发送，画面静止时很少，运动时很多。标准模式 Mac 直通的
            Adaptive 画面会跟随，其连接按页面绘制的节奏读取。
          </p>
          <p>
            在 <code>ard</code> 目标上，“画面”组为{" "}
            <em>Apple 的 Adaptive，直通</em>（默认）或{" "}
            <em>Full 质量，无损（beta）</em>。
          </p>
          <Compare
            items={[
              {
                title: "Apple 的 Adaptive",
                sub: "默认。Mac 自己的 8×8 图块，由本页面解码。",
                rows: [
                  ["每次变化", "先来一遍粗略的，随后是它的细化"],
                  ["较慢的链路上", "精度相同，更新更少，画面静止后再细化"],
                  ["无损", <Mark value="no">从不</Mark>],
                  ["浏览器回来时", "重新开始，而不是恢复"],
                ],
              },
              {
                title: "Full 质量，无损",
                tag: <Tag kind="beta">beta</Tag>,
                sub: "Mac 的无损 Full 质量，由网关解压后以无损 PNG 图块发送。",
                rows: [
                  ["每次变化", "立即精确"],
                  ["较慢的链路上", "更新更少，每次都无损"],
                  ["无损", <Mark value="yes">始终</Mark>],
                  ["浏览器回来时", "恢复"],
                ],
              },
            ]}
          />
          <p>
            Full 质量的字节数是 Adaptive
            画面的许多倍：不建议在低带宽链路或移动设备上使用，也不建议用于大面积屏幕频繁变化的高速运动画面，例如视频。它处于
            beta 阶段，Adaptive 画面更稳定。普通 <code>vnc</code> 目标和{" "}
            <code>egfx = false</code> 的 <code>rdp</code>
            目标不直通任何内容，因此画面不是选项：选择器显示为 <em>无损图块</em>
            ，即网关的无损 PNG 图块，同样适用上述建议。
          </p>
          <p>
            在 <code>wlshare</code> 目标上，每种画面都是 wlshare
            自己的，并且都直通，标签对此不再注明。“画面”组先选类别，再选该类别下的画面：
            <em>自适应</em> 按链路调整，从不无损，包括 <em>视频</em>（默认），即
            wlshare 对整个桌面编码的 H.264，以及 <em>视频 4:4:4（alpha）</em>
            ，即每个像素都有一个色度采样的这路视频；
            <em>无损（需要高带宽）</em> 不建议在手机或平板上使用，包括{" "}
            <em>逐渐无损</em>，即 wlshare 自己的图块，静止后无损，建议使用 Wi-Fi
            或更好的链路，以及 <em>完全无损（实验性）</em>，即像 Windows
            主机在其 Lossless 策略下那样，每个图块都无损，建议使用有线连接：见{" "}
            <a href="#wlshare">wlshare</a>。
          </p>

          <Part id="displays" icon="displays">
            显示器
          </Part>
          <p>
            在共享 Mac 物理屏幕的 <code>ard</code> 目标上：<em>一次一个</em>
            （beta，默认）从主屏幕开始，在显示器菜单中提供其他屏幕，画面采用上面选择的方式；
            <em>合并显示</em>（alpha）同时显示所有屏幕，相当于 Apple 查看器的
            Combined
            Display，不提供单个屏幕。两者都可使用上面选择的任一种画面，就像
            Apple 查看器在任一种质量下都能显示 Combined Display。选择 Apple 的
            Adaptive（默认）时，直通 Mac
            原生的所有屏幕像素，由浏览器解码并按各屏幕的尺寸绘制：在 1x
            浏览器上缩小 2x 屏幕，在 2x 浏览器上放大 1x 屏幕，与 Apple
            查看器的做法相同。选择 Full 质量时，Mac 的 Full
            质量由网关解码、合成并以它的图块发送，与网关编码的任何画面一样跟随浏览器的链路；在
            1x 浏览器上，2x 屏幕由网关缩小为
            1x，因此只占用其自身像素四分之一的链路，而 2x 浏览器收到 Mac
            原生的像素，1x
            屏幕由浏览器自己放大绘制。仅屏幕共享的标准模式提供。见{" "}
            <a
              href={repo(
                "docs/architecture.md#a-passed-stream-and-the-browsers-link",
              )}
            >
              A passed stream and the browser's link
            </a>
            。
          </p>

          <Part id="graphics" icon="graphics">
            图形
          </Part>
          <p>
            RDP 主机如何绘制其管道，三选一。在 <code>VideoDecoder</code>{" "}
            无法解码主机 H.264 的浏览器中，两种 H.264
            方式会被置灰；在页面无法合成的浏览器中，由页面合成的 <em>高质量</em>{" "}
            和 <em>H.264 区域</em> 会被置灰。在手机或平板上，请选择{" "}
            <em>H.264 全屏</em>。要让主机无损绘制，见
            <a href="#a-lossless-picture">无损画面</a>。
          </p>
          <Compare
            items={[
              {
                title: "高质量",
                sub: "默认。管道中除 H.264 以外的编码，由页面合成，按帧率自适应。",
                rows: [
                  ["慢速链路上", "帧更少，但每一帧都不会更粗糙"],
                  [
                    "画面",
                    "主机策略为 Lossless 时完全无损，否则大部分一开始就是完整质量，其余在画面静止后片刻内变清晰",
                  ],
                ],
              },
              {
                title: "H.264 全屏",
                tag: <Tag kind="beta">beta</Tag>,
                sub: "整个桌面使用 H.264，码率按浏览器的链路控制，由浏览器自己的解码器作为视频播放，页面中不合成任何内容。",
                rows: [
                  ["慢速链路上", "慢速链路上更粗糙，快速链路上更精细"],
                  [
                    "文字",
                    "比另外两种更柔和，并带有 H.264 的压缩伪影：4:2:0；主机在 GPU 上编码 H.264 时为 4:4:4，保留更多色彩（见 H.264 全色度）",
                  ],
                  ["内存", "三者中最少：推荐在手机或平板上使用"],
                  ["解码器出错", "从下一个关键帧自行恢复"],
                ],
              },
              {
                title: "H.264 区域",
                tag: <Tag kind="alpha">alpha</Tag>,
                sub: "像视频那样运动的部分使用 H.264，其他部分使用管道的其他编码，由页面在视频解码器之外一并合成。",
                rows: [
                  [
                    "慢速链路上",
                    "H.264 按码率调整，其余部分在链路跟不上时先发得更粗糙",
                  ],
                  ["文字", "保持清晰"],
                  ["内存", "三者中最多：不建议在手机或平板上使用"],
                ],
              },
            ]}
          />

          <Part id="devices" icon="camera">
            摄像头和麦克风 <Tag kind="experimental">实验性</Tag>
          </Part>
          <p>
            在 <code>rdp</code> 或 <code>wlshare</code>{" "}
            目标上，这两个勾选项在整个会话中向远程提供本浏览器的摄像头和麦克风，各自只在远程有程序使用时才打开。见
            <a href="#camera-and-microphone">摄像头和麦克风</a>。
          </p>

          <h3>每个网关一个会话</h3>
          <p>
            一个网关只持有一个会话。重新加载或连接断开通常会恢复会话；启用图形管道的
            RDP 会话以及标准模式 Mac 的 Adaptive
            会话则会重新连接引擎，因为浏览器的合成器或解码器状态已经丢失。以{" "}
            <em>H.264 全屏</em> 启动的 RDP
            会话则是视频流，会从关键帧恢复。另一个浏览器若发现所有者仍连接着，会被询问是否接管；在所有者重新连接的宽限期内到达的浏览器可以直接占用该槽位。两种情况都从选择器开始，使用它自己的选项。远程会保留自己的桌面，因此再次启动该目标会回到相同的窗口。
          </p>
          <p>
            见{" "}
            <a
              href={repo("docs/architecture.md#what-a-session-is-started-with")}
            >
              What a session is started with
            </a>
            。
          </p>
        </>
      ),
    },
    {
      id: "target-passwords",
      title: "目标密码",
      body: (
        <>
          <p>
            目标从不写出自己的密码。它只给出密码的名称，配置在{" "}
            <code>[passwords]</code> 中以该名称保存加密后的密码：
          </p>
          <Flow
            stages={[
              {
                icon: ICON.gateway,
                title: "目标给出名称",
                body: (
                  <p>
                    在其 <code>[[targets]]</code> 中写{" "}
                    <code>password_ref = "workstation"</code>
                  </p>
                ),
              },
              {
                icon: ICON.lock,
                title: "配置保存加密后的密码",
                body: (
                  <p>
                    <code>[passwords]</code> 下的{" "}
                    <code>workstation = "$ZD;1;AES-256-GCM;…"</code>
                  </p>
                ),
              },
              {
                icon: ICON.key,
                title: "以你的主密码加密",
                body: (
                  <p>
                    由 <code>[master]</code> 校验，从文件读取，在{" "}
                    <code>zdesk tui</code> 下则从钥匙串读取
                  </p>
                ),
              },
            ]}
            hops={["按名称", "AES-256-GCM，使用配置自己的 salt"]}
          />
          <pre>
            <code>{`[[targets]]
name = "workstation"
protocol = "rdp"
host = "192.0.2.10"
username = "Administrator"
password_ref = "workstation"`}</code>
          </pre>
          <p>
            这两个表由命令输出供你粘贴，从不手动输入。新的主密码文件由这个命令写入：
          </p>
          <pre>
            <code>{`zdesk password master create -c zdesk.toml   # 输出 [master]`}</code>
          </pre>
          <p>或者，已有主密码文件下的其他配置：</p>
          <pre>
            <code>{`zdesk password master show -c zdesk.toml     # 输出该主密码下的 [master]`}</code>
          </pre>
          <p>
            先把它粘贴到配置中，再输出各个密码：<code>encrypt</code> 和{" "}
            <code>hash</code> 要读取它。
          </p>
          <pre>
            <code>{`zdesk password encrypt -c zdesk.toml         # 输出 [passwords] 的一个值
zdesk password hash -c zdesk.toml            # 输出网页登录的 [server].site_passwd_hash`}</code>
          </pre>
          <pre>
            <code>{`[master]
salt = "…"
check = "…"

[passwords]
workstation = "$ZD;1;AES-256-GCM;…"`}</code>
          </pre>
          <p>
            <code>password encrypt</code>{" "}
            会要求输入两次密码，或从管道读取一行，并用配置中已有的{" "}
            <code>[master]</code>{" "}
            加密，它只读取配置。名称在粘贴时由你决定，也就是{" "}
            <code>password_ref</code> 写的名称。<code>vnc_password_ref</code>{" "}
            以同样方式引用 VNC
            服务器自己的密码。两个输出中都没有机密信息，因此可以放在任何组装配置的地方：编辑器、Helm
            values 文件、模板化的 ConfigMap。本地实例的配置由 TUI
            负责写入：在其配置界面上，目标的 <code>密码引用</code>{" "}
            一行可以输入新密码，或选用其他目标已经引用的密码，并自己写入两个表。在密码界面按{" "}
            <kbd>n</kbd> 可以先添加密码，之后再由目标引用。
          </p>
          <p>
            值也可以留空，<code>workstation = ""</code>
            ，作为尚未设置的密码的占位符：在粘贴真实的值之前，目标使用空密码应答；名称全是占位符的本地实例配置不需要{" "}
            <code>[master]</code> 或主密码。
          </p>
          <p>
            独立网关的网页登录也保存在同一个 <code>[master]</code>{" "}
            之下，但由于网关只需要校验它，保存的是 bcrypt 哈希，与 htpasswd
            文件相同：<code>[server].site_username</code> 指定唯一的用户，
            <code>[server].site_passwd_hash</code> 保存{" "}
            <code>password hash</code>{" "}
            输出的加密哈希。没有主密码，持有配置的人拿不到哈希来验证猜测的密码；即使有主密码，每次猜测仍要付出
            bcrypt 的代价。因此独立网关的配置总是需要主密码。
          </p>
          <p>
            网关也可以把登录交给它前面的代理，由代理让你登录（见
            <a href="#proxy-login">把登录交给代理</a>）。
          </p>
          <h3>主密码</h3>
          <p>
            <code>[passwords]</code> 中的每个值和网页登录的哈希都用 AES-256-GCM
            加密，密钥由你的<strong>主密码</strong>和配置自己的 salt
            派生。独立网关从 <code>[server].master_password_file</code>{" "}
            指定的文件读取主密码：可以是容器的 secret、systemd 的
            credential，或只有网关账户能读的文件。该文件只包含主密码；末尾的换行会被忽略。
            <code>password master create</code>{" "}
            写入该文件，只有其用户能读取；文件已存在时拒绝替换，除非给出{" "}
            <code>--force</code>，替换后用旧主密码加密的每个值都无法再打开；
            <code>password master show</code> 为尚无 <code>[master]</code>{" "}
            的配置输出已有主密码下的 <code>[master]</code> 块。TUI
            把自己的主密码保存在钥匙串中（macOS 钥匙串、Windows 凭据管理器，或
            Linux 桌面的 Secret Service：GNOME Keyring、KWallet），在 TUI
            启动时读取一次，没有时在那时生成，因此你从不需要输入。除 TUI
            外没有任何东西读取钥匙串。
          </p>
          <p>
            <code>zdesk check-config</code>{" "}
            不读取主密码，因此主密码文件缺失或内容错误时，配置仍会通过检查。网关在启动时才会发现：它在开始监听之前退出，并说明原因。部署配置的脚本或
            playbook 应在最后等待网关的端口打开，端口没有打开就视为失败。
          </p>
          <Table
            head={["启动方式", "主密码来源"]}
            rows={[
              [
                <code>zdesk serve</code>,
                <>
                  <code>[server].master_password_file</code>
                  ；网页登录的密码总是加密的，因此未设置它时拒绝启动，从不询问
                </>,
              ],
              [
                <code>zdesk tui</code>,
                "钥匙串，在 TUI 启动时读取；没有时生成并保存在那里；钥匙串无响应时拒绝启动，从不询问",
              ],
              [
                <code>zdesk password</code>,
                <>
                  <code>[server].master_password_file</code>，否则询问；
                  <code>password master create</code> 询问两次并写入该文件
                </>,
              ],
            ]}
          />
          <p>
            本地实例没有 <code>[server]</code> 块，因此其主密码总是来自钥匙串。
          </p>
          <p>
            主密码错误会在启动时报告。更换主密码意味着在新的{" "}
            <code>[master]</code> 下重新设置每个密码。
          </p>
        </>
      ),
    },
    {
      id: "windows",
      title: (
        <>
          Windows（<code>rdp</code>）
        </>
      ),
      body: (
        <>
          <pre>
            <code>{`[[targets]]
name = "workstation"
protocol = "rdp"
host = "192.0.2.10"
username = "Administrator"
password_ref = "workstation"`}</code>
          </pre>
          <p>
            RDP 客户端是网关自己实现的，针对 Windows 10 和 11 通过 NLA
            的远程桌面测试过。它传输桌面、指针、键盘、鼠标、调整尺寸、剪贴板、声音，以及浏览器的摄像头和麦克风。不传输触摸。Windows
            家庭版无法连接：它不能作为远程桌面主机。
          </p>
          <Still
            name="windows-retina"
            caption="Windows 自带的远程桌面，以 Mac 的 Retina 密度显示：主机上的 Chrome 报告设备像素比为 2。"
          />
          <ul>
            <li>
              主机通过图形管道（MS-RDPEGFX）绘制，每个会话都把它直通给浏览器合成。这几乎把画面的全部工作都从网关上拿走了。它需要
              WebGL 2 和跨源隔离（cross-origin
              isolated）的页面，丢掉网关两个隔离响应头的代理会破坏这一点。主机如何绘制管道，
              <em>高质量</em>、<em>H.264 全屏</em>（beta）或 <em>H.264 区域</em>
              （alpha），在选择器中选择。<em>H.264 全屏</em>{" "}
              作为视频播放，不经过合成，因此只需要浏览器能解码
              H.264：无法合成的浏览器会以这种方式启动该目标，其他选项显示为灰色；两者都做不到的浏览器则不能启动它。页面无法合成管道时（WebGL
              上下文丢失也是原因之一），会说明这一点，并建议改用占用内存更少的{" "}
              <em>H.264 全屏</em>。
            </li>
            <li>
              <code>egfx = false</code> 让主机改用位图更新绘制，由网关以无损 PNG
              图块发送：适用于无法合成管道的浏览器，且需要带宽充裕的链路，因为这些图块不适合低带宽链路、移动设备或高速运动画面。这时桌面保持固定尺寸：没有管道时，Windows
              通过重建共享来调整尺寸，而本网关不接受这种方式。
            </li>
          </ul>

          <h3 id="two-displays">
            两个显示器 <Tag kind="beta">beta</Tag>
          </h3>
          <p>
            <code>virtual_displays = 2</code>{" "}
            请求主机提供两个显示器，每个都是会话的尺寸。第二个相对第一个的位置在选择器中该目标下的{" "}
            <strong>第二个显示器</strong>{" "}
            选择：右侧、左侧、上方或下方，与客户端自己的第二个显示器的位置对应。
          </p>
          <TwoDisplays
            first={
              <>
                <strong>显示器 1</strong> 留在会话页面上
              </>
            }
            second={
              <>
                <strong>显示器 2</strong> 在新标签页中打开{" "}
                <code>/display/2</code>
              </>
            }
            drag="在两个标签页之间拖过边缘的窗口会出现在另一个显示器上。"
          />
          <p>
            会话从浮动菜单显示器选择器中的 <em>所有显示器</em>{" "}
            开始，它在此处保留第一个显示器，并链接到第二个，即菜单“显示器”按钮下的{" "}
            <strong>打开 显示器 2 ↗</strong>：它在同一浏览器的新标签页中打开{" "}
            <code>/display/2</code>
            ，只显示该显示器，有自己的指针和键盘；再次点击会把那个标签页切到前台。选择器中的{" "}
            <code>显示器 1</code> 和 <code>显示器 2</code>{" "}
            在本页面单独显示一个显示器。在两个标签页之间拖过边缘的窗口会出现在另一个显示器上，指针也一样，无论它们的窗口如何摆放。当每个标签页都在各自的显示器上全屏时，边缘相接，窗口会出现在拖到的位置；两幅画面之间隔着什么，窗口就差出多少。
          </p>
          <p>
            选择 <em>所有显示器</em> 时，显示器选择器和菜单的{" "}
            <strong>信息</strong>{" "}
            也提供同样的链接。页面打开时就显示该显示器。在跟随窗口的会话中，那个标签页的窗口决定显示器
            2
            的尺寸。它需要持有会话的浏览器的登录，并且一次只在一个标签页中显示：另一个标签页正在显示它时，新打开的标签页会提示它正在使用，并在
            <strong>接管</strong>
            之前询问，就像浏览器接管会话前会询问一样；被接管的标签页会说明这一点并提供{" "}
            <strong>收回</strong>。那个标签页菜单中的 <strong>断开连接</strong>{" "}
            会断开它，单独选择一个显示器会关闭它。在它没有被显示时打开，会提示不可用。启用管道时，持有会话的浏览器只合成两个显示器一次并显示其中一个；第二个显示器的标签页从同一画面绘制，因此没有任何东西被解码两次。在{" "}
            <em>H.264 全屏</em>{" "}
            下，每个显示器都是各自的视频流，由其标签页自行解码。已在一台 Windows
            11
            主机上检验，其中两个显示器的直通只通过无头浏览器的套接字检验过，尚未用肉眼检查。
          </p>
          <p>
            会话属于启动它的标签页。那个标签页关闭或断开连接时，网关会为它保留会话一分钟；在{" "}
            <em>H.264 全屏</em> 下，以及在 Mac 或 wlshare
            上，第二个显示器的标签页在此期间继续显示其显示器并接受输入，同时显示一条通知，说明除非那个标签页恢复，否则会话将会结束。启用管道时，画面由那个标签页合成，因此第二个显示器的标签页会提示其显示器不可用，并提供{" "}
            <strong>重试</strong>，供会话恢复后使用。
          </p>
          <p>
            第二个显示器的标签页有自己的菜单，位于一个显示该显示器编号 2
            的按钮后面，而会话页面上这个按钮显示 1 而不是
            ☰。菜单里只有该标签页自己的内容：<strong>沉浸式全屏</strong>
            、该显示器的尺寸和密度，以及 <strong>断开连接</strong>
            ；其他所有内容都留在会话页面的菜单中。
          </p>
          <p>
            第二个显示器的标签页适用于有两个物理显示器的客户端，每个显示器显示一个。只有一个显示器的客户端不打开该标签页，在此处像只有一个显示器时那样使用第一个，或者选择一个显示器。手机或平板上不支持该标签页，尽管那里没有任何东西阻止你打开它。
          </p>

          <h3 id="a-lossless-picture">无损画面</h3>
          <p>
            默认情况下，Windows 主机以有损方式绘制大部分桌面，使用 RemoteFX
            Progressive 和 ClearCodec 的
            NSCodec，会让文字和颜色略微模糊。这由主机自己的策略决定，zDesk
            中没有任何设置能覆盖它。要让它无损绘制每个像素：
          </p>
          <ol className="steps">
            <li>
              <p>
                在主机上打开本地组策略编辑器（<code>gpedit.msc</code>
                ），进入“计算机配置 &gt; 管理模板 &gt; Windows 组件 &gt;
                远程桌面服务 &gt; 远程桌面会话主机 &gt; 远程会话环境”（Computer
                Configuration &gt; Administrative Templates &gt; Windows
                Components &gt; Remote Desktop Services &gt; Remote Desktop
                Session Host &gt; Remote Session Environment）。启用{" "}
                <em>配置 RemoteFX 自适应图形的图像质量</em>（
                <em>Configure image quality for RemoteFX Adaptive Graphics</em>
                ），并设为 <strong>无损</strong>（<strong>Lossless</strong>
                ）。没有组策略编辑器的 Windows
                版本可以在提升权限的命令提示符中通过注册表进行同样的设置：
              </p>
              <pre>
                <code>{`reg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows NT\\Terminal Services" /v ImageQuality /t REG_DWORD /d 1 /f`}</code>
              </pre>
              <p>如果域的组策略设置了该项，则以域的组策略为准。</p>
            </li>
            <li>
              <p>
                运行 <code>gpupdate /force</code>
                ，然后启动新会话：已经在运行的会话保持它启动时的质量。
              </p>
            </li>
            <li>
              <p>
                在选择器中，把 <strong>图形</strong> 保持为 <em>高质量</em>
                。这样主机只使用无损的编码，即 planar
                和未压缩的矩形，并原样传给浏览器。
              </p>
            </li>
            <li>
              <p>
                在会话中打开菜单的 <strong>信息</strong>：<em>主机画面</em>{" "}
                一行显示 <em>无损（Planar）</em> 或类似内容。<em>有损（…）</em>{" "}
                则列出主机改用的编码，说明策略还没有作用到该会话。
              </p>
            </li>
          </ol>
          <p>
            无损的代价很高，因为主机也会无损绘制运动的内容：仅打开时的桌面就约
            7.6 MB，窗口中的视频约每秒 19
            MB，这还是主机自身压缩之前的数字；该压缩随数据一起到达浏览器，可让
            planar
            绘制减少约三分之一，滚动减少约一半。这适合局域网。这样的主机在
            Lossless 下不绘制 H.264，所以以 <em>H.264 全屏</em> 或{" "}
            <em>H.264 区域</em> 启动的会话会在其第一帧结束，并提示改用 High
            quality 启动。测量数据见{" "}
            <a href={repo("docs/rdp-client.md#lossless-by-the-hosts-policy")}>
              Lossless, by the host's policy
            </a>
            。
          </p>
          <h3 id="full-chroma">H.264 全色度</h3>
          <p>
            H.264
            会把画面的色彩细节减半，每四个像素只保留一个色度采样（4:2:0），除非
            Windows 主机在 GPU
            上编码：这时它会为静止的部分发送其余的色度，由页面在那里把两者还原为
            4:4:4，让彩色文字和细的彩色线条保留更多色彩。移动的部分在停下之前保持
            4:2:0，视频则在整个播放期间都是如此。它仍然是 H.264：比{" "}
            <em>高质量</em>{" "}
            更柔和，也有自己的压缩伪影。除非策略另有规定，主机都以软件编码
            H.264，而没有自己 GPU 的虚拟机无法使用硬件编码。要让带 GPU
            的主机使用它：
          </p>
          <ol className="steps">
            <li>
              <p>
                在本地组策略编辑器中与上文相同的位置，启用{" "}
                <em>为远程桌面连接配置 H.264/AVC 硬件编码</em>（
                <em>
                  Configure H.264/AVC hardware encoding for Remote Desktop
                  Connections
                </em>
                ）。也可以在提升权限的命令提示符中运行：
              </p>
              <pre>
                <code>{`reg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows NT\\Terminal Services" /v AVCHardwareEncodePreferred /t REG_DWORD /d 1 /f`}</code>
              </pre>
              <p>
                <em>H.264 全屏</em> 只需要这一项。
              </p>
            </li>
            <li>
              <p>
                如果也要用于 <em>H.264 区域</em>，请在同一位置启用{" "}
                <em>为远程桌面连接优先使用 H.264/AVC 444 图形模式</em>（
                <em>
                  Prioritize H.264/AVC 444 graphics mode for Remote Desktop
                  Connections
                </em>
                ），或运行：
              </p>
              <pre>
                <code>{`reg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows NT\\Terminal Services" /v AVC444ModePreferred /t REG_DWORD /d 1 /f`}</code>
              </pre>
              <p>
                没有它，按区域的会话完全不绘制 H.264；有了它，会以 H.264
                绘制整个桌面，包括静止的部分。
              </p>
            </li>
            <li>
              <p>
                重启远程桌面服务（这会结束已连接的会话）：在提升权限的
                PowerShell 中运行{" "}
                <code>Restart-Service TermService -Force</code>
                ，或重启主机。
              </p>
            </li>
            <li>
              <p>
                检查方法：以 <em>H.264 全屏</em> 启动一个会话，打开菜单的{" "}
                <strong>信息</strong>：主机送来第一份色度后，
                <em>主机画面</em> 一行显示 <em>H.264 为 4:4:4</em>；在此之前，
                以及主机用软件编码时，显示 <em>H.264 为 4:2:0</em>。在主机上，
                事件查看器的“应用程序和服务日志 &gt; Microsoft &gt; Windows &gt;
                RemoteDesktopServices-RdpCoreTS &gt; Operational”中，事件 170
                会列出正在使用的硬件编码器。
              </p>
            </li>
          </ol>
          <p>
            这两项设置都属于主机，作用于它的每个远程桌面客户端。已在带 Intel UHD
            Graphics 630 的 Windows 11
            上测试。页面会把每个画面从浏览器的视频解码器中复制出来再还原，
            只有这类主机的会话才需要付出这个代价；无法还原的浏览器以 4:2:0
            显示。见{" "}
            <a href={repo("docs/rdp-client.md#444-and-the-hosts-policy")}>
              4:4:4 and the host's policy
            </a>
            。
          </p>
          <p>
            其他 RDP 服务器，比如较旧的 Windows 或
            xrdp，可能碰巧能用，但未经测试。见{" "}
            <a href={repo("docs/rdp-client.md")}>The RDP client</a>。
          </p>
        </>
      ),
    },
    {
      id: "macs",
      title: (
        <>
          Mac（<code>vnc</code> 加 Apple 子类型）
        </>
      ),
      body: (
        <>
          <pre>
            <code>{`[[targets]]
name = "mac"
protocol = "vnc"
subtype = "ard"   # 或 "ard-high-performance"
host = "192.0.2.11"
username = "andrew"
password_ref = "mac"`}</code>
          </pre>
          <p>
            Mac 不需要安装额外的软件。为目标提供 Mac <em>账户</em>
            的用户名和密码，而不是屏幕共享密码：这样会选择 Apple Remote Desktop
            认证，连接会进入该用户自己的屏幕，而不是登录窗口。Mac
            必须在远程管理（Remote
            Management）的按用户访问列表中授予该账户观察（Observe）和控制（Control）权限；默认的“所有用户”设置会拒绝连接，报出的错误与凭据错误相同。见{" "}
            <a href={repo("docs/apple-vnc-889.md#remote-management-access")}>
              Remote Management access
            </a>
            。
          </p>
          <Compare
            level={3}
            items={[
              {
                title: "标准模式",
                sub: <code>subtype = "ard"</code>,
                rows: [
                  ["显示器", "Mac 的物理显示器，一次一个或合并显示"],
                  ["跟随窗口", <Mark value="no">否</Mark>],
                  ["声音", <Mark value="no">无；Mac 继续播放</Mark>],
                  ["画面", "Apple 的 Adaptive 直通，或网关的图块"],
                ],
              },
              {
                title: "虚拟显示器上的标准模式",
                tag: <Tag kind="unofficial">非官方</Tag>,
                sub: (
                  <>
                    <code>subtype = "ard"</code>，
                    <code>virtual_display = true</code>
                  </>
                ),
                rows: [
                  ["显示器", "一个虚拟显示器，期间物理显示器被停用"],
                  ["跟随窗口", <Mark value="yes">是</Mark>],
                  ["声音", <Mark value="no">无</Mark>],
                  [
                    "画面",
                    <>
                      同 <code>ard</code>
                    </>,
                  ],
                ],
              },
              {
                title: "高性能模式",
                sub: <code>subtype = "ard-high-performance"</code>,
                rows: [
                  [
                    "显示器",
                    "一个虚拟显示器，最大 3840×2160 后备像素，或两个（beta）",
                  ],
                  ["跟随窗口", <Mark value="yes">是</Mark>],
                  ["声音", <Mark value="yes">始终有，AAC-ELD</Mark>],
                  ["画面", "HEVC，或 H.264（beta），直通"],
                ],
              },
            ]}
          />
          <h3>标准模式</h3>
          <p>
            <strong>
              <code>subtype = "ard"</code>
            </strong>{" "}
            是屏幕共享的标准模式：Mac
            的物理显示器，一次一个或全部，按其自身密度显示。一次一个屏幕或合并显示（alpha）的会话都以选择器中的
            Apple 的 Adaptive（默认）启动，它直通 Mac 自己的 Adaptive
            画面供页面解码；或以 Full 质量，无损（beta）启动，即网关对 Mac Full
            质量编码的无损图块。它不支持调整尺寸和声音；Mac
            继续在自己的输出设备上播放。
          </p>
          <p>
            <strong>
              在标准模式下，连接了多个显示器的 Mac 最好设置{" "}
              <code>virtual_display = true</code>
            </strong>
            （见下文）。会话只有一个虚拟显示器，取代 Mac
            的所有显示器，期间这些显示器被停用；这个显示器的尺寸会随浏览器窗口调整，因此整个桌面始终能放进窗口，无需滚动，而
            Mac
            的物理显示器从不调整尺寸。它始终只有一个；两个虚拟显示器只有高性能模式才提供。合并显示同时显示所有屏幕，按
            100%
            显示，因此只适合两个并排、能放进一个浏览器窗口的小显示器，再大就得不停地滚动。它没有画面上限：每个屏幕都完整显示，无论有多少个、加起来多大，都按浏览器密度对应的像素显示，因此
            1x 浏览器上的 2x 屏幕仍会被缩小，由页面或网关完成（见上文）。
          </p>
          <p>所有 Apple 子类型都传输 Mac 原生的粘贴板。</p>

          <h3>高性能模式</h3>
          <p>
            <strong>
              <code>subtype = "ard-high-performance"</code>
            </strong>{" "}
            是 Apple 查看器中的高性能模式。Apple 只在搭载 Apple 芯片、运行 macOS
            Sonoma 14 或更高版本的 Mac 上提供该模式；真实的 Intel Mac
            已过时，未经检验。Mac
            会停用其物理显示器，把所有窗口放到一个由会话决定尺寸的虚拟显示器上，最大
            3840×2160 后备像素。画面和声音通过 Mac 的媒体流传输，即通过 SRTP 的
            HEVC 和 AAC-ELD：
          </p>
          <ul>
            <li>
              <Tag kind="beta">beta</Tag> <code>virtual_displays = 2</code> 请求
              Mac 提供两个虚拟显示器，即 Apple 查看器的“2 Virtual
              Displays”，第二个在第一个右侧：位置由 Mac
              决定，因此选择器不提供其他方向。要放到其他方向，请在会话打开期间到
              Mac 的“系统设置 → 显示器 →
              排列”中调整：把第二个显示器拖到第一个的左侧、上方或下方。会话会随之变化：每个标签页保持自己的显示器，指针穿过它们现在共享的那条边；Mac
              可能会为下一次会话保留这一排列，没有保留时它又回到右侧。会话从显示器选择器的{" "}
              <em>所有显示器</em>{" "}
              开始，它在此处保留第一个显示器，并链接到第二个：菜单“显示器”按钮下的{" "}
              <strong>打开 显示器 2 ↗</strong> 会在同一浏览器的新标签页中打开{" "}
              <code>/display/2</code> 显示第二个，与 RDP
              目标一样，选择器也可以单独显示其中任一个；在跟随窗口的会话中，那个标签页的窗口决定第二个显示器的尺寸。Mac
              为每个显示器发送一路流，第二路发到 UDP 端口
              5902，网关只直通正在显示的显示器。与 RDP
              一样，在两个标签页之间拖过边缘的窗口会出现在另一个显示器上；不建议在只有一个物理显示器的客户端上使用第二个显示器的标签页，手机或平板上也不支持。
            </li>
          </ul>
          <Clip
            name="mac-two-displays"
            caption="高性能模式 Mac 的两个虚拟显示器显示在 Windows 上的两个 Chrome 标签页中，一个窗口从第一个显示器的标签页拖到第二个，再拖回来。"
          />
          <ul>
            <li>
              Mac 向网关的 UDP 端口 5900 和 5901 发送数据，有第二个显示器时还有
              5902，因此两者之间的防火墙或 NAT 必须放行。
            </li>
            <li>
              <Tag kind="qa">仅限 QA</Tag> 无法放行时，例如虚拟 Mac
              位于其宿主机的 NAT 之后，可以设置 <code>relay = "host:port"</code>
              ，通过在同时能访问两者的机器上运行的{" "}
              <a href={repo("crates/zdesk-relay/README.md")}>
                <code>zdesk-relay</code>
              </a>{" "}
              访问 Mac，此时 <code>host</code> 是中继所看到的 Mac
              地址。网关只需向外连接中继的一个 TCP
              端口，媒体流也经由它传输。中继目前没有身份验证。
            </li>
            <li>
              Linux 网关的 <code>net.core.rmem_max</code> 至少要
              4194304，供画面的套接字使用，低于该值时日志会发出警告：默认的
              212992 在 Retina 尺寸下会丢失关键帧。
            </li>
            <li>
              网关不解码 Mac 的任何一路流：画面以选择器中选择的 HEVC 或 H.264
              直通。
            </li>
            <li>
              H.264 直通不需要在页面中添加任何东西：网关请求 Mac 用 H.264 代替
              HEVC，浏览器用自己的解码器解码，而能解码 H.264 的浏览器比能解码
              HEVC 的多。因此默认构建无需软件解码器，就能为任何具备{" "}
              <code>VideoDecoder</code> 的浏览器（包括
              Firefox）提供该目标；选择器也只在这些浏览器中提供 H.264，没有{" "}
              <code>VideoDecoder</code>{" "}
              时会置灰。选择器不询问解码器本身：解码器不接受 Mac 的 H.264
              的浏览器会在会话中通过解码器的错误说明。
            </li>
            <li>
              HEVC 直通只有在页面的启动探测找到解码路径时才发送
              HEVC。支持情况取决于浏览器、平台和
              GPU，因此以选择器为准。网关还可以提供{" "}
              <a href={repo("zdesk.example.toml")}>
                <code>zdesk.example.toml</code>
              </a>{" "}
              中描述的可选软件画面解码器。
            </li>
            <li>
              Mac 的 HEVC 是
              4:4:4，每个像素都有一个色度采样，彩色文字因此保持清晰。Safari
              可能只以 4:2:0 显示它，即每四个像素一个色度采样：Mac 和 iPhone
              上的 Safari 27.2 都是如此，之后的版本可能不再这样。桌面电脑上的
              Chrome 和 Edge 在能解码这路 HEVC 时会保留完整的色彩。这只涉及
              HEVC：Mac 的 H.264 在任何浏览器中都是 4:2:0。
            </li>
            <li>
              Mac 推流时会把自己的扬声器静音，因此会话始终传输 AAC-ELD
              声音。页面会单独探测它；如果无法解码声音，会话会在没有音频的情况下继续，并在菜单中说明原因。
            </li>
          </ul>

          <h3>
            虚拟显示器上的标准模式 <Tag kind="unofficial">非官方</Tag>
          </h3>
          <p>
            在 <code>ard</code> 目标上设置 <code>virtual_display = true</code>
            ，会在这样的虚拟显示器上以标准模式打开，支持调整尺寸，但没有媒体流和声音，期间物理显示器被停用。这是访问连接了多个显示器的
            Mac
            的推荐方式：它的一个虚拟显示器取代所有显示器，而超过两个小屏幕时，合并显示在浏览器中并不实用。Apple
            的查看器从不提供这种组合；只在 macOS 26 上测试过。
          </p>
          <p className="note">
            Apple
            没有公开这一协议的任何文档。两种模式都是逆向工程得来的，只在测量过的
            Mac 上保证正确，macOS 的更新随时可能改变其中任何部分。见{" "}
            <a href={repo("docs/apple-vnc-889.md")}>
              Apple RFB 003.889, as measured
            </a>
            。
          </p>
        </>
      ),
    },
    {
      id: "wlshare",
      title: (
        <>
          wlshare（<code>vnc</code>，<code>subtype = "wlshare"</code>）
        </>
      ),
      body: (
        <>
          <pre>
            <code>{`[[targets]]
name = "wayland"
protocol = "vnc"
subtype = "wlshare"
host = "192.0.2.12"
username = "me"
password_ref = "wayland"`}</code>
          </pre>
          <p>
            <a href={pagePath("zh-CN", "wlshare")}>wlshare</a> 是本项目自己的
            VNC 服务器，面向基于 wlroots 的 Wayland 桌面。这个子类型让网关列出
            wlshare 的私有 RFB 扩展：它对整个桌面的 H.264
            流，原样直通并按浏览器的链路调节节奏；像素密度；输出列表；声音；以及在勾选后启动的会话中，作为桌面上
            PipeWire
            设备的浏览器摄像头和麦克风。不设置子类型时，同一服务器按任何 VNC
            服务器的方式读取。wlshare
            本身的设置，从安装到开机即启动的无头桌面，见{" "}
            <a href={pagePath("zh-CN", "wlshare-guide")}>wlshare 指南</a>。
          </p>
          <Still
            name="wlshare-retina"
            caption={
              <>
                Sway 上的 wlshare，以 Mac 的 Retina 密度显示：
                <code>wlr-randr</code> 报告其无头输出的缩放为
                2，浏览器进入沉浸式全屏后，尺寸从 3456×1802 变为 3456×2168。
              </>
            }
          />
          <h3>画面</h3>
          <p>
            选择器的“画面”组有四种画面，分为两类：<em>自适应</em>{" "}
            按链路调整，从不无损；<em>无损（需要高带宽）</em>{" "}
            不建议在手机或平板上使用：静止后无损的画面建议使用 Wi-Fi
            或更好的链路，全程无损的画面建议使用有线连接。四种都是直通的，因此没有标签注明这一点，也没有配置键能调整其中任何一种：wlshare
            对每一种都只有一种编码方式。
          </p>
          <Compare
            items={[
              {
                title: "视频",
                sub: "属于自适应，默认。wlshare 对整个桌面编码的 H.264，4:2:0，质量由 wlshare 决定。",
                rows: [
                  [
                    "较慢的链路上",
                    "画面先变粗糙，然后帧变少；桌面静止后再变精细",
                  ],
                  ["主机处理器", "占用较少；主机有硬件编码器时由硬件编码"],
                  ["文字", "可能不够清晰"],
                  ["无损", <Mark value="no">从不</Mark>],
                ],
              },
              {
                title: "视频 4:4:4",
                tag: <Tag kind="alpha">alpha</Tag>,
                sub: "属于自适应：每个像素都有一个色度采样的视频，编码为三路 H.264 流，画面的每个平面各一路，或由 Mac 上的编码代理编码为一路 HEVC 流。",
                rows: [
                  [
                    "较慢的链路上",
                    "画面先变粗糙，然后帧变少；桌面静止后再变精细",
                  ],
                  [
                    "主机处理器",
                    "与视频一样，主机有硬件编码器时由它编码，否则用 libx264",
                  ],
                  ["文字", "比视频清晰"],
                  ["无损", <Mark value="no">从不</Mark>],
                ],
              },
              {
                title: "逐渐无损",
                sub: "属于无损，建议使用 Wi-Fi 或更好的链路：静止的部分为无损的 WebP，每个运动区域有自己的一路视频流。",
                rows: [
                  [
                    "链路",
                    "需要充裕的带宽：视频数倍的字节数，大面积运动时达每秒数十 Mbit",
                  ],
                  ["运动区域", "主机硬件编码器或 libx264 编码的 H.264"],
                  ["文字", "静止后无损"],
                  ["无损", <Mark value="yes">区域停下后</Mark>],
                ],
              },
              {
                title: "完全无损",
                tag: <Tag kind="experimental">实验性</Tag>,
                sub: "属于无损，建议使用有线连接：每个图块无论静止还是运动都无损，就像 Windows 主机在其 Lossless 策略下通过 RDP 绘制的那样。",
                rows: [
                  [
                    "链路",
                    "局域网：静止的桌面约为 PNG 字节数的九分之一或更少，播放视频时达每秒数百 Mbit",
                  ],
                  ["主机处理器", "有内容运动时比逐渐无损占用更多，由软件编码"],
                  ["文字", "无损"],
                  ["无损", <Mark value="yes">始终</Mark>],
                ],
              },
            ]}
          />
          <p>
            <em>视频 4:4:4</em> 是每个像素保留一个色度采样的视频：H.264 的 4:2:0
            每四个像素才保留一个，因此彩色文字保持清晰。它用的是视频本身的编码：画面的三个平面各是一路
            H.264 流，页面用各自的解码器解码，再在 GPU
            上拼合。它的编码方式与视频相同：主机有硬件 H.264
            编码器时由它编码，否则用
            libx264；不带颜色的变化，例如白底黑字，只需其中一路流。无论用哪种编码器，它占用的处理器约为视频的两倍半，字节数约少十分之一，画面更精细；整个
            2880x1800
            屏幕都在动时，它的帧率低于视频。视频由编码代理编码的主机，三个平面也由代理编码，在虚拟机与其宿主机之间的链路上帧率与视频相同。在视频被置灰的地方，以及浏览器没有
            WebGL 2 时，它会被置灰。它需要 zDesk 0.0.538 和 wlshare
            0.0.145，或更新的版本。
          </p>
          <p>
            该代理运行在搭载 Apple 芯片的 Mac 上时，它改用 Mac 的硬件把{" "}
            <em>视频 4:4:4</em> 编码为 HEVC：整个画面一路流，采用页面自带 HEVC
            解码器所接受的形式，发给能解码 4:4:4 HEVC
            的浏览器，由浏览器自带的解码器或网关的软件解码器解码。桌面电脑上的
            Chrome、Edge 和 Firefox 都可以；Safari，以及 iPhone 或 iPad
            上的所有浏览器，收到的是三个平面，因为其解码器交回的 4:4:4 HEVC
            每四个像素共用一个颜色。设为 <code>prefer-software</code>{" "}
            的主机，或超过约 3560
            万像素的桌面，收到的也是三个平面。每一帧都标明自己是哪一种，因此页面能跟上代理的更换。它属于尽力而为，三个平面才是要在任何地方都能用的画面；它需要
            zDesk 0.0.540 和 wlshare 0.0.147，或更新的版本。
          </p>
          <p>
            <em>逐渐无损</em> 会在每个运动区域停下后再以无损重发。它的运动区域是
            wlshare 的 H.264，因此和 <em>视频</em>{" "}
            一样需要浏览器的解码器，在解码器不接受时会被置灰。
            <em>完全无损</em>{" "}
            无损发送每个变化的图块，较慢的链路上发送得更少，而不会更粗糙：静止的部分使用
            RDP 的 planar 编解码器，运动的部分在压缩之前先由相邻像素预测，就像
            JPEG-LS 的预测那样。页面自己解码这些图块，就像它合成 RDP
            主机的管道那样，因此 <em>完全无损</em>{" "}
            不需要视频解码器，在页面无法合成管道时会被置灰。
          </p>
          <h3>
            两个输出 <Tag kind="beta">beta</Tag>
          </h3>
          <p>
            恰好有两个输出（显示器或无头输出）的桌面会列出 <em>所有显示器</em>{" "}
            并从它开始：第一个留在此处，菜单“显示器”按钮下的{" "}
            <strong>打开 显示器 2 ↗</strong> 会在同一浏览器的新标签页中打开{" "}
            <code>/display/2</code> 显示第二个，有自己的指针和键盘，与有
            <a href="#two-displays">两个虚拟显示器</a>的 <code>rdp</code>{" "}
            目标一样，在两个标签页之间拖过边缘的窗口也同样会出现在另一个显示器上。
            <code>virtual_displays = 2</code> 请求 wlshare 提供两个，就像请求
            Windows 主机或 Mac 那样：在 sway 上，wlshare
            会让合成器创建第二个无头输出，以两个启动的会话在请求一个（默认）时保持一个；在其他合成器上，输出就是合成器已有的那些。
          </p>
          <h3>登录与版本</h3>
          <p>
            示例使用 wlshare 运行所用的账户，通过 RSA-AES 上的 PAM 校验。如果
            wlshare 改用其 <code>[password]</code> 表，请用{" "}
            <code>password_ref</code> 引用该密码，并省略 <code>username</code>
            ：RSA-AES 此时只发送密码。wlshare 不提供经典 VNC 认证，因此{" "}
            <code>vnc_password_ref</code> 对它不适用。
          </p>
          <p>
            网关和 wlshare 必须使用同一个版本的 wlshare 协议；
            <code>wlshare --version</code> 会给出某个 wlshare
            所使用的版本。连接到另一个版本的 wlshare
            时，会话会在连接时失败，并指明两个版本；把两者中较旧的那一个升级即可解决。不改动协议的
            wlshare 发布会保持其版本不变。
          </p>
          <p>
            见<a href={repo("docs/wlshare-density.md")}>密度</a>、
            <a href={repo("docs/wlshare-outputs.md")}>输出</a>、
            <a href={repo("docs/wlshare-audio.md")}>音频</a>、
            <a href={repo("docs/wlshare-camera.md")}>摄像头</a>和
            <a href={repo("docs/wlshare-microphone.md")}>麦克风</a>。
          </p>
        </>
      ),
    },
    {
      id: "other-vnc-servers",
      title: (
        <>
          其他 VNC 服务器（<code>vnc</code>）
        </>
      ),
      body: (
        <>
          <pre>
            <code>{`[[targets]]
name = "workstation-vnc"
protocol = "vnc"
host = "192.0.2.13"
vnc_password_ref = "workstation-vnc"`}</code>
          </pre>
          <p>
            普通目标用 <code>vnc_password_ref</code> 进行经典 VNC 认证，或用{" "}
            <code>username</code> 和 <code>password_ref</code> 进行 RSA-AES
            认证。仅要求密码的 RSA-AES 服务器使用 <code>password_ref</code>
            ，不设置 <code>username</code>。网关请求 ZRLE，所有现行的 VNC
            服务器都支持它，除此之外只读取 Raw；较老的标准编码、Tight
            以及其他厂商的或有损的编码都不在列表中，画面以无损 PNG
            图块发送，不适合低带宽链路、移动设备或高速运动画面。目标按服务器自身的尺寸、以
            1x 显示，不传输声音、摄像头或麦克风。标准 RFB 无法表明其像素是
            HiDPI；见{" "}
            <a href={repo("docs/standard-rfb-hidpi.md")}>
              HiDPI over standard RFB
            </a>
            。
          </p>
        </>
      ),
    },
    {
      id: "the-clipboard",
      title: "剪贴板",
      body: (
        <>
          <p>
            每个会话都会双向传递剪贴板中的文本，所有类型的目标都是如此；只要浏览器允许页面访问剪贴板，就会自动完成：
          </p>
          <ul>
            <li>
              <strong>从这台电脑到远程。</strong>
              在这里复制，然后点回会话页面：页面获得焦点时会读取此浏览器的剪贴板，并放到远程的剪贴板上，用远程自己的粘贴键即可粘贴。
            </li>
            <li>
              <strong>从远程到这台电脑。</strong>
              在远程复制：文本在复制时即传过来，放到此浏览器的剪贴板上，供下次在这里粘贴。
            </li>
          </ul>
          <p>
            使用两个显示器时，第二个显示器的标签页也会这样做，由两者中位于前面的那个完成。
          </p>
          <p>
            如果任一方向无法自动复制，可以用菜单中的<strong>剪贴板</strong>
            面板手动复制文本。
            <a href="https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API#security_considerations">
              浏览器的剪贴板访问规则
            </a>
            对两个方向的影响可能不同。
          </p>
          <ul>
            <li>
              <strong>Safari 和 Firefox。</strong>
              只有在你刚与页面交互后，这些浏览器才允许页面写入剪贴板。读取时，浏览器还可能要求你选择“粘贴”。仅仅切回会话或收到远程发来的文本，可能无法自动复制。在
              Safari
              中，在会话里用键盘在远程复制的内容通常仍会传过来，因为文本会在你按键后不久到达。
            </li>
            <li>
              <strong>Chrome、Edge 等 Chromium 浏览器。</strong>
              浏览器可能会询问是否允许读取剪贴板。如果拒绝，zDesk
              就无法自动将本地文本发送到远程，但从远程复制到本地可能仍然有效。你可以在网站设置中更改这项权限。
            </li>
          </ul>
          <p>在所有浏览器中，自动复制还受以下限制：</p>
          <ul>
            <li>
              <strong>页面没有焦点时。</strong>
              浏览器只允许最前面的页面访问剪贴板，因此你在其他窗口或标签页时远程所做的复制，不会放到这台电脑的剪贴板上，之后也不会。
            </li>
            <li>
              <strong>菜单或剪贴板面板打开时。</strong>
              此时两个方向都不传递，以免你从面板复制的内容被覆盖。
            </li>
            <li>
              <strong>再次复制同一段文本时。</strong>
              zDesk
              无法区分你重新复制了它上次在这台电脑剪贴板上看到的文本，还是这段文本只是仍留在那里，因此不会再次发送它：发送旧文本会覆盖远程当前的内容。远程剪贴板此后有了变化时，这一点就会有影响，例如浏览器拒绝把远程最近一次复制的内容放到这台电脑的剪贴板上之后，或从面板发送之后。这时请改从面板发送。反方向也一样：远程上没有到达这台电脑剪贴板的复制，再复制一次也不会到达，因为
              zDesk 会把它当作同一次复制。这时请改按面板中的
              <strong>复制</strong>。
            </li>
            <li>
              <strong>非文本内容，或超过 512 KiB 的文本。</strong>
              剪贴板只传递文本，更大的复制会被拒绝而不是截断；面板会说明它有多大。
            </li>
            <li>
              <strong>在没有声明剪贴板的普通 VNC 服务器上。</strong>
              面板会说明这一点：这样的服务器可能什么都不接收。
            </li>
          </ul>

          <h3 id="the-clipboard-panel">剪贴板面板</h3>
          <p>
            用会话页面右下角的 ☰ 打开菜单（除非你把它拖到了别处），按{" "}
            <strong>剪贴板</strong>
            。它在向远程询问剪贴板内容时显示 <em>正在获取…</em>
            ，然后打开面板：位于窗口右下角，在手机上则沿底部展开。面板关闭前，后面的桌面仅供查看；点击面板的
            ✕ 或点击桌面即可关闭。
          </p>
          <Mockup
            name="session-menu"
            locale="zh-CN"
            caption={
              <>
                菜单打开时 ☰ 变为 ✕，桌面变暗并仅供查看：
                <strong>剪贴板</strong> 打开面板。
              </>
            }
          />
          <MockupPair
            locale="zh-CN"
            items={[
              {
                name: "clipboard-fetched",
                caption: (
                  <>
                    从远程：卡片说明其剪贴板上的内容，<strong>复制</strong>{" "}
                    把它放到此浏览器的剪贴板上。
                  </>
                ),
              },
              {
                name: "clipboard-send",
                caption: (
                  <>
                    到远程：把文本粘贴到框中，然后按 <strong>发送</strong>。
                  </>
                ),
              },
            ]}
          />
          <p>从远程到这台电脑：</p>
          <ol className="steps">
            <li>
              <p>
                照常在远程复制，然后打开面板。面板显示 zDesk
                最近一次在远程看到的复制内容，但不显示文本本身：它的
                CRC32、以字节计的长度，以及 zDesk
                看到它的时间（无法确定时显示“未知”），可据此确认是你要的那次复制。
              </p>
            </li>
            <li>
              <p>
                按 <strong>复制</strong>。文本会放到此浏览器的剪贴板上，面板显示{" "}
                <em>剪贴板已复制</em>
                。若要先阅读，或只取其中一部分，点击卡片：文本会在框中打开，用这台电脑的复制键选中并复制。
              </p>
            </li>
            <li>
              <p>关闭面板，粘贴到需要的地方。</p>
            </li>
          </ol>
          <p>从这台电脑到远程：</p>
          <ol className="steps">
            <li>
              <p>
                在这台电脑上复制，然后打开面板。点击卡片，把它变成文本框；在框中点击会全选其中的内容，粘贴的内容会替换它。
              </p>
            </li>
            <li>
              <p>
                用这台电脑的粘贴键粘贴到框中（Ctrl+V，Mac 上为
                ⌘V；手机或平板上长按后选“粘贴”），或直接输入，然后按{" "}
                <strong>发送</strong>。面板会显示 <em>正在发送…</em>{" "}
                直到远程应答；远程接受了文本时显示 <em>剪贴板已发送到远程</em>。
              </p>
            </li>
            <li>
              <p>关闭面板，用远程自己的粘贴键在远程粘贴。</p>
            </li>
          </ol>
          <p>
            <strong>发送</strong> 会替换远程剪贴板上的内容。Windows 主机和
            wlshare 服务器会告知是否接受；没有接受时显示{" "}
            <em>远程没有接受剪贴板</em>。Mac 和普通 VNC
            服务器不会确认任何写入，因此在那里发送后显示{" "}
            <em>已发送。远程不会确认是否收到</em>；没有收到任何应答时显示{" "}
            <em>远程没有应答，可能没有收到剪贴板</em>
            。框下的计数以一次传输可携带的 524288 字节（512
            KiB）为上限。在没有声明剪贴板的普通 VNC
            服务器上，面板会说明这一点，在那里发送后显示{" "}
            <em>已发送，但此服务器可能会忽略</em>。不支持 Extended Clipboard
            扩展的普通 VNC 服务器只能传递 Latin-1
            字符，自动复制和面板都是如此：其他字符（包括中文）会被 zDesk 作为{" "}
            <code>?</code> 发送。如果浏览器拒绝了 <strong>复制</strong>，显示{" "}
            <em>此浏览器拒绝了复制</em>
            ，请点击卡片，改用复制键从框中复制文本。
          </p>
        </>
      ),
    },
    {
      id: "camera-and-microphone",
      title: "摄像头和麦克风",
      body: (
        <>
          <p>
            <strong>摄像头</strong> 和 <strong>麦克风</strong> 是{" "}
            <code>rdp</code> 或 <code>wlshare</code>{" "}
            目标在选择器中的勾选项，用于向远程提供本浏览器的摄像头和麦克风。两者都是{" "}
            <Tag kind="experimental">实验性</Tag>{" "}
            功能，勾选前保持关闭，并像其他所有选项一样按目标记住。勾选摄像头启动的会话在连接时就给远程一个摄像头，本浏览器的摄像头只在远程有程序使用它时才打开，其余时间指示灯不亮；“信息”卡片的“摄像头”一行会说明当前状态。麦克风也一样：会话连接时就接入，本浏览器的麦克风只在远程有程序录音时才打开，“信息”卡片的“麦克风”一行会说明。它们面向临时需要的场景，例如一次通话或录制，并以尽可能低的开销发送：浏览器的
            H.264 不经转码直通，以及低固定比特率的单声道语音 Opus。Apple
            目标和普通 <code>vnc</code> 目标都不提供这两项。
          </p>
          <Table
            head={["目标", "摄像头", "麦克风"]}
            rows={[
              [
                <code>rdp</code>,
                <Mark value="yes">会重定向摄像头的 Windows 主机</Mark>,
                <Mark value="yes">主机上有程序录音时才启动</Mark>,
              ],
              [
                <>
                  <code>vnc</code>，<code>wlshare</code>
                </>,
                <Mark value="yes">桌面上的 PipeWire 摄像头</Mark>,
                <Mark value="yes">普通的 PipeWire 音频源</Mark>,
              ],
              [
                <>
                  <code>vnc</code>，Apple 子类型
                </>,
                <Mark value="no" />,
                <Mark value="no" />,
              ],
              [<code>vnc</code>, <Mark value="no" />, <Mark value="no" />],
            ]}
          />
          <p>
            在 RDP 上，摄像头需要一台会重定向摄像头的 Windows 主机：工作站版本的
            Windows，或安装了远程桌面会话主机角色的 Windows Server。Windows
            主机只有在其上有程序录音时才会启动麦克风。
          </p>
          <p>
            在 wlshare 上，摄像头是桌面上的一个 PipeWire
            摄像头，桌面上的浏览器只能通过带有{" "}
            <code>xdg-desktop-portal-gtk</code> 的{" "}
            <code>xdg-desktop-portal</code> 访问它，wlshare
            的软件包推荐安装这两者；Chrome 还需要打开{" "}
            <code>chrome://flags/#enable-webrtc-pipewire-camera</code>
            。缺少它们时，请求摄像头的网页找不到任何摄像头。麦克风两者都不需要：它是一个普通的
            PipeWire 音频源。
          </p>
        </>
      ),
    },
    {
      id: "throughput",
      title: "吞吐量",
      body: (
        <>
          <p>
            配置中有 <code>[meter]</code> 表且设置了 <code>enabled = true</code>{" "}
            的网关，会记录每个浏览器与它之间传输的数据：写给浏览器和从浏览器读到的每个
            WebSocket
            数据帧，包括帧头，按浏览器当时选择的目标和套接字分别统计，套接字即会话、声音、摄像头和麦克风各自的连接。网关到目标的那一段不计入。网关每秒读取一次计数，每分钟向其状态目录中的
            SQLite 数据库写入一次，数据库默认为 <code>meter.sqlite3</code>，
            <code>database</code> 可另行指定；每个目标的每个套接字保留最新的{" "}
            <code>max_records</code>{" "}
            分钟，默认值对于整周都在传输的套接字来说就是一周。没有这个表就什么都不记录，页面也不提供吞吐量视图。
          </p>
          <pre>
            <code>{`[meter]
enabled = true`}</code>
          </pre>
          <p>
            选择器中目标下方的 <strong>吞吐量</strong>{" "}
            打开此视图，会话“信息”卡片上的 <strong>吞吐量</strong>{" "}
            也可以。两个数字块显示此刻发往浏览器和来自浏览器的速率，单位为比特每秒，下方是该范围的平均值和最繁忙的一秒。平均值不计没有数据传输的时间：不计每个空闲的秒；图由分钟绘制时，则不计每个空闲的点。从记录读回的范围中，最繁忙的一秒取图中最高的点与任一目标的任一套接字记录的最繁忙一秒中的较高者。再往下，每个方向各有一张该范围的图，各用自己的刻度，因为两者常常相差几个数量级；虚线是平均值。下拉框可以把数字块和图限定到某个目标或某个套接字，并选择范围：列表中的一项、从现在往回的自定义长度（
            <strong>自定义…</strong>），或开始和结束时间（
            <strong>时间段…</strong>
            ）。往回五分钟以内的范围随数据到来逐秒绘制。更长的范围，以及所有指定开始和结束时间的范围，都从记录中读回：一小时以内保留每一秒，超过
            600 个点时几秒合为一个平均点；超过一小时则由已记录的分钟绘制，
            <strong>全部保留的记录</strong> 也总是如此，无论已保留多少。
            <strong>暂停</strong> 会让图保持不动，直到按下 <strong>继续</strong>
            。
          </p>
          <Mockup
            name="throughput"
            locale="zh-CN"
            caption={
              <>
                会话“信息”卡片上的吞吐量，显示滚动浏览了四遍的最近一分钟：发往浏览器的画面以每秒数十兆比特的突发传输，浏览器发回的数据则在每秒数百千比特。
              </>
            }
          />
        </>
      ),
    },
    {
      id: "local-instances",
      title: "本地实例",
      body: (
        <>
          <p>
            原生安装包含一个终端控制面，可以在一台机器上运行多个网关，每个都有自己的配置和浏览器源（origin）：
          </p>
          <pre>
            <code>zdesk tui</code>
          </pre>
          <Flow
            stages={[
              {
                icon: ICON.browser,
                title: "你的浏览器",
                body: (
                  <p>
                    首页位于 <code>zdesk.localhost:52380</code>，每个实例位于{" "}
                    <code>{"<instance>.zdesk.localhost:52380"}</code>
                  </p>
                ),
              },
              {
                icon: ICON.terminal,
                title: (
                  <>
                    <code>zdesk tui</code>
                  </>
                ),
                body: (
                  <p>
                    在回环地址上占用端口，用 PIN 让浏览器登录，并代理每个子域名
                  </p>
                ),
              },
              {
                icon: ICON.gateway,
                title: "实例",
                body: (
                  <p>每个实例一个网关，有自己的配置，在 TUI 中启动和停止</p>
                ),
              },
            ]}
            hops={["仅限回环地址", "各自私有的 Unix 套接字或命名管道"]}
          />
          <p>
            它只监听回环地址，默认端口为 52380，<code>--port</code> 或{" "}
            <code>ZDESK_TUI_PORT</code>{" "}
            可以更改；端口已被其他程序占用时拒绝启动。打开{" "}
            <a href="http://zdesk.localhost:52380">
              http://zdesk.localhost:52380
            </a>
            ；每个运行中的实例位于{" "}
            <code>{"http://<instance>.zdesk.localhost:52380"}</code>
            。它只响应这些名称，且只在自己的端口上响应。该端口上的{" "}
            <code>localhost</code>、<code>127.0.0.1</code> 和 <code>[::1]</code>{" "}
            会被重定向到 <code>zdesk.localhost</code>
            。其他主机名或端口一律拒绝，因此以其他主机名或端口到达的隧道或端口转发进不了
            TUI；但以该端口上的 <code>zdesk.localhost</code>{" "}
            到达、或把主机名改写成它的隧道或转发，仍然可以进入。
          </p>
          <h3>首次运行</h3>
          <ol className="steps">
            <li>
              <p>
                运行 <code>zdesk tui</code>
                。首次启动会先询问语言，然后显示实例列表，此时列表为空，上方是登录用的
                PIN。
              </p>
            </li>
            <li>
              <p>
                按 <kbd>n</kbd>，输入名称，例如 <code>work</code>，再按{" "}
                <kbd>Enter</kbd>。新实例的配置界面随即打开，并已选中
                <em>+ 添加目标</em>。
              </p>
            </li>
            <li>
              <p>
                按 <kbd>Enter</kbd>，选择目标的类型，例如“Windows
                远程桌面”。在表单中，光标所在的一行可以直接输入，
                <kbd>Enter</kbd> 保留这一行并移到下一行，<kbd>↓</kbd>{" "}
                也一样。标有<em>必填</em>
                的行都要填写。密码从<em>密码引用</em>
                一行输入，需输入两次，并加密保存。
              </p>
            </li>
            <li>
              <p>
                在最后一行<em>检查并保存</em>上按 <kbd>Enter</kbd>
                ，查看将写入配置的各行，再按一次 <kbd>Enter</kbd>{" "}
                保存；在任何一行按 <kbd>Ctrl+S</kbd> 也一样。按 <kbd>n</kbd>{" "}
                可继续添加目标，按 <kbd>Esc</kbd> 返回列表。
              </p>
            </li>
            <li>
              <p>
                按 <kbd>s</kbd> 启动实例，状态变为<em>运行中</em>后，按{" "}
                <kbd>o</kbd> 在浏览器中打开它。
              </p>
            </li>
            <li>
              <p>
                输入访问面板中的 PIN。浏览器随后显示该实例的
                <a href="#starting-a-session">目标选择器</a>：选择目标，然后点击
                <strong>开始</strong>。
              </p>
            </li>
          </ol>
          <Mockup
            name="tui-list"
            locale="zh-CN"
            caption={
              <>
                列表中有三个实例：<code>work</code> 正在运行，<code>home</code>{" "}
                已停止，<code>lab</code> 的配置无法解析，按 <kbd>Enter</kbd>{" "}
                可查看原因。上方的访问面板显示登录用的
                PIN，最下面一行是最常用的按键。
              </>
            }
          />
          <Mockup
            name="tui-configure"
            locale="zh-CN"
            caption={
              <>
                在列表中按 <kbd>Enter</kbd> 打开的 <code>work</code>{" "}
                配置界面，其中有 Windows、Mac 和 wlshare 目标各一个。在这里{" "}
                <kbd>Enter</kbd> 同样编辑选中的行；由于该实例正在运行，按{" "}
                <kbd>r</kbd> 会以保存后的配置重启它。
              </>
            }
          />
          <Mockup
            name="local-instance"
            locale="zh-CN"
            caption={
              <>
                在浏览器中通过 <code>work.zdesk.localhost:52380</code> 打开的{" "}
                <code>work</code> 实例，正在与其 <code>wayland</code>{" "}
                目标进行会话。右下角的按钮打开 zDesk 的菜单。
              </>
            }
          />
          <h3>按键</h3>
          <Keys
            head={["按键", "操作"]}
            rows={[
              [["↑", "↓", "k", "j"], "选择实例"],
              [["n"], "创建实例"],
              [
                ["Enter"],
                <>
                  在 TUI
                  自己的界面上配置它：目标及其密码，以及配置的其余部分；每个值在离开所在的行时即检查，保存前逐行列出将写入的内容。这些界面使用同样的按键：
                  <kbd>n</kbd> 添加，<kbd>m</kbd> 重命名，<kbd>D</kbd> 删除，
                  <kbd>Esc</kbd> 返回。在界面中按 <kbd>E</kbd> 可用{" "}
                  <code>$VISUAL</code> 或 <code>$EDITOR</code>（<code>vi</code>
                  ，Windows 上为记事本）编辑 <code>zdesk.toml</code>
                  。无法解析的配置会显示其错误，按 Enter
                  即在编辑器中打开，列表中标为 <code>无效</code>
                  。修改在实例重启后生效
                </>,
              ],
              [["s", "x", "r"], "启动、停止、重启实例"],
              [["a"], "启动所有已停止的实例"],
              [["m"], "重命名已停止的实例；它随新名称换到新地址"],
              [
                ["D"],
                <>
                  输入 <code>delete</code>{" "}
                  一词后，删除已停止的实例及其目录中的一切，包括其密码
                </>,
              ],
              [["o"], "在浏览器中打开运行中的实例"],
              [["i"], "显示其设置"],
              [["R"], "重新扫描实例目录，并重新加载 TUI 设置"],
              [
                ["K", "J"],
                <>
                  在列表中上移或下移该实例，顺序保存在 <code>tui.toml</code> 中
                </>,
              ],
              [["d"], "在文件管理器中打开实例目录"],
              [
                ["E"],
                <>
                  编辑 TUI 设置 <code>tui.toml</code>，保存后即生效
                </>,
              ],
              [
                ["L"],
                "选择 TUI 及其提供的页面所用的语言；运行中的实例在下次启动时改用它",
              ],
              [["P"], "为下一个浏览器显示新的登录 PIN，并重新开始计时"],
              [
                ["c"],
                "通过终端把当前的登录 PIN 复制到剪贴板（OSC 52，或 tmux 缓冲区）",
              ],
              [["?"], "列出所有按键"],
              [
                ["q"],
                <>
                  停止所有实例并退出，有实例在运行时先询问。<kbd>Esc</kbd>{" "}
                  只返回上一个界面，从不退出
                </>,
              ],
            ]}
          />
          <h3>实例及其密码</h3>
          <p>实例根目录下的每个直接子目录就是一个实例：</p>
          <Table
            head={["平台", "实例根目录"]}
            rows={[
              [
                "Linux",
                <>
                  <code>~/.local/share/zdesk/instances</code>（或{" "}
                  <code>$XDG_DATA_HOME/zdesk/instances</code>）
                </>,
              ],
              [
                "macOS",
                <code>~/Library/Application Support/zdesk/instances</code>,
              ],
              ["Windows", <code>%LOCALAPPDATA%\zdesk\instances</code>],
            ]}
          />
          <p>
            <code>--instances-dir</code>{" "}
            可以指定其他目录。根目录只有你的账户能访问，因为配置中包含凭据。实例的配置与网关的配置有相同的{" "}
            <code>[branding]</code> 和 <code>[[targets]]</code>，但没有{" "}
            <code>[server]</code> 块：TUI
            占用端口，并把每个子域名代理到该实例私有的 Unix
            套接字或命名管道。同一时间只能有一个 TUI
            使用同一个根目录；指定同一根目录的第二个 TUI
            会拒绝启动。请把根目录放在本地磁盘上，不要放在 NFS
            或其他网络共享上：实例用 SQLite
            保存计量数据，并依赖文件锁，这两者在网络共享上都不可靠。
          </p>
          <p>
            TUI 自身的设置保存在实例根目录下的 <code>tui.toml</code> 中。其中的{" "}
            <code>language</code> 是 TUI 及其提供的每个页面的语言（见
            <a href="#language">语言</a>）：未指定时，例如首次启动时，TUI
            会在显示列表之前询问，之后按 <kbd>L</kbd> 更改。其中的{" "}
            <code>order</code> 按名称列出实例：TUI
            和首页先按此顺序显示这些实例，其余实例按名称排在后面。<kbd>K</kbd>{" "}
            和 <kbd>J</kbd> 移动实例时会写入 <code>order</code>，<kbd>L</kbd>{" "}
            会写入语言，因此这个文件很少需要手动编辑。
          </p>
          <pre>
            <code>{`language = "zh-CN"
order = ["work", "home"]`}</code>
          </pre>
          <p>
            引用了加密密码的配置需要主密码才能启动（见
            <a href="#target-passwords">目标密码</a>）。TUI
            从钥匙串中获取主密码，首次时在那里生成，然后只把每个 worker
            自己配置的密钥交给它。从另一个账户的钥匙串复制来的实例配置在本账户下打不开：删除其{" "}
            <code>[master]</code>，把 <code>[passwords]</code>{" "}
            下的每个值改为空（<code>name = ""</code>
            ），让目标引用的名称仍然存在，再在每个目标的 <code>
              密码引用
            </code>{" "}
            一行（<kbd>Enter</kbd>）重新设置密码。保存的第一个密码会写入新的{" "}
            <code>[master]</code>。
          </p>
          <h3>用 PIN 登录</h3>
          <Flow
            stages={[
              {
                icon: ICON.pin,
                title: "显示 PIN",
                body: (
                  <p>
                    六位数字，形如 <code>123-456</code>
                    ，显示在实例列表上方的访问面板中，并附有过期时刻，即十分钟之后
                  </p>
                ),
              },
              {
                icon: ICON.browser,
                title: "一个浏览器登录",
                body: <p>这次登录对首页和所有实例都有效，直到 TUI 退出</p>,
              },
              {
                icon: ICON.key,
                title: (
                  <>
                    <kbd>P</kbd> 用于下一个浏览器
                  </>
                ),
                body: (
                  <p>
                    已使用、已过期或已撤销的 PIN 不再有效；新的 PIN 重新开始计时
                  </p>
                ),
              },
            ]}
            hops={[
              "只需输入一次，带不带短横线都可以",
              "面板显示登录情况，取代 PIN",
            ]}
          />
          <p>
            浏览器用 PIN 登录。TUI 的访问面板位于实例列表上方，显示一个六位数
            PIN 以及它过期的时刻，即生成后十分钟。PIN 以单独的颜色显示为{" "}
            <code>123-456</code>，双击即可整个选中，<kbd>c</kbd> 会通过终端（OSC
            52）以这种形式把它发送到剪贴板，通过 SSH
            时也能到达你自己的剪贴板。在 tmux 中，它会进入一个 tmux 缓冲区，在
            tmux 默认的 <code>set-clipboard</code> 设置下，tmux
            会再把它传给终端的剪贴板。没有终端会确认这次写入，Apple 的
            Terminal.app 还会直接丢弃它，因此如果粘贴得不到
            PIN，请改为选中它。PIN 输入框接受带或不带短横线的 PIN。PIN
            只需输入一次，在浏览器打开的页面上直接输入即可，首页或实例页面都可以，登录后浏览器仍停留在原页面。这一次登录对首页和所有实例都有效。其他标签页中仍停在
            PIN 页面的，切换回去后会改为提示直接继续。
          </p>
          <p>
            PIN
            是一次性的：它只能让一个新浏览器登录。登录成功后，访问面板不再显示这个
            PIN，而是显示有浏览器登录及登录时间，这个 PIN 也随之失效。
            <kbd>P</kbd> 为下一个浏览器显示新的 PIN 并重新开始计时。输错五次后
            PIN 被撤销，在 <kbd>P</kbd> 显示新的 PIN
            之前，所有输入都会被拒绝。PIN
            表单会说明是哪种情况：已使用、已过期或已撤销。PIN
            只保护新的登录。已经登录的浏览器在 PIN
            被使用、过期或被替换时，以及在其实例重启时，都保持登录。只有退出 TUI
            才会让它退出登录。
          </p>
          <p className="warning">
            PIN 能挡住看不到 TUI 终端的人，但有一个缺口。cookie
            不区分端口，因此机器上的其他账户如果在另一个端口以{" "}
            <code>zdesk.localhost</code>{" "}
            或其下的名称提供页面，并让你打开指向它的链接，就能拿到已登录浏览器的登录。
            <strong>
              不要在与不应访问这些桌面的用户共享的机器上运行{" "}
              <code>zdesk tui</code>。
            </strong>
          </p>
          <p>
            私有文件和 worker 端点可以防止其他本地用户拿到凭据。浏览器从不持有
            worker 的令牌：TUI
            代替已登录的浏览器出示它。浏览器进入网关只有两种方式：这个
            PIN，或独立网关的用户名和密码。
          </p>
          <p>
            见{" "}
            <a
              href={repo(
                "docs/architecture.md#local-multi-instance-control-plane",
              )}
            >
              Local multi-instance control plane
            </a>
            。安装 zDesk 请见
            <a href={`${pagePath("zh-CN", "home")}#quick-start`}>快速开始</a>
            ，或<a href={REPO}>仓库</a>中的
            <a href={repo("docs/install.zh-CN.md")}>安装 zDesk</a>。
          </p>
        </>
      ),
    },
  ],
};

export default guide;

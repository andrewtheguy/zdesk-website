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
      <a href={repo("docs/install.zh-TW.md")}>安裝 zDesk</a>{" "}
      後，設定目標並從瀏覽器連線。所有設定項目請見{" "}
      <a href={repo("zdesk.example.toml")}>
        <code>zdesk.example.toml</code>
      </a>
      。<a href={repo("docs/architecture.md")}>架構文件（英文）</a>
      說明閘道的運作方式。本頁連結的其他文件除安裝文件外也都只有英文版。本頁引用的頁面和
      TUI 文字，是語言設為繁體中文時顯示的文字（設定方式請見
      <a href="#language">語言</a>）。
    </>
  ),
  sections: [
    {
      id: "the-client",
      title: "用戶端",
      body: (
        <>
          <p>用戶端就是閘道提供的頁面，編譯在閘道的二進位檔中。它需要：</p>
          <p>
            <strong>安全環境（secure context）。</strong>閘道只使用純 HTTP，沒有
            TLS 監聽器，因此需要透過回送位址（<code>localhost</code>、
            <code>127.0.0.1</code>、<code>[::1]</code>、任何{" "}
            <code>.localhost</code> 名稱）或終止 TLS
            的反向代理伺服器存取。透過純 <code>http://</code>{" "}
            存取區域網路位址會被拒絕，頁面會說明原因。
          </p>
          <Routes
            routes={[
              {
                ok: true,
                title: "回送位址",
                body: (
                  <>
                    <code>localhost</code>、<code>127.0.0.1</code>、
                    <code>[::1]</code> 或任何 <code>.localhost</code>{" "}
                    名稱，在閘道所在的電腦上，或透過連到其連接埠的 SSH 通道
                  </>
                ),
              },
              {
                ok: true,
                title: "終止 TLS 的反向代理伺服器",
                body: "在閘道前面架設你自己的 HTTPS",
              },
              {
                ok: false,
                title: (
                  <>
                    透過純 <code>http://</code> 存取區域網路位址
                  </>
                ),
                body: "會被拒絕，並說明原因",
              },
            ]}
          />
          <p>
            代理伺服器也可以把閘道放在某個網站的路徑下提供，例如{" "}
            <code>https://example.com/zdesk/</code>，而不必給它獨立的來源：設定{" "}
            <code>[server].base_path = "/zdesk"</code>
            ，並以完整的路徑區段、區分大小寫地原封不動轉送該路徑（在 Caddy 中用{" "}
            <code>@zdesk path_regexp ^/zdesk(/|$)</code> 搭配{" "}
            <code>handle @zdesk</code>，而不是 <code>handle_path</code>
            ）。閘道之後只在該路徑下回應，因此本指南提到的每個路徑（例如{" "}
            <code>/display/2</code>）都在它之下：<code>/zdesk/display/2</code>。
          </p>
          <p>
            路徑不是安全邊界：同一個來源上提供的其他任何內容，都能帶著你的登入呼叫閘道。只和你像信任閘道一樣信任的網站共用來源，否則請給閘道獨立的來源。
          </p>
          <h3 id="proxy-login">把登入交給代理伺服器</h3>
          <p>
            已經負責讓你登入的代理伺服器（例如位於 Auth0 前面的
            oauth2-proxy）可以接手閘道的登入，這樣你只需登入一次，而不是兩次。以{" "}
            <code>[server].auth_secret_hash</code> 取代{" "}
            <code>site_username</code> 和 <code>site_passwd_hash</code>
            ，它保存代理伺服器在每個要求的 <code>Zdesk-Auth-Secret</code>{" "}
            標頭中加上的密鑰的 SHA-256，以 <code>[master]</code>{" "}
            加密，因此無法從設定中讀回密鑰本身。
            <code>zdesk password auth-secret -c zdesk.toml</code>{" "}
            產生這個密鑰，先輸出供代理伺服器使用的標頭行，再輸出供設定使用的值。密鑰只輸出這一次，不會儲存在任何地方。
          </p>
          <pre>
            <code>{`Zdesk-Auth-Secret: …

[server]
auth_secret_hash = "$ZD;1;AES-256-GCM;…"
sign_out_url = "/oauth2/sign_out"`}</code>
          </pre>
          <p>
            <strong>只放行一個帳戶。</strong>
            密鑰只能證明要求經過了代理伺服器，不能證明是誰登入了代理伺服器：代理伺服器放行的每個人，閘道都會放行，連同你的桌面及其密碼。請把代理伺服器設定為只接受你自己的帳戶（在
            oauth2-proxy 中，以 <code>--authenticated-emails-file</code>{" "}
            只列出你的電子郵件地址，並且不設定 <code>--email-domain</code>
            ），也不要把閘道放在組織中其他使用者也會登入的代理伺服器後面。
          </p>
          <p>
            此後，除了 <code>/api/health</code>{" "}
            之外，閘道不放行任何沒有這個密鑰的要求，也不放行任何不是透過 HTTPS
            抵達代理伺服器的要求。代理伺服器負責設定這個標頭，取代瀏覽器送出的同名標頭而不是附加，並寫明{" "}
            <code>X-Forwarded-Proto: https</code>。透過純 HTTP
            載入的頁面會被轉到 HTTPS，其他要求一律拒絕。頁面不顯示登入畫面。
            <em>登出</em>會結束工作階段，然後在設定了 <code>sign_out_url</code>
            （代理伺服器自己的登出位址）時前往該位址；未設定時，代理伺服器會立刻讓頁面重新登入。在
            oauth2-proxy 的 alpha 設定中，這個標頭寫成：
          </p>
          <pre>
            <code>{`injectRequestHeaders:
  - name: Zdesk-Auth-Secret
    values:
      - secretSource:
          fromFile: /run/secrets/zdesk_auth_secret`}</code>
          </pre>
          <p>
            這個檔案只包含密鑰本身，也就是 <code>Zdesk-Auth-Secret: </code>{" "}
            之後輸出的部分，而不是整個標頭行，其後也沒有換行。請像其他密鑰一樣提供它：透過容器或
            Kubernetes 的
            secret，或密鑰管理工具，只讓代理伺服器的帳戶可以讀取；不要在 shell
            中輸入它，否則 shell 的歷史記錄會保留它。
          </p>
          <p>
            密鑰以未加密的形式抵達閘道，因此代理伺服器應透過回送位址、閘道的
            Unix 通訊端或私人網路連到閘道。密鑰一旦外洩，請重新產生。
          </p>
          <p>
            <strong>WebCodecs</strong>，用於遠端以視訊形式傳送的畫面：
            <code>VideoDecoder</code> 用於 wlshare 的 H.264、高效能模式 Mac 的
            HEVC 或 H.264，以及 RDP 主機的 H.264。頁面的合成器則需要 WebGL 2
            和跨來源隔離的頁面（請見 <a href="#windows">Windows</a>
            ），它合成 <em>高品質</em> 或 <em>H.264 區域</em> 下的 RDP
            管線，以及 wlshare 的 <em>圖塊</em>、<em>完全無損</em> 和{" "}
            <em>視訊 4:4:4</em>
            。兩者都沒有時，用戶端仍然可以啟動，閘道的圖塊和標準模式 Mac 的
            Adaptive 畫面在任何瀏覽器中都能運作。瀏覽器的解碼器拒絕 Mac 的 HEVC
            時，如果閘道提供選用的軟體解碼器，且瀏覽器支援
            WebCodecs、WebAssembly SIMD、支援 Display P3 的 WebGL 2
            和跨來源隔離，頁面可以自行解碼。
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
                  "高效能模式 Mac 的 H.264，以及頁面不自行解碼時的 HEVC",
                  "RDP 主機的 H.264",
                ],
              },
              {
                title: "需要 WebGL 2 和跨來源隔離",
                items: [
                  "高品質或 H.264 區域下的 RDP 管線",
                  "wlshare 的圖塊和完全無損",
                ],
              },
              {
                title: "在任何瀏覽器中都能運作",
                items: ["閘道的圖塊", "標準模式 Mac 的 Adaptive 畫面"],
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
                  "FLAC，Safari 的解碼器截至 27.2 無法解碼",
                ],
              },
            ]}
          />
          <p>
            頁面會事先詢問瀏覽器的解碼器能否解碼 Mac 的 HEVC 和 RDP 主機的
            H.264：解碼器拒絕時（HEVC
            則是頁面也無法自行解碼時），選擇器會將其變灰並說明原因。它也會詢問
            wlshare 的 H.264，即 wlshare 編碼所用的 High
            設定檔（profile）：解碼器拒絕它時，<code>wlshare</code> 目標的{" "}
            <em>視訊</em> 和 <em>逐步無損</em>{" "}
            會變灰；頁面能夠合成時，只剩下由頁面自行解碼的圖塊。
            <em>視訊 4:4:4</em> 就是三路 wlshare 的
            H.264，因此在視訊變灰的地方它也會變灰，頁面沒有 WebGL 2
            可以組合它的平面時也一樣；wlshare 改在 Mac 上把它編碼為 HEVC
            時，只有瀏覽器能解碼這種 HEVC 才會這樣要求它。Mac 的 H.264
            不事先詢問：它提供給所有具備 <code>VideoDecoder</code>{" "}
            的瀏覽器，沒有時變灰；解碼器不接受它時，會在工作階段中以解碼器的錯誤說明。
            <code>AudioDecoder</code> 播放 Opus、Mac 的 AAC-ELD 和
            FLAC；沒有它的瀏覽器（Safari 16.4 到 18）不播放聲音，較新的 Safari
            的 <code>AudioDecoder</code> 截至 27.2 無法解碼 FLAC，但可以播放
            Opus 和 Mac 的聲音。
          </p>

          <h3>在電腦、手機或平板上</h3>
          <p>
            在電腦上使用時，請在 Chrome 或 Edge
            中把頁面安裝為應用程式。應用程式視窗會把一般分頁自己保留的快速鍵（⌘W、⌘T、⌘N
            等）交給頁面。在分頁中，<strong>選單 → 沉浸式全螢幕</strong>{" "}
            也能做到這一點；瀏覽器授予鍵盤鎖定（Keyboard
            Lock）時，還能收到視窗通常收不到的按鍵，例如 Super 鍵和
            Alt+Tab。沒有鍵盤鎖定的瀏覽器只提供一般的 <strong>全螢幕</strong>
            ，拒絕鎖定的瀏覽器則會讓這些按鍵仍由本機處理。
          </p>
          <p>
            不同類型的目標各有自己的輸入方式。<code>wlshare</code>{" "}
            目標以瀏覽器本身的鍵盤配置輸入，與 wlshare 自己的配置無關：AltGr
            與無作用鍵（dead key）的效果和本機相同，Mac 的 Option 會輸入它的
            ASCII 字元（例如德文 Mac 的 @），其他情況下則當作 Alt。Windows
            主機以其 Windows 工作階段的配置解讀每個按鍵：zDesk
            建立的工作階段採用帳戶設定的配置，已登入的工作階段則保留自己的配置，因此鍵盤配置與遠端不同時，輸入的是遠端配置中的字元。若要依自己的鍵盤輸入，請在遠端
            Windows 的語言設定中新增該鍵盤，再從工作列切換過去，瀏覽器會傳送
            Win+空白鍵時也可以用它切換；已登入的工作階段同樣適用。Mac 與一般 VNC
            伺服器收到的是美式鍵盤上每個按鍵對應的字元。開啟{" "}
            <strong>Mac 按鍵轉換</strong>時，Mac 的 Command
            快速鍵會依配置輸入的字母轉換為 Control 快速鍵，接著在{" "}
            <code>wlshare</code>{" "}
            目標上以該按鍵的字元傳送，在其他目標上則以該按鍵的位置傳送：德文 Mac
            的 ⌘Z 在 wlshare 上是 Ctrl+Z，在美式配置的 Windows 工作階段中卻是
            Ctrl+Y，法文 Mac 的 ⌘Z 在那裡則是 Ctrl+W。
          </p>
          <p>
            桌面以 100%
            顯示，從不縮放以符合視窗：較大的桌面會捲動；而在啟用調整尺寸的工作階段中，則由視窗決定遠端的尺寸。手機或平板會符合寬度並支援雙指縮放，手指作為觸控板，並提供螢幕鍵盤。在手機或平板上啟動
            RDP 主機時，請把 <strong>圖形</strong> 設為 <em>H.264 全螢幕</em>
            ，它占用的記憶體最少（請見
            <a href="#graphics">圖形</a>），<code>wlshare</code>{" "}
            目標的畫面則保持在 <em>自適應</em>。
          </p>
          <Still
            name="ipad-soft-keyboard"
            caption="iPad 上的 Safari，符合寬度顯示，螢幕鍵盤提供功能鍵、導覽鍵和相黏輔助按鍵。"
          />
          <p>
            已安裝的應用程式有{" "}
            <strong>
              視窗 → 調整為 <em>寬</em>×<em>高</em>
            </strong>
            ，它透過{" "}
            <a href="https://developer.mozilla.org/en-US/docs/Web/API/Window/resizeTo">
              <code>window.resizeTo()</code>
            </a>{" "}
            把本機視窗調整為遠端桌面的尺寸。它只調整本機視窗，從不縮放或調整遠端桌面。它在已安裝的
            Chrome 和 Edge
            應用程式視窗中有效，在其他瀏覽器中則盡力而為；一般分頁無法調整視窗尺寸，行動瀏覽器會忽略這個要求。
          </p>
          <p>
            在 macOS
            上，視窗的圓角會遮住頁面，因此與桌面同尺寸的視窗會遺失影格緩衝區四角的像素。圓角半徑是系統層級的設定；設為
            1 點就夠方正，每個像素都看得到：
          </p>
          <pre>
            <code>defaults write -g NSConvolutionOverride1 -float 1</code>
          </pre>
          <p>
            結束並重新開啟瀏覽器應用程式後生效。
            <code>defaults delete -g NSConvolutionOverride1</code> 會恢復 Apple
            的半徑：macOS 26 上為 26 點，之前為 10 點。
          </p>

          <h3 id="language">語言</h3>
          <p>
            頁面、TUI 和命令列說明可以使用英文、簡體中文或繁體中文：
            <code>en</code>、<code>zh-CN</code> 或 <code>zh-TW</code>
            。語言不從瀏覽器或系統取得，而是由設定決定，預設為英文。
          </p>
          <Table
            head={["對象", "語言的設定"]}
            rows={[
              [
                "獨立閘道的頁面",
                <>
                  其設定中的 <code>[server].language</code>，例如{" "}
                  <code>language = "zh-TW"</code>
                </>,
              ],
              [
                "TUI、它的首頁和 PIN 頁面，以及每個執行個體的頁面",
                <>
                  <code>tui.toml</code> 中的 <code>language</code>，TUI
                  第一次啟動時詢問，之後按 <kbd>L</kbd> 變更（請見
                  <a href="#local-instances">本機執行個體</a>）
                </>,
              ],
              [
                "命令列說明",
                <>
                  <code>--lang</code>，例如{" "}
                  <code>zdesk --lang zh-TW --help</code>
                </>,
              ],
            ]}
          />
          <p>
            執行個體的設定沒有 <code>[server]</code>
            ，因此沒有自己的語言：它的頁面使用 TUI
            的語言，變更後從下次啟動起生效。
            <code>--lang</code>{" "}
            只改變說明的語言；英文說明的第一行會向中文讀者指出這個選項。
          </p>
        </>
      ),
    },
    {
      id: "starting-a-session",
      title: "啟動工作階段",
      body: (
        <>
          <p>
            登入後頁面會顯示目標選擇器。點選一個目標會將它展開，下方顯示其選項，按下「開始」即以這些選項連線。這些選項依工作階段選擇，在工作階段期間維持不變，並由瀏覽器依目標記住；它們都不是設定項。
          </p>
          <p>
            選擇器依設定中的 <code>name</code> 列出每個目標：名稱最多 32
            個字元，可以使用英文字母、數字、空格和標點符號，或中文、日文、韓文，不能使用表情符號或帶重音符號的字母。
          </p>
          <Mockup
            name="rdp-picker"
            locale="zh-TW"
            caption={
              <>
                <code>rdp</code> 目標的選擇器：尺寸跟隨視窗，聲音使用
                FLAC，圖形管線始終直通，並以高品質繪製。
              </>
            }
          />
          <Options
            items={[
              {
                id: "size",
                icon: "size",
                title: "大小",
                body: "維持一個尺寸，或跟隨視窗",
              },
              {
                id: "sound",
                icon: "sound",
                title: "聲音",
                body: "關閉、Opus 或無損的 FLAC",
              },
              {
                id: "passthrough",
                icon: "picture",
                title: "直通",
                body: "遠端自己的串流，或閘道的圖塊",
              },
              {
                id: "displays",
                icon: "displays",
                title: "顯示器",
                body: "Mac 的螢幕，一次一個或合併顯示",
              },
              {
                id: "graphics",
                icon: "graphics",
                title: "圖形",
                body: "RDP 主機如何繪製其管線",
              },
              {
                id: "devices",
                icon: "camera",
                title: "攝影機和麥克風",
                body: "這個瀏覽器的裝置，提供給遠端",
              },
            ]}
          />
          <Table
            head={["目標", "視窗決定尺寸", "聲音", "直通", "圖形"]}
            rows={[
              [
                <code>rdp</code>,
                <Mark value="yes">是</Mark>,
                "關閉、Opus 或 FLAC",
                "圖形管線，一律直通",
                "高品質、H.264 全螢幕（beta）或 H.264 區域（alpha）",
              ],
              [
                <>
                  <code>rdp</code> 且 <code>egfx = false</code>
                </>,
                <Mark value="no">否</Mark>,
                "關閉、Opus 或 FLAC",
                <Mark value="none" />,
                <Mark value="none" />,
              ],
              [
                <code>vnc</code>,
                <Mark value="no">否</Mark>,
                "無",
                <Mark value="none" />,
                <Mark value="none" />,
              ],
              [
                <>
                  <code>vnc</code>，<code>wlshare</code>
                </>,
                <Mark value="yes">僅限無頭輸出</Mark>,
                "關閉、Opus 或 FLAC",
                "自適應：其視訊，4:2:0 或 4:4:4（alpha）；或無損：逐步無損或完全無損（實驗性），一律直通",
                <Mark value="none" />,
              ],
              [
                <>
                  <code>vnc</code>，<code>ard</code>
                </>,
                <Mark value="no">否</Mark>,
                "無",
                "Mac 的 Adaptive 畫面直通，或不直通：閘道針對 Mac Full 品質編碼的圖塊",
                <Mark value="none" />,
              ],
              [
                <>
                  <code>vnc</code>，<code>ard</code> 且{" "}
                  <code>virtual_display</code>
                </>,
                <Mark value="yes">是</Mark>,
                "無",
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
                "一律傳輸",
                "Mac 的 HEVC，或其 H.264（beta），一律直通",
                <Mark value="none" />,
              ],
            ]}
          />

          <Part id="size" icon="size">
            大小
          </Part>
          <p>
            桌面要不是維持一個尺寸，就是跟隨視窗：要求遠端依視窗的尺寸和瀏覽器的密度算繪，而不是在用戶端縮放。維持的尺寸同樣跟隨瀏覽器的密度。可調整大小的目標未設定尺寸時，桌面瀏覽器只提供「這個視窗的大小」，平板只提供「這個螢幕的大小」；目標的{" "}
            <code>size = "1920x1080"</code>{" "}
            會把該尺寸放在旁邊，並預先選取。手機只提供維持尺寸的選項：目標的{" "}
            <code>size</code> 加上 1440×900 預設大小，未設定時只有預設大小。一般{" "}
            <code>vnc</code> 目標以及使用 Mac 實體顯示器的 <code>ard</code>{" "}
            依遠端自身的尺寸顯示，不接受 <code>size</code>。wlshare
            上的顯示器保持其本身的模式：只有無頭輸出會跟隨視窗。
          </p>
          <p>
            跟隨視窗的 Windows
            桌面一開始就以瀏覽器視窗的大小開啟。已開啟的視窗（例如檔案總管）若大於該桌面，Windows
            會把它縮小，所以瀏覽器視窗較小時，它可能會變小。
          </p>

          <Part id="sound" icon="sound">
            聲音
          </Part>
          <p>
            Opus，或無損的
            FLAC。不帶聲音啟動的工作階段不向遠端要求聲音，因此主機會繼續在原本的地方播放。工作階段中的「靜音」
            和「取消靜音」只改變這個瀏覽器是否收聽。手機、平板和 Safari
            以靜音啟動。沒有 <code>AudioDecoder</code>{" "}
            的瀏覽器會把「聲音」變灰；Safari 的 <code>AudioDecoder</code> 截至
            27.2 版無法解碼 FLAC：頁面會事先試著解碼一段 FLAC 樣本，解碼失敗時把
            FLAC 變灰並說明原因，因此在那裡勾選「聲音」就是使用
            Opus。在高效能模式 Mac 上，沒有 <code>AudioDecoder</code>{" "}
            的瀏覽器中選單的「音訊」按鈕會顯示 <em>不支援音訊</em>，無法解碼 Mac
            的 AAC-ELD 的瀏覽器中則顯示 <em>不支援 AAC-ELD</em>。
          </p>

          <Part id="passthrough" icon="picture">
            直通
          </Part>
          <p>
            把遠端自己的串流原封不動地傳給瀏覽器，而不是由閘道編碼成圖塊。高效能模式
            Mac 的畫面一律直通，可以選擇的是哪一路串流：其
            HEVC，瀏覽器無法接收時會變灰；或其 H.264（beta），它提供給所有具備{" "}
            <code>VideoDecoder</code> 的瀏覽器，頁面中不需要 HEVC
            解碼器。在啟用管線的 <code>rdp</code>{" "}
            目標上，這不是一個選項：選擇器會說明它一律直通，沒有可勾選的方塊。無法合成管線的瀏覽器若能解碼主機的
            H.264，就以 <em>H.264 全螢幕</em> 啟動該目標，否則無法啟動。直通的
            RDP 管線會跟隨瀏覽器的連線：瀏覽器跟不上時，Windows
            主機會繪製較少的影格，選擇任一種 H.264 方式時還會較粗糙。高效能模式
            Mac 直通的串流則不會：Mac
            依自己的速率傳送，靜止畫面時很少，有移動時很多。標準模式 Mac 直通的
            Adaptive 畫面則會跟隨，其連線依頁面繪製的步調讀取。
          </p>
          <p>
            在 <code>ard</code> 目標上，「畫面」群組為{" "}
            <em>Apple 的 Adaptive，直通</em>
            （預設）或 <em>Full 品質，無損（beta）</em>。
          </p>
          <Compare
            items={[
              {
                title: "Apple 的 Adaptive",
                sub: "預設。Mac 自己的 8×8 圖塊，由本頁面解碼。",
                rows: [
                  ["每次變化", "先來一遍粗略的，接著是它的細化"],
                  ["在較慢的連線上", "精細度相同，更新較少，畫面靜止後再細化"],
                  ["無損", <Mark value="no">永不</Mark>],
                  ["瀏覽器回來時", "重新開始，而不是恢復"],
                ],
              },
              {
                title: "Full 品質，無損",
                tag: <Tag kind="beta">beta</Tag>,
                sub: "Mac 的無損 Full 品質，由閘道解壓縮後以無損 PNG 圖塊傳送。",
                rows: [
                  ["每次變化", "立即精確"],
                  ["在較慢的連線上", "更新較少，每次都無損"],
                  ["無損", <Mark value="yes">一律</Mark>],
                  ["瀏覽器回來時", "恢復"],
                ],
              },
            ]}
          />
          <p>
            Full 品質的位元組數是 Adaptive
            畫面的許多倍：不建議在低頻寬連線或行動裝置上使用，也不建議用於大面積畫面頻繁變化的高動態內容，例如影片。它處於
            beta 階段，Adaptive 畫面較穩定。一般的 <code>vnc</code> 目標和{" "}
            <code>egfx = false</code> 的 <code>rdp</code>
            目標不直通任何內容，因此畫面不是選項：選擇器顯示為 <em>無損圖塊</em>
            ，即閘道的無損 PNG 圖塊，同樣適用上述建議。
          </p>
          <p>
            在 <code>wlshare</code> 目標上，每種畫面都是 wlshare
            自己的，而且一律直通，因此標籤不再註明。「畫面」群組先選類別，再選該類別下的畫面：
            <em>自適應</em> 依連線調整，永不無損，包括 <em>視訊</em>（預設），即
            wlshare 針對整個桌面編碼的 H.264，以及 <em>視訊 4:4:4（alpha）</em>
            ，即每個像素都有一個色度取樣的這路視訊；
            <em>無損（需要高頻寬）</em> 不建議在手機或平板上使用，包括{" "}
            <em>逐步無損</em>，即 wlshare 自己的圖塊，靜止後無損，建議使用 Wi-Fi
            或更好的連線，以及 <em>完全無損（實驗性）</em>，即像 Windows
            主機在其 Lossless 原則下那樣，每個圖塊都無損，建議使用有線連線：請見{" "}
            <a href="#wlshare">wlshare</a>。
          </p>

          <Part id="displays" icon="displays">
            顯示器
          </Part>
          <p>
            在共享 Mac 實體螢幕的 <code>ard</code> 目標上：<em>一次一個</em>
            （beta，預設）從主螢幕開始，在顯示器選單中提供其他螢幕，畫面採用上面選擇的方式；
            <em>合併顯示</em>
            （alpha）同時顯示所有螢幕，相當於 Apple 檢視器的 Combined
            Display，不提供單一螢幕。兩者都能使用上面選擇的任一種畫面，就像
            Apple 檢視器在任一種品質下都能顯示 Combined Display。選擇 Apple 的
            Adaptive（預設）時，會直通 Mac
            原生的所有螢幕像素，由瀏覽器解碼並依各螢幕的尺寸繪製：在 1x
            瀏覽器上縮小 2x 螢幕，在 2x 瀏覽器上放大 1x 螢幕，與 Apple
            檢視器的做法相同。選擇 Full 品質時，Mac 的 Full
            品質由閘道解碼、合成並以其圖塊傳送，與閘道編碼的任何畫面一樣跟隨瀏覽器的連線；在
            1x 瀏覽器上，2x 螢幕由閘道縮小為
            1x，因此只占用其自身像素四分之一的連線頻寬，而 2x 瀏覽器收到 Mac
            原生的像素，1x
            螢幕由瀏覽器自己放大繪製。僅螢幕共享的標準模式提供。請見{" "}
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
            圖形
          </Part>
          <p>
            RDP 主機如何繪製其管線，三者擇一。在 <code>VideoDecoder</code>{" "}
            無法解碼主機 H.264 的瀏覽器中，兩種 H.264
            方式會變灰；在頁面無法合成的瀏覽器中，由頁面合成的 <em>高品質</em>{" "}
            和 <em>H.264 區域</em> 會變灰。在手機或平板上，請選擇{" "}
            <em>H.264 全螢幕</em>。要讓主機無損繪製，請見
            <a href="#a-lossless-picture">無損畫面</a>。
          </p>
          <Compare
            items={[
              {
                title: "高品質",
                sub: "預設。管線中除了 H.264 以外的編碼，由頁面合成，依影格速率自動調整。",
                rows: [
                  ["在慢速連線上", "影格較少，但都不會較粗糙"],
                  [
                    "畫面",
                    "主機原則為 Lossless 時完全無損，否則大部分一開始就是完整品質，其餘在畫面靜止後片刻內變清晰",
                  ],
                ],
              },
              {
                title: "H.264 全螢幕",
                tag: <Tag kind="beta">beta</Tag>,
                sub: "整個桌面使用 H.264，位元速率依瀏覽器的連線控制，由瀏覽器自己的解碼器以視訊播放，頁面中不合成任何內容。",
                rows: [
                  ["在慢速連線上", "慢速連線較粗糙，快速連線較精細"],
                  [
                    "文字",
                    "比另外兩種更柔和，並帶有 H.264 的壓縮失真：4:2:0；主機在 GPU 上編碼 H.264 時為 4:4:4，保留更多色彩（見 H.264 全色度）",
                  ],
                  ["記憶體", "三者中最少：建議在手機或平板上使用"],
                  ["解碼器出錯", "從下一個關鍵影格自行恢復"],
                ],
              },
              {
                title: "H.264 區域",
                tag: <Tag kind="alpha">alpha</Tag>,
                sub: "像影片那樣移動的部分用 H.264，其他部分用管線的其他編碼，由頁面在視訊解碼器之外一併合成。",
                rows: [
                  [
                    "在慢速連線上",
                    "H.264 依位元速率調整，其餘部分在連線跟不上時先以較粗糙的方式傳送",
                  ],
                  ["文字", "保持清晰"],
                  ["記憶體", "三者中最多：不建議在手機或平板上使用"],
                ],
              },
            ]}
          />

          <Part id="devices" icon="camera">
            攝影機和麥克風 <Tag kind="experimental">實驗性</Tag>
          </Part>
          <p>
            在 <code>rdp</code> 或 <code>wlshare</code>{" "}
            目標上，這兩個勾選項會在整個工作階段中向遠端提供這個瀏覽器的攝影機和麥克風，各自只在遠端有應用程式使用時才開啟。請見
            <a href="#camera-and-microphone">攝影機和麥克風</a>。
          </p>

          <h3>每個閘道一個工作階段</h3>
          <p>
            一個閘道只持有一個工作階段。重新載入或連線中斷通常會恢復工作階段；啟用圖形管線的
            RDP 工作階段以及標準模式 Mac 的 Adaptive
            工作階段則會重新連線引擎，因為瀏覽器的合成器或解碼器狀態已經遺失。以{" "}
            <em>H.264 全螢幕</em> 啟動的 RDP
            工作階段則是視訊串流，會從關鍵影格恢復。另一個瀏覽器若發現擁有者仍連線中，會被詢問是否接管；在擁有者重新連線的寬限期內到達的瀏覽器可以直接占用該位置。兩種情況都從選擇器開始，使用它自己的選項。遠端會保留自己的桌面，因此再次啟動該目標會回到相同的視窗。
          </p>
          <p>
            請見{" "}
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
      title: "目標密碼",
      body: (
        <>
          <p>
            目標從不寫出自己的密碼。它只指明密碼的名稱，設定在{" "}
            <code>[passwords]</code> 中以該名稱儲存加密後的密碼：
          </p>
          <Flow
            stages={[
              {
                icon: ICON.gateway,
                title: "目標指明名稱",
                body: (
                  <p>
                    在其 <code>[[targets]]</code> 中寫{" "}
                    <code>password_ref = "workstation"</code>
                  </p>
                ),
              },
              {
                icon: ICON.lock,
                title: "設定以加密形式保存",
                body: (
                  <p>
                    在 <code>[passwords]</code> 下寫{" "}
                    <code>workstation = "$ZD;1;AES-256-GCM;…"</code>
                  </p>
                ),
              },
              {
                icon: ICON.key,
                title: "以你的主密碼加密",
                body: (
                  <p>
                    由 <code>[master]</code> 檢驗，從檔案讀取，或在{" "}
                    <code>zdesk tui</code> 下從鑰匙圈讀取
                  </p>
                ),
              },
            ]}
            hops={["依名稱", "AES-256-GCM，搭配設定自己的 salt"]}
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
            這兩個表格由指令輸出供你貼上，從不手動輸入。新的主密碼檔案由這個指令寫入：
          </p>
          <pre>
            <code>{`zdesk password master create -c zdesk.toml   # 輸出 [master]`}</code>
          </pre>
          <p>或者，既有主密碼檔案下的其他設定：</p>
          <pre>
            <code>{`zdesk password master show -c zdesk.toml     # 輸出該主密碼下的 [master]`}</code>
          </pre>
          <p>
            先把它貼到設定中，再輸出各個密碼：<code>encrypt</code> 和{" "}
            <code>hash</code> 會讀取它。
          </p>
          <pre>
            <code>{`zdesk password encrypt -c zdesk.toml         # 輸出 [passwords] 的一個值
zdesk password hash -c zdesk.toml            # 輸出網頁登入的 [server].site_passwd_hash`}</code>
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
            會要求輸入兩次密碼，或從管道讀取一行，並用設定中已有的{" "}
            <code>[master]</code>{" "}
            加密，它只讀取設定。名稱在貼上時由你決定，也就是{" "}
            <code>password_ref</code> 寫的名稱。
            <code>vnc_password_ref</code> 以同樣方式指明 VNC
            伺服器自己的密碼。兩個輸出中都沒有機密資訊，因此可以放在任何組裝設定的地方：編輯器、Helm
            values 檔案、範本化的 ConfigMap。本機執行個體的設定由 TUI
            負責寫入：在其設定畫面上，目標的 <code>密碼參照</code>{" "}
            一列可以輸入新密碼，或選用其他目標已經指明的密碼，並自己寫入兩個表格。在密碼畫面按{" "}
            <kbd>n</kbd> 可以先新增密碼，之後再由目標指明。
          </p>
          <p>
            值也可以留空，<code>workstation = ""</code>
            ，作為尚未設定之密碼的預留位置：在貼上真實的值之前，目標以空白密碼回應；如果本機執行個體設定中的名稱全是這樣的預留位置，就不需要{" "}
            <code>[master]</code> 或主密碼。
          </p>
          <p>
            獨立閘道的網頁登入也保存在同一個 <code>[master]</code>{" "}
            之下，但因為閘道只需要驗證它，保存的是 bcrypt 雜湊，與 htpasswd
            檔案相同：<code>[server].site_username</code> 指定唯一的使用者，
            <code>[server].site_passwd_hash</code> 保存{" "}
            <code>password hash</code>{" "}
            輸出的加密雜湊。沒有主密碼，持有設定的人拿不到雜湊來驗證猜測的密碼；即使有主密碼，每次猜測仍要付出
            bcrypt 的代價。因此獨立閘道的設定一定需要主密碼。
          </p>
          <p>
            閘道也可以把登入交給它前面的代理伺服器，由代理伺服器讓你登入（見
            <a href="#proxy-login">把登入交給代理伺服器</a>）。
          </p>
          <h3>主密碼</h3>
          <p>
            <code>[passwords]</code> 中的每個值和網頁登入的雜湊都用 AES-256-GCM
            加密，金鑰由你的
            <strong>主密碼</strong>和設定自己的 salt 衍生。獨立閘道從{" "}
            <code>[server].master_password_file</code>{" "}
            指定的檔案讀取主密碼：可以是容器的 secret、systemd 的
            credential，或只有閘道帳號能讀取的檔案。該檔案只包含主密碼；結尾的換行會被忽略。
            <code>password master create</code>{" "}
            寫入該檔案，只有其使用者能讀取；檔案已存在時拒絕取代，除非指定{" "}
            <code>--force</code>，取代後用舊主密碼加密的每個值都無法再開啟；
            <code>password master show</code> 為尚無 <code>[master]</code>{" "}
            的設定輸出既有主密碼下的 <code>[master]</code> 區塊。TUI
            把自己的主密碼儲存在鑰匙圈中（macOS 鑰匙圈、Windows 認證管理員，或
            Linux 桌面的 Secret Service：GNOME Keyring、KWallet），在 TUI
            啟動時讀取一次，沒有時在那時產生，因此你從不需要輸入。除了 TUI
            以外，沒有任何東西會讀取鑰匙圈。
          </p>
          <p>
            <code>zdesk check-config</code>{" "}
            不會讀取主密碼，因此主密碼檔案遺失或內容有誤時，設定仍會通過檢查。閘道在啟動時才會發現：它在開始接聽之前結束，並說明原因。部署設定的指令碼或
            playbook 應在最後等候閘道的連接埠開啟，連接埠沒有開啟就視為失敗。
          </p>
          <Table
            head={["啟動方式", "主密碼來源"]}
            rows={[
              [
                <code>zdesk serve</code>,
                <>
                  <code>[server].master_password_file</code>
                  ；網頁登入的密碼一定是加密的，因此未設定它時拒絕啟動，從不詢問
                </>,
              ],
              [
                <code>zdesk tui</code>,
                "鑰匙圈，在 TUI 啟動時讀取；沒有時產生並儲存在那裡；鑰匙圈無回應時拒絕啟動，從不詢問",
              ],
              [
                <code>zdesk password</code>,
                <>
                  <code>[server].master_password_file</code>，否則詢問；
                  <code>password master create</code> 詢問兩次並寫入該檔案
                </>,
              ],
            ]}
          />
          <p>
            本機執行個體沒有 <code>[server]</code>{" "}
            區塊，因此其主密碼一律來自鑰匙圈。
          </p>
          <p>
            主密碼錯誤會在啟動時回報。更換主密碼代表要在新的{" "}
            <code>[master]</code> 下重新設定每個密碼。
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
            RDP 用戶端是閘道自己實作的，已針對 Windows 10 和 11
            的遠端桌面（NLA）測試。它傳輸桌面、指標、鍵盤、滑鼠、調整尺寸、剪貼簿、聲音，以及瀏覽器的攝影機和麥克風。不傳輸觸控。無法連線到
            Windows 家用版：它無法作為遠端桌面主機。
          </p>
          <Still
            name="windows-retina"
            caption="以 Mac 的 Retina 密度顯示 Windows 內建的遠端桌面：主機上的 Chrome 回報裝置像素比為 2。"
          />
          <ul>
            <li>
              主機透過圖形管線（MS-RDPEGFX）繪製，每個工作階段都把它直通給瀏覽器合成。這幾乎把畫面的所有工作都從閘道上拿走了。它需要
              WebGL 2 和跨來源隔離（cross-origin
              isolated）的頁面；如果代理伺服器丟掉了閘道的兩個隔離回應標頭，就會破壞這一點。主機如何繪製管線，
              <em>高品質</em>、<em>H.264 全螢幕</em>（beta）或{" "}
              <em>H.264 區域</em>（alpha），在選擇器中選擇。
              <em>H.264 全螢幕</em>{" "}
              以視訊播放，不經過合成，因此只需要瀏覽器能解碼
              H.264：無法合成的瀏覽器會以這種方式啟動該目標，其他選項會變成灰色；兩者都做不到的瀏覽器則無法啟動它。頁面無法合成管線時（WebGL
              繪圖環境（context）遺失也是原因之一），會說明這一點，並建議改用占用記憶體較少的{" "}
              <em>H.264 全螢幕</em>。
            </li>
            <li>
              <code>egfx = false</code> 讓主機改用點陣圖更新繪製，由閘道以無損
              PNG
              圖塊傳送：適用於無法合成管線的瀏覽器，且需要頻寬充裕的連線，因為這些圖塊不適合低頻寬連線、行動裝置或高動態內容。這時桌面維持固定尺寸：沒有管線時，Windows
              透過重建共享來調整尺寸，而本閘道不接受這種方式。
            </li>
          </ul>

          <h3 id="two-displays">
            兩個顯示器 <Tag kind="beta">beta</Tag>
          </h3>
          <p>
            <code>virtual_displays = 2</code>{" "}
            要求主機提供兩個顯示器，每個都是工作階段的尺寸。第二個相對於第一個的位置在選擇器中該目標下的{" "}
            <strong>第二個顯示器</strong>{" "}
            選擇：右側、左側、上方或下方，與用戶端自己第二個顯示器的位置對應。
          </p>
          <TwoDisplays
            first={
              <>
                <strong>顯示器 1</strong> 留在工作階段的頁面上
              </>
            }
            second={
              <>
                <strong>顯示器 2</strong> 在新分頁中於 <code>/display/2</code>{" "}
                開啟
              </>
            }
            drag="拖過兩個分頁之間邊緣的視窗會出現在另一個顯示器上。"
          />
          <p>
            工作階段從浮動選單顯示器選擇器中的 <em>所有顯示器</em>{" "}
            開始，它在此處保留第一個顯示器，並在選單的「顯示器」按鈕下連結到第二個，即{" "}
            <strong>開啟 顯示器 2 ↗</strong>：它在同一個瀏覽器的新分頁中開啟{" "}
            <code>/display/2</code>
            ，只顯示該顯示器，有自己的指標和鍵盤；再按一次會把那個分頁切到前景。選擇器中的{" "}
            <code>顯示器 1</code> 和 <code>顯示器 2</code>{" "}
            在本頁面單獨顯示一個顯示器。拖過兩個分頁之間邊緣的視窗會出現在另一個顯示器上，指標也一樣，無論它們的視窗如何擺放。當每個分頁都在各自的顯示器上全螢幕時，邊緣相接，視窗會出現在拖到的位置；兩個畫面之間隔著什麼，視窗就差多少。
          </p>
          <p>
            選擇 <em>所有顯示器</em> 時，顯示器選擇器和選單的{" "}
            <strong>資訊</strong>{" "}
            也提供同樣的連結。頁面開啟時就顯示該顯示器。在跟隨視窗的工作階段中，那個分頁的視窗決定顯示器
            2
            的尺寸。它需要持有工作階段之瀏覽器的登入，而且一次只在一個分頁中顯示：另一個分頁正在顯示它時，新開啟的分頁會提示它正在使用中，並在
            <strong>接管</strong>
            之前詢問，就像瀏覽器接管工作階段前會詢問一樣；被接管的分頁會說明這一點並提供{" "}
            <strong>取回</strong>。那個分頁選單中的 <strong>中斷連線</strong>{" "}
            會中斷它，單獨選擇一個顯示器會關閉它。在它沒有被顯示時開啟，會提示無法使用。啟用管線時，持有工作階段的瀏覽器只合成兩個顯示器一次並顯示其中一個；第二個顯示器的分頁從同一個畫面繪製，因此沒有任何東西被解碼兩次。在{" "}
            <em>H.264 全螢幕</em>{" "}
            下，每個顯示器都是各自的視訊串流，由其分頁自行解碼。已在一台 Windows
            11
            主機上檢驗，其中兩個顯示器的直通只透過無頭瀏覽器的通訊端檢驗過，尚未用肉眼檢查。
          </p>
          <p>
            工作階段屬於啟動它的分頁。那個分頁關閉或中斷連線時，閘道會為它保留工作階段一分鐘；在{" "}
            <em>H.264 全螢幕</em> 下，以及在 Mac 或 wlshare
            上，第二個顯示器的分頁在這段期間繼續顯示其顯示器並接受輸入，同時顯示一則通知，說明除非那個分頁恢復，否則工作階段將會結束。啟用管線時，畫面由那個分頁合成，因此第二個顯示器的分頁會提示其顯示器無法使用，並提供{" "}
            <strong>重試</strong>，供工作階段恢復後使用。
          </p>
          <p>
            第二個顯示器的分頁有自己的選單，位於一個顯示該顯示器編號 2
            的按鈕後面，而工作階段頁面上這個按鈕顯示 1 而不是
            ☰。選單裡只有該分頁自己的內容：<strong>沉浸式全螢幕</strong>
            、該顯示器的尺寸和密度，以及 <strong>中斷連線</strong>
            ；其他所有內容都留在工作階段頁面的選單中。
          </p>
          <p>
            第二個顯示器的分頁適用於有兩個實體顯示器的用戶端，每個顯示器顯示一個。只有一個顯示器的用戶端不開啟該分頁，在此處像只有一個顯示器時那樣使用第一個，或者選擇一個顯示器。手機或平板上不支援該分頁，儘管那裡沒有任何東西阻止你開啟它。
          </p>

          <h3 id="a-lossless-picture">無損畫面</h3>
          <p>
            預設情況下，Windows 主機以有損方式繪製大部分桌面，使用 RemoteFX
            Progressive 和 ClearCodec 的
            NSCodec，會讓文字和顏色稍微模糊。這由主機自己的原則決定，zDesk
            中沒有任何設定能覆寫它。要讓它無損繪製每個像素：
          </p>
          <ol className="steps">
            <li>
              <p>
                在主機上開啟本機群組原則編輯器（<code>gpedit.msc</code>
                ），前往「電腦設定 &gt; 系統管理範本 &gt; Windows 元件 &gt;
                遠端桌面服務 &gt; 遠端桌面工作階段主機 &gt;
                遠端工作階段環境」（Computer Configuration &gt; Administrative
                Templates &gt; Windows Components &gt; Remote Desktop Services
                &gt; Remote Desktop Session Host &gt; Remote Session
                Environment）。啟用{" "}
                <em>設定 RemoteFX Adaptive Graphics 的影像品質</em>（
                <em>Configure image quality for RemoteFX Adaptive Graphics</em>
                ），並設為
                <strong>不失真</strong>（<strong>Lossless</strong>
                ）。沒有群組原則編輯器的 Windows
                版本，可以在以系統管理員身分執行的命令提示字元中透過登錄進行同樣的設定：
              </p>
              <pre>
                <code>{`reg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows NT\\Terminal Services" /v ImageQuality /t REG_DWORD /d 1 /f`}</code>
              </pre>
              <p>如果網域的群組原則設定了該項，則以網域的群組原則為準。</p>
            </li>
            <li>
              <p>
                執行 <code>gpupdate /force</code>
                ，然後啟動新的工作階段：已在執行的工作階段維持它啟動時的品質。
              </p>
            </li>
            <li>
              <p>
                在選擇器中，把 <strong>圖形</strong> 保持為 <em>高品質</em>
                。這樣主機只使用無損的編碼，即 planar
                和未壓縮的矩形，並原封不動地傳給瀏覽器。
              </p>
            </li>
            <li>
              <p>
                在工作階段中開啟選單的 <strong>資訊</strong>：<em>主機畫面</em>{" "}
                一列會顯示 <em>無損（Planar）</em> 或類似內容。
                <em>有損（…）</em>{" "}
                則列出主機改用的編碼，表示原則還沒有套用到該工作階段。
              </p>
            </li>
          </ol>
          <p>
            無損的代價很高，因為主機也會無損繪製移動中的內容：光是開啟時的桌面就約
            7.6 MB，視窗中的影片約每秒 19
            MB，這還是主機自身壓縮之前的數字；該壓縮隨資料一起到達瀏覽器，可讓
            planar
            繪製減少約三分之一，捲動減少約一半。這適合區域網路。這樣的主機在
            Lossless 下不繪製 H.264，因此以 <em>H.264 全螢幕</em> 或{" "}
            <em>H.264 區域</em> 啟動的工作階段會在第一個畫格結束，並提示改以
            High quality 啟動。測量資料請見{" "}
            <a href={repo("docs/rdp-client.md#lossless-by-the-hosts-policy")}>
              Lossless, by the host's policy
            </a>
            。
          </p>
          <h3 id="full-chroma">H.264 全色度</h3>
          <p>
            H.264
            會把畫面的色彩細節減半，每四個像素只保留一個色度取樣（4:2:0），除非
            Windows 主機在 GPU
            上編碼：這時它會為靜止的部分傳送其餘的色度，由頁面在那裡把兩者還原為
            4:4:4，讓彩色文字和細的彩色線條保留更多色彩。移動的部分在停下之前維持
            4:2:0，影片則在整個播放期間都是如此。它仍然是 H.264：比{" "}
            <em>高品質</em>{" "}
            更柔和，也有自己的壓縮失真。除非原則另有規定，主機都以軟體編碼
            H.264，而沒有自己 GPU 的虛擬機器無法使用硬體編碼。要讓有 GPU
            的主機使用它：
          </p>
          <ol className="steps">
            <li>
              <p>
                在本機群組原則編輯器中與上文相同的位置，啟用{" "}
                <em>設定遠端桌面連線的 H.264/AVC 硬體編碼</em>（
                <em>
                  Configure H.264/AVC hardware encoding for Remote Desktop
                  Connections
                </em>
                ）。也可以在提高權限的命令提示字元中執行：
              </p>
              <pre>
                <code>{`reg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows NT\\Terminal Services" /v AVCHardwareEncodePreferred /t REG_DWORD /d 1 /f`}</code>
              </pre>
              <p>
                <em>H.264 全螢幕</em> 只需要這一項。
              </p>
            </li>
            <li>
              <p>
                如果也要用於 <em>H.264 區域</em>，請在同一位置啟用{" "}
                <em>遠端桌面連線優先使用 H.264/AVC 444 圖形模式</em>（
                <em>
                  Prioritize H.264/AVC 444 graphics mode for Remote Desktop
                  Connections
                </em>
                ），或執行：
              </p>
              <pre>
                <code>{`reg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows NT\\Terminal Services" /v AVC444ModePreferred /t REG_DWORD /d 1 /f`}</code>
              </pre>
              <p>
                沒有它，依區域的工作階段完全不繪製 H.264；有了它，會以 H.264
                繪製整個桌面，包括靜止的部分。
              </p>
            </li>
            <li>
              <p>
                重新啟動遠端桌面服務（這會結束已連線的工作階段）：在提高權限的
                PowerShell 中執行{" "}
                <code>Restart-Service TermService -Force</code>
                ，或重新啟動主機。
              </p>
            </li>
            <li>
              <p>
                檢查方法：以 <em>H.264 全螢幕</em> 啟動一個工作階段，開啟選單的{" "}
                <strong>資訊</strong>：主機送來第一份色度後，
                <em>主機畫面</em> 一列顯示 <em>H.264 為 4:4:4</em>；在此之前，
                以及主機以軟體編碼時，顯示 <em>H.264 為 4:2:0</em>。在主機上，
                事件檢視器的「應用程式及服務記錄檔 &gt; Microsoft &gt; Windows
                &gt; RemoteDesktopServices-RdpCoreTS &gt; Operational」中，事件
                170 會列出正在使用的硬體編碼器。
              </p>
            </li>
          </ol>
          <p>
            這兩項設定都屬於主機，作用於它的每個遠端桌面用戶端。已在搭載 Intel
            UHD Graphics 630 的 Windows 11
            上測試。頁面會把每個畫面從瀏覽器的視訊解碼器中複製出來再還原，
            只有這類主機的工作階段才需要付出這個代價；無法還原的瀏覽器以 4:2:0
            顯示。見{" "}
            <a href={repo("docs/rdp-client.md#444-and-the-hosts-policy")}>
              4:4:4 and the host's policy
            </a>
            。
          </p>
          <p>
            其他 RDP 伺服器，例如較舊的 Windows 或
            xrdp，或許剛好能用，但未經測試。請見{" "}
            <a href={repo("docs/rdp-client.md")}>The RDP client</a>。
          </p>
        </>
      ),
    },
    {
      id: "macs",
      title: (
        <>
          Mac（<code>vnc</code> 加 Apple 子類型）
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
            Mac 不需要安裝額外的軟體。為目標提供 Mac <em>帳號</em>
            的使用者名稱和密碼，而不是螢幕共享密碼：這樣會選擇 Apple Remote
            Desktop 認證，連線會進入該使用者自己的螢幕，而不是登入視窗。Mac
            必須在遠端管理（Remote
            Management）的個別使用者存取清單中授予該帳號觀察（Observe）和控制（Control）權限；預設的「所有使用者」設定會拒絕連線，回報的錯誤與憑證錯誤相同。請見{" "}
            <a href={repo("docs/apple-vnc-889.md#remote-management-access")}>
              Remote Management access
            </a>
            。
          </p>
          <Compare
            level={3}
            items={[
              {
                title: "標準模式",
                sub: <code>subtype = "ard"</code>,
                rows: [
                  ["顯示器", "Mac 的實體顯示器，一次一個或合併顯示"],
                  ["跟隨視窗", <Mark value="no">否</Mark>],
                  ["聲音", <Mark value="no">無；Mac 繼續播放</Mark>],
                  ["畫面", "Apple 的 Adaptive 直通，或閘道的圖塊"],
                ],
              },
              {
                title: "虛擬顯示器上的標準模式",
                tag: <Tag kind="unofficial">非官方</Tag>,
                sub: (
                  <>
                    <code>subtype = "ard"</code>，
                    <code>virtual_display = true</code>
                  </>
                ),
                rows: [
                  ["顯示器", "一個虛擬顯示器，期間停用實體顯示器"],
                  ["跟隨視窗", <Mark value="yes">是</Mark>],
                  ["聲音", <Mark value="no">無</Mark>],
                  [
                    "畫面",
                    <>
                      同 <code>ard</code>
                    </>,
                  ],
                ],
              },
              {
                title: "高效能模式",
                sub: <code>subtype = "ard-high-performance"</code>,
                rows: [
                  [
                    "顯示器",
                    "一個最大 3840×2160 後備像素的虛擬顯示器，或兩個（beta）",
                  ],
                  ["跟隨視窗", <Mark value="yes">是</Mark>],
                  ["聲音", <Mark value="yes">一律提供，AAC-ELD</Mark>],
                  ["畫面", "HEVC 或 H.264（beta），直通"],
                ],
              },
            ]}
          />
          <h3>標準模式</h3>
          <p>
            <strong>
              <code>subtype = "ard"</code>
            </strong>{" "}
            是螢幕共享的標準模式：Mac
            的實體顯示器，一次一個或全部，依其自身密度顯示。一次一個螢幕或合併顯示（alpha）的工作階段都以選擇器中的
            Apple 的 Adaptive（預設）啟動，它直通 Mac 自己的 Adaptive
            畫面供頁面解碼；或以 Full 品質，無損（beta）啟動，即閘道針對 Mac
            Full 品質編碼的無損圖塊。它不支援調整尺寸，也沒有聲音；Mac
            繼續在自己的輸出裝置上播放。
          </p>
          <p>
            <strong>
              在標準模式下，連接了多個顯示器的 Mac 最好設定{" "}
              <code>virtual_display = true</code>
            </strong>
            （請見下文）。工作階段只有一個虛擬顯示器，取代 Mac
            的所有顯示器，期間這些顯示器會被停用；這個顯示器的尺寸會隨瀏覽器視窗調整，因此整個桌面始終能放進視窗，不必捲動，而
            Mac
            的實體顯示器從不調整尺寸。它始終只有一個；兩個虛擬顯示器只有高效能模式才提供。合併顯示同時顯示所有螢幕，以
            100%
            顯示，因此只適合兩個並排、能放進一個瀏覽器視窗的小顯示器，再大就得不停捲動。它沒有畫面上限：每個螢幕都完整顯示，無論有多少個、加起來多大，都以瀏覽器密度對應的像素顯示，因此
            1x 瀏覽器上的 2x 螢幕仍會被縮小，由頁面或閘道完成（請見上文）。
          </p>
          <p>所有 Apple 子類型都傳輸 Mac 原生的剪貼板。</p>

          <h3>高效能模式</h3>
          <p>
            <strong>
              <code>subtype = "ard-high-performance"</code>
            </strong>{" "}
            是 Apple 檢視器中的高效能模式。Apple 只在搭載 Apple 晶片、執行 macOS
            Sonoma 14 或更新版本的 Mac 上提供此模式；真實的 Intel Mac
            已經過時，未經檢驗。Mac
            會停用其實體顯示器，把所有視窗放到一個由工作階段決定尺寸的虛擬顯示器上，最大
            3840×2160 後備像素。畫面和聲音透過 Mac 的媒體串流傳輸，即透過 SRTP
            的 HEVC 和 AAC-ELD：
          </p>
          <ul>
            <li>
              <Tag kind="beta">beta</Tag> <code>virtual_displays = 2</code> 要求
              Mac 提供兩個虛擬顯示器，即 Apple 檢視器的「2 Virtual
              Displays」，第二個在第一個右側：位置由 Mac
              決定，因此選擇器不提供其他方向。要放到其他方向，請在工作階段開啟期間到
              Mac 的「系統設定 → 顯示器 →
              排列」中調整：把第二個顯示器拖到第一個的左側、上方或下方。工作階段會跟著變化，每個分頁維持自己的顯示器，指標穿過它們現在共用的那條邊；Mac
              可能會為下一次工作階段保留這個排列，沒有保留時它又回到右側。工作階段從顯示器選擇器的{" "}
              <em>所有顯示器</em>{" "}
              開始，它在此處保留第一個顯示器，並連結到第二個：選單「顯示器」按鈕下的{" "}
              <strong>開啟 顯示器 2 ↗</strong> 會在同一個瀏覽器的新分頁中開啟{" "}
              <code>/display/2</code> 顯示第二個，與 RDP
              目標一樣，選擇器也可以單獨顯示其中任一個；在跟隨視窗的工作階段中，那個分頁的視窗決定第二個顯示器的尺寸。Mac
              為每個顯示器傳送一路串流，第二路傳到 UDP 連接埠
              5902，閘道只直通正在顯示的顯示器。與 RDP
              一樣，拖過兩個分頁之間邊緣的視窗會出現在另一個顯示器上；不建議在只有一個實體顯示器的用戶端上使用第二個顯示器的分頁，手機或平板上也不支援。
            </li>
          </ul>
          <Clip
            name="mac-two-displays"
            caption="高效能模式 Mac 的兩個虛擬顯示器顯示在 Windows 上的兩個 Chrome 分頁中，一個視窗從第一個顯示器的分頁拖到第二個，再拖回來。"
          />
          <ul>
            <li>
              Mac 向閘道的 UDP 連接埠 5900 和 5901
              傳送資料，有第二個顯示器時還有 5902，因此兩者之間的防火牆或 NAT
              必須放行。
            </li>
            <li>
              <Tag kind="qa">僅限 QA</Tag> 無法放行時，例如虛擬 Mac 位於其主機的
              NAT 之後，可以設定 <code>relay = "host:port"</code>
              ，透過在能同時連到兩者的機器上執行的{" "}
              <a href={repo("crates/zdesk-relay/README.md")}>
                <code>zdesk-relay</code>
              </a>{" "}
              連到 Mac，此時 <code>host</code> 是中繼看到的 Mac
              位址。閘道只需向外連線到中繼的一個 TCP
              連接埠，媒體串流也經由它傳輸。中繼目前沒有驗證機制。
            </li>
            <li>
              Linux 閘道的 <code>net.core.rmem_max</code> 至少要
              4194304，供畫面的通訊端使用，低於該值時記錄檔會發出警告：預設的
              212992 在 Retina 尺寸下會遺失關鍵影格。
            </li>
            <li>
              閘道不解碼 Mac 的任何一路串流：畫面以選擇器中選擇的 HEVC 或 H.264
              直通。
            </li>
            <li>
              H.264 直通不需要在頁面中加入任何東西：閘道要求 Mac 用 H.264 取代
              HEVC，瀏覽器用自己的解碼器解碼，而能解碼 H.264 的瀏覽器比能解碼
              HEVC 的多。因此預設建置不需要軟體解碼器，就能為任何具備{" "}
              <code>VideoDecoder</code> 的瀏覽器（包括
              Firefox）提供該目標；選擇器也只在這些瀏覽器中提供 H.264，沒有{" "}
              <code>VideoDecoder</code>{" "}
              時會變灰。選擇器不詢問解碼器本身：解碼器不接受 Mac 的 H.264
              的瀏覽器會在工作階段中以解碼器的錯誤說明。
            </li>
            <li>
              HEVC 直通只有在頁面啟動時的探測找到解碼路徑時才傳送
              HEVC。支援情況取決於瀏覽器、平台和
              GPU，因此以選擇器為準。閘道還可以提供{" "}
              <a href={repo("zdesk.example.toml")}>
                <code>zdesk.example.toml</code>
              </a>{" "}
              中描述的選用軟體畫面解碼器。
            </li>
            <li>
              Mac 的 HEVC 是
              4:4:4，每個像素都有一個色度取樣，彩色文字因此保持清晰。Safari
              可能只以 4:2:0 顯示它，也就是每四個像素一個色度取樣：Mac 和 iPhone
              上的 Safari 27.2 都是這樣，之後的版本可能不再如此。桌上型電腦上的
              Chrome 和 Edge 在能解碼這路 HEVC 時會保留完整的色彩。這只與 HEVC
              有關：Mac 的 H.264 在任何瀏覽器中都是 4:2:0。
            </li>
            <li>
              Mac 推送串流時會把自己的喇叭靜音，因此工作階段一律傳輸 AAC-ELD
              聲音。頁面會單獨探測它；如果無法解碼聲音，工作階段會在沒有音訊的情況下繼續，並在選單中說明原因。
            </li>
          </ul>

          <h3>
            虛擬顯示器上的標準模式 <Tag kind="unofficial">非官方</Tag>
          </h3>
          <p>
            在 <code>ard</code> 目標上設定 <code>virtual_display = true</code>
            ，會在這樣的虛擬顯示器上以標準模式開啟，支援調整尺寸，但沒有媒體串流和聲音，期間實體顯示器會被停用。這是存取連接了多個顯示器之
            Mac
            的建議方式：它的一個虛擬顯示器取代所有顯示器，而超過兩個小螢幕時，合併顯示在瀏覽器中並不實用。Apple
            的檢視器從不提供這種組合；只在 macOS 26 上測試過。
          </p>
          <p className="note">
            Apple
            沒有公開這個協定的任何文件。兩種模式都是逆向工程而來，只在測量過的
            Mac 上保證正確，macOS 的更新隨時可能改變其中任何部分。請見{" "}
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
            <a href={pagePath("zh-TW", "wlshare")}>wlshare</a> 是本專案自己的
            VNC 伺服器，針對以 wlroots 為基礎的 Wayland
            桌面。這個子類型讓閘道列出 wlshare 的私有 RFB 擴充：它針對整個桌面的
            H.264
            串流，原封不動地直通並依瀏覽器的連線調節節奏；像素密度；輸出清單；聲音；以及在勾選後啟動的工作階段中，作為桌面上
            PipeWire
            裝置的瀏覽器攝影機和麥克風。不設定子類型時，同一個伺服器會以任何 VNC
            伺服器的方式讀取。 wlshare
            本身的設定，從安裝到開機即啟動的無頭桌面，請見{" "}
            <a href={pagePath("zh-TW", "wlshare-guide")}>wlshare 指南</a>。
          </p>
          <Still
            name="wlshare-retina"
            caption={
              <>
                Sway 上的 wlshare，以 Mac 的 Retina 密度顯示：
                <code>wlr-randr</code> 回報其無頭輸出的縮放比例為
                2，瀏覽器進入沉浸式全螢幕後，尺寸從 3456×1802 變為 3456×2168。
              </>
            }
          />
          <h3>畫面</h3>
          <p>
            選擇器的「畫面」群組有四種，分為兩類：<em>自適應</em>{" "}
            依連線調整，永不無損；<em>無損（需要高頻寬）</em>{" "}
            不建議在手機或平板上使用：靜止後無損的畫面建議使用 Wi-Fi
            或更好的連線，全程無損的畫面建議使用有線連線。四種全都直通，因此沒有標籤註明這一點，也沒有任何設定項能調整它們：wlshare
            對每一種都只有一種編碼方式。
          </p>
          <Compare
            items={[
              {
                title: "視訊",
                sub: "屬於自適應，預設。wlshare 針對整個桌面編碼的 H.264，4:2:0，品質由 wlshare 決定。",
                rows: [
                  [
                    "在較慢的連線上",
                    "畫面先變粗糙，接著影格變少；桌面靜止後再變精細",
                  ],
                  ["主機處理器", "負擔較輕；主機有硬體編碼器時由硬體編碼"],
                  ["文字", "可能不夠清晰"],
                  ["無損", <Mark value="no">永不</Mark>],
                ],
              },
              {
                title: "視訊 4:4:4",
                tag: <Tag kind="alpha">alpha</Tag>,
                sub: "屬於自適應：每個像素都有一個色度取樣的視訊，編碼為三路 H.264 串流，畫面的每個平面各一路，或由 Mac 上的編碼代理程式編碼為一路 HEVC 串流。",
                rows: [
                  [
                    "在較慢的連線上",
                    "畫面先變粗糙，接著影格變少；桌面靜止後再變精細",
                  ],
                  [
                    "主機處理器",
                    "與視訊一樣，主機有硬體編碼器時由它編碼，否則使用 libx264",
                  ],
                  ["文字", "比視訊清晰"],
                  ["無損", <Mark value="no">永不</Mark>],
                ],
              },
              {
                title: "逐步無損",
                sub: "屬於無損，建議使用 Wi-Fi 或更好的連線：靜止的部分為無損的 WebP，每個移動的區域有自己的一路視訊串流。",
                rows: [
                  [
                    "連線",
                    "需要充裕的頻寬：位元組數是視訊的數倍，大面積移動時達每秒數十 Mbit",
                  ],
                  ["移動的區域", "由主機硬體編碼器或 libx264 編碼的 H.264"],
                  ["文字", "靜止後無損"],
                  ["無損", <Mark value="yes">區域停下後</Mark>],
                ],
              },
              {
                title: "完全無損",
                tag: <Tag kind="experimental">實驗性</Tag>,
                sub: "屬於無損，建議使用有線連線：每個圖塊無論靜止或移動都無損，就像 Windows 主機在其 Lossless 原則下透過 RDP 繪製的那樣。",
                rows: [
                  [
                    "連線",
                    "區域網路：靜止的桌面約為 PNG 位元組數的九分之一或更少，播放視訊時達每秒數百 Mbit",
                  ],
                  ["主機處理器", "有內容移動時比逐步無損負擔更多，以軟體編碼"],
                  ["文字", "無損"],
                  ["無損", <Mark value="yes">一律</Mark>],
                ],
              },
            ]}
          />
          <p>
            <em>視訊 4:4:4</em> 是每個像素保留一個色度取樣的視訊：H.264 的 4:2:0
            每四個像素才保留一個，因此彩色文字保持清晰。它使用的是視訊本身的編碼：畫面的三個平面各是一路
            H.264 串流，頁面以各自的解碼器解碼，再在 GPU
            上組合。它的編碼方式與視訊相同：主機有硬體 H.264
            編碼器時由它編碼，否則使用
            libx264；不帶顏色的變化，例如白底黑字，只需要其中一路串流。無論使用哪種編碼器，它佔用的處理器約為視訊的兩倍半，位元組數約少十分之一，畫面更精細；整個
            2880x1800
            畫面都在變動時，它每秒的影格數比視訊少。視訊由編碼代理程式編碼的主機，三個平面也由代理程式編碼，在虛擬機器與其宿主機之間的連線上，每秒影格數與視訊相同。在視訊變灰的地方，以及瀏覽器沒有
            WebGL 2 時，它會變灰。它需要 zDesk 0.0.538 和 wlshare
            0.0.145，或更新的版本。
          </p>
          <p>
            該代理程式在搭載 Apple 晶片的 Mac 上執行時，會改用 Mac 的硬體把{" "}
            <em>視訊 4:4:4</em> 編碼為 HEVC：整個畫面一路串流，採用頁面內建 HEVC
            解碼器接受的形式，傳給能解碼 4:4:4 HEVC
            的瀏覽器，由瀏覽器內建的解碼器或閘道的軟體解碼器解碼。桌上型電腦上的
            Chrome、Edge 和 Firefox 都可以；Safari，以及 iPhone 或 iPad
            上的所有瀏覽器，收到的是三個平面，因為其解碼器交回的 4:4:4 HEVC
            每四個像素共用一個色彩。設定為 <code>prefer-software</code>{" "}
            的主機，或超過約 3560
            萬像素的桌面，收到的也是三個平面。每一個影格都標明自己是哪一種，因此頁面能跟上代理程式的更換。它屬於盡力而為，三個平面才是要在任何地方都能用的畫面；它需要
            zDesk 0.0.540 和 wlshare 0.0.147，或更新的版本。
          </p>
          <p>
            <em>逐步無損</em>{" "}
            會在每個移動區域停下後，再以無損方式重送。它的移動區域是 wlshare 的
            H.264，因此和 <em>視訊</em>{" "}
            一樣需要瀏覽器的解碼器，在解碼器不接受時會變灰。
            <em>完全無損</em>{" "}
            無損傳送每個變更的圖塊，在較慢的連線上傳送得較少，而不會較粗糙：靜止的部分以
            RDP 的 planar
            編解碼器編碼，移動的部分在壓縮之前先由相鄰像素預測，就像 JPEG-LS
            的預測那樣。頁面自己解碼這些圖塊，就像它合成 RDP
            主機的管線那樣，因此 <em>完全無損</em>{" "}
            不需要視訊解碼器；在頁面無法合成管線時會變灰。
          </p>
          <h3>
            兩個輸出 <Tag kind="beta">beta</Tag>
          </h3>
          <p>
            剛好有兩個輸出（顯示器或無頭輸出）的桌面會列出 <em>所有顯示器</em>{" "}
            並從它開始：第一個留在此處，選單「顯示器」按鈕下的{" "}
            <strong>開啟 顯示器 2 ↗</strong> 會在同一個瀏覽器的新分頁中開啟{" "}
            <code>/display/2</code> 顯示第二個，有自己的指標和鍵盤，與有
            <a href="#two-displays">兩個虛擬顯示器</a>的 <code>rdp</code>{" "}
            目標一樣，拖過兩個分頁之間邊緣的視窗也同樣會出現在另一個顯示器上。
            <code>virtual_displays = 2</code> 要求 wlshare 提供兩個，就像要求
            Windows 主機或 Mac 那樣：在 sway 上，wlshare
            會讓合成器建立第二個無頭輸出，以兩個啟動的工作階段在要求一個（預設）時維持一個；在其他合成器上，輸出就是合成器既有的那些。
          </p>
          <h3>登入與版本</h3>
          <p>
            範例使用 wlshare 執行時所用的帳號，透過 RSA-AES 上的 PAM 驗證。如果
            wlshare 改用其 <code>[password]</code> 表格，請用{" "}
            <code>password_ref</code> 指明該密碼，並省略 <code>username</code>
            ：此時 RSA-AES 只傳送密碼。wlshare 不提供傳統 VNC 認證，因此{" "}
            <code>vnc_password_ref</code> 不適用於它。
          </p>
          <p>
            閘道和 wlshare 必須使用同一個版本的 wlshare 協定；
            <code>wlshare --version</code> 會列出某個 wlshare
            所使用的版本。連線到另一個版本的 wlshare
            時，工作階段會在連線時失敗，並指明兩個版本；把兩者中較舊的那一個升級即可解決。不變更協定的
            wlshare 發行會維持其版本不變。
          </p>
          <p>
            請見<a href={repo("docs/wlshare-density.md")}>密度</a>、
            <a href={repo("docs/wlshare-outputs.md")}>輸出</a>、
            <a href={repo("docs/wlshare-audio.md")}>音訊</a>、
            <a href={repo("docs/wlshare-camera.md")}>攝影機</a>和
            <a href={repo("docs/wlshare-microphone.md")}>麥克風</a>。
          </p>
        </>
      ),
    },
    {
      id: "other-vnc-servers",
      title: (
        <>
          其他 VNC 伺服器（<code>vnc</code>）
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
            一般目標用 <code>vnc_password_ref</code> 進行傳統 VNC 認證，或用{" "}
            <code>username</code> 和 <code>password_ref</code> 進行 RSA-AES
            認證。只要求密碼的 RSA-AES 伺服器使用 <code>password_ref</code>
            ，不設定 <code>username</code>。閘道會要求 ZRLE，所有現行的 VNC
            伺服器都支援它，此外只讀取 Raw；較舊的標準編碼、Tight
            以及其他廠商的或有損的編碼都不在清單中，畫面以無損 PNG
            圖塊傳送，不適合低頻寬連線、行動裝置或高動態內容。目標依伺服器自身的尺寸、以
            1x 顯示，不傳輸聲音、攝影機或麥克風。標準 RFB 無法表明其像素是
            HiDPI；請見{" "}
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
      title: "剪貼簿",
      body: (
        <>
          <p>
            每個工作階段都會雙向傳遞剪貼簿中的文字，所有類型的目標都一樣；只要瀏覽器允許頁面存取剪貼簿，就會自動完成：
          </p>
          <ul>
            <li>
              <strong>從這台電腦到遠端。</strong>
              在這裡複製，然後按一下回到工作階段的頁面：頁面取得焦點時會讀取這個瀏覽器的剪貼簿，並放到遠端的剪貼簿上，用遠端自己的貼上鍵即可貼上。
            </li>
            <li>
              <strong>從遠端到這台電腦。</strong>
              在遠端複製：文字在複製時就會傳過來，放到這個瀏覽器的剪貼簿上，供下次在這裡貼上。
            </li>
          </ul>
          <p>
            使用兩個顯示器時，第二個顯示器的分頁也會這麼做，由兩者中在前面的那一個完成。
          </p>
          <p>
            如果任一方向無法自動複製，可以用選單中的<strong>剪貼簿</strong>
            面板手動複製文字。
            <a href="https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API#security_considerations">
              瀏覽器的剪貼簿存取規則
            </a>
            對兩個方向的影響可能不同。
          </p>
          <ul>
            <li>
              <strong>Safari 和 Firefox。</strong>
              只有在你剛與頁面互動後，這些瀏覽器才允許頁面寫入剪貼簿。讀取時，瀏覽器還可能要求你選擇「貼上」。光是切回工作階段或收到遠端傳來的文字，可能無法自動複製。在
              Safari
              中，在工作階段裡用鍵盤在遠端複製的內容通常仍會傳過來，因為文字會在你按鍵後不久送達。
            </li>
            <li>
              <strong>Chrome、Edge 等 Chromium 瀏覽器。</strong>
              瀏覽器可能會詢問是否允許讀取剪貼簿。如果拒絕，zDesk
              就無法自動將本機的文字傳送到遠端，但仍有可能從遠端複製到本機。你可以在網站設定中變更這項權限。
            </li>
          </ul>
          <p>在所有瀏覽器中，自動複製還有以下限制：</p>
          <ul>
            <li>
              <strong>頁面沒有焦點時。</strong>
              瀏覽器只讓最前面的頁面存取剪貼簿，因此你在其他視窗或分頁時遠端所做的複製，不會放到這台電腦的剪貼簿上，之後也不會。
            </li>
            <li>
              <strong>選單或剪貼簿面板開啟時。</strong>
              這時兩個方向都不傳遞，以免你從面板複製的內容被蓋掉。
            </li>
            <li>
              <strong>再次複製同一段文字時。</strong>
              zDesk
              無法分辨你重新複製了它上次在這台電腦剪貼簿上看到的文字，還是這段文字只是仍留在那裡，因此不會再次傳送它：傳送舊文字會蓋掉遠端目前的內容。遠端剪貼簿之後有了變化時，這一點就會有影響，例如瀏覽器拒絕把遠端最近一次複製的內容放到這台電腦的剪貼簿上之後，或從面板傳送之後。這時請改從面板傳送。反方向也一樣：遠端上沒有送到這台電腦剪貼簿的複製，再複製一次也不會送到，因為
              zDesk 會把它當成同一次複製。這時請改按面板中的
              <strong>複製</strong>。
            </li>
            <li>
              <strong>非文字的內容，或超過 512 KiB 的文字。</strong>
              剪貼簿只傳遞文字，更大的複製會被拒絕而不是截斷；面板會說明它有多大。
            </li>
            <li>
              <strong>在沒有宣告剪貼簿的一般 VNC 伺服器上。</strong>
              面板會說明這一點：這樣的伺服器可能什麼都不接收。
            </li>
          </ul>

          <h3 id="the-clipboard-panel">剪貼簿面板</h3>
          <p>
            用工作階段頁面右下角的 ☰ 開啟選單（除非你把它拖到了別處），按{" "}
            <strong>剪貼簿</strong>
            。它向遠端詢問剪貼簿內容時會顯示 <em>正在取得…</em>
            ，接著開啟面板：位於視窗右下角，在手機上則沿著底部展開。面板關閉前，後面的桌面僅供檢視；按一下面板的
            ✕ 或按一下桌面即可關閉。
          </p>
          <Mockup
            name="session-menu"
            locale="zh-TW"
            caption={
              <>
                選單開啟時 ☰ 變成 ✕，桌面變暗並僅供檢視：
                <strong>剪貼簿</strong> 開啟面板。
              </>
            }
          />
          <MockupPair
            locale="zh-TW"
            items={[
              {
                name: "clipboard-fetched",
                caption: (
                  <>
                    從遠端：卡片說明它剪貼簿上的內容，<strong>複製</strong>{" "}
                    把它放到這個瀏覽器的剪貼簿上。
                  </>
                ),
              },
              {
                name: "clipboard-send",
                caption: (
                  <>
                    到遠端：把文字貼到框中，然後按 <strong>傳送</strong>。
                  </>
                ),
              },
            ]}
          />
          <p>從遠端到這台電腦：</p>
          <ol className="steps">
            <li>
              <p>
                照常在遠端複製，然後開啟面板。面板顯示 zDesk
                最近一次在遠端看到的複製內容，但不顯示文字本身：它的
                CRC32、以位元組計的長度，以及 zDesk
                看到它的時間（無法確定時顯示「未知」），可據此確認是你要的那次複製。
              </p>
            </li>
            <li>
              <p>
                按 <strong>複製</strong>
                。文字會放到這個瀏覽器的剪貼簿上，面板顯示 <em>剪貼簿已複製</em>
                。若要先閱讀，或只取其中一部分，按一下卡片：文字會在框中開啟，用這台電腦的複製鍵選取並複製。
              </p>
            </li>
            <li>
              <p>關閉面板，貼到需要的地方。</p>
            </li>
          </ol>
          <p>從這台電腦到遠端：</p>
          <ol className="steps">
            <li>
              <p>
                在這台電腦上複製，然後開啟面板。按一下卡片，把它變成文字框；在框中按一下會全選其中的內容，貼上的內容會取代它。
              </p>
            </li>
            <li>
              <p>
                用這台電腦的貼上鍵貼到框中（Ctrl+V，Mac 上為
                ⌘V；手機或平板上長按後選「貼上」），或直接輸入，然後按{" "}
                <strong>傳送</strong>。面板會顯示 <em>正在傳送…</em>{" "}
                直到遠端回應；遠端接受了文字時顯示 <em>剪貼簿已傳送到遠端</em>。
              </p>
            </li>
            <li>
              <p>關閉面板，用遠端自己的貼上鍵在遠端貼上。</p>
            </li>
          </ol>
          <p>
            <strong>傳送</strong> 會取代遠端剪貼簿上的內容。Windows 主機和
            wlshare 伺服器會告知是否接受；沒有接受時顯示{" "}
            <em>遠端沒有接受剪貼簿</em>。Mac 和一般 VNC
            伺服器不會確認任何寫入，因此在那裡傳送後會顯示{" "}
            <em>已傳送。遠端不會確認是否收到</em>；沒有收到任何回應時顯示{" "}
            <em>遠端沒有回應，可能沒有收到剪貼簿</em>
            。框下的計數以一次傳輸可攜帶的 524288 位元組（512
            KiB）為上限。在沒有宣告剪貼簿的一般 VNC
            伺服器上，面板會說明這一點，在那裡傳送後會顯示{" "}
            <em>已傳送，但這部伺服器可能會忽略</em>。不支援 Extended Clipboard
            擴充功能的一般 VNC 伺服器只能傳遞 Latin-1
            字元，自動複製和面板都一樣：其他字元（包括中文）會被 zDesk 以{" "}
            <code>?</code> 傳送。如果瀏覽器拒絕了 <strong>複製</strong>，顯示{" "}
            <em>這個瀏覽器拒絕了複製</em>
            ，請按一下卡片，改用複製鍵從框中複製文字。
          </p>
        </>
      ),
    },
    {
      id: "camera-and-microphone",
      title: "攝影機和麥克風",
      body: (
        <>
          <p>
            <strong>攝影機</strong> 和 <strong>麥克風</strong> 是{" "}
            <code>rdp</code> 或 <code>wlshare</code>{" "}
            目標在選擇器中的勾選項，用於向遠端提供這個瀏覽器的攝影機和麥克風。兩者都是
            <Tag kind="experimental">實驗性</Tag>
            功能，勾選前為關閉，並像其他選項一樣依目標記住。勾選攝影機啟動的工作階段在連線時就給遠端一台攝影機，這個瀏覽器的攝影機只在遠端有應用程式使用它時才開啟，其餘時間指示燈不亮；「資訊」卡片的
            「攝影機」
            一列會說明目前狀態。麥克風也一樣：工作階段連線時就接上，這個瀏覽器的麥克風只在遠端有程式錄音時才開啟，「資訊」卡片的
            「麥克風」一列會說明。它們針對臨時需要的情境，例如一次通話或錄製，並以盡可能低的負擔傳送：瀏覽器的
            H.264 不經轉碼直通，以及低固定位元率的單聲道語音 Opus。Apple
            目標和一般 <code>vnc</code> 目標都不提供這兩項。
          </p>
          <Table
            head={["目標", "攝影機", "麥克風"]}
            rows={[
              [
                <code>rdp</code>,
                <Mark value="yes">會重新導向攝影機的 Windows 主機</Mark>,
                <Mark value="yes">主機上有程式錄音時才啟動</Mark>,
              ],
              [
                <>
                  <code>vnc</code>，<code>wlshare</code>
                </>,
                <Mark value="yes">桌面上的 PipeWire 攝影機</Mark>,
                <Mark value="yes">一般的 PipeWire 音訊來源</Mark>,
              ],
              [
                <>
                  <code>vnc</code>，Apple 子類型
                </>,
                <Mark value="no" />,
                <Mark value="no" />,
              ],
              [<code>vnc</code>, <Mark value="no" />, <Mark value="no" />],
            ]}
          />
          <p>
            在 RDP 上，攝影機需要一台會重新導向攝影機的 Windows
            主機：工作站版本的 Windows，或安裝了遠端桌面工作階段主機角色的
            Windows Server。Windows 主機只有在上面有程式錄音時才會啟動麥克風。
          </p>
          <p>
            在 wlshare 上，攝影機是桌面上的一個 PipeWire
            攝影機，桌面上的瀏覽器只能透過搭配{" "}
            <code>xdg-desktop-portal-gtk</code> 的{" "}
            <code>xdg-desktop-portal</code> 存取它，wlshare
            的套件建議安裝這兩者；Chrome 還需要開啟{" "}
            <code>chrome://flags/#enable-webrtc-pipewire-camera</code>
            。缺少它們時，要求攝影機的網頁找不到任何攝影機。麥克風兩者都不需要：它是一個一般的
            PipeWire 音訊來源。
          </p>
        </>
      ),
    },
    {
      id: "throughput",
      title: "傳輸量",
      body: (
        <>
          <p>
            設定中有 <code>[meter]</code> 表並設為 <code>enabled = true</code>{" "}
            的閘道，會記錄每個瀏覽器與它之間傳輸的資料：寫給瀏覽器和從瀏覽器讀到的每個
            WebSocket
            資料訊框，包括標頭，依瀏覽器當時選擇的目標和通訊端分別統計，通訊端即工作階段、聲音、攝影機和麥克風各自的連線。閘道到目標的那一段不計入。閘道每秒讀取一次計數，每分鐘向其狀態目錄中的
            SQLite 資料庫寫入一次，資料庫預設為 <code>meter.sqlite3</code>，
            <code>database</code> 可另外指定；每個目標的每個通訊端保留最新的{" "}
            <code>max_records</code>{" "}
            分鐘，預設值對整週都在傳輸的通訊端而言就是一週。沒有這個表就什麼都不記錄，頁面也不提供傳輸量檢視。
          </p>
          <pre>
            <code>{`[meter]
enabled = true`}</code>
          </pre>
          <p>
            選擇器中目標下方的 <strong>傳輸量</strong>{" "}
            會開啟這個檢視，工作階段「資訊」卡片上的 <strong>傳輸量</strong>{" "}
            也可以。兩個數字區塊顯示此刻傳往瀏覽器和來自瀏覽器的速率，單位為每秒位元數，下方是該範圍的平均值和最繁忙的一秒。平均值不計沒有資料傳輸的時間：不計每個閒置的秒；圖由分鐘繪製時，則不計每個閒置的點。從紀錄讀回的範圍中，最繁忙的一秒取圖中最高的點與任一目標的任一通訊端記錄的最繁忙一秒中的較高者。再往下，每個方向各有一張該範圍的圖，各用自己的刻度，因為兩者常常相差好幾個數量級；虛線是平均值。下拉選單可以把數字區塊和圖限定在某個目標或某個通訊端，並選擇範圍：清單中的一項、從現在往回的自訂長度（
            <strong>自訂…</strong>），或開始和結束時間（
            <strong>時段…</strong>
            ）。往回五分鐘以內的範圍隨資料到來逐秒繪製。更長的範圍，以及所有指定開始和結束時間的範圍，都從紀錄中讀回：一小時以內保留每一秒，超過
            600 個點時幾秒合為一個平均點；超過一小時則由已記錄的分鐘繪製，
            <strong>所有保留的紀錄</strong> 也一律如此，無論已保留多少。
            <strong>暫停</strong> 會讓圖維持不動，直到按下 <strong>繼續</strong>
            。
          </p>
          <Mockup
            name="throughput"
            locale="zh-TW"
            caption={
              <>
                工作階段「資訊」卡片上的傳輸量，顯示捲動瀏覽了四遍的最近一分鐘：傳往瀏覽器的畫面以每秒數十百萬位元的突發傳輸，瀏覽器傳回的資料則在每秒數百千位元。
              </>
            }
          />
        </>
      ),
    },
    {
      id: "local-instances",
      title: "本機執行個體",
      body: (
        <>
          <p>
            原生安裝包含一個終端機控制平面，可以在一台電腦上執行多個閘道，每個都有自己的設定和瀏覽器來源（origin）：
          </p>
          <pre>
            <code>zdesk tui</code>
          </pre>
          <Flow
            stages={[
              {
                icon: ICON.browser,
                title: "你的瀏覽器",
                body: (
                  <p>
                    首頁位於 <code>zdesk.localhost:52380</code>
                    ，每個執行個體位於{" "}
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
                    在回送位址上占用連接埠，以 PIN
                    讓瀏覽器登入，並代理每個子網域
                  </p>
                ),
              },
              {
                icon: ICON.gateway,
                title: "執行個體",
                body: <p>每個都是一個閘道，有自己的設定，從 TUI 啟動和停止</p>,
              },
            ]}
            hops={["僅限回送位址", "各自透過私有的 Unix 通訊端或具名管道"]}
          />
          <p>
            它只監聽回送位址，預設連接埠為 52380，可以用 <code>--port</code> 或{" "}
            <code>ZDESK_TUI_PORT</code>{" "}
            變更；連接埠已被其他程式占用時拒絕啟動。開啟{" "}
            <a href="http://zdesk.localhost:52380">
              http://zdesk.localhost:52380
            </a>
            ；每個執行中的執行個體位於{" "}
            <code>{"http://<instance>.zdesk.localhost:52380"}</code>
            。它只回應這些名稱，而且只在自己的連接埠上回應。該連接埠上的{" "}
            <code>localhost</code>、<code>127.0.0.1</code> 和 <code>[::1]</code>{" "}
            會被重新導向到 <code>zdesk.localhost</code>
            。其他主機名稱或連接埠一律拒絕，因此以其他主機名稱或連接埠到達的通道或連接埠轉送進不了
            TUI；但以該連接埠上的 <code>zdesk.localhost</code>{" "}
            到達、或把主機名稱改寫成它的通道或轉送，仍然可以進入。
          </p>
          <h3>第一次執行</h3>
          <ol className="steps">
            <li>
              <p>
                執行 <code>zdesk tui</code>
                。第一次啟動會先詢問語言，接著顯示執行個體清單，這時清單是空的，上方是登入用的
                PIN。
              </p>
            </li>
            <li>
              <p>
                按 <kbd>n</kbd>，輸入名稱，例如 <code>work</code>，再按{" "}
                <kbd>Enter</kbd>。新執行個體的設定畫面隨即開啟，並已選取
                <em>+ 新增目標</em>。
              </p>
            </li>
            <li>
              <p>
                按 <kbd>Enter</kbd>，選擇目標的類型，例如「Windows
                遠端桌面」。在表單中，游標所在的那一列可以直接輸入，
                <kbd>Enter</kbd> 保留這一列並移到下一列，<kbd>↓</kbd>{" "}
                也一樣。標有<em>必填</em>
                的列都要填寫。密碼從<em>密碼參照</em>
                這一列輸入，需輸入兩次，並加密保存。
              </p>
            </li>
            <li>
              <p>
                在最後一列<em>檢查並儲存</em>上按 <kbd>Enter</kbd>
                ，檢視即將寫入設定的各行，再按一次 <kbd>Enter</kbd>{" "}
                儲存；在任何一列按 <kbd>Ctrl+S</kbd> 也一樣。按 <kbd>n</kbd>{" "}
                可以繼續新增目標，按 <kbd>Esc</kbd> 返回清單。
              </p>
            </li>
            <li>
              <p>
                按 <kbd>s</kbd> 啟動執行個體，狀態變成<em>執行中</em>後，按{" "}
                <kbd>o</kbd> 在瀏覽器中開啟它。
              </p>
            </li>
            <li>
              <p>
                輸入存取面板中的 PIN。瀏覽器接著顯示該執行個體的
                <a href="#starting-a-session">目標選擇器</a>：選擇目標，然後按下
                <strong>開始</strong>。
              </p>
            </li>
          </ol>
          <Mockup
            name="tui-list"
            locale="zh-TW"
            caption={
              <>
                清單中有三個執行個體：<code>work</code> 正在執行，
                <code>home</code> 已停止，<code>lab</code> 的設定無法剖析，按{" "}
                <kbd>Enter</kbd> 可以檢視原因。上方的存取面板顯示登入用的
                PIN，最下面一列是最常用的按鍵。
              </>
            }
          />
          <Mockup
            name="tui-configure"
            locale="zh-TW"
            caption={
              <>
                在清單中按 <kbd>Enter</kbd> 開啟的 <code>work</code>{" "}
                設定畫面，其中有 Windows、Mac 和 wlshare 目標各一個。在這裡{" "}
                <kbd>Enter</kbd> 同樣編輯選取的列；由於該執行個體正在執行，按{" "}
                <kbd>r</kbd> 會以儲存後的設定重新啟動它。
              </>
            }
          />
          <Mockup
            name="local-instance"
            locale="zh-TW"
            caption={
              <>
                在瀏覽器中以 <code>work.zdesk.localhost:52380</code> 開啟的{" "}
                <code>work</code> 執行個體，正在與其 <code>wayland</code>{" "}
                目標進行工作階段。右下角的按鈕會開啟 zDesk 的選單。
              </>
            }
          />
          <h3>按鍵</h3>
          <Keys
            head={["按鍵", "操作"]}
            rows={[
              [["↑", "↓", "k", "j"], "選擇執行個體"],
              [["n"], "建立執行個體"],
              [
                ["Enter"],
                <>
                  在 TUI
                  自己的畫面上設定它：目標及其密碼，以及設定的其餘部分；每個值在離開所在的列時即檢查，儲存前逐行列出將寫入的內容。這些畫面使用同樣的按鍵：
                  <kbd>n</kbd> 新增，<kbd>m</kbd> 重新命名，<kbd>D</kbd> 刪除，
                  <kbd>Esc</kbd> 返回。在畫面中按 <kbd>E</kbd> 可用{" "}
                  <code>$VISUAL</code> 或 <code>$EDITOR</code>（<code>vi</code>
                  ，Windows 上為記事本）編輯 <code>zdesk.toml</code>
                  。無法剖析的設定會顯示其錯誤，按 Enter
                  即在編輯器中開啟，清單中標為 <code>無效</code>
                  。變更在執行個體重新啟動後生效
                </>,
              ],
              [["s", "x", "r"], "啟動、停止、重新啟動執行個體"],
              [["a"], "啟動所有已停止的執行個體"],
              [["m"], "重新命名已停止的執行個體；它隨新名稱換到新網址"],
              [
                ["D"],
                <>
                  輸入 <code>delete</code>{" "}
                  一字後，刪除已停止的執行個體及其目錄中的一切，包括其密碼
                </>,
              ],
              [["o"], "在瀏覽器中開啟執行中的執行個體"],
              [["i"], "顯示其設定"],
              [["R"], "重新掃描執行個體目錄，並重新載入 TUI 設定"],
              [
                ["K", "J"],
                <>
                  在清單中上移或下移該執行個體，順序存放在 <code>tui.toml</code>{" "}
                  中
                </>,
              ],
              [["d"], "在檔案管理員中開啟執行個體目錄"],
              [
                ["E"],
                <>
                  編輯 TUI 設定 <code>tui.toml</code>，儲存後即生效
                </>,
              ],
              [
                ["L"],
                "選擇 TUI 及其提供的頁面所用的語言；執行中的執行個體在下次啟動時改用它",
              ],
              [["P"], "為下一個瀏覽器顯示新的登入 PIN，並重新開始計時"],
              [
                ["c"],
                "透過終端機把目前的登入 PIN 複製到剪貼簿（OSC 52，或 tmux 緩衝區）",
              ],
              [["?"], "列出所有按鍵"],
              [
                ["q"],
                <>
                  停止所有執行個體並離開，有執行個體在執行時先詢問。
                  <kbd>Esc</kbd> 只返回上一個畫面，從不離開
                </>,
              ],
            ]}
          />
          <h3>執行個體及其密碼</h3>
          <p>執行個體根目錄下的每個直接子目錄就是一個執行個體：</p>
          <Table
            head={["平台", "執行個體根目錄"]}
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
            可以用 <code>--instances-dir</code>{" "}
            指定其他目錄。根目錄只有你的帳號能存取，因為設定中包含憑證。執行個體的設定與閘道的設定有相同的{" "}
            <code>[branding]</code> 和 <code>[[targets]]</code>，但沒有{" "}
            <code>[server]</code> 區塊：TUI
            占用連接埠，並把每個子網域代理到該執行個體私有的 Unix
            通訊端或具名管道。同一時間只能有一個 TUI
            使用同一個根目錄；指定同一根目錄的第二個 TUI
            會拒絕啟動。請把根目錄放在本機磁碟上，不要放在 NFS
            或其他網路共用上：執行個體以 SQLite
            儲存計量資料，並仰賴檔案鎖定，這兩者在網路共用上都不可靠。
          </p>
          <p>
            TUI 本身的設定存放在執行個體根目錄中的 <code>tui.toml</code>。其中的{" "}
            <code>language</code> 是 TUI 及其提供的每個頁面的語言（請見
            <a href="#language">語言</a>）：沒有指定時，例如第一次啟動時，TUI
            會在顯示清單之前詢問，之後按 <kbd>L</kbd> 變更。其中的{" "}
            <code>order</code> 依名稱列出執行個體：TUI
            和首頁先依此順序顯示這些執行個體，其餘的依名稱排在後面。<kbd>K</kbd>{" "}
            和 <kbd>J</kbd> 移動執行個體時會寫入 <code>order</code>，
            <kbd>L</kbd> 會寫入語言，因此這個檔案很少需要手動編輯。
          </p>
          <pre>
            <code>{`language = "zh-TW"
order = ["work", "home"]`}</code>
          </pre>
          <p>
            指明了加密密碼的設定需要主密碼才能啟動（請見
            <a href="#target-passwords">目標密碼</a>）。TUI
            從鑰匙圈中取得主密碼，第一次時在那裡產生，然後只把每個 worker
            自己設定的金鑰交給它。從另一個帳號的鑰匙圈複製來的執行個體設定在本帳號下無法開啟：刪除其{" "}
            <code>[master]</code>，把 <code>[passwords]</code>{" "}
            下的每個值改為空（<code>name = ""</code>
            ），讓目標參照的名稱仍然存在，再在每個目標的 <code>
              密碼參照
            </code>{" "}
            一列（<kbd>Enter</kbd>）重新設定密碼。儲存的第一個密碼會寫入新的{" "}
            <code>[master]</code>。
          </p>
          <h3>以 PIN 登入</h3>
          <Flow
            stages={[
              {
                icon: ICON.pin,
                title: "顯示 PIN",
                body: (
                  <p>
                    六位數，形如 <code>123-456</code>
                    ，顯示在執行個體清單上方的存取面板中，附上它到期的時刻，即十分鐘後
                  </p>
                ),
              },
              {
                icon: ICON.browser,
                title: "一個瀏覽器登入",
                body: <p>這次登入可進入首頁和所有執行個體，直到 TUI 結束</p>,
              },
              {
                icon: ICON.key,
                title: (
                  <>
                    按 <kbd>P</kbd> 給下一個瀏覽器
                  </>
                ),
                body: (
                  <p>
                    已使用、已到期或已撤銷的 PIN 不再有效；新的 PIN
                    會重新開始計時
                  </p>
                ),
              },
            ]}
            hops={[
              "只需輸入一次，帶不帶連字號皆可",
              "面板改為顯示這次登入，取代 PIN",
            ]}
          />
          <p>
            瀏覽器以 PIN 登入。TUI 執行個體清單上方的存取面板會顯示一組六位數
            PIN 以及它到期的時刻，也就是產生後十分鐘。PIN 以{" "}
            <code>123-456</code>{" "}
            的形式、用獨立的顏色顯示，連按兩下即可選取整組；<kbd>c</kbd>{" "}
            會以同樣的形式透過終端機（OSC 52）把它送到剪貼簿，透過 SSH
            時也能送到你自己的剪貼簿。在 tmux 中，它會進入 tmux 緩衝區，tmux
            在預設的 <code>set-clipboard</code>{" "}
            設定下會再把它傳給終端機的剪貼簿。沒有任何終端機會確認這次寫入，Apple
            的 Terminal.app 則會直接丟棄它，因此如果貼上後得不到
            PIN，請改為選取它。PIN 欄位接受帶或不帶連字號的 PIN。PIN
            只需輸入一次，直接在瀏覽器開啟的頁面上輸入即可，首頁或執行個體頁面皆可，登入後瀏覽器仍停留在原頁面。這一次登入對首頁和所有執行個體都有效。其他分頁中仍停在
            PIN 頁面的，切換回去後會改為提示直接繼續。
          </p>
          <p>
            PIN
            是一次性的，只能讓一個新瀏覽器登入：登入成功後，存取面板不再顯示這組
            PIN，改為顯示有瀏覽器在何時登入，這組 PIN 也隨之失效。<kbd>P</kbd>{" "}
            為下一個瀏覽器顯示新的 PIN 並重新開始計時。輸錯五次後 PIN
            會被撤銷，在以 <kbd>P</kbd> 顯示新的 PIN
            之前，所有輸入都會被拒絕。PIN
            表單會說明原因：已使用、已到期或已撤銷。PIN
            只保護新的登入。已經登入的瀏覽器在 PIN
            被使用、到期或被取代後、在其執行個體重新啟動後都維持登入。只有結束
            TUI 才會讓它登出。
          </p>
          <p className="warning">
            PIN 能擋住看不到 TUI 終端機的人，但有一個缺口：cookie
            不區分連接埠，電腦上的其他帳號如果在另一個連接埠以{" "}
            <code>zdesk.localhost</code>{" "}
            或其下的名稱提供頁面，並讓你開啟指向它的連結，就能取得已登入瀏覽器的登入。
            <strong>
              不要在與不應存取這些桌面的使用者共用的電腦上執行{" "}
              <code>zdesk tui</code>。
            </strong>
          </p>
          <p>
            私有檔案和 worker 端點可以防止其他本機使用者取得憑證。瀏覽器從不持有
            worker 的權杖：TUI
            代替已登入的瀏覽器出示它。瀏覽器進入閘道只有兩種方式：這組
            PIN，或獨立閘道的使用者名稱和密碼。
          </p>
          <p>
            請見{" "}
            <a
              href={repo(
                "docs/architecture.md#local-multi-instance-control-plane",
              )}
            >
              Local multi-instance control plane
            </a>
            。安裝 zDesk 的方法，請見
            <a href={`${pagePath("zh-TW", "home")}#quick-start`}>快速入門</a>
            ，或
            <a href={REPO}>儲存庫</a>中的
            <a href={repo("docs/install.zh-TW.md")}>安裝 zDesk</a>。
          </p>
        </>
      ),
    },
  ],
};

export default guide;

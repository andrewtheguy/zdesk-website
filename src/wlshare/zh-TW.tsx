import { pagePath } from "../content";
import { Cards, Clip, Still, StillPair } from "../guides/visuals";
import type { WlshareText } from "./text";

const WLSHARE = "https://github.com/andrewtheguy/wlshare";
const guide = pagePath("zh-TW", "wlshare-guide");

const text: WlshareText = {
  title: "wlshare",
  description:
    "用 wlshare 共享 Linux Wayland 桌面。這款 VNC 伺服器支援 sway、labwc 等 wlroots 合成器，搭配 zDesk 可使用 HiDPI 縮放、音訊與雙螢幕。",
  tagline: "專為 zDesk 設計、適用於 wlroots 桌面的 Linux VNC 伺服器。",
  intro: (
    <>
      在 sway 或 labwc 工作階段中執行 wlshare。透過 zDesk
      連線後，你可以聆聽桌面音訊、使用瀏覽器的攝影機和麥克風，或在另一個分頁開啟第二部顯示器。wlshare
      採用 <a href={`${WLSHARE}/blob/main/LICENSE`}>MIT 授權條款</a>開放原始碼。
    </>
  ),
  rolling: "wlshare 採滾動式發行，請在安裝前選擇版本。",
  packages: (
    <>
      wlshare 需要 wlroots 0.19 以上版本才能擷取游標。發行版內建的 wlroots 0.19
      以上版本就夠用，Ubuntu 26.04 已內建所需版本。在 Debian trixie 上，請從{" "}
      <a href="#install">wlshare 的 APT 套件庫</a>安裝 wlroots 以及以它建置的
      sway 或 labwc，這些套件都是原樣重新建置的。
    </>
  ),
  heroCaption: "在 Mac 的 Chrome 中以 Retina 解析度觀看 sway 桌面播放的影片。",
  demoHeading: "示範",
  demoIntro:
    "在 Mac 的 Chrome 中錄製的 zDesk 工作階段：瀏覽器進入和離開全螢幕時，Linux 桌面會跟著調整大小。",
  features: [
    {
      icon: "size",
      title: "HiDPI 縮放",
      body: (
        <>
          若合成器支援
          wlr-output-management，無頭顯示器會配合瀏覽器視窗的大小與像素密度。實體顯示器會沿用原本的縮放比例。
        </>
      ),
    },
    {
      icon: "picture",
      title: "影片與無損模式",
      body: (
        <>
          全螢幕 H.264 影片由主機的硬體編碼器或 libx264
          編碼，並配合連線狀況調整。若要讓文字更清晰，可試用 4:4:4
          色彩模式（alpha），透過三路 H.264 或 Mac 編碼代理程式提供的 HEVC
          傳送。使用 Wi-Fi
          時，可用無損圖塊顯示靜態畫面，只在變動區域傳送影片。有線網路還可試用全無損圖塊（實驗性功能）。
        </>
      ),
    },
    {
      icon: "sound",
      title: "桌面音訊",
      body: (
        <>
          啟用音訊後，wlshare 會成為 PipeWire 的預設輸出裝置，並以 Opus 或無損
          FLAC 格式傳送使用該裝置的應用程式音訊。無頭桌面無須音效卡。
        </>
      ),
    },
    {
      icon: "camera",
      title: "攝影機與麥克風（實驗性功能）",
      body: (
        <>
          透過 PipeWire
          將攝影機與麥克風分享給遠端應用程式。瀏覽器只在應用程式使用裝置時才會啟用該裝置。
        </>
      ),
    },
    {
      icon: "displays",
      title: "雙螢幕（測試版）",
      body: (
        <>
          選擇要共享的顯示器。第二個連線會顯示第一個旁邊的另一部顯示器，zDesk
          會在另一個分頁開啟它。在 sway 上要求兩部虛擬顯示器時，wlshare
          會建立第二個無頭輸出。
        </>
      ),
    },
    {
      icon: "lock",
      title: "兩種登入方式",
      body: (
        <>
          可透過 PAM 驗證系統帳號，或另設密碼並以 Argon2
          雜湊值儲存。兩種方式都使用 RSA-AES。wlshare 不支援傳統的
          VncAuth：它會把密碼截斷為八個字元，且工作階段以明文傳輸。
        </>
      ),
    },
    {
      icon: "monitor",
      title: "有無螢幕皆可使用",
      body: (
        <>
          可使用 sway、labwc 或其他支援
          <a href={`${guide}#what-it-needs`}>必要 wlroots 通訊協定</a>
          的合成器，無頭執行或接上顯示器皆可。用戶端會將游標與桌面影像分開繪製。
        </>
      ),
    },
    {
      icon: "key",
      title: "一次只允許一個用戶端連線",
      body: (
        <>
          新連線登入後會接管桌面，原有的用戶端會斷線。若用戶端意外關閉，重新連線即可取回控制權。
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
                title: "開機啟動無頭桌面",
                body: (
                  <>
                    啟用 lingering，將 sway 或 labwc 設為 systemd
                    使用者服務。即使無人登入，桌面與 wlshare 也能隨系統啟動。
                    <a href={`${guide}#headless`}>設定無頭桌面</a>
                  </>
                ),
              },
              {
                title: "切換本機與遠端桌面",
                body: (
                  <>
                    設定 <code>wlshare watch</code>
                    ，讓它在連線時關閉實體螢幕並將視窗移至虛擬顯示器，斷線後自動還原。
                    <a href={`${guide}#at-the-console`}>設定自動切換</a>
                  </>
                ),
              },
              {
                title: "在 labwc 上執行 LXQt",
                body: (
                  <>
                    在 labwc 上執行
                    LXQt，即可使用可重疊的視窗、面板、應用程式選單和檔案管理員。
                  </>
                ),
              },
              {
                title: "解鎖登入金鑰圈",
                body: (
                  <>
                    在無頭桌面上，可設定
                    PAM，讓你用系統密碼登入時一併解鎖金鑰圈。
                    <a href={`${guide}#keyring`}>設定金鑰圈存取權</a>
                  </>
                ),
              },
              {
                title: "用一個閘道連線到多個桌面",
                body: (
                  <>
                    在同一個 zDesk 閘道中，將各個 Linux 桌面和 Windows、Mac
                    電腦分別新增為目標。閘道可在容器或 Kubernetes Pod 中執行。
                  </>
                ),
              },
            ]}
          />
          <Still
            name="wlshare-lxqt"
            caption="Chrome 以 2× 顯示在 labwc 上執行的 LXQt 桌面，已開啟檔案管理員和終端機。"
          />
        </>
      ),
    },
    {
      id: "through-zdesk",
      title: "透過 zDesk",
      body: (
        <>
          <p>
            在 zDesk 的 <code>vnc</code> 目標中設定{" "}
            <code>subtype = "wlshare"</code>
            ，即可啟用縮放、音訊與顯示器選擇。省略此項時，zDesk 會使用標準
            VNC，以 1× 顯示且沒有聲音。
          </p>
          <StillPair
            items={[
              {
                name: "wlshare-sway",
                caption: "設定 wlshare 子類型後，視窗以 2× 顯示完整桌面。",
              },
              {
                name: "wlshare-plain-vnc",
                caption:
                  "標準 VNC 以 1× 顯示，同一視窗只能顯示四分之一的桌面。",
              },
            ]}
          />
          <Clip
            name="wlshare-two-outputs"
            caption="兩個 Chromium 視窗各顯示一個 sway 輸出，影片在兩個輸出之間來回移動。"
          />
        </>
      ),
    },
    {
      id: "vnc-client",
      title: "使用其他 VNC 用戶端",
      body: (
        <>
          <p>
            TigerVNC 等 RFB 3.8
            用戶端可顯示桌面，但不支援音訊、攝影機和麥克風。啟用身分驗證後，用戶端必須支援
            RSA-AES。<a href={`${guide}#vnc-client`}>使用 TigerVNC 連線</a>
          </p>
          <Still
            name="wlshare-tigervnc"
            caption="TigerVNC 會依檢視器視窗大小調整無頭桌面，以 1× 顯示。"
          />
        </>
      ),
    },
    {
      id: "install",
      title: "安裝",
      body: (
        <>
          <p>
            請選擇適用於你所用發行版的指令（amd64 或 arm64）。將{" "}
            <code>0.0.x</code> 換成{" "}
            <a href={`${WLSHARE}/releases`}>wlshare 版本號碼</a>。兩個範例都安裝
            sway。若要使用 labwc，請將 <code>sway</code> 改成 <code>labwc</code>
            。
          </p>
          <p>
            <strong>Debian trixie</strong> 需要從 wlshare 的 APT 套件庫安裝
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
            <strong>Ubuntu 26.04</strong> 已內建所需的 wlroots 套件。
          </p>
          <pre>
            <code>{`sudo apt update && sudo apt install sway
curl -fsSLO ${WLSHARE}/releases/download/v0.0.x/wlshare-resolute-$(dpkg --print-architecture).deb
sudo apt install ./wlshare-resolute-$(dpkg --print-architecture).deb`}</code>
          </pre>
          <p>
            <strong>啟動 wlshare</strong> 前，請先啟動 sway 或 labwc
            工作階段，確認 systemd 使用者管理員已收到{" "}
            <code>WAYLAND_DISPLAY</code>
            ，再於工作階段中執行下列指令。單獨安裝合成器不會啟動工作階段，沒有工作階段時
            wlshare 會在開始監聽前結束。新電腦或無頭電腦請先
            <a href={`${guide}#headless`}>設定無頭桌面</a>。
          </p>
          <pre>
            <code>{`systemctl --user enable --now wlshare.service`}</code>
          </pre>
          <p>
            wlshare 預設監聽 <code>127.0.0.1:5900</code>
            ，無須身分驗證。若閘道在另一台電腦上，請參閱
            <a href={`${guide}#who-may-connect`}>存取設定</a>和{" "}
            <a href={`${guide}#through-zdesk`}>zDesk 目標設定</a>。
          </p>
        </>
      ),
    },
  ],
};

export default text;

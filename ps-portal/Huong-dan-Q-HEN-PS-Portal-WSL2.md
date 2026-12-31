# Hướng dẫn Jailbreak PS Portal và cài Android 15 bằng Q-HEN trên Windows (WSL2)

**Cập nhật: 31/12/2026**

## Nguồn gốc hướng dẫn

Hướng dẫn gốc thuộc dự án [Q-HEN của TheOfficialFloW](https://github.com/TheOfficialFloW/Q-HEN), cùng dự án root PS Portal của [milh0usec](https://github.com/milh0usec/psportal-6.0.0-root). Mình không phải tác giả của Q-HEN hay các công cụ jailbreak.

Mình chỉ biên soạn lại hướng dẫn bằng tiếng Việt, bổ sung các bước dành cho Windows/WSL2, kinh nghiệm xử lý lỗi và quy trình mình đã thực hiện thành công trên PS Portal của mình. Nội dung cũng được đối chiếu với tài liệu dự án ngày 31/12/2026; các thay đổi mới chưa được kiểm thử lại toàn bộ trên thiết bị thứ hai. Một số kinh nghiệm bổ sung dành cho Windows được tham khảo từ [mbcrump/psportal-qhen-windows](https://github.com/mbcrump/psportal-qhen-windows) và điều chỉnh theo cấu trúc công cụ Q-HEN mới nhất.

## Miễn trừ trách nhiệm

> Hướng dẫn này được chia sẻ nhằm mục đích tham khảo. Việc jailbreak, mở khóa bootloader và cài hệ điều hành không chính thức có thể gây mất dữ liệu, mất bảo hành, lỗi phần mềm hoặc hư hỏng thiết bị vĩnh viễn (brick).
>
> Người thực hiện tự quyết định, tự chịu trách nhiệm về mọi rủi ro và hậu quả phát sinh. Người chia sẻ hướng dẫn không chịu trách nhiệm đối với thiệt hại, mất dữ liệu hoặc hư hỏng thiết bị do việc thực hiện hướng dẫn, trong phạm vi pháp luật cho phép.
>
> Nếu không chắc chắn ở bất kỳ bước nào, hãy dừng lại và kiểm tra trước khi tiếp tục.

## 1. Kiểm tra thiết bị tương thích

| Model PS Portal | Hỗ trợ |
|---|---|
| CFI-Y1000 | ✅ |
| CFI-Y1001 | ✅ |
| CFI-Y1016 | ✅ |
| CFI-Y2100 | ❌ |
| CFI-Y2105 | ❌ |
| CFIJ-18100 | ❌ |

**Firmware yêu cầu: 7.3.0 trở xuống.**

- Firmware thấp hơn 6.0.0 (ví dụ 1.0.0 hoặc 5.1.0): cập nhật lên 6.0.0 thông qua Q-HEN.
- Firmware 6.0.0–7.3.0: không cần cập nhật.
- Firmware cao hơn 7.3.0: không nằm trong phạm vi hỗ trợ của hướng dẫn này.

### Chuẩn bị

- PC chạy Windows 11, 22H2 trở lên.
- Cáp USB-C hỗ trợ truyền dữ liệu.
- PC và PS Portal sử dụng cùng mạng LAN.
- Portal còn ít nhất 60% pin (đề xuất), nên cắm sạc.
- PC có ít nhất 50 GB dung lượng trống (đề xuất).
- Sao lưu dữ liệu cần thiết.
- Từ đầu đến khi cài Android thành công, không cho Portal kết nối Wi-Fi không qua Q-HEN để tránh cập nhật ngoài ý muốn. Nếu chưa chuẩn bị xong PC, để Portal ngoại tuyến.

> **CẢNH BÁO:** Mở khóa bootloader sẽ xóa dữ liệu và cài đặt trên PS Portal. Hiện chưa có phương thức cứu brick công khai bằng EDL. Chỉ thực hiện trên thiết bị tương thích và khi đã chấp nhận rủi ro.

---

# ĐỌC TRƯỚC — PHÂN BIỆT CÁC CỬA SỔ TERMINAL

Trong hướng dẫn này sẽ dùng **hai cửa sổ Ubuntu WSL** và **một cửa sổ Windows PowerShell**. Không cần mở tất cả ngay từ đầu.

| Tên trong hướng dẫn | Mở khi nào? | Dùng để làm gì? |
|---|---|---|
| **Cửa sổ P — Windows PowerShell (Administrator)** | Bước 1 | Cài WSL, USBIPD, thiết lập mạng và chuyển USB sang WSL. Không nhập lệnh Linux tại đây. |
| **Cửa sổ 1 — Ubuntu WSL** | Bước 4 | Cài công cụ, build Q-HEN, chuẩn bị Jailbreak. Từ bước 13, cửa sổ này chạy proxy liên tục. |
| **Cửa sổ 2 — Ubuntu WSL** | Bước 17 | Kết nối ADB, giải mã firmware, mở khóa bootloader, build GSI và sideload. |

## Cách mở Windows PowerShell

1. Bấm phím **Windows** trên bàn phím.
2. Gõ **PowerShell**.
3. Để mở cửa sổ P, bấm chuột phải vào Windows PowerShell → **Run as administrator** → chọn Yes nếu Windows hỏi.
4. Dòng nhắc lệnh Windows thường có dạng `PS C:\WINDOWS\system32>`. Đây vẫn là Windows, không phải Ubuntu.

## Cách mở một cửa sổ Ubuntu WSL mới

1. Từ Windows, bấm phím Windows, tìm PowerShell và mở **một cửa sổ mới** (không đóng cửa sổ đang chạy proxy).
2. Nhập:

```powershell
wsl -d Ubuntu-24.04
```

3. Sau khi thấy dòng nhắc lệnh dạng `tenuser@tenmay:~$` hoặc `tenuser@tenmay:/mnt/c/WINDOWS/system32$`, bạn đã vào Ubuntu.

**Mẹo cho người mới:** Chỉ copy phần lệnh bên trong khung code, không copy chữ `PS C:\...` hoặc dấu nhắc lệnh `$`. Nhập từng khối theo thứ tự, chờ khối trước hoàn tất mới làm tiếp. Nếu dán vào bị dính ký tự `^[[200~` hoặc dấu `~` ở cuối, xóa dòng lỗi và gõ lại bằng tay. Khi Ubuntu yêu cầu mật khẩu sudo, gõ mật khẩu đã tạo lúc cài Ubuntu; lúc nhập sẽ không hiện ký tự trên màn hình.

> Không bấm Ctrl+C hoặc đóng cửa sổ đang chạy proxy, mở khóa bootloader hoặc sideload trong lúc tiến trình đang thực hiện. Đến bước 17 mới mở cửa sổ 2.

---

# PHẦN 1 — CÀI ĐẶT MÔI TRƯỜNG WINDOWS

## Bước 1. Cài WSL2 Ubuntu

🪟 **Thao tác tại Cửa sổ P — Windows PowerShell (Administrator).**

Mở Cửa sổ P như phần hướng dẫn phân biệt Terminal ở trên. Nếu chưa có Ubuntu-24.04, chạy:

```powershell
wsl --install -d Ubuntu-24.04
```

Cập nhật WSL:

```powershell
wsl --update
```

Khởi động lại PC nếu được yêu cầu. Nếu cài mới Ubuntu, mở Ubuntu và hoàn tất việc tạo tài khoản Linux.

Kiểm tra:

```powershell
wsl -l -v
```

Kết quả phải có Ubuntu-24.04 và VERSION là `2`. Nếu Ubuntu-24.04 đã cài nhưng đang ở WSL 1, chỉ chuyển sang WSL 2 tại giai đoạn này:

```powershell
wsl --set-version Ubuntu-24.04 2
```

Nếu Ubuntu đã ở WSL 2 thì không cần cài lại.

## Bước 2. Thiết lập mạng WSL

🪟 **Tiếp tục tại Cửa sổ P — Windows PowerShell.**

Trong PowerShell, chạy:

```powershell
notepad $env:USERPROFILE\.wslconfig
```

Thêm cấu hình sau (giữ lại thiết lập khác nếu đã có, không tạo trùng mục `[wsl2]`):

```ini
[wsl2]
networkingMode=mirrored
```

Lưu file, sau đó chạy:

```powershell
wsl --shutdown
```

Chế độ mirrored giúp các thiết bị trong mạng LAN kết nối trực tiếp đến dịch vụ chạy trên WSL. Xem [hướng dẫn mạng WSL của Microsoft](https://learn.microsoft.com/en-us/windows/wsl/networking).

Chỉ thực hiện bước tắt WSL ở giai đoạn chuẩn bị này, không tắt WSL trong khi đang cài hoặc mở khóa Portal.

## Bước 3. Cài USBIPD

🪟 **Tiếp tục tại Cửa sổ P — Windows PowerShell.**

Cài trước để tránh phát sinh lỗi khi đến bước kết nối USB. USBIPD cần thiết cho phương án sideload qua WSL đã được mình sử dụng thành công. Nếu chọn sideload bằng ADB Windows ở phương án B (bước 26) thì không cần USBIPD.

```powershell
winget install --interactive --exact dorssel.usbipd-win
```

Hoàn tất yêu cầu cài đặt hoặc khởi động lại PC nếu trình cài đặt yêu cầu, trước khi đụng đến Portal. Sau khi cài xong, đóng và mở lại Cửa sổ P bằng quyền Administrator (lúc này chưa có proxy đang chạy), rồi kiểm tra:

```powershell
usbipd --version
```

Nếu xuất hiện số phiên bản là thành công.

---

# PHẦN 2 — CÀI ĐẶT Q-HEN

## Bước 4. Mở Ubuntu

🐧 **Mở Cửa sổ 1 — Ubuntu WSL mới.**

1. Giữ Cửa sổ P (Windows PowerShell) để dùng về sau.
2. Bấm phím Windows → gõ PowerShell → Enter để mở một cửa sổ PowerShell khác.
3. Tại cửa sổ mới, nhập:

```powershell
wsl -d Ubuntu-24.04
```

4. Cửa sổ mới này được gọi là **Cửa sổ 1**. Chờ xuất hiện dòng nhắc lệnh Linux dạng `tenuser@tenmay:...$`. Từ đây nhập các lệnh Ubuntu vào Cửa sổ 1.

Kiểm tra:

```bash
uname -m
```

Kết quả phải là:

```text
x86_64
```

**Tất cả lệnh Linux phải chạy trong Ubuntu, không chạy trực tiếp trong PowerShell.** Dòng nhắc lệnh Ubuntu thường có dạng `ten_user@ten_may:~$`.

## Bước 5. Cài các công cụ cần thiết

🐧 **Tiếp tục tại Cửa sổ 1 (Ubuntu WSL).**

```bash
sudo apt update
sudo apt install -y build-essential git curl unzip xz-utils python3 clang llvm lld make e2fsprogs util-linux default-jdk adb network-manager dnsmasq-base iptables iw
```

## Bước 6. Cài Mitmproxy

🐧 **Tiếp tục tại Cửa sổ 1 (Ubuntu WSL).**

```bash
curl -fsSL https://downloads.mitmproxy.org/12.3.1/mitmproxy-12.3.1-linux-x86_64.tar.gz | sudo tar -xz -C /usr/bin
```

Kiểm tra:

```bash
mitmdump --version
```

Yêu cầu mitmproxy 12.3 trở lên có hỗ trợ `--emudhra`.

## Bước 7. Cài Android SDK và NDK

🐧 **Tiếp tục tại Cửa sổ 1 (Ubuntu WSL).**

```bash
export ANDROID_HOME="$HOME/Android/Sdk"
export PATH="$PATH:$ANDROID_HOME/tools:$ANDROID_HOME/tools/bin:$ANDROID_HOME/platform-tools"
```

```bash
echo 'export ANDROID_HOME="$HOME/Android/Sdk"' >> ~/.bashrc
echo 'export PATH="$PATH:$ANDROID_HOME/tools:$ANDROID_HOME/tools/bin:$ANDROID_HOME/platform-tools"' >> ~/.bashrc
```

```bash
curl -fsSL https://dl.google.com/android/cli/latest/linux_x86_64/install.sh | bash
```

```bash
~/.local/bin/android sdk install "build-tools;34.0.0" "platforms;android-34" "ndk;26.3.11579264"
```

Nếu được yêu cầu, chấp nhận các điều khoản SDK để hoàn tất cài đặt.

## Bước 8. Cài Rust

🐧 **Tiếp tục tại Cửa sổ 1 (Ubuntu WSL).**

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

Chọn cài đặt mặc định nếu được hỏi.

```bash
. "$HOME/.cargo/env"
rustup default stable
rustup target add aarch64-linux-android aarch64-unknown-linux-musl
```

## Bước 9. Tải và build Q-HEN

🐧 **Tiếp tục tại Cửa sổ 1 (Ubuntu WSL).**

```bash
cd ~
git clone https://github.com/TheOfficialFloW/Q-HEN.git
cd Q-HEN
```

```bash
cargo fetch --locked
make -j"$(nproc)"
```

Chờ build hoàn tất. Kiểm tra các công cụ đã được tạo:

```bash
ls -lh build/host/qhen_serve
ls -lh build/host/qhen_ota_build
ls -lh build/android/qhen_unlock
ls -lh build/android/qhen_pup_decrypt
```

Tất cả file trên phải tồn tại và có quyền thực thi. Kiểm tra thêm phiên bản mã nguồn và dung lượng ổ:

```bash
git rev-parse --short HEAD
df -h .
adb version
```

Phiên bản Q-HEN được đối chiếu trong hướng dẫn này là `b5a36d8`. Nếu dùng phiên bản khác, kiểm tra README tương ứng trước khi tiếp tục. Nếu build báo lỗi, không bỏ qua hoặc dùng lại công cụ từ bản cũ.

> Bản Q-HEN cũ sử dụng các đường dẫn như `host/qhen_serve/qhen_serve` và `android/qhen_unlock/qhen_unlock`. Hướng dẫn này sử dụng cấu trúc thư mục `build/` của mã nguồn Q-HEN ngày 31/12/2026. Không trộn công cụ từ hai phiên bản.

---

# PHẦN 3 — JAILBREAK PS PORTAL

## Bước 10. Tải mã nguồn Jailbreak

🐧 **Tiếp tục tại Cửa sổ 1 (Ubuntu WSL).**

```bash
cd ~/Q-HEN
git clone https://github.com/milh0usec/psportal-6.0.0-root.git
```

Nếu thư mục Q-HEN và repo root đã có từ trước, không clone đè lên. Vào đúng thư mục Q-HEN và cập nhật mã nguồn:

```bash
git pull --ff-only
git -C psportal-6.0.0-root pull --ff-only
```

Nếu vừa cập nhật Q-HEN, chạy lại:

```bash
cargo fetch --locked
make -j"$(nproc)"
```

Nếu Git báo có thay đổi cục bộ hoặc xung đột, không dùng lệnh ép xóa. Dừng lại để kiểm tra hoặc sử dụng thư mục clone mới.

Kiểm tra commit của repo root:

```bash
git -C psportal-6.0.0-root rev-parse --short HEAD
```

Bản đã đối chiếu và được sử dụng thành công trong lần thử là `5ca6107`. Không sử dụng bộ file Jailbreak đã tạo từ mã nguồn cũ vì các phiên bản trước có lỗi liên quan đến Root ADB và tình trạng Jailbreaking bị treo.

## Bước 11. Chuẩn bị file Jailbreak

🐧 **Tiếp tục tại Cửa sổ 1 (Ubuntu WSL), trong thư mục ~/Q-HEN.**

### Tránh xung đột ADB giữa Windows và WSL

Nếu từng cài ADB trên Windows, trong WSL mirrored có thể xảy ra xung đột cổng mặc định 5037 khiến `adb start-server` đứng mãi hoặc báo Address already in use. Để tách riêng hai máy chủ ADB, có thể đặt ADB WSL dùng cổng 5038 **ngay từ trước bước chuẩn bị file Jailbreak**:

```bash
export ANDROID_ADB_SERVER_PORT=5038
```

Nếu chọn cổng 5038, chạy cùng lệnh export trong **mọi cửa sổ Ubuntu mới** trước khi dùng ADB (kể cả Terminal 2). Có thể lưu vào ~/.bashrc để khỏi nhập lại:

```bash
grep -qxF 'export ANDROID_ADB_SERVER_PORT=5038' ~/.bashrc || echo 'export ANDROID_ADB_SERVER_PORT=5038' >> ~/.bashrc
```

Đây là cổng máy chủ ADB **trên PC**, không phải cổng kết nối Portal (Portal vẫn dùng 5555). Nếu chỉ dùng ADB WSL và không gặp xung đột, có thể giữ nguyên cổng mặc định 5037 như lần cài thực tế của mình. Không chuyển cổng giữa quá trình jailbreak hoặc cài đặt.

### Tạo bộ web

Trong thư mục Q-HEN, copy **nguyên khối lệnh** từ đầu đến dòng EOF cuối cùng:

```bash
adb start-server
python3 - <<'EOF'
import pathlib, sys
sys.path.insert(0, "psportal-6.0.0-root/tools")
import build_and_flash as bf
d = bf.stage_fw73_variant(with_apk=False)
key = (pathlib.Path.home() / ".android/adbkey.pub").read_text().strip()
p = d / "root_adb_payload.js"
p.write_text(p.read_text().replace("__ADB_PUB_KEY__", key, 1))
r = d / "root_adb.js"
cmd = 'F=/dev/__properties__/u:object_r:build_prop:s0; O=$(grep -abom1 ro.debuggable $F); [ $O ] && printf 1 | dd of=$F bs=1 seek=$((${O%%:*}-92)) conv=notrunc'
r.write_text(r.read_text().replace('"#!/system/bin/sh",', f'"#!/system/bin/sh", "{cmd}",', 1))
EOF
```

Bước này tạo lại bộ web và sử dụng khóa ADB của máy tính theo [README chính thức](https://github.com/TheOfficialFloW/Q-HEN#prepare-exploit).

Kiểm tra:

```bash
ls -l psportal-6.0.0-root/build/www_fw73/
```

Các file `index.html`, `root_adb.js`, `root_adb_payload.js`, `root_ui.js` và `v8prim.js` phải được tạo. Nếu có lỗi, dừng lại và đối chiếu tài liệu của dự án.

## Bước 12. Kiểm tra cổng proxy

🐧 **Tiếp tục tại Cửa sổ 1 (Ubuntu WSL).**

```bash
sudo ss -ltnp 'sport = :8080'
```

Nếu không có tiến trình nào sử dụng cổng 8080 thì tiếp tục.

Nếu có tiến trình `mitmdump` cũ, xác định PID và tắt đúng tiến trình đó. Ví dụ, nếu PID thực tế là 437:

```bash
sudo kill 437
```

Sau đó kiểm tra lại:

```bash
sudo ss -ltnp 'sport = :8080'
```

**437 chỉ là ví dụ. Không sao chép PID này nếu kết quả trên máy khác.** Đây là lỗi đã gặp thực tế khiến proxy mới không khởi động được.

## Bước 13. Khởi động Q-HEN Proxy

🐧 **Chạy tại Cửa sổ 1 (Ubuntu WSL). Từ đây cửa sổ này chỉ để chạy proxy.**

```bash
cd ~/Q-HEN
./build/host/qhen_serve --proxy --web-dir psportal-6.0.0-root/build/www_fw73
```

Kết quả:

```text
[*] Starting mitmdump in proxy mode
[+] Configure HTTP proxy on Portal: 192.168.x.x:8080
```

Ghi lại địa chỉ IP thực tế hiển thị. Từ lúc này, Cửa sổ 1 sẽ liên tục in log và có thể không trả về dấu nhắc lệnh — đây là bình thường. **Không nhập thêm lệnh, không Ctrl+C, không đóng Cửa sổ 1** cho đến khi Android đã cài đặt và khởi động thành công. Không chạy đồng thời một proxy Q-HEN khác.

## Bước 14. Kết nối Wi-Fi trên PS Portal

🎮 **Thao tác trên PS Portal. Quan sát log Cửa sổ 1. Nếu cần sửa firewall thì quay lại Cửa sổ P.**

Trong màn hình danh sách mạng Wi-Fi của Portal, cuộn xuống cuối danh sách và chọn **+ Set Up Manually (Thiết lập thủ công)**. Không bấm trực tiếp vào tên mạng Wi-Fi vì Portal có thể tự kết nối mà không hiện ô Proxy.

Nhập SSID (tên Wi-Fi), mật khẩu và loại bảo mật phù hợp với mạng nhà bạn (ví dụ WPA2-PSK), sau đó nhập các thông số sau:

| Thiết lập | Giá trị |
|---|---|
| IP Address | Automatic |
| DNS | Automatic |
| Proxy Server | Use |
| Proxy Address | IP hiển thị trong Terminal 1 |
| Proxy Port | 8080 |

Khi kết nối thành công, Terminal xuất hiện:

```text
[+] Portal connected: 192.168.x.x
```

Khi nhập xong, ẩn bàn phím ảo và cuộn xuống cuối biểu mẫu để bấm lưu/kết nối. Việc bấm Back có thể bỏ thiết lập chưa lưu. Nếu kiểm tra kết nối trên Portal báo lỗi nhưng log proxy vẫn có lưu lượng, không vội kết nối lại Wi-Fi không proxy; kiểm tra các log và IP trước.

Ghi lại IP Portal (khác IP proxy) để sử dụng ADB sau này.

Nếu không xuất hiện, kiểm tra mạng mirrored, Windows Firewall và đảm bảo hai thiết bị cùng mạng LAN (không dùng Wi-Fi khách có cô lập thiết bị).

Nếu không có lưu lượng từ Portal, có thể cần mở cả hai lớp firewall (Hyper-V của WSL và Windows Defender Firewall), giới hạn riêng cổng TCP 8080 trên mạng LAN tin cậy.

Quay lại **Cửa sổ P — Windows PowerShell Administrator** (nếu đã đóng thì mở PowerShell mới với quyền Administrator, không vào WSL). Xem cấu hình IP bằng:

```powershell
ipconfig
```

Xác định dải mạng LAN thật của mình. Ví dụ PC có IP 192.168.100.39 và subnet mask 255.255.255.0 thì CIDR là 192.168.100.0/24. Đây chỉ là ví dụ, không dùng nguyên nếu mạng khác.

Chạy:

```powershell
$LanCidr = Read-Host "Nhap CIDR LAN cua ban (vi du 192.168.100.0/24)"
New-NetFirewallHyperVRule -Name "QHEN-Proxy-8080" -DisplayName "Q-HEN proxy 8080" -Direction Inbound -VMCreatorId '{40E0AC32-46A5-438A-A0B2-2B479E8F2E90}' -Protocol TCP -LocalPorts 8080 -RemoteAddresses $LanCidr -Action Allow
New-NetFirewallRule -Name "QHEN-Proxy-8080-Windows" -DisplayName "Q-HEN proxy 8080 Windows LAN" -Direction Inbound -Protocol TCP -LocalPort 8080 -RemoteAddress $LanCidr -Profile Private -Action Allow
```

Chỉ tạo nếu cần và mỗi quy tắc chỉ tạo một lần. Nếu mạng nhà đang được phân loại Public, chỉ đổi sang Private nếu đây thực sự là mạng riêng tin cậy. Không tắt toàn bộ firewall, không mở cổng trên router ra Internet. Trong mirrored mode, thử cổng LAN từ chính PC có thể cho kết quả âm tính dù Portal kết nối được; ưu tiên xác nhận bằng lưu lượng từ Portal ở Terminal 1.

Xem [hướng dẫn mạng WSL của Microsoft](https://learn.microsoft.com/en-us/windows/wsl/networking#mirrored-mode-networking) và kinh nghiệm thực tế của [mbcrump](https://github.com/mbcrump/psportal-qhen-windows#the-windows-specific-findings-the-point-of-this-repo).

## Bước 15. Cập nhật lên firmware 6.0.0 nếu cần

🎮 **Thao tác trên PS Portal. Quan sát log Cửa sổ 1.**

**Bỏ qua bước này nếu Portal đã chạy firmware 6.0.0–7.3.0.**

Nếu Portal đang sử dụng firmware thấp hơn 6.0.0:

1. Vào màn hình cập nhật phần mềm hệ thống.
2. Kiểm tra Terminal có dòng `Fetching info.json`.
3. Nếu không thấy dòng `Fetching info.json`, **không được bấm Tải về**. Chỉ tải khi Q-HEN đang hoạt động đúng và đã xác nhận đang cung cấp bản 6.0.0.
4. Chờ cập nhật hoàn tất, để Portal tự khởi động lại và tiếp tục dùng proxy Q-HEN.

Nếu log báo chặn firmware 8.0.0 và máy đã chạy 6.0.0 trở lên thì bỏ qua cập nhật.

**Tuyệt đối không cập nhật firmware trên Wi-Fi thông thường khi chưa cài Android thành công.**

## Bước 16. Mở trang Jailbreak

🎮 **Thao tác trên PS Portal. Quan sát log Cửa sổ 1.**

**Đối với Portal chưa hoàn tất thiết lập ban đầu:**

- Tại màn hình cập nhật phần mềm hệ thống, bấm nút Options để mở **Xem chi tiết** (View Details).

**Đối với Portal đã thiết lập:**

- Vào Settings → Legal Notices → Other Documents.
- Bấm một đường link để mở trình duyệt.

Trang Q-HEN sẽ xuất hiện. Terminal 1 thường ghi các dòng `Serving index.html`, `GET .../v8prim.js`, `GET .../root_adb.js` và các file web khác. Nếu không tải được trang Q-HEN, không bấm cập nhật firmware. Kiểm tra proxy và các file đã tạo ở bước 11.

Bấm **Jailbreak một lần**, chờ Terminal xử lý. Nếu thất bại, khởi động lại Portal trước khi thử lại. Không bấm liên tục.

Kết quả cần tìm trong Terminal:

```text
[REPORT] raw.verdict: SHELL_OK
```

## Bước 17. Kết nối ADB

🐧 **Mở Cửa sổ 2 (Ubuntu WSL mới), tuyệt đối không đóng Cửa sổ 1 đang chạy proxy.**

Thực hiện từng thao tác sau:

1. Giữ nguyên Cửa sổ 1 đang chạy proxy, không bấm Ctrl+C.
2. Bấm phím Windows trên bàn phím, gõ PowerShell rồi Enter để mở **một cửa sổ PowerShell mới**.
3. Trong cửa sổ mới, khi thấy dòng `PS C:\...`, nhập:

```powershell
wsl -d Ubuntu-24.04
```

4. Khi xuất hiện dòng nhắc Linux `tenuser@tenmay:...$`, đây là **Cửa sổ 2**.
5. Trong Cửa sổ 2 nhập:

```bash
cd ~/Q-HEN
```

Nếu ở bước 11 đã chọn cổng ADB WSL 5038, chạy tiếp:

```bash
export ANDROID_ADB_SERVER_PORT=5038
```

Thay địa chỉ mẫu `192.168.x.x` bằng IP thực tế của Portal xuất hiện trong dòng `Portal connected:` ở Cửa sổ 1. Không dùng IP PC/proxy.

Ví dụ Portal có IP 192.168.100.221 thì lệnh là `adb connect 192.168.100.221:5555`. Đây chỉ là ví dụ, mỗi mạng có IP khác nhau.

Tại Cửa sổ 2, chạy các lệnh sau:

```bash
adb connect 192.168.x.x:5555
adb devices -l
adb shell id
```

Kết quả yêu cầu:

```text
uid=0(root)
```

Nếu chỉ hiện `uid=2000(shell)`, làm theo hướng dẫn Root của dự án:

```bash
adb root
adb connect 192.168.x.x:5555
adb shell id
```

**Chỉ tiếp tục khi xác nhận `uid=0(root)`.** Nếu ADB chưa có quyền root, dừng lại để kiểm tra phiên bản và log. Không đánh đồng `SHELL_OK` với quyền root thành công.

Kiểm tra thêm firmware và dung lượng trống:

```bash
adb shell getprop ro.build.display.id
adb shell df -h /data
df -h .
```

Firmware phải nằm trong phạm vi 6.0.0–7.3.0. Portal cần đủ dung lượng để chứa ZIP khoảng 1,3 GB; nên còn ít nhất 2 GB trống trước khi giải mã. Nếu có nhiều thiết bị ADB, ngắt các thiết bị khác đang kết nối để tránh thao tác nhầm máy.

Sau bước 17, cả ba cửa sổ có vai trò rõ ràng:

- **Cửa sổ P:** Windows PowerShell, để dành cho các bước USB.
- **Cửa sổ 1:** Ubuntu WSL đang chạy proxy, chỉ quan sát log.
- **Cửa sổ 2:** Ubuntu WSL đang ở ~/Q-HEN và thực hiện các lệnh ADB.

---

# PHẦN 4 — GIẢI MÃ FIRMWARE

## Bước 18. Tải firmware 8.0.0 về PC

🐧 **Tiếp tục tại Cửa sổ 2 (Ubuntu WSL), trong thư mục ~/Q-HEN.**

Tại Terminal 2 trong thư mục Q-HEN, tải đúng tệp firmware 8.0.0 theo README chính thức:

```bash
curl -fLO http://dwc.dl.playstation.net/dwc/prod/M1zrjgm2VFNiAdesQ9RJWXY5ILZkhE0o/package/2026_1116/3443b923502bd29b5ab564c8e9b5e6772120933fd413b3c9bf1e599e8fce03bd/PS_Portal_remote_player_8.0.0.pup
```

Đây là file dùng làm nguyên liệu cài Android, **không phải cập nhật trực tiếp firmware Portal lên 8.0.0**.

## Bước 19. Giải mã firmware

🐧 **Tiếp tục tại Cửa sổ 2 (Ubuntu WSL).**

Chép công cụ giải mã vào Portal:

```bash
adb push build/android/qhen_pup_decrypt /data/local/tmp/
adb shell chmod 755 /data/local/tmp/qhen_pup_decrypt
```

Kiểm tra cổng 8000 chưa bị chiếm dụng:

```bash
ss -ltnp 'sport = :8000'
```

Nếu có tiến trình đang nghe cổng này, xác định và xử lý xung đột trước khi tiếp tục.

Tạo kết nối để Portal đọc file trên WSL, trong cùng cửa sổ Terminal 2:

```bash
adb reverse tcp:8000 tcp:8000
python3 -m http.server 8000 --bind 127.0.0.1 &
HTTP_PID=$!
```

Giải mã:

```bash
adb shell '/data/local/tmp/qhen_pup_decrypt -i http://127.0.0.1:8000/PS_Portal_remote_player_8.0.0.pup -o /data/ota_package/PS_Portal_remote_player_8.0.0.zip'
```

Chờ 100% và xuất hiện thông báo `Decrypted to...`. Sau đó, tại cùng Terminal 2:

```bash
kill "$HTTP_PID"
adb reverse --remove tcp:8000
```

Nếu quá trình giải mã thất bại, dừng lại và kiểm tra lỗi; không mở khóa bootloader.

## Bước 20. Chép firmware đã giải mã về PC

🐧 **Tiếp tục tại Cửa sổ 2 (Ubuntu WSL).**

```bash
adb pull /data/ota_package/PS_Portal_remote_player_8.0.0.zip .
```

Kiểm tra:

```bash
unzip -tq PS_Portal_remote_player_8.0.0.zip
```

Kết quả phải là:

```text
No errors detected in compressed data
```

Sau khi xác nhận file đã chép thành công:

```bash
adb shell rm -f /data/ota_package/PS_Portal_remote_player_8.0.0.zip
```

**Giữ lại một bản sao an toàn của file ZIP trên PC.** Sau này cần dùng để cập nhật Q-HEN hoặc quay về giao diện Portal gốc.

---

# PHẦN 5 — MỞ KHÓA BOOTLOADER

## Bước 21. Kiểm tra lần cuối

🐧 **Tiếp tục tại Cửa sổ 2 (Ubuntu WSL); kiểm tra sạc và pin trên Portal.**

```bash
adb shell id
adb shell cat /sys/class/power_supply/battery/capacity
```

Đảm bảo vẫn có quyền Root và pin đủ, đồng thời cả hai công cụ `build/android/qhen_unlock` và `build/host/qhen_ota_build` tồn tại như kiểm tra ở bước 9. Cắm sạc cho Portal. Nếu lệnh kiểm tra pin không hoạt động, kiểm tra mức pin trên thiết bị.

Xác nhận đã sao lưu và chấp nhận xóa dữ liệu thiết bị trước khi tiếp tục.

## Bước 22. Mở khóa bootloader

🐧 **Chạy tại Cửa sổ 2 (Ubuntu WSL). Giữ nguyên proxy Cửa sổ 1.**

Chỉ thực hiện sau khi đã xác nhận chấp nhận rủi ro, sao lưu và cắm sạc.

Chép công cụ mới nhất vào Portal:

```bash
adb push build/android/qhen_unlock /data/local/tmp/
adb shell chmod 755 /data/local/tmp/qhen_unlock
```

### Bước 22A. Chạy kiểm tra dry-run (bắt buộc trong hướng dẫn này)

🐧 **Cửa sổ 2 (Ubuntu WSL).**

Q-HEN hiện tại có hỗ trợ `--install --dry-run`: thực hiện kiểm tra preflight chỉ đọc, không ghi các phân vùng đích và không chuyển slot. Đã đối chiếu [mã nguồn CLI qhen_unlock](https://github.com/TheOfficialFloW/Q-HEN/blob/b5a36d8e8941bcfb33e05e035aec5403c45c1712/android/qhen_unlock/src/cli.rs).

```bash
adb shell /data/local/tmp/qhen_unlock --install --dry-run
echo "DRYRUN_RC=$?"
```

Kết quả cần thấy:

```text
[+] Preflight OK: ...
[+] Dry run complete; no bytes were written to storage
DRYRUN_RC=0
```

Tên slot và số liệu phân vùng có thể khác giữa các máy. **Nếu dry-run báo lỗi, không hiện thông báo hoàn tất hoặc mã thoát khác 0, không chạy lệnh cài thật.** Dry-run giúp phát hiện lỗi sớm nhưng không bảo đảm tuyệt đối quá trình cài thật sẽ thành công.

### Bước 22B. Mở khóa thật

🐧 **Cửa sổ 2 (Ubuntu WSL).**

Chỉ khi bước 22A thành công, đã cắm sạc và chấp nhận xóa dữ liệu:

```bash
adb shell /data/local/tmp/qhen_unlock --install
```

Portal sẽ tự khởi động lại 3 lần.

**TUYỆT ĐỐI KHÔNG:**

- Tắt nguồn.
- Rút sạc.
- Chạy lại lệnh mở khóa.
- Ép khởi động lại.
- Tự chuyển phân vùng A/B.

Thông báo sau khi khởi động là bình thường:

```text
Your device has loaded a different operating system
```

Chỉ tiếp tục khi Portal đã hoàn thành các lần tự khởi động lại và màn hình ổn định. Nếu Portal quay về màn hình cập nhật ban đầu, không bấm tải firmware. Nếu báo lỗi hoặc khởi động lặp liên tục, không chạy lại lệnh mở khóa; dừng lại và hỏi nhóm hỗ trợ Q-HEN.

---

# PHẦN 6 — CÀI ANDROID 15

## Bước 23. Build Android 15 GSI

🐧 **Tiếp tục tại Cửa sổ 2 (Ubuntu WSL).**

Trong Ubuntu:

```bash
cd ~/Q-HEN
./build/host/qhen_ota_build --gsi -i PS_Portal_remote_player_8.0.0.zip -o PS_Portal_remote_player_8.0.0_gsi.zip
```

Chờ đến khi xuất hiện:

```text
Successfully wrote signed PlayStation Portal OTA
```

Kiểm tra file:

```bash
unzip -tq PS_Portal_remote_player_8.0.0_gsi.zip
```

Phải không có lỗi. Không thêm `--no-wipe` khi chuyển từ firmware Portal gốc sang Android GSI lần đầu.

## Bước 24. Vào Android Recovery

🎮 **Thao tác trực tiếp trên PS Portal, chưa chạy lệnh PC.**

1. Rút cáp USB khỏi Portal.
2. Tắt nguồn Portal.
3. Giữ nút Volume +.
4. Trong lúc giữ Volume +, bật nguồn.
5. Chờ màn hình Android Recovery xuất hiện.
6. Cắm cáp USB-C kết nối với PC.
7. Dùng Volume +/− chọn **Apply update from ADB**.
8. Bấm nút nguồn để xác nhận.

Không chọn Wipe data hoặc mục flash phân vùng khác.

## Bước 25. Kết nối USB với WSL (phương án A)

🪟 **Quay lại Cửa sổ P — Windows PowerShell Administrator để bind/attach USB, sau đó kiểm tra ở Cửa sổ 2.**

Đây là phương án đã thực hiện thành công. Nếu muốn sử dụng ADB Windows trực tiếp thay cho USBIPD, xem phương án B ở bước 26 và bỏ qua phần bind/attach ở bước này.

Quay lại Cửa sổ P. Nếu cửa sổ đã đóng, bấm Windows → tìm PowerShell → chuột phải → Run as administrator. **Không nhập wsl** ở cửa sổ này. Chạy:

```powershell
usbipd list
```

Tìm thiết bị `Android Composite ADB Interface`.

Ví dụ BUSID là `3-4`. Thay bằng BUSID thực tế trên máy:

```powershell
usbipd bind --busid 3-4
```

```powershell
usbipd attach --wsl --busid 3-4
```

Sau khi bind/attach thành công, bấm vào **Cửa sổ 2 (Ubuntu WSL)** đang mở sẵn, rồi chạy:

```bash
adb devices -l
```

Portal phải hiện trạng thái `sideload`. Nếu không, kiểm tra cáp truyền dữ liệu, trạng thái Recovery và BUSID rồi thử lại bước nối USB. Nếu có nhiều thiết bị ADB, ngắt các thiết bị không liên quan để bảo đảm chỉ thao tác đúng Portal. Giữ một cửa sổ Ubuntu đang mở trong suốt lúc attach USB.

Xem [hướng dẫn kết nối USB với WSL của Microsoft](https://learn.microsoft.com/en-us/windows/wsl/connect-usb).

## Bước 26. Cài Android 15

🐧 **Phương án A: Cửa sổ 2 (Ubuntu WSL).** 🪟 **Phương án B: Cửa sổ P hoặc PowerShell Windows mới (không vào Ubuntu).**

**Chỉ chọn một trong hai phương án A hoặc B, không thực hiện cả hai.**

### Phương án A — Sideload từ Ubuntu WSL (đã thử thành công)

```bash
adb sideload PS_Portal_remote_player_8.0.0_gsi.zip
```

Chờ quá trình cài đặt hoàn tất. Không rút cáp USB hoặc tắt máy trong lúc cài.

**Kết quả thành công trên màn hình Portal:**

```text
Install from ADB completed with status 0.
```

Terminal PC cũng sẽ kết thúc lệnh và có thể hiển thị:

```text
Total xfer: 2.00x
```

Nếu Terminal bị đứng ở phần trăm nhưng Portal đã hoàn tất, thử nhấn Esc trên PC để thoát chế độ chọn văn bản và kiểm tra lại. Không chạy sideload lần thứ hai. Chỉ tiếp tục sau khi xác nhận Recovery báo thành công và lệnh trên PC đã kết thúc.

### Phương án B — Sideload bằng ADB Windows (tham khảo từ mbcrump)

Dùng nếu USBIPD không hoạt động hoặc nếu bạn muốn cài OTA trực tiếp từ Windows. Vẫn build GSI bằng WSL ở bước 23, vẫn phải kiểm tra ZIP trước khi cài. Không cần USBIPD nếu chọn phương án này. Phương án B đã được mbcrump kiểm thử trên CFI-Y1001; mình chưa trực tiếp thử trên máy thứ hai.

1. Tải **SDK Platform-Tools for Windows** từ [Google Android Developers](https://developer.android.com/tools/releases/platform-tools) và giải nén thư mục `platform-tools` vào Downloads của Windows.
2. Trong Ubuntu, mở thư mục Q-HEN bằng File Explorer:

```bash
cd ~/Q-HEN
sha256sum PS_Portal_remote_player_8.0.0_gsi.zip
explorer.exe .
```

3. Copy file `PS_Portal_remote_player_8.0.0_gsi.zip` sang thư mục Downloads của Windows. Không chỉnh sửa hoặc giải nén lại file ZIP.
4. Nếu Portal đã được attach bằng USBIPD, detach đúng BUSID trước khi gửi cho Windows. **Chỉ detach khi chưa chạy sideload**, không detach trong lúc cài:

```powershell
usbipd list
```

Ví dụ với BUSID 3-4 (thay bằng BUSID đúng):

```powershell
usbipd detach --busid 3-4
```

5. Portal phải ở Recovery → Apply update from ADB, kết nối USB-C với PC.
6. Quay lại Cửa sổ P hoặc mở PowerShell Windows mới, không chạy lệnh wsl; kiểm tra đúng file và ADB Windows:

```powershell
$Adb = Join-Path $env:USERPROFILE "Downloads\platform-tools\adb.exe"
$Zip = Join-Path $env:USERPROFILE "Downloads\PS_Portal_remote_player_8.0.0_gsi.zip"
Test-Path $Adb
Test-Path $Zip
Get-FileHash -Algorithm SHA256 -LiteralPath $Zip
& $Adb devices -l
```

Nếu hai lệnh Test-Path đều trả về True, mã SHA256 trùng với kết quả Ubuntu (không phân biệt chữ hoa/thường) và đúng Portal xuất hiện với trạng thái `sideload`, chạy:

```powershell
& $Adb sideload $Zip
$LASTEXITCODE
```

Nếu đường dẫn khác, sửa biến Adb/Zip theo vị trí thật trước. Cần thấy mã thoát 0 và màn hình Portal báo `Install from ADB completed with status 0.` rồi mới tới bước 27. Không chạy lệnh Ubuntu sideload nếu đã chọn cách Windows.

## Bước 27. Khởi động Android

🎮 **Thao tác trực tiếp trên PS Portal sau khi cả Recovery và lệnh sideload xác nhận hoàn tất.**

Sau khi xác nhận cài thành công:

1. Rút cáp USB.
2. Chọn **Reboot system now**.
3. Chờ Android khởi động lần đầu.
4. Hoàn tất thiết lập Android.

**Hoàn tất Q-HEN!**

Có thể cài APK, chơi game giả lập, sử dụng chức năng Remote Play và dịch game tích hợp trong Console Translator, kết nối Bluetooth và dùng tay cầm tích hợp.

Chỉ sau khi Android đã khởi động thành công, có thể kết nối Wi-Fi bình thường, không dùng proxy Q-HEN nữa. Quay lại **Cửa sổ 1**, nhấn Ctrl+C để dừng proxy; lúc này có thể đóng các cửa sổ Ubuntu nếu không dùng ADB nữa. Nếu trước đó đã tạo quy tắc firewall riêng ở bước 14, có thể gỡ nó trong PowerShell Administrator:

```powershell
Remove-NetFirewallHyperVRule -Name "QHEN-Proxy-8080"
Remove-NetFirewallRule -Name "QHEN-Proxy-8080-Windows"
```

---

# PHẦN 7 — XỬ LÝ CÁC LỖI THƯỜNG GẶP

| Lỗi | Cách xử lý |
|---|---|
| `uname: command not found` | Đang nhập lệnh Linux trong PowerShell. Mở Ubuntu trước. |
| `^[[200~` xuất hiện khi dán lệnh | Xóa lệnh bị lỗi và nhập lại bằng tay. |
| `Address already in use` (proxy) | Kiểm tra tiến trình đang chiếm cổng 8080, chỉ tắt tiến trình cũ đã xác định. |
| ADB `start-server` treo trong WSL | Nếu Windows ADB chiếm cổng 5037, chọn cổng ADB WSL 5038 theo bước 11, trước khi bắt đầu. |
| Không thấy ô Proxy trên Portal | Cuộn cuối danh sách Wi-Fi, chọn + Set Up Manually, không bấm trực tiếp tên Wi-Fi. |
| Dry-run báo lỗi | Dừng, không mở khóa thật. Kiểm tra log, model, firmware và phiên bản Q-HEN. |
| Jailbreaking mãi không xong | Kiểm tra mã nguồn mới nhất, tạo lại bộ web theo hướng dẫn chính thức và khởi động lại Portal nếu thất bại. |
| Có `SHELL_OK` nhưng chưa Root | Kiểm tra bằng `adb shell id`. Chưa có uid=0 thì không tiếp tục. |
| `usbipd` không tồn tại | Cài USBIPD trên Windows. |
| WSL không nhận USB | Kiểm tra BUSID, bind và attach lại đúng thiết bị. |
| Portal không tải được trang Q-HEN | Kiểm tra IP proxy, cổng 8080, mạng LAN và log Terminal 1. |
| Lỗi giải mã firmware 8.0.0 | Kiểm tra dung lượng, file PUP, cổng 8000 và kết nối adb reverse theo README. Không cập nhật trực tiếp Portal lên 8.0.0. |
| File ZIP báo lỗi | Không tiếp tục mở khóa hoặc sideload; kiểm tra lại file theo bước tương ứng. |
| Sideload đứng phần trăm | Kiểm tra màn hình Recovery và trạng thái Terminal, không vội cài lại. |
| Không mở được ảnh | Cài Google Photos hoặc ứng dụng thư viện ảnh, kiểm tra ảnh đúng định dạng. |
| CH Play báo chưa được chứng nhận | Đăng ký GSF ID theo mục [Play Protect Certification](https://github.com/TheOfficialFloW/Q-HEN#play-protect-certification-gms) trong tài liệu Q-HEN. |

# PHẦN 8 — LƯU Ý SAU KHI CÀI

- Có thể quay về hệ điều hành Portal gốc bằng chế độ `--stock` của Q-HEN, nhưng không phải dual boot. Xem [Returning to Stock Firmware](https://github.com/TheOfficialFloW/Q-HEN#returning-to-stock-firmware) nếu cần.
- Không sử dụng tùy chọn `--unpatched` nếu muốn giữ Q-HEN. Theo tác giả, cài OTA stock không vá sẽ loại bỏ vĩnh viễn unlock và Q-HEN recovery.
- Không tự khóa lại bootloader.
- Không tự flash hoặc xóa phân vùng bootloader, recovery, vendor, vbmeta hoặc super.
- Không tự chuyển phân vùng A/B.
- Giữ bản sao firmware ZIP đã giải mã để sử dụng về sau.
- Android GSI mặc định có GMS nhưng không được OEM chứng nhận. Nếu CH Play gặp lỗi xác thực, thực hiện đăng ký thiết bị theo mục bên dưới.
- Bản cài mặc định lược bớt một số ứng dụng như Google Photos để tiết kiệm dung lượng. Có thể cài lại từ CH Play nếu cần.
- Hình nền phù hợp với PS Portal: ảnh ngang 1920 × 1080 (16:9).

## Kết nối ADB qua USB sau khi Android đã cài xong

Nếu Android đã chạy bình thường nhưng PC không thấy ADB qua USB, tham khảo cách xử lý được mbcrump ghi nhận:

1. Trên Portal vào Settings → About phone/About device, nhấn Build number 7 lần để bật Developer options.
2. Vào Settings → System → Developer options, bật USB debugging.
3. Kéo Quick Settings xuống, tìm ô **USB Hub**, chuyển sang **USB-C** trước khi kết nối cáp với PC.
4. Khi Portal hiện yêu cầu cho phép gỡ lỗi USB, chỉ chấp nhận PC đáng tin cậy của mình. Kiểm tra `adb devices -l` bằng ADB Windows hoặc WSL đã được attach USB đúng cách.
5. Khi không cần ADB USB nữa, chuyển ô USB Hub về **DualSense** để tay cầm tích hợp hoạt động. USB ADB sẽ ngắt khi chuyển chế độ.

Nếu sao chép các file lớn qua ADB USB, repo mbcrump từng ghi nhận file có thể bị thiếu dữ liệu dù báo push thành công. Nên so sánh dung lượng và mã kiểm tra file ở cả hai đầu; không chỉ dựa vào thông báo push. Cách chia file lớn thành từng phần có trong repo tham khảo; không cần cho quy trình cài Q-HEN bên trên.

## Đăng ký Play Protect để sử dụng CH Play

Theo [README Q-HEN](https://github.com/TheOfficialFloW/Q-HEN#play-protect-certification-gms), bản GSI cần đăng ký GSF Android ID riêng của từng máy với Google.

1. Sau khi Android khởi động thành công, kết nối Wi-Fi và bật ADB theo hướng dẫn Q-HEN. Trong Ubuntu, thay IP mẫu bằng địa chỉ IP **hiện tại** của Portal (IP có thể đổi sau khi reset):

```bash
adb connect 192.168.x.x:5555
adb devices -l
```

2. Khi đã kết nối đúng Portal, đọc GSF ID:

```bash
adb root
adb shell 'grep "name=\"android_id\"" /data/user/0/com.google.android.gms/shared_prefs/Checkin.xml'
```

Nếu `adb root` làm rớt kết nối, chạy lại lệnh `adb connect` ở trên rồi chạy lại riêng lệnh đọc ID. Nếu file chưa có hoặc chưa có ID, dừng lại để kiểm tra theo README.

3. Truy cập [trang đăng ký thiết bị chưa chứng nhận của Google](https://www.google.com/android/uncertified/) bằng tài khoản của mình và nhập giá trị số thập phân lấy ở bước 2 (không đăng ký ID của người khác).
4. Thoát root ADB sau khi đọc xong:

```bash
adb unroot
```

5. Chờ Google cập nhật trạng thái đăng ký, có thể mất tới khoảng 24 giờ theo Q-HEN. Mở lại CH Play. Nếu cần làm mới ngay lập tức, tham khảo các lệnh làm mới trạng thái trong README chính thức thay vì tùy tiện xóa dữ liệu Google Play.

Sau khi factory reset, ID có thể thay đổi và cần đăng ký lại. Việc đăng ký không biến thiết bị thành máy được OEM chứng nhận và không bảo đảm tất cả ứng dụng đều tương thích.

---

# PHẦN 9 — CÀI CONSOLE TRANSLATOR ĐỂ DỊCH GAME

Sau khi cài Android thành công, các bạn có thể cài **Console Translator: Dịch game**, ứng dụng do mình phát triển, để dịch phụ đề, hội thoại và menu game sang tiếng Việt trực tiếp trên PS Portal.

**Link tải bản chính thức trên Google Play:**

[Console Translator: Dịch game — Google Play](https://play.google.com/store/apps/details?id=com.kyozx.consoletranslator)

### Cách sử dụng

1. Mở CH Play trên PS Portal và tải **Console Translator: Dịch game** của Kyozx. Dùng bản Android trên Google Play, không phải bản Console Translator TV.
2. Mở Console Translator, chọn chức năng Remote Play tích hợp trong ứng dụng và kết nối với PS5 hoặc PS4 theo hướng dẫn trên màn hình. Đảm bảo Portal và máy chơi game cùng mạng khi thiết lập kết nối nội bộ.
3. Chơi game trực tiếp trong Console Translator và bật chế độ dịch game phù hợp. Có thể chọn vùng phụ đề, dịch menu hoặc sử dụng bản Việt hóa của game nếu có.
4. Cấp các quyền cần thiết nếu ứng dụng yêu cầu và đọc bản dịch tiếng Việt ngay trên màn hình Portal.

**Không cần cài thêm ứng dụng Remote Play bên thứ ba.** Console Translator đã tích hợp chức năng Remote Play và dịch game trong cùng một ứng dụng đối với PS5/PS4.

Ứng dụng hỗ trợ dịch phụ đề theo thời gian thực, chọn vùng dịch, dịch menu và hiển thị bản dịch đè lên chữ gốc. Một số tính năng hoặc bản Việt hóa có thể yêu cầu gói Premium.

Nếu CH Play báo thiết bị chưa được chứng nhận, xem mục Đăng ký Play Protect ở phần 8 trước khi cài app.

## Nguồn chính thức

- [Q-HEN – TheOfficialFloW](https://github.com/TheOfficialFloW/Q-HEN)
- [PS Portal Root – milh0usec](https://github.com/milh0usec/psportal-6.0.0-root)
- [mbcrump/psportal-qhen-windows – kinh nghiệm và hướng dẫn cho Windows/WSL2](https://github.com/mbcrump/psportal-qhen-windows)
- [Google – Android SDK Platform-Tools](https://developer.android.com/tools/releases/platform-tools)
- [Microsoft – Mạng WSL](https://learn.microsoft.com/en-us/windows/wsl/networking)
- [Microsoft – Kết nối USB với WSL](https://learn.microsoft.com/en-us/windows/wsl/connect-usb)
- [Discord hỗ trợ Q-HEN](https://discord.gg/QpqUGymtwa)

---

**Ghi chú về phiên bản:** Máy được cài đặt thành công trong lần thử thực tế sử dụng mã Q-HEN trước đó (`2c1609e`) và repo root có bản sửa lỗi (`5ca6107`). Hướng dẫn này đã đối chiếu cấu trúc thư mục và phương pháp giải mã theo README và mã nguồn Q-HEN ngày 31/12/2026 (`b5a36d8`), nhưng chưa trực tiếp kiểm thử lại toàn bộ quy trình với phiên bản này trên một Portal thứ hai. Phần dry-run, cổng ADB 5038, firewall LAN, USB Hub và phương án ADB Windows được tham khảo từ mbcrump; câu lệnh dry-run và các đường dẫn công cụ đã được đối chiếu với mã Q-HEN hiện tại. Các bổ sung này chưa được mình trực tiếp thử lại trên một Portal khác. Nếu dự án tiếp tục cập nhật, ưu tiên tài liệu tương ứng với phiên bản đang sử dụng.

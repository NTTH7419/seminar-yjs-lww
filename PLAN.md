# Kế hoạch seminar: Yjs so với last-write-wins khi chỉnh sửa offline

> Cập nhật 16/12/2026: Sau khi kiểm tra bộ đo và chốt [batch chính thức](results/official/summary.json) từ commit `9c5276d`, nhóm đã hoàn thiện phần tài liệu Bước 4 theo phạm vi hiện tại: [báo cáo](REPORT.md), [hướng dẫn tái lập](README.md) và [nhật ký AI](AI-LOG.md). Bản tự đánh giá được hoãn theo yêu cầu. Slide và bản ghi hình thuộc Bước 5. Các mốc trong mục 5 là lịch dự kiến ban đầu.

## 1. Câu hỏi và phạm vi

**Câu hỏi đã đăng ký:** “When two users edit different parts of the same note while offline, how does Yjs compare with last-write-wins syncing in retained edits (%) and serialized document size (bytes) after reconnection?”

Mục tiêu là thực hiện một thí nghiệm có thể chạy lại từ bản clone mới, đo **tỷ lệ chỉnh sửa được giữ lại (%)** và **kích thước trạng thái tài liệu đã tuần tự hóa (byte)** sau khi hai người dùng kết nối lại. So sánh đúng một thay đổi chính: **cơ chế hòa giải**. Cả hai nhánh dùng cùng văn bản ban đầu, cùng hai người dùng, cùng chuỗi thao tác, cùng thứ tự kết nối lại và cùng máy chạy.

**Phạm vi của baseline:** last-write-wins (LWW) ở mức **toàn bộ ghi chú**. Mỗi client gửi một snapshot chứa toàn văn bản; server giữ snapshot đến sau theo thứ tự nhận có đánh số tăng dần. Đây là baseline được định nghĩa cho nghiên cứu, không đại diện cho mọi hệ thống LWW (ví dụ LWW theo từng đoạn hoặc từng trường).

**Giả thuyết, chưa phải kết quả:** với hai nhóm thao tác chèn độc lập và số lượng bằng nhau, Yjs có thể giữ cả hai nhóm, còn LWW toàn bộ ghi chú chỉ giữ nhóm nằm trong snapshot thắng. Chênh lệch kích thước phải được đo thực tế; không suy ra từ giả thuyết về tỷ lệ giữ lại.

## 2. Tiêu chí hoàn thành theo đề bài

Đọc `SEMINAR — brief and rubric.pdf` trước khi thực hiện. Các điều kiện bắt buộc cần kiểm tra lại ở cuối:

- Repository GitHub công khai; nộp một file zip của repository **bao gồm `.git`**.
- `README.md` hướng dẫn từ bản clone mới đến **một lệnh đo**, dự kiến `npm run measure`.
- Lệnh đo in số liệu và ghi **raw output của từng lần chạy** vào `results/`; ít nhất 5 lần chạy cho mỗi tình huống được báo cáo; công bố median và khoảng dao động.
- `REPORT.md` viết bằng tiếng Anh, tối đa 3 trang, dòng đầu là link repository; ghi câu hỏi, cấu hình, biến giữ cố định, số liệu có đơn vị và độ phân tán, khuyến nghị, trường hợp không nên dùng, giới hạn, nguồn.
- `slides.pdf`, `TALK.md` (link bản ghi công khai theo link, tối đa 8 phút), `AI-LOG.md`, `SELF_ASSESSMENT_REPORT.md`; README, REPORT, slides và self-assessment bằng tiếng Anh. Có thể nói tiếng Việt trong video.
- Mọi phiên bản, API, ngày phát hành hoặc trạng thái công nghệ dùng trong báo cáo phải được kiểm tra từ nguồn chính thức và ghi ngày truy cập. Mỗi số trên báo cáo/slide phải truy được về log.
- Nếu đăng và nộp trước **Chủ nhật 13/12/2026, 22:00**, nghiên cứu còn kịp vòng bình chọn cuối; hạn nộp cuối là **Thứ năm 17/12/2026, 22:00**. Khi được phân công red-team, mở issue đúng hạn theo Classroom.

## 3. Thiết kế thí nghiệm

### 3.1. Dữ liệu và thao tác

1. Sinh ghi chú UTF-8 có hai vùng rõ ràng `SECTION_A` và `SECTION_B`, văn bản chỉ dùng ASCII trong benchmark chính để độ dài ký tự và byte dễ kiểm tra. Ghi seed, số byte và SHA-256 của văn bản gốc trong log.
2. Tạo hai replica A và B từ **cùng một trạng thái ban đầu**. Ngắt kết nối mô phỏng: không truyền thay đổi nào trong lúc chỉnh sửa.
3. A chỉ chèn marker duy nhất vào `SECTION_A`; B chỉ chèn marker duy nhất vào `SECTION_B`. Mỗi marker có ID gồm seed, client và số thứ tự, không xuất hiện trong văn bản gốc. Tìm vị trí qua anchor của vùng trong trạng thái cục bộ trước mỗi thao tác để cả hai nhánh thực hiện cùng ý định chỉnh sửa.
4. Tình huống chính: ghi chú gốc khoảng 10 KiB, 10 lần chèn cho A và 10 lần chèn cho B. Tạo thêm tình huống độ nhạy với ghi chú khoảng 1 KiB và 100 KiB, cùng 10+10 thao tác; và với 1+1, 50+50 thao tác trên ghi chú 10 KiB. Dùng 5 seed cố định, công bố chúng trong mã/README.
5. Chạy cả hai thứ tự kết nối lại `A → B` và `B → A`; mỗi cặp Yjs/LWW dùng đúng cùng seed, dữ liệu và thứ tự. Mỗi ô scenario × thứ tự × engine có 5 quan sát từ 5 seed `[101, 202, 303, 404, 505]`: tổng 50 cặp, 100 lượt engine cho toàn matrix. Không lấy kết quả của một thứ tự để đại diện cho thứ tự còn lại. Chi tiết và cách tổng hợp được chốt tại `docs/STEP1.md`.

### 3.2. Hai nhánh đồng bộ

| Thành phần | LWW toàn ghi chú | Yjs |
|---|---|---|
| Biểu diễn cục bộ | Chuỗi văn bản | `Y.Doc` với một `Y.Text` |
| Khởi tạo replica | Sao chép văn bản gốc | Tạo một `Y.Doc` gốc, áp cùng update gốc vào hai replica |
| Chỉnh sửa offline | Chèn marker vào chuỗi | `Y.Text.insert(...)` cùng vị trí logic và nội dung |
| Kết nối lại | Server nhận lần lượt hai full snapshot, snapshot nhận sau thắng | Trao đổi update còn thiếu bằng state vector, `Y.applyUpdate(...)` vào server rồi đồng bộ lại hai client |
| Trạng thái đo | Văn bản cuối trên server sau khi cả hai client đã nhận lại trạng thái | `Y.Doc` cuối trên server sau khi cả ba replica hội tụ |

Không dùng dịch vụ mạng ngoài: mô phỏng việc truyền gói bằng một hàng đợi trong tiến trình Node.js. Cách này cô lập tác động của thuật toán hòa giải khỏi độ trễ mạng. Ghi rõ đây là **mô phỏng reconnect**, không phải phép đo latency hay tính đúng của một provider production.

### 3.3. Định nghĩa chỉ số

- **Retained edits (%)** = `100 × số marker từ cả A và B xuất hiện đúng một lần trong văn bản cuối / tổng số marker đã chèn`. Chỉ đếm marker hợp lệ, không đếm văn bản gốc. Với mỗi seed, lưu danh sách marker kỳ vọng và danh sách hiện diện/vắng mặt. Kiểm tra thêm rằng không có marker bị nhân đôi hoặc bị cắt.
- **Serialized document size (bytes)**: LWW = byte UTF-8 của toàn bộ văn bản server (`Buffer.byteLength(text, 'utf8')`); Yjs = `Y.encodeStateAsUpdate(serverDoc).byteLength` sau reconnect. Cả hai đều là **trạng thái đầy đủ** để lưu/khôi phục, không tính JSON envelope, base64, giao thức truyền, hay kích thước heap. Ghi tên biểu diễn cạnh mỗi số; đây không phải hai định dạng tương đương về nội dung vì LWW có thể đã mất thao tác.
- **Chỉ số đối chứng**: số byte UTF-8 của *văn bản nhìn thấy* cuối cùng ở từng nhánh. Nhờ đó có thể phân biệt byte nội dung được giữ với overhead của biểu diễn Yjs. Có thể ghi thêm byte update truyền lúc reconnect, nhưng để ở mục phụ và không gọi đó là “serialized document size”.
- **Thống kê**: lưu số của từng run; báo cáo median và min–max (cùng đơn vị), có thể thêm IQR nếu hữu ích. Không thay một lần chạy lỗi bằng lần chạy khác mà không ghi lý do. Vì workload có seed cố định và không đo thời gian, độ phân tán bằng 0 là kết quả có thể xảy ra và cần báo trung thực.

### 3.4. Kiểm tra tính đúng và công bằng

- Hai nhánh nhận cùng hash văn bản gốc và cùng danh sách thao tác. Mỗi thao tác chỉ thuộc đúng một vùng; script dừng nếu anchor thiếu hoặc hai vùng chồng lấn.
- Trước reconnect, A và B đều thấy thao tác của mình, chưa thấy marker của người kia.
- Sau reconnect, hai client và server trong từng nhánh phải có cùng văn bản. Yjs phải hội tụ khi đảo thứ tự update; nếu không, coi run là lỗi thay vì đưa vào median.
- Khôi phục một `Y.Doc` mới từ byte đã đo và so sánh văn bản; giải mã byte UTF-8 của baseline và so sánh văn bản. Như vậy số byte thực sự thuộc một trạng thái có thể khôi phục.
- Chạy một fixture nhỏ có đáp án bằng tay trước benchmark chính: 1 marker của A, 1 marker của B ở hai vùng khác nhau; kiểm tra kết quả ở cả hai thứ tự reconnect.
- Ghi rõ giới hạn: thao tác chỉ là chèn ở hai vùng tách biệt, không khảo sát xóa/sửa cùng vị trí, rich text, undo, provider, mạng thật, nhiều người hơn hay dữ liệu Unicode. Không suy rộng kết quả cho LWW theo từng trường.

## 4. Các bước thực hiện

### Bước 1 — Chốt câu hỏi và nguồn

- Lưu nguyên câu hỏi đăng ký trong `REPORT.md` và slide mở đầu; nêu đơn vị `%` và `bytes`.
- Kiểm tra tài liệu chính thức Yjs về `Y.Text`, `Y.Doc`, state vector, `encodeStateAsUpdate` và `applyUpdate`; lưu URL, ngày truy cập và phiên bản package đã khóa. Với LWW, mô tả chính xác luật chọn snapshot do nhóm tự cài đặt, không gán cho một thư viện khác.
- Dựng bảng “biến giữ cố định / biến thay đổi / chỉ số đo / điều không đo” trước khi viết code.

### Bước 2 — Tạo bộ đo có thể tái lập

- Tạo project Node.js nhỏ với `package.json`, lockfile và phiên bản runtime được ghi lại. Dùng một dependency đo là `yjs`; tránh editor, database và server không cần thiết.
- Viết generator dữ liệu có seed; xuất manifest gồm seed, kích thước gốc, hash, vị trí vùng và marker kỳ vọng.
- Viết adapter LWW, adapter Yjs và runner chung. Runner dùng cùng mảng thao tác cho hai adapter, đồng thời kiểm tra các bất biến ở mục 3.4.
- Cung cấp `npm run measure` chạy toàn bộ matrix và `npm run measure:smoke` cho fixture nhỏ. Mỗi lần chạy ghi một JSON thô, kèm phiên bản Node/Yjs, cấu hình, hash đầu vào, thứ tự reconnect, văn bản cuối hoặc hash cùng danh sách marker, byte đo và trạng thái kiểm tra. Có một CSV/JSON tổng hợp được sinh từ raw logs; không thay raw logs bằng bảng tổng hợp.

### Bước 3 — Chạy và rà soát số liệu

- Từ môi trường sạch, chạy đúng các bước trong README và ít nhất 5 run cho mỗi tình huống. Giữ toàn bộ output dưới `results/`.
- Tính median, min–max bằng script đọc lại raw logs. Rà từng số dự định đưa lên REPORT/slide về đúng file log và công thức.
- Nếu Yjs nhỏ/lớn hơn dự kiến hoặc một nhánh không hội tụ, điều tra và sửa nguyên nhân, chạy lại toàn bộ matrix bị ảnh hưởng. Không sửa số bằng tay.
- Tạo bảng chính cho tình huống 10 KiB, 10+10 thao tác và hai thứ tự; đưa các tình huống độ nhạy vào bảng/biểu đồ phụ. Trình bày cả retained edits và bytes trong cùng bối cảnh, có đơn vị và spread.

### Bước 4 — Viết kết luận và tài liệu nộp

- `README.md`: yêu cầu môi trường, clone, `npm ci`, `npm run measure`, đường dẫn raw logs, cách đọc kết quả và cách dựng lại số trong báo cáo.
- `REPORT.md` (≤3 trang khi xuất/đọc theo quy định lớp): link repo ở dòng 1; câu hỏi, setup, baseline, biến cố định, phương pháp, bảng median/spread, nhận định, chi phí byte, khi nào nên/không nên chọn Yjs, giới hạn và nguồn chính thức có ngày truy cập.
- `AI-LOG.md`: ghi công cụ AI đã dùng, việc chấp nhận/sửa/bác bỏ đầu ra, và **ít nhất một lỗi thực tế** của assistant cùng cách nhóm phát hiện. Không bịa lỗi để điền rubric.
- `SELF_ASSESSMENT_REPORT.md`: một hàng cho mỗi tiêu chí 15/30/20/15/10/10 điểm, điểm tự chấm, đường dẫn chứng cứ cụ thể, tổng khớp tên zip, và đoạn ngắn về việc chưa làm được.

### Bước 5 — Slide, video và nộp

Đã chuẩn bị [bộ slide tiếng Anh](slides.pdf) gồm 6 trang. Slide demo dùng một log chính thức, còn slide kết quả trình bày số liệu theo cả hai thứ tự kết nối lại. Việc quay và kiểm tra video sẽ thực hiện tiếp theo.

- Slide tiếng Anh, chữ/số dễ đọc: (1) câu hỏi, (2) sơ đồ hai client offline và reconnect, (3) baseline và biến cố định, (4) demo lệnh/log, (5) kết quả có `%`, `bytes`, spread, (6) khuyến nghị và giới hạn. Mỗi con số trên slide phải có log tương ứng.
- Quay talk tối đa 8 phút; mở đầu bằng câu hỏi, cho thấy lệnh đo hoặc log, nói headline number có đơn vị và spread, kết bằng khuyến nghị. Chia phần nói cho từng thành viên. Kiểm tra link trong `TALK.md` bằng cửa sổ không đăng nhập.
- Kiểm tra repository từ bản clone mới; tạo `slides.pdf`; tạo zip gồm `.git` theo mẫu `<MSSV-tăng-dần>_<điểm-tự-chấm>.zip`; một thành viên nộp bằng tài khoản sinh viên. Nếu muốn vào bình chọn cuối, đăng Facebook đúng hashtag `#AWADSeminar23KTPM1` với tiêu đề, câu hỏi, một số headline và link talk trước mốc 13/12.
- Khi Classroom công bố cặp red-team, clone repo được giao, chạy lệnh, so kết quả với spread và mở issue `[red-team] <MSSV>` có ít nhất một phát hiện kèm bằng chứng, đúng hạn được thông báo.

## 5. Mốc làm việc dự kiến

| Thời điểm | Việc hoàn tất / cổng kiểm tra |
|---|---|
| 04–05/12 | Chốt định nghĩa chỉ số, nguồn chính thức, fixture và thiết kế dữ liệu |
| 06–08/12 | Viết runner, hai adapter, raw log và README bản đầu; chạy fixture |
| 09–10/12 | Chạy đủ matrix ≥5 lần/tình huống, kiểm tra hội tụ, tổng hợp median/spread |
| 11/12 | Viết REPORT, AI-LOG, self-assessment; đối chiếu mọi số với log |
| 12/12 | Hoàn thiện slide, quay video, kiểm tra link, thử từ fresh clone và đóng gói zip |
| Trước 13/12, 22:00 | Mốc tự đặt để nộp và đăng bài nếu tham gia bình chọn cuối |
| 17/12, 22:00 | Hạn nộp cuối theo rubric; dùng làm khoảng dự phòng, không để thay mốc tự đặt |

## 6. Nguồn cần kiểm tra khi triển khai

- [Yjs — Document Updates](https://docs.yjs.dev/api/document-updates): API đồng bộ, state vector và ý nghĩa byte update. Đã đối chiếu ngày 04/12/2026; kiểm tra lại trước khi ghi phiên bản/API vào REPORT.
- [Yjs — Y.Text](https://docs.yjs.dev/api/shared-types/y.text): thao tác `insert`, `toString` và cách biểu diễn text. Đã đối chiếu ngày 04/12/2026.
- `SEMINAR — brief and rubric.pdf` trong thư mục này: hạn, deliverable, cách chấm và red-team. Nếu Classroom có thông báo mới hơn về lịch hoặc template, đối chiếu lại trước khi nộp.

## 7. Điều kiện chốt trước khi nộp

Chỉ chốt khi một người khác có thể clone repo, làm theo README, chạy một lệnh, thấy số nằm trong spread đã báo cáo, tìm được raw log cho **mọi** số trong REPORT/slide, mở được video, và kiểm tra được cả byte lẫn tỷ lệ giữ lại bằng dữ liệu gốc. Kết luận phải nói rõ phép đo chỉ so Yjs với **LWW snapshot toàn ghi chú** trong kịch bản hai vùng chỉnh sửa độc lập.

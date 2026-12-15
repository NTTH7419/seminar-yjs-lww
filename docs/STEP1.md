# Bước 1: chốt câu hỏi và thiết kế đo

Ngày thực hiện: 15/12/2026. Trạng thái: đã chốt thiết kế; chưa có kết quả benchmark.

## Câu hỏi nguyên văn và nội dung mở đầu talk

“When two users edit different parts of the same note while offline, how does Yjs compare with last-write-wins syncing in retained edits (%) and serialized document size (bytes) after reconnection?”

Slide mở đầu sẽ dùng nguyên câu hỏi trên, tiêu đề ngắn “Offline note editing: Yjs vs whole-note LWW”, và hai đơn vị `%` / `bytes`. Đây là nội dung đã chốt cho slide; file trình chiếu được dựng ở Bước 5.

## Quyết định thiết kế

| Nhóm | Chốt để triển khai |
|---|---|
| Biến thay đổi | Thiết kế đồng bộ: whole-note LWW theo thứ tự server nhận, hoặc Yjs text CRDT với biểu diễn lưu trữ tương ứng. Encoding là một phần của thiết kế, không phải một biến đã giữ cố định. |
| Giữ cố định trong từng cặp | Cùng máy/runtime, seed, byte văn bản gốc, hai vùng sửa, marker, thao tác, thứ tự reconnect, thời điểm lấy số và phương pháp kiểm tra. |
| Điều kiện tải | Hai client A/B, một server mô phỏng; một chu kỳ offline/reconnect; mỗi thao tác chèn là một transaction; không xóa, định dạng hay undo. |
| Đo chính | Retained edits (%); serialized document payload (bytes). |
| Đối chứng | Visible-text UTF-8 bytes của từng nhánh; văn bản kỳ vọng độc lập; hash và danh sách marker. |
| Không đo | Thời gian, bandwidth, heap, database/index, timestamp metadata, UI, provider, mạng thật, mức độ hài lòng của người dùng. |

### Baseline và chu trình reconnect

LWW trong nghiên cứu này có nghĩa là server nhận full snapshot nào sau thì dùng snapshot đó. Server cấp số thứ tự nhận tăng dần, không dùng đồng hồ client, nên không có clock skew hoặc hòa timestamp. Gọi rõ là **server-receipt-order whole-note LWW** trong báo cáo.

Hai snapshot offline phải được đóng băng trước reconnect. Server nhận cả hai snapshot theo thứ tự được chỉ định, rồi phát trạng thái thắng cho cả A và B. Không cho client còn lại nhận snapshot thắng trước khi lưu/gửi snapshot offline của mình. Cách này tránh vô tình làm mất thao tác ngay trong bộ mô phỏng.

Ở nhánh Yjs, tạo nội dung gốc một lần trên server, rồi áp cùng update gốc cho A/B. Hai client chỉnh sửa trong lúc không truyền update. Khi reconnect, server hợp nhất thay đổi từ cả hai client, rồi gửi phần thiếu cho cả hai. Đọc kết quả sau khi A, B và server hội tụ. Dùng `getText('note')`, GC bật, format update V1 và ID tự sinh; ghi ID trong log. Không tái tạo Y.Doc từ văn bản đã hợp nhất trước khi đo vì việc đó sẽ loại bỏ cấu trúc CRDT cần đo.

### Metric và diễn giải

`retained_edits_pct = 100 × retained_marker_count / submitted_marker_count`.

Một marker phải tồn tại nguyên vẹn đúng một lần mới được tính. Marker lặp, marker cắt hoặc vùng gốc bị hỏng làm run thất bại. Ngoài đếm marker, so toàn bộ văn bản với oracle: Yjs phải bằng văn bản kết hợp hai nhóm chèn; LWW phải bằng snapshot thắng. Oracle được tạo từ dữ liệu gốc và thao tác, độc lập với adapter đồng bộ.

| Metric | LWW | Yjs |
|---|---|---|
| `serialized_bytes` | Byte UTF-8 của full text thắng | `Y.encodeStateAsUpdate(serverDoc).byteLength`, không truyền state vector |
| `visible_text_bytes` | Byte UTF-8 full text thắng | Byte UTF-8 của `serverDoc.getText('note').toString()` |

Đơn vị byte, không KB làm tròn. Đây là **document payload**, không phải toàn bộ checkpoint của dịch vụ đồng bộ: không tính metadata thứ tự nhận LWW, envelope, base64 hay database. Kiểm tra khôi phục bảo đảm tái tạo được nội dung văn bản. Không diễn giải chênh lệch giữa hai cột serialized là overhead thuần của CRDT, vì LWW có thể lưu ít nội dung hơn. So thêm Yjs serialized với visible-text bytes của chính nó; chênh lệch này là chênh lệch biểu diễn, không phải phép tách chính xác mọi byte metadata.

Với số thao tác hai người bằng nhau, kỳ vọng lý thuyết là 100% ở Yjs và 50% ở LWW. Đây là đáp án dự kiến cho fixture, không phải số đã đo. Thí nghiệm minh họa sự đánh đổi theo phạm vi này; không đủ để kết luận Yjs luôn tốt hơn mọi phương pháp LWW.

### Matrix và đơn vị thống kê

| Scenario | Byte gốc, gồm cả anchor | Số thao tác A + B |
|---|---:|---:|
| main | 10,240 | 10 + 10 |
| small-note | 1,024 | 10 + 10 |
| large-note | 102,400 | 10 + 10 |
| few-edits | 10,240 | 1 + 1 |
| many-edits | 10,240 | 50 + 50 |

Chốt 5 seed `[101, 202, 303, 404, 505]`. Một invocation của `npm run measure` chạy 5 vòng; vòng i dùng seed i cho cả 5 scenario và cả hai thứ tự A→B/B→A. Mỗi trường hợp chạy cả hai engine từ trạng thái sạch: **50 cặp, 100 lượt engine**, tạo 5 quan sát cho mỗi ô scenario × thứ tự × engine. Đây là 5 bộ dữ liệu có seed cố định, không phải 5 × 5 lần lặp; báo rõ nguồn biến thiên và không coi chúng là mẫu ngẫu nhiên của người dùng thật.

Marker ASCII có chiều dài bằng nhau, ID và delimiter cố định; nội dung gốc không chứa marker. Mỗi run dùng bản sao riêng. Tính median và min–max từ 5 quan sát trong cùng ô, không trộn scenario, engine hoặc thứ tự. Lưu thất bại trong raw logs và dừng báo kết quả thành công nếu bất kỳ kiểm tra bắt buộc nào lỗi. Nếu sửa mã, chạy lại toàn bộ batch trong thư mục mới, giữ log cũ kèm trạng thái.

### Kiểm tra cần có ở Bước 2

1. Fixture bằng tay: A chèn một marker ở vùng A, B ở vùng B; thử hai thứ tự. Kiểm tra kết quả đúng oracle và 100%/50% như kỳ vọng lý thuyết.
2. Kiểm tra input hash và toàn bộ thao tác trùng nhau trong mỗi cặp; A/B thực sự cách ly khi offline.
3. Kiểm tra hội tụ A/B/server, vùng gốc nguyên vẹn, marker không nhân đôi; apply lại update Yjs không thay đổi kết quả.
4. Serialize rồi restore vào replica mới; nội dung phải giữ nguyên. Không nhầm delta byte với full-document byte.
5. Kiểm tra bộ chấm marker với dữ liệu cố ý thiếu/lặp marker để bộ đo không tự cho mọi run đạt.

## Chứng cứ, tiến độ và phần còn thiếu

- Nguồn API và phiên bản nằm trong `docs/SOURCES.md`; Yjs được ghim chính xác ở `package.json`. Lockfile dùng để khóa cả dependency gián tiếp.
- `REPORT.md` là bản nháp tiếng Anh với nguyên câu hỏi và phương pháp. Repository chưa có remote nên dòng đầu ghi rõ URL chưa được cung cấp, không dựng link giả.
- Chưa có script benchmark, raw logs, số đo, slides.pdf hoặc recording. Những mục đó thuộc các bước sau.
- Lịch trong PLAN được lập từ 04/12 và đã qua các mốc đầu. Tại ngày 15/12, ưu tiên Bước 2–3, rồi tài liệu/video trước hạn 17/12 22:00 theo brief hiện có. Không coi mốc bình chọn 13/12 là mốc tương lai.
- Giữ nguyên nội dung AI-LOG người dùng đã chỉnh trước lượt này, chỉ bổ sung entry cho Bước 1. Không commit khi chưa được yêu cầu.

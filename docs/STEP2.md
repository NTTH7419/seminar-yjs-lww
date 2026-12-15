# Bước 2: triển khai và kiểm tra bộ đo

Ngày thực hiện: 16/12/2026. Kết quả dưới đây là lần chạy xác nhận triển khai của Bước 2.

## Bộ đo

1. `src/workload.js` tạo văn bản ASCII đúng số byte, hai vùng tách biệt và marker cùng độ dài. Seed chọn nội dung nền và vị trí chèn. Hai nhánh nhận cùng mảng thao tác. Văn bản kỳ vọng được dựng từ tọa độ cố định của ghi chú gốc, độc lập với cách adapter xác định vị trí theo anchor trong văn bản cục bộ.
2. `src/sync.js` chạy LWW với hai snapshot đã đóng băng để snapshot nhận sau thắng. Yjs dùng chung update khởi tạo, đồng bộ phần còn thiếu qua state vector, gửi lại cho cả hai client rồi mới serialize toàn bộ server doc.
3. `src/measure.js` chạy 50 cặp và ghi một JSON cho mỗi cặp cùng manifest. `src/summary.js` đọc lại JSON để lấy median và min–max cho từng tình huống, thứ tự và engine. Batch có cặp lỗi giữ raw log, trả mã lỗi và không xuất bảng tổng hợp thành công.
4. `README.md` ghi các lệnh cài, kiểm tra, chạy và đọc lại kết quả từ clone mới.

## Kiểm tra đã chạy

- `npm ci` cài thành công ba package trong lockfile. Sandbox ban đầu không truy cập được npm registry, lần cài được phép truy cập registry hoàn tất.
- `npm run measure:smoke` đạt 4/4. Fixture có hai marker và văn bản dự kiến tính tay xác nhận LWW giữ đúng marker của client nhận sau và Yjs giữ cả hai. Kiểm tra riêng đưa marker thiếu, bị cắt và trùng vào bộ chấm.
- `npm run measure` đạt 50/50 cặp, tương ứng 100 lượt engine và 20 dòng tổng hợp, mỗi dòng 5 quan sát. Kiểm tra tích hợp xác nhận hai nhánh nhận cùng dữ liệu và thao tác, A/B cách ly khi offline, replica hội tụ, full payload khôi phục đúng nội dung, và phát lại update Yjs không làm đổi trạng thái.
- Đã đọc lại 50 log thô, tính lại độc lập 60 ô thống kê (20 dòng × 3 chỉ số), và đối chiếu hash mã nguồn ghi trong manifest.
- PowerShell trên máy này chuyển tiếp không đúng mẫu `npm run measure -- --output <path>`. Lệnh mặc định `npm run measure` chạy thành công. README dùng lệnh Node trực tiếp cho các tùy chọn để tránh phụ thuộc cách shell chuyển tiếp tham số.

## Kết quả xác nhận

Cấu hình chính có ghi chú 10.240 byte và 10 thao tác mỗi client. Hai thứ tự reconnect có cùng median và min–max trong lần chạy này.

| Engine | Retained edits median [min–max] | Serialized bytes median [min–max] | Visible text bytes median [min–max] |
|---|---:|---:|---:|
| LWW | 50% [50–50] | 10.410 [10.410–10.410] | 10.410 [10.410–10.410] |
| Yjs | 100% [100–100] | 11.131 [11.127–11.132] | 10.580 [10.580–10.580] |

Log kiểm thử được giữ cục bộ trong `results/batch-1797357896521-e1fd759a/`. Sau khi clone, chạy `npm ci` và `npm run measure` để tạo bộ log mới. Log dùng làm chứng cứ cho báo cáo chính thức sẽ nằm trong `results/official/`.

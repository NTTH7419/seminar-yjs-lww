# Lời thoại seminar theo 6 slide

Mở [slides.pdf](../slides.pdf) cùng file này khi tập. Slide viết tiếng Anh, lời thoại dưới đây dùng tiếng Việt. **Mục tiêu 7 phút 20 giây kể cả demo. Giới hạn video là 8 phút.** Các mốc là thời gian để tập và chuyển slide.

| Mốc       | Màn hình                | Ý cần nói xong                                                          |
| ---------- | ------------------------- | -------------------------------------------------------------------------- |
| 0:00–0:45 | Slide 1                   | Hai người sửa cùng ghi chú khi mất mạng và hai chỉ số cần đo   |
| 0:45–2:00 | Slide 2                   | Vì sao toàn bộ bản sao đến sau có thể làm mất một chỉnh sửa   |
| 2:00–3:10 | Slide 3                   | Cùng đầu vào, hai thứ tự kết nối, cách đếm chỉnh sửa và byte |
| 3:10–4:35 | Slide 4, terminal và log | Một lần chạy thật cho thấy đúng phần của A bị mất               |
| 4:35–6:25 | Slide 5                   | Đọc kết quả chính, khoảng quan sát và phần byte tăng thêm       |
| 6:25–7:20 | Slide 6                   | Chọn phương án theo nhu cầu và nêu phạm vi phép đo               |

## Chuẩn bị trước khi bấm quay

1. Mở PDF ở slide 1 và bật chế độ trình chiếu hoặc ẩn thanh công cụ. Đặt lời thoại ở màn hình phụ hoặc thiết bị khác để video chỉ hiện slide, terminal và log.
2. Mở terminal ở thư mục gốc repository. Chạy thử lệnh bên dưới một lần trước khi quay. Sau đó để sẵn lệnh ở dòng nhập. Khi quay đến slide 4, bạn chỉ cần chuyển cửa sổ rồi nhấn **Enter**.

   ```text
   node src/measure.js --summarize results/official
   ```
3. Mở sẵn [log main-AB-101.json](../results/official/raw/main-AB-101.json) trong trình soạn thảo. Tìm `retained_marker_count`. Kết quả đầu nằm trong `engines.lww` và kết quả kế tiếp nằm trong `engines.yjs`. Tập chuyển giữa hai vị trí, phóng chữ vừa đủ để thấy `submitted_marker_count` ngay bên cạnh. Trong LWW, chuẩn bị chỉ vào `missing` và marker `[[EDIT-101-A-01]]`. Trong Yjs, chỉ vào `missing: []`.
4. Quay thử 15 giây. Mở bản thử để nghe lại âm lượng và xem chữ ở terminal có đọc được không. Khi quay thật, dùng đồng hồ và đừng đọc thành tiếng các hướng dẫn trong cột thao tác.
5. Nếu trình bày cùng nhóm, một cách chia ba phần là slide 1–2, slide 3–4, slide 5–6. Người trước nói câu chuyển đoạn, người sau bắt đầu ngay ở ý kế tiếp. Mỗi thành viên có một phần nói.

## Slide 1 · Câu hỏi nghiên cứu (0:00–0:45)

**Trên màn hình:** Để yên tiêu đề khi chào. Khi nói đến hai phép đo, chỉ lần lượt vào `retained edits (%)` và `serialized document size (bytes)`. Chuyển slide sau câu cuối.

**Lời nói**

> Em kính chào thầy và các bạn, ở seminar này của nhóm, nhóm em sẽ so sánh 2 chiến lược đồng bộ khi chỉnh sửa đồng thời. Ví dụ như 1 tình huống mà cả hai bị mất mạng, nhưng mỗi người vẫn sửa một phần khác nhau. Khi có mạng lại, liệu ghi chú cuối cùng có giữ được cả hai phần vừa sửa không?
>
> Nhóm em so sánh hai cách đồng bộ là Yjs và last-write-wins, gọi tắt là LWW. 2 thông số nhóm em đo là: 1, bao nhiêu phần trăm chỉnh sửa của cả 2 còn được ghi nhận trong ghi chú cuối và 2, cần bao nhiêu byte để lưu ghi chú cuối cùng đó và mở lại. Trước khi xem số liệu, em lấy một ví dụ nhỏ.

## Slide 2 · Hai người sửa ghi chú họp (0:45–2:00)

**Trên màn hình:** Chỉ bên trái từ ô A xuống ô B. Sau đó đưa chuột theo đường nối sang ô LWW bên phải. Dừng ở dòng **Blank again** một nhịp. Cuối cùng chỉ hai dòng trong ô Yjs.

**Lời nói**

> Đây là một ghi chú họp có hai mục, *Agenda* là nội dung họp và *Bring* là đồ cần mang. Ban đầu cả hai mục đều trống. Khi mất mạng có 2 người đnh chỉnh sửa, A thêm “Budget review” vào nội dung họp. B thêm “Projector” vào đồ cần mang. Nhìn sang bản của B, mục nội dung họp vẫn trống vì B chưa nhận phần A vừa gõ.
>
> Giả sử máy chủ nhận bản A trước, rồi nhận bản B. Trong cách LWW mà nhóm đo, bản đến sau thay toàn bộ ghi chú. Bản B có “Projector” nhưng vẫn để trống *Agenda*, nên “Budget review” biến mất. Dù A và B sửa ở hai chỗ khác nhau, việc thay cả bản vẫn làm mất phần A vừa viết.
>
> Với Yjs, máy chủ nhận những thay đổi mình còn thiếu và hợp nhất hai phần chèn. Khi cả hai thiết bị nhận lại kết quả, mọi người đều thấy “Budget review” và “Projector”. Bây giờ mình sẽ xem kết quả này qua phép đo có thể chạy lại.

## Slide 3 · Thiết kế phép đo (2:00–3:10)

**Trên màn hình:** Quét từ trái sang phải theo ba cột. Dừng ở dải **50 paired comparisons**, rồi chỉ hai phép đo phía dưới.

**Lời nói**

> Nhóm em mô phỏng hai thiết bị và một máy chủ trên cùng máy tính. Trong mỗi cặp chạy, Yjs và LWW nhận cùng ghi chú gốc, cùng nội dung chèn, cùng vị trí chèn và cùng thứ tự gửi. Hai thiết bị sửa riêng khi offline, rồi em thử cả A gửi trước và B gửi trước.
>
> Mỗi lần chèn có một đoạn chữ đánh dấu riêng, để cuối cùng nhìn vào ghi chú và biết chính xác lần chèn nào còn. Nhóm lấy một ghi chú khoảng 10 KB, mỗi người chèn 10 lần, làm tình huống chính. Từ đó, nhóm thử ghi chú nhỏ hơn, lớn hơn, rồi thử ít và nhiều lần chèn hơn. Mỗi tình huống có hai thứ tự kết nối lại và năm bộ đầu vào. Tổng cộng có 50 cặp so sánh, mỗi cặp chạy cả Yjs và LWW.
>
> Để tính phần trăm giữ lại, nhóm em đếm các dấu chèn còn trên văn bản cuối rồi chia cho tổng số lần đã chèn. Để tính kích thước lưu, nhóm đếm byte của bản có thể dùng để mở lại ghi chú. Với LWW đó là văn bản của bản thắng, còn với Yjs đó là dữ liệu đầy đủ của ghi chú Yjs sau khi hợp nhất.

## Slide 4 · Demo bằng một cặp log (3:10–4:35)

| Thời gian | Làm trên màn hình                                                                                                                                                 |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3:10–3:27 | Ở slide 4, chỉ dòng lệnh và nói câu mở bên dưới.                                                                                                           |
| 3:27–3:45 | Chuyển terminal, chạy lệnh, giữ hình khoảng 3 giây. Chỉ hai dòng `main`, `A→B`, một dòng LWW và một dòng Yjs.                                      |
| 3:45–4:27 | Chuyển sang log. Lần lượt chỉ số 10 trên 20 và 20 trên 20. Cho thấy một marker của A trong danh sách `missing` của LWW và danh sách rỗng của Yjs. |
| 4:27–4:35 | Quay về slide. Nói câu chuyển, rồi sang slide 5.                                                                                                                 |

**Lời nói**

> Mình mở lại số liệu từ batch chính thức bằng lệnh trên slide. Lệnh đọc các log đã lưu và dựng lại bảng. Hai dòng *main* cùng thứ tự A trước, B sau là hai kết quả cần đặt cạnh nhau.
>
> [Chuyển sang log.] Đây là một cặp chạy cụ thể. Cả hai cách đều nhận 20 lần chèn, mỗi người 10 lần. Ở phần LWW, máy chủ nhận bản của B sau nên chỉ còn 10 lần chèn. Dòng *missing* liệt kê phần của A. Ví dụ, mã này có chữ A, là lần chèn đầu tiên của A. Ở phần Yjs, số giữ lại là 20 và danh sách thiếu rỗng.
>
> Đây là một cặp log để thấy phần nào thực sự biến mất. Slide sau dùng cả năm đầu vào cho mỗi thứ tự để báo cáo kết quả tổng hợp.

Nếu terminal hoặc trình soạn thảo bị trục trặc lúc quay, ở lại slide 4 và chỉ trực tiếp vào **10 of 20** và **20 of 20**. Nói rằng đây là kết quả trích từ log chính thức có đường dẫn trên màn hình. Tiếp tục sang slide 5 sau câu chuyển.

## Slide 5 · Kết quả và phần byte tăng thêm (4:35–6:25)

**Trên màn hình:** Chỉ hai thanh phần trăm ở bên trái. Sang bảng bên phải, đọc hàng **A then B**, rồi chỉ hàng **B then A**. Cuối cùng đưa chuột xuống ô **719–721 extra bytes with Yjs**. Việc dừng một nhịp sau từng cụm số giúp người xem kịp đối chiếu.

**Lời nói**

> Đây là tình huống chính, ghi chú ban đầu có mười nghìn hai trăm bốn mươi byte, mỗi người chèn mười lần. Nhìn bên trái, Yjs giữ 20 trên 20, tức 100 phần trăm. LWW giữ 10 trên 20, tức 50 phần trăm. Các giá trị giữ lại này lặp lại ở cả hai thứ tự. Khi đảo thứ tự, người được giữ phần viết trong LWW thay đổi, nhưng số lượng giữ lại vẫn là mười.
>
> Sang bảng kích thước, số lớn là trung vị, tức số ở giữa khi xếp năm lần đo theo thứ tự. Hai số trong ngoặc là nhỏ nhất và lớn nhất quan sát được.
>
> Ở hàng A trước, B sau, LWW lưu **10.410 byte** và cả năm lần đều cho giá trị đó. Yjs có trung vị **11.129 byte**, từ **11.071 đến 11.130 byte**. Khi B gửi trước, LWW vẫn **10.410 byte**, còn Yjs là **11.131 byte**, từ **11.127 đến 11.132 byte**.
>
> Tính theo trung vị, Yjs dùng thêm **719 đến 721 byte**. Trong phần tăng đó, **170 byte** là văn bản của mười chỉnh sửa mà Yjs giữ thêm. Phần còn lại là chênh lệch giữa cách Yjs lưu tài liệu và kích thước văn bản nhìn thấy. Vậy với ghi chú này, mình giữ được thêm mười chỉnh sửa và phải lưu thêm khoảng bảy trăm byte.

Nếu đến **6:10** mà bạn vẫn ở hàng thứ hai, nói gọn “Khi đảo thứ tự, cột bên phải vẫn cho thấy kết quả tương tự. Phần thêm theo trung vị là 719 đến 721 byte, trong đó 170 byte là mười chỉnh sửa được giữ thêm”, rồi chuyển slide.

## Slide 6 · Khuyến nghị và giới hạn (6:25–7:20)

**Trên màn hình:** Chỉ vào cột Yjs rồi chuyển qua cột LWW. Giữ nguyên slide khi nói ngắn gọn về giới hạn của phép đo. Khi cảm ơn, dừng di chuột và để slide cuối thêm 2 giây trước khi dừng ghi hình.

**Lời nói**

> Nếu làm một ứng dụng ghi chú dùng chung và cả hai người đều cần thấy phần mình đã thêm khi mất mạng, ta nên chọn Yjs. Trong phép đo này, nó giữ đủ các lần chèn với chi phí lưu trữ cao hơn.
>
> LWW toàn bộ ghi chú phù hợp khi sản phẩm muốn bản hoàn chỉnh đến sau thay thế bản cũ. Ví dụ, một người phụ trách cập nhật một ghi chú đã công bố và mỗi lần lưu là một bản thay thế đầy đủ.

## Sau lần tập đầu tiên

- Bấm giờ từ câu chào đến hết lời cảm ơn. Nếu quá 7 phút 40 giây, rút bớt phần giới thiệu và chỉ nêu một marker trong demo. Giữ phần min–max, kết quả chính và khuyến nghị.
- Xem lại đoạn chuyển sang terminal. Kiểm tra người xem có thấy **10/20**, **20/20** và nhận ra đâu là kết quả một cặp, đâu là trung vị của năm đầu vào.
- Khi nghe lại slide 5, kiểm tra bạn đã nói **byte dùng để lưu tài liệu** và giải thích 170 byte là phần văn bản giữ thêm. Slide còn lại đứng yên vài giây để người xem đọc bảng.

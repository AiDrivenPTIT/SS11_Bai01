# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Viết tệp test `tests/cancel-started.test.js` cho 3 tiêu chí trong `docs/criteria.md`. Chưa sửa code trong `server/`. | Tạo `tests/cancel-started.test.js` với 3 ca kiểm theo giờ máy chủ | Chạy `npm test` thấy 9 pass / 2 fail (tiêu chí 2 và 3 đỏ); commit riêng tệp test (`6dc9fda`) |
| 2 | Sửa `server/index.js` để 3 test mới xanh, không sửa tệp test. | Thêm `hasBookingStarted` và kiểm tra trong nhánh `/cancel` | Chạy `npm test` đạt 11/11, kiểm `git diff --stat` chỉ đổi `server/index.js`; commit (`39c94b9`) |
| 3 | Dọn gọn phần xử lý hủy vừa thêm trong `server/index.js`, không đổi hành vi. | Tách hàm `cancelByIds(ids)` dùng chung cho `single` và `following` | Chạy lại `npm test` vẫn 11/11; commit |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm | `npm test` | `tests 8, pass 8, fail 0` | Không có | `1bb41bd` |
| Đỏ | `npm test` | `tests 11, pass 9, fail 2` | `200 !== 409` (tiêu chí 2); `'cancelled' !== 'booked'` (tiêu chí 3) | `6dc9fda` |
| Xanh | `npm test` | `tests 11, pass 11, fail 0` | Không có | `39c94b9` |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| Chưa có kiểm tra `hasBookingStarted` (bản gốc trước Xanh) | Đỏ (2 fail) | Viết logic kiểm tra `hasBookingStarted` theo giờ máy chủ |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Không thấy chỗ lệch sau khi kiểm tra diff và chạy lại toàn bộ 11 test.
- Phát hiện bằng cách nào: Đọc `git diff --stat`, kiểm `tests/` không bị sửa ở bước Xanh và bước Dọn.
- Đã xử lý và kiểm lại ra sao: Chạy `npm test` đạt 11/11 sau cả 3 bước.

## 5. Giải thích bằng lời của mình

- **Test nào canh quy tắc, nó gửi gì và mong gì?**
  - `tiêu chí 1`: đặt lịch sau hôm nay 5 ngày rồi gửi `PATCH /api/bookings/:id/cancel` (`scope: 'single'`), mong mã `200` và `status === 'cancelled'`.
  - `tiêu chí 2`: đặt lịch trước hôm nay 2 ngày rồi gửi `PATCH /api/bookings/:id/cancel` (`scope: 'single'`), mong mã `409` và `status === 'booked'`.
  - `tiêu chí 3`: đặt chuỗi lặp 3 tuần bắt đầu từ 10 ngày trước (2 buổi đã qua, 1 buổi tương lai) rồi gửi `PATCH /api/bookings/:id/cancel` (`scope: 'following'`) trên buổi đầu, mong 2 buổi đầu vẫn `'booked'` và buổi thứ 3 thành `'cancelled'`.
- **Bộ test còn chưa canh điều gì?** Chưa có test riêng cho trường hợp cuộc họp diễn ra đúng trong ngày hôm nay với giờ bắt đầu vừa qua vài phút (cùng ngày `date === today` nhưng `startTime <= now`), và chưa có test giao diện tự động.

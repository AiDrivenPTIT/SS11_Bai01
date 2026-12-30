# Bài 6: Hủy được cả cuộc họp đã diễn ra (Red – Green – Refactor)

## 1. Vòng Đỏ (Red)
- Đã viết `tests/cancel-started.test.js` kiểm 3 tiêu chí trong `docs/criteria.md` và commit riêng (`6dc9fda`) trước khi sửa mã.
- Kết quả `npm test` lúc Đỏ: **`# tests 11, # pass 9, # fail 2`**.
  - **Tiêu chí 1 (qua ngay):** Hủy lịch trong tương lai (`+5 ngày`) qua ngay vì mã cũ vốn cho phép hủy mọi lịch đang ở trạng thái `booked`.
  - **Tiêu chí 2 (đỏ):** `200 !== 409` — mã cũ cho phép hủy lịch đã qua (`-2 ngày`) thay vì từ chối `409`.
  - **Tiêu chí 3 (đỏ):** `'cancelled' !== 'booked'` — `"Hủy các buổi còn lại"` (`scope: 'following'`) hủy luôn cả các buổi đã diễn ra trước thời điểm hiện tại.

## 2. Vòng Xanh (Green)
- Sửa duy nhất `server/index.js` (`git diff --stat`: `1 file changed, 24 insertions(+), 8 deletions(-)`), không sửa tệp test.
- Thêm kiểm tra `hasBookingStarted(dateStr, startTimeStr, now)` theo giờ máy chủ cục bộ; trả `409` khi hủy lịch đã bắt đầu/đã qua và lọc chỉ hủy các buổi chưa bắt đầu khi `scope === 'following'`.
- Kết quả `npm test` lúc Xanh: **`# tests 11, # pass 11, # fail 0`**. Commit `39c94b9`.

## 3. Vòng Dọn (Refactor)
- Tách hàm trợ giúp `cancelByIds(ids)` trong `server/index.js` để bỏ trùng lặp câu lệnh `UPDATE`, không thay đổi hành vi.
- Chạy lại `npm test`: **`# tests 11, # pass 11, # fail 0`**.

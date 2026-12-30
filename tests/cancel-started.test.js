import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

function localDateOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

test('tiêu chí 1: hủy lịch trong tương lai thì được', async () => {
  const futureDate = localDateOffset(5);
  assert.equal((await app.book({date: futureDate, title: 'Họp tương lai'})).status, 201);
  const target = (await app.listBookings()).find((item) => item.title === 'Họp tương lai');
  const response = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(response.status, 200);
  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'cancelled');
});

test('tiêu chí 2: hủy lịch đã bắt đầu hoặc đã qua thì bị từ chối (409), lịch vẫn Đã đặt', async () => {
  const pastDate = localDateOffset(-2);
  assert.equal((await app.book({date: pastDate, title: 'Họp đã qua'})).status, 201);
  const target = (await app.listBookings()).find((item) => item.title === 'Họp đã qua');
  const response = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(response.status, 409);
  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'booked');
});

test('tiêu chí 3: Hủy các buổi còn lại chỉ hủy những buổi chưa bắt đầu', async () => {
  const startDate = localDateOffset(-10);
  const created = await app.book({
    date: startDate,
    title: 'Chuỗi đang chạy',
    repeatWeekly: true,
    weeks: 3,
  });
  assert.equal(created.status, 201);
  const series = (await app.listBookings()).filter((item) => item.title === 'Chuỗi đang chạy');
  assert.equal(series.length, 3);

  const response = await app.api(`/api/bookings/${series[0].id}/cancel`, 'PATCH', {scope: 'following'});
  assert.equal(response.status, 200);

  const afterList = (await app.listBookings()).filter((item) => item.title === 'Chuỗi đang chạy');
  assert.equal(afterList[0].status, 'booked');
  assert.equal(afterList[1].status, 'booked');
  assert.equal(afterList[2].status, 'cancelled');
});

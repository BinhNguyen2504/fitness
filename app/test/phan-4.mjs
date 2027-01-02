// D06B phần 4. S07-9 dùng lại luồng tạo và đổi tên ở phan-3.mjs, kiểm tra tới S10.
// Mười một ca chạy lại có bước mở lịch sử ngay trong luồng gốc ở e2e.mjs và phan-3.mjs.
import assert from 'node:assert/strict';
import { day, HISTORY, PHONE, UPPER, session, plan } from './lib.mjs';

const make = (n, items, name = 'Buổi thử') => session('s' + n, 'p', name, day(n), 42, items);
const wpu = (...pairs) => ['wpu', pairs.map(([r, kg]) => ({ r, kg }))];
const no = async (d, text) => assert.ok(!(await d.text()).includes(text), text);
const entry = (d, title) => d.page.locator('.entry').filter({ hasText: title });

export default function ({ t, on, begin, reps, one, ALL, fill, two, wake }) {
  const stop = async d => { await d.tap('Danh sách'); await d.tap(d.page.locator('.sheet').getByRole('button',{name:'Kết thúc buổi'})); await d.page.waitForSelector('.fin'); };
  const history = async (docs, n) => {
    const d = await on({ docs }); await d.tap('Lịch sử');
    if (n) await d.tap(new RegExp('^' + n + ' tháng'));
    return d;
  };
  const log = async (d, r, kg) => {
    await d.tap(d.page.locator('.line'));
    if (kg !== undefined) {
      if ([3, 8].includes(kg)) await d.tap(kg + ' kg');
      else { await d.tap('Khác'); await d.page.getByLabel('số kg', { exact: true }).fill(String(kg)); }
    }
    await d.page.getByRole('textbox', { name: 'rep', exact: true }).fill(String(r)); await d.tap('Xong'); await reps(d, 1);
  };
  t('S03-17 Giữ 8 giây với dây 10 kg như lần trước', async () => {
    const d = await on({ docs: [one('front-lever', 2), make(24, [['front-lever', [{ r: 7, band: 10 }]]])] });
    await begin(d, 'Buổi thử'); await d.has('.line', 'Dây 10 kg'); await d.tap('Bắt đầu'); await d.pass(12050); await d.tap('Dừng');
    await d.has('.pan', '8 giây, dây 10 kg'); await stop(d); await d.has('.gain', 'Hiệp 1 lâu hơn 1 giây'); await no(d, 'nhẹ hơn'); return d;
  });
  for (const [n, r, kg, expect] of [[2,9,8,'Hiệp 1 hơn 1 rep'], [3,5,11,'Lần này chưa có bài nào hơn lần trước.'], [4,7,8,'Tốt nhất với 8 kg: 7 rep']]) {
    t(`S08-${n} Hít xà đeo tạ, ${r} rep với ${kg} kg`, async () => {
      const old = n === 4 ? [make(23,[wpu([6,8])]), make(24,[wpu([6,11])])] : [make(24,[wpu([8,8])])];
      const d = await on({ docs: [one('wpu', 4), ...old] }); await begin(d,'Buổi thử'); await log(d,r,kg); await stop(d);
      await d.has('main',expect); await no(d,'nặng hơn'); return d;
    });
  }
  t('S08-14 Nối hai mục WPU ở cả hai lần', async () => {
    const i = { ex: 'wpu', lo: 6, hi: 8, sets: 1 };
    const d = await on({ docs: [plan('p','Buổi thử',[i,i]), make(24,[wpu([7,8]),wpu([11,3])])] });
    await begin(d,'Buổi thử'); await reps(d,1); await d.tap(/^Không nghỉ/); await d.has('.line','11 rep, 3 kg');
    await log(d,12); await stop(d); assert.equal(await d.text('.gain'), 'Hít xà đeo tạ Hiệp 2 hơn 1 rep'); return d;
  });
  t('S08-15 Cả ba hiệp: nặng hơn tới 5 kg rồi hơn 1 rep', async () => {
    const d = await on({ docs: [one('wpu',4),make(24,[wpu([7,8],[7,8],[6,8],[6,8])])] }); await begin(d,'Buổi thử');
    await log(d,8); await d.tap(/^Không nghỉ/); await log(d,7,11); await d.tap(/^Không nghỉ/); await log(d,7,13); await stop(d);
    assert.deepEqual(await d.page.locator('.gain b span').allInnerTexts(), ['2 hiệp nặng hơn tới 5 kg','Hiệp 1 hơn 1 rep']); return d;
  });

  for (const [n, sets, cheer, pc, bits] of [[20, 2, 'Trọn vẹn cả buổi!', '100%', true], [21, 4, 'Xong buổi tập!', '50%', false]]) t(`S08-${n} Xong ${pc}: ${cheer}`, async () => {
    for (const reducedMotion of ['reduce', 'no-preference']) { const d = await on({ docs: [one('pike', sets)], opt: { ...PHONE, reducedMotion } }); await begin(d, 'Buổi thử'); await reps(d, 2); if (bits) { await d.tap('Kết thúc buổi'); await d.page.waitForSelector('.fin'); } else await stop(d);
      await d.has('main', cheer); await d.has('.fin', pc); assert.equal(await d.page.locator('.bit').count() > 0, bits); if (bits) assert.equal(await d.page.evaluate(() => getComputedStyle(document.querySelector('.bit')).animationName), reducedMotion === 'reduce' ? 'none' : 'fly'); if (reducedMotion !== 'reduce') return d; assert.deepEqual(d.errors, []); await d.ctx.close(); }
  });

  t('S09-1 Mười hai buổi, thứ Hai 28/12', async () => {
    const d = await history(ALL); await d.has('.fin', '0 buổi tuần này 12 buổi trong tháng 12');
    assert.deepEqual(await d.page.locator('.calendar button').allInnerTexts(),[2,4,6,9,11,13,16,18,20,23,25,27].map(String));
    assert.equal(await d.text('[aria-current=date]'),'28'); await no(d,'Hay bỏ');
    assert.equal(await d.page.locator('.past').count(),12); assert.ok(await d.b('Không có buổi nào trước đó').isDisabled());
    await d.tap('23 tháng 12, Upper 1, 100 phần trăm'); await d.has('.record','23/12 100% 25/25 hiệp 63 phút'); return d;
  });
  const four = f => [1,2,3,4].map(n => make(n, [['lsit',n>2?[{r:5}]:[],3],['pike',[{r:8}]],...f(n)], 'Upper 1'));
  t('S09-7 Bỏ Nhúng xà kép chữ L hai trong bốn buổi, mẫu số theo mã bài', async () => {
    const d = await history([...four(()=>[]), ...Array.from({length:6},(_,k)=>make(5+k,[wpu([6,8])]))]);
    await d.has('.gain','Nhúng xà kép chữ L, bỏ 2 trong 4 buổi'); return d;
  });
  t('S09-3 Không tính bài đã thay là bỏ', async () => {
    const docs = four(()=>[['ring-dips',[{r:7}]]]);
    for (const p of docs) { const [i,,j] = p.data.items; i.closed=true; j.from=i.id; }
    const d = await history(docs); await no(d,'Hay bỏ'); await d.tap(/^4 tháng/); await d.has('.entry','1/3, sau đó thay bằng Nhúng vòng treo'); return d;
  });
  t('S09-4 Chạm ngày có hai buổi, chọn buổi thứ hai rồi lùi', async () => {
    const p = make(22,[wpu([7,8])]); p.data.day = day(23);
    const d = await history([...ALL,p]); await d.tap(/^23 tháng/);
    const row = d.page.locator('#day-2026-12-23'); assert.ok((await row.boundingBox()).y < 670);
    assert.equal(await row.evaluate(e => document.activeElement === e),true);
    await d.tap(/^Buổi thử/); await d.has('.record','23/12'); await d.page.goBack(); await d.has('main','Đã tập'); return d;
  });
  t('S09-5 Qua nửa đêm, ngày bắt đầu không đổi', async () => {
    const p = make(23,[wpu([7,8])]); p.data.start = Date.parse('2026-12-23T23:50:00+07:00'); p.data.end = p.data.start + 50 * 60000;
    const d = await history([p],23); await d.has('.record','23/12 100% 1/1 hiệp 50 phút'); return d;
  });
  t('S09-6 Chỉ tập một trong hai mục WPU', async () => {
    const d = await history(four(()=>[wpu(),wpu([7,8])])); await no(d,'Hít xà đeo tạ'); await d.has('.gain','Nhúng xà kép chữ L'); return d;
  });
  t('S10-1 Sửa 17 thành 7, xem kết quả và tập lại', async () => {
    const d = await history([one('wpu',4),make(23,[wpu([6,8],[17,8])])],23);
    await d.tap('Sửa hiệp 2, đang là 17 rep, 8 kg'); await d.page.getByRole('textbox',{name:'rep'}).fill('7'); await d.tap('Xong');
    await d.tap('Hít xà đeo tạ'); await d.has('main','Nhiều rep nhất 7 rep'); await no(d,'17 rep');
    await d.tap('Quay lại'); await d.tap('Lịch sử'); await d.tap('Tập'); await begin(d,'Buổi thử'); await reps(d,1); await d.tap(/^Không nghỉ/); await d.has('.line','7 rep, 8 kg'); return d;
  });
  t('S10-2 Giữ lại, xác nhận xóa, plan không đổi và mất lần trước', async () => {
    const p = one('wpu',2), d = await history([p,make(23,[wpu([17,8])])],23);
    await d.tap('Xóa buổi'); await d.has('.dlg','Các hiệp của Buổi thử ngày 23/12'); await d.tap('Giữ lại'); assert.equal((await d.sessions()).length,1);
    await d.tap('Xóa buổi'); await d.tap(d.page.locator('.dlg').getByRole('button',{name:'Xóa buổi'})); await d.has('main','Chưa có buổi tập nào.'); await d.reopen(); assert.deepEqual(await d.plan('p'),p.data);
    await begin(d,'Buổi thử'); await d.has('.line','6 rep'); await no(d,'17 rep'); return d;
  });
  t('S10-3 Plan không còn Pike nhưng lịch sử vẫn còn', async () => {
    const d = await history([one('wpu',2),make(23,[['pike',[{r:9}]]])],23); await d.has('.entry','Chống đẩy chữ V ngược 1/1 9'); return d;
  });
  t('S10-4 Xóa hiệp cuối phải hỏi H05', async () => {
    const d = await history([make(23,[wpu([7,8])])],23); await d.tap(/^Sửa hiệp/); await d.tap('Xóa hiệp này');
    await d.has('.dlg','Xóa buổi tập này?'); await d.page.keyboard.press('Escape'); await d.has('.entry','1/1, 8 kg'); assert.equal((await d.sessions()).length,1); return d;
  });
  t('S10-5 Mỗi hiệp một mức dây', async () => {
    const d = await history([make(23,[['lsit',[{r:5,band:30},{r:6,band:10},{r:4}]]])],23);
    assert.equal(await d.text('.entry .q'),'3/3'); assert.deepEqual(await d.page.locator('.tile span').allInnerTexts(),['dây 30 kg','dây 10 kg','không dây']); return d;
  });
  t('S10-6 Xóa hiệp 4 Pike, Hoàn tác cùng mã và vị trí', async () => {
    const d = await history(ALL,23), pike = entry(d,'Chống đẩy chữ V ngược'), get = async () => (await d.sessions()).find(p=>p.data.day===day(23)).data.items.find(i=>i.ex==='pike').done;
    const before = await get(); await d.tap(pike.locator('.tile').last());
    const remove = d.b('Xóa hiệp này'), save = d.b('Xong');
    await remove.scrollIntoViewIfNeeded();
    const [scrollBox, saveBox] = await Promise.all([d.page.locator('.num-sheet .scr').boundingBox(), save.boundingBox()]);
    assert.ok(scrollBox && saveBox && saveBox.y - scrollBox.y - scrollBox.height >= 7.5, 'History actions need an 8px gap');
    await d.tap(remove); await d.has('.fin','96% 24/25'); assert.match(await pike.innerText(),/3\/4/); assert.equal((await get())[3].x,1);
    await d.tap('Hoàn tác'); await d.has('.fin','100% 25/25'); const after = await get(); assert.equal(after[3].x,2); assert.deepEqual(after.map(({ed,x,...v})=>v),before.map(({ed,x,...v})=>v)); return d;
  });
  t('S10 hai lần lùi gần như cùng lúc không thoát khỏi ứng dụng', async () => {
    const d = await history([make(23,[wpu([7,8])])],23); await d.b('Lịch sử').first().evaluate((x) => { x.click(); x.click(); });
    await d.has('.month','Tháng 12/2026'); await d.page.waitForTimeout(300); assert.ok(d.page.url().startsWith('http'), d.page.url()); await d.tap(/^23 tháng/); await d.tap('Lịch sử'); await d.has('.month','Tháng 12/2026'); return d;
  });
  t('S09 tháng trống, qua năm, lùi giữ vị trí, desktop 960', async () => {
    const p = make(1,[wpu([8,8])]); p.data.day='2025-12-31';
    const d = await history([p,...HISTORY,...UPPER]); await d.page.setViewportSize({width:960,height:700}); await d.tap('Tháng trước'); await d.has('main','Tháng này không có buổi nào.');
    for (let k=0;k<11;k++) await d.tap('Tháng trước',0);
    await d.tap(/^31 tháng/); await d.has('.record','31/12/2025'); await d.tap('Lịch sử'); await d.has('.month','Tháng 12/2025'); return d;
  });
  t('S10 hết chỗ lúc sửa khi đang tập dở, thử lại giữ số đã hiện', async () => {
    const d = await on({docs:[one('wpu',2),make(23,[wpu([9,8])])]}); await begin(d,'Buổi thử'); await d.tap('Ra ngoài');
    await d.tap('Lịch sử'); await d.tap(/^23 tháng/); await d.tap(/^Sửa hiệp/); await fill(d,true); await d.tap('Tăng rep'); await d.tap('Xong');
    await d.has('.full','Máy không còn chỗ lưu'); await fill(d,false); await d.tap('Thử lại'); await d.tap('Lịch sử'); await d.tap('Tập'); await d.tap('Tập tiếp');
    await d.has('.line','9 rep, 8 kg'); assert.equal((await d.sessions())[0].data.items[0].done[0].r,10); return d;
  });

  // G7-4-01. Hai trang cùng hồ sơ, lỗi ghi chỉ ở B. A đã ghi thành công trước khi B gửi lại.
  const edit = async (d, n, r) => {
    await d.tap(d.page.locator('.cells button').nth(n));
    await d.page.getByRole('textbox', { name: 'rep' }).fill(String(r));
    await d.tap('Xong');
  };
  const openLatest = async d => { await d.tap('Lịch sử'); await d.tap(d.page.locator('.past').first()); };
  for (const auto of [false,true]) for (const task of ['thêm hiệp','sửa hiệp khác','xóa buổi','xóa hiệp']) {
    t(`G7-4-01 ${task} ở A trong khi B chờ ${auto ? 'quay lại' : 'Thử lại'}`, async () => {
      const more = task === 'thêm hiệp', gone = task === 'xóa buổi', drop = task === 'xóa hiệp';
      const d = await on({ docs: more ? [one('wpu',2,{kg:8})] : [make(23,[wpu([7,8],[11,3])])] });
      if (more) { await begin(d,'Buổi thử'); await reps(d,1); await stop(d); } else await openLatest(d);
      const w = await two(d);
      await openLatest(d); await fill(d,true); await edit(d,0,9); await d.has('.full','Máy không còn chỗ lưu');
      w.a();
      if (more) { await d.tap('Quay lại tập tiếp'); await d.tap(/^Không nghỉ/); await reps(d,1); await stop(d); }
      else if (gone) { await d.tap('Xóa buổi'); await d.tap(d.page.locator('.dlg button').last()); await d.has('main','Chưa có buổi'); }
      else if (drop) { await d.tap(d.page.locator('.cells button').first()); await d.tap('Xóa hiệp này'); await d.has('.fin','1/2'); }
      else await edit(d,1,15);
      const row = async () => (await d.db()).docs.find(x=>x.kind==='session');
      const before = await row();
      w.b(); await fill(d,false); if (auto) await wake(d); else await d.tap('Thử lại');
      await d.page.waitForSelector('.full',{state:'detached'});
      const after = await row();
      assert.equal(after.deleted,gone);
      assert.equal(after.data.fin,more ? 2 : 1);
      const logs = after.data.items[0].done;
      assert.deepEqual(logs.map(x=>x.id),before.data.items[0].done.map(x=>x.id));
      if (!gone) assert.deepEqual(logs.filter(x=>!(x.x%2)).map(x=>x.r),drop ? [11] : [9,more ? 6 : 15]);
      const check = () => gone ? d.has('main','Chưa có buổi') : d.has('.fin',drop ? '50% 1/2' : '100% 2/2');
      await check(); await d.reopen(); if (gone) await d.tap('Lịch sử'); else await openLatest(d); await check(); return d;
    });
  }
  t('G7-5-01 đang ở S08 mà buổi bị xóa ở nơi khác: S08 nói rõ, không còn ghi “Đã lưu”', async () => {
    const d = await on({ docs: [one('wpu', 2)] }); await begin(d, 'Buổi thử'); await reps(d, 1); await stop(d); await d.has('main', 'Đã lưu vào lịch sử.');
    const w = await two(d); await openLatest(d); await d.tap('Xóa buổi'); await d.tap(d.page.locator('.dlg button').last()); await d.has('main', 'Chưa có buổi'); w.a(); await wake(d);
    await d.has('main', 'Buổi này đã bị xóa trên thiết bị khác nên không còn trong lịch sử.'); await no(d, 'Đã lưu vào lịch sử'); await d.tap('Xong'); await d.has('main', 'Hôm nay tập gì?'); return d;
  });
  t('G7-5-02 đang xem S10 mà cửa sổ khác tập tiếp buổi đó: không báo nhầm là đã bị xóa', async () => {
    const d = await on({ docs: [one('wpu', 2)] }); await begin(d, 'Buổi thử'); await reps(d, 1); await stop(d); const w = await two(d); await openLatest(d); w.a(); await d.tap('Quay lại tập tiếp'); await d.page.waitForSelector('.tap'); w.b(); await wake(d);
    await d.has('.toast', 'Buổi này đang được tập tiếp ở cửa sổ khác.'); await no(d, 'đã được xóa'); return d;
  });
  t('G7-4-01 hai lần Xong sát nhau, hai mã hiệp', async () => {
    const d = await history([make(23,[wpu([7,8],[11,3])])],23), w = await two(d);
    await openLatest(d);
    for (const [page,n,r] of [[w.A,0,'9'],[w.B,1,'15']]) {
      await page.locator('.cells button').nth(n).click();
      await page.getByRole('textbox',{name:'rep'}).fill(r); await page.clock.runFor(1200);
    }
    await Promise.all([w.A,w.B].map(async page => {
      await page.locator('.sheet .go').click(); await page.waitForSelector('.sheet',{state:'detached'});
    }));
    assert.deepEqual((await d.sessions())[0].data.items[0].done.map(x=>x.r),[9,15]); return d;
  });
  for (const n of [1,2]) t(`G7-4-02 thay sau ${n} hiệp, xóa ở S10 giữ tổng 3`, async () => {
    const d = await on({docs:[one('lsit',3,{lo:5})]}); await begin(d,'Buổi thử'); await reps(d,n);
    await d.tap('Danh sách'); await d.tap('Đổi bài'); await d.tap(d.page.locator('.ei .er1').first());
    await d.tap('Thay bài'); await d.tap(/^Nhúng vòng treo/); await d.tap('Xong'); await reps(d,3-n);
    await stop(d); await d.tap('Xong, chỉ hôm nay'); await openLatest(d);
    const remove = async () => { await d.tap(d.page.locator('.cells button').first()); await d.tap('Xóa hiệp này'); };
    const first = async () => (await d.sessions())[0].data.items[0].done[0];
    const old = await first(); await remove(); assert.match(await d.text('.fin'), /^67% 2\/3 hiệp/);
    await d.tap('Hoàn tác'); await d.has('.fin','100% 3/3'); assert.equal((await first()).id,old.id);
    await remove(); await d.reopen(); await d.tap('Lịch sử'); await d.has('.past','2/3 hiệp'); await d.tap(/tháng 12, Buổi thử, 67 phần trăm/); await d.has('.fin','67% 2/3'); return d;
  });

  const confirmDelete = d => d.tap(d.page.locator('.dlg button').last());
  const retry = async (d, auto) => {
    await fill(d,false);
    if (auto) await wake(d); else await d.tap('Thử lại');
    await d.page.waitForSelector('.full',{state:'detached'});
  };
  for (const ended of [false,true]) t(`G7-4-03 vòng 3, H05 cũ thử lại ${ended ? 'sau' : 'trước'} khi kết thúc lại`, async () => {
    const d = await on({docs:[one('wpu',2,{kg:8})]}); await begin(d,'Buổi thử'); await reps(d,1); await stop(d);
    const w = await two(d); await openLatest(d); await fill(d,true);
    await d.tap('Xóa buổi'); await confirmDelete(d); await d.has('.full','Máy không còn chỗ lưu');
    w.a(); await d.tap('Quay lại tập tiếp'); await d.tap(/^Không nghỉ/); await reps(d,1);
    const live = (await d.db()).live;
    if (ended) await stop(d);
    w.b(); await retry(d,false);
    if (!ended) { w.a(); await stop(d); }
    const check = async () => {
      const z = await d.db(), row = z.docs.find(x=>x.id===live.id);
      assert.equal(z.live,null); assert.equal(row.deleted,false);
      assert.deepEqual(row.data.items[0].done,live.s.items[0].done); assert.equal(row.data.fin,2);
    };
    await check();
    if (ended) { await d.has('.dlg','Xóa buổi tập này?'); await d.tap('Giữ lại'); }
    else { w.b(); await d.see('Buổi này đang được tập tiếp'); }
    w.a(); await d.has('.fin','100% 2/2'); await d.has('main','Đã lưu vào lịch sử.');
    await d.tap('Xong'); await d.reopen(); await openLatest(d); await d.has('.fin','100% 2/2'); await check(); return d;
  });
  t('G7-4-04 vòng 3, tập tiếp lần hai sau khi thay mục trống', async () => {
    const p = plan('p','Buổi thử',[{ex:'wpu',lo:6,hi:8,sets:2,kg:8},{ex:'lsit',lo:5,hi:8,sets:3}]);
    const d = await on({docs:[p]}); await begin(d,'Buổi thử'); await reps(d,1); await stop(d);
    const [row] = await d.sessions();
    await d.tap('Quay lại tập tiếp'); await d.tap('Danh sách'); await d.tap('Đổi bài');
    await d.tap(d.page.locator('.ei .er1').last()); await d.tap('Thay bài'); await d.tap(/^Nhúng vòng treo/); await d.tap('Xong');
    await stop(d); await d.has('.fin','1/5'); await d.tap('Quay lại tập tiếp');
    const a = (await d.db()).live;
    assert.equal(a?.id,row.id); assert.equal(a.s.start,row.data.start);
    assert.deepEqual(a.s.items.map(i=>i.ex),['wpu','ring-dips']);
    assert.deepEqual(a.s.items[0].done,row.data.items[0].done);
    await d.has('.prog','1/5'); await d.tap(/^Không nghỉ/); await reps(d,1); await stop(d);
    await d.has('.fin','2/5'); await d.reopen(); await openLatest(d); await d.has('.fin','2/5');
    assert.equal((await d.sessions()).length,1); return d;
  });
  t('G7-4-04 vòng 3, từ chối mở lại khi có sửa thật', async () => {
    const d = await on({docs:[one('wpu',2,{kg:8})]}); await begin(d,'Buổi thử'); await reps(d,1); await stop(d);
    const w = await two(d); await openLatest(d); await edit(d,0,13);
    w.a(); await d.tap('Quay lại tập tiếp'); await d.see('Buổi này vừa đổi ở cửa sổ khác.');
    assert.equal((await d.db()).live,null); assert.equal((await d.sessions())[0].data.items[0].done[0].r,13); return d;
  });
  for (const auto of [false,true]) for (const keep of [false,true])
    t(`G7-4-05 vòng 3, xóa hiệp cuối, ${auto ? 'quay lại' : 'Thử lại'}, ${keep ? 'Giữ lại' : 'Xóa buổi'}`,async () => {
      const d = await history([make(23,[wpu([7,8],[11,3])])],23), w = await two(d);
      const drop = async n => { await d.tap(d.page.locator('.cells button').nth(n)); await d.tap('Xóa hiệp này'); await d.has('.fin','1/2'); };
      await openLatest(d); await fill(d,true); await drop(0); await d.has('.full','Máy không còn chỗ lưu');
      w.a(); await drop(1); w.b(); await retry(d,auto);
      const check = async () => assert.deepEqual((await d.sessions())[0].data.items[0].done.map(x=>x.x),[0,1]);
      await check(); await d.has('.dlg','Xóa buổi tập này?');
      if (keep) await d.tap('Giữ lại'); else await confirmDelete(d);
      await d.reopen();
      if (keep) { await check(); await openLatest(d); await d.has('.fin','50% 1/2'); await d.has('.cells','7'); }
      else { await d.tap('Lịch sử'); await d.has('main','Chưa có buổi'); assert.equal((await d.sessions()).length,0); }
      return d;
    });

  t('G7-4-03 vòng 3, H05 được ghi trước khi mở lại vẫn có hiệu lực', async () => {
    const d = await on({docs:[one('wpu',2,{kg:8})]}); await begin(d,'Buổi thử'); await reps(d,1); await stop(d);
    const w = await two(d); await openLatest(d); await d.tap('Xóa buổi'); await confirmDelete(d);
    await d.has('main','Chưa có buổi'); w.a(); await d.tap('Quay lại tập tiếp');
    await d.see('Buổi này vừa đổi ở cửa sổ khác.');
    const z = await d.db(); assert.equal(z.live,null); assert.equal(z.docs.find(x=>x.kind==='session').deleted,true);
    await d.reopen(); await d.tap('Lịch sử'); await d.has('main','Chưa có buổi'); return d;
  });
  t('G7-4-03 vòng 3, H05 xác nhận lại khi hiệp vừa thay đổi', async () => {
    const d = await history([make(23,[wpu([7,8],[11,3])])],23), w = await two(d);
    await openLatest(d); await d.tap('Xóa buổi'); w.a(); await edit(d,0,13); w.b(); await confirmDelete(d);
    await d.has('.dlg','Buổi này vừa thay đổi.'); assert.equal((await d.sessions())[0].data.items[0].done[0].r,13);
    await confirmDelete(d); await d.has('main','Chưa có buổi'); assert.equal((await d.sessions()).length,0); return d;
  });

  for (const change of ['hiệp','sửa','buổi']) for (const extra of [false,true]) t(`G7-4-06 H04 đổi ${change}, buổi xen ${+extra} hiệp`, async () => {
    const d = await on({docs:[one('wpu',2,{kg:8}),plan('xen','Buổi xen',[{ex:'pike',sets:3,lo:8,hi:12}])]});
    await begin(d,'Buổi thử'); await log(d,7,8); await d.tap(/^Không nghỉ/); await log(d,11,3); await stop(d);
    const w = await two(d); await begin(d,'Buổi xen'); if (extra) await reps(d,1);
    await d.tap('Ra ngoài'); await openLatest(d);
    w.a(); await d.tap('Quay lại tập tiếp'); await d.has('.dlg','Bạn đang tập dở Buổi xen');
    w.b();
    if (change==='hiệp') { await d.tap(d.page.locator('.cells button').last()); await d.tap('Xóa hiệp này'); await d.has('.fin','1/2'); }
    if (change==='sửa') await edit(d,1,13);
    if (change==='buổi') { await d.tap('Xóa buổi'); await confirmDelete(d); await d.has('main','Chưa có buổi'); }
    const before = await d.db();
    w.a(); if (extra) await wake(d);
    await d.tap(/, tập tiếp Buổi thử/);
    const z = await d.db();
    if (z.live?.id !== before.live.id && change==='hiệp') {
      await stop(d); await d.tap('Quay lại tập tiếp'); await d.tap('Hoàn tác');
      await stop(d); assert.equal((await d.sessions()).find(x=>x.id===z.live.id).data.items[0].done[1].x,1);
    }
    assert.deepEqual(z,before); await d.has('.dlg','Buổi tập vừa đổi ở cửa sổ khác');
    await d.tap('Tải bản mới nhất'); await d.reopen(); assert.deepEqual(await d.db(),before); return d;
  });
  for (const auto of [true,false]) t(`G7-4-07 giữ 14 rep khi tập tiếp, ${auto?'quay lại':'Thử lại'}`,async () => {
    const d = await on({docs:[one('wpu',2,{kg:8})]}); await begin(d,'Buổi thử'); await reps(d,2); await stop(d);
    const w = await two(d); await openLatest(d); await fill(d,true); await edit(d,0,14);
    await d.tap(d.page.locator('.cells button').last()); await d.tap('Xóa hiệp này'); await d.has('.fin','1/2');
    w.a(); await d.tap('Quay lại tập tiếp'); w.b(); await retry(d,auto); await d.see('Chưa xóa.');
    w.a(); await stop(d); await d.reopen(); await openLatest(d);
    assert.deepEqual((await d.sessions())[0].data.items[0].done.map(x=>[x.r,x.x]),[[14,0],[6,0]]);
    await d.has('.cells','14'); return d;
  });
  for (const auto of [true,false]) t(`G7-4-07 H05 giữ lại số đang chờ, ${auto?'quay lại':'Thử lại'}`,async () => {
    const d = await history([make(23,[wpu([7,8],[11,3])])],23); await fill(d,true); await edit(d,0,14);
    await d.tap('Xóa buổi'); await confirmDelete(d); await d.tap('Giữ lại');
    await d.has('.full','Máy không còn chỗ lưu'); await retry(d,auto); await d.reopen(); await openLatest(d);
    assert.deepEqual((await d.sessions())[0].data.items[0].done.map(x=>x.r),[14,11]); await d.has('.cells','14'); return d;
  });

  const holdDB = (d, flag = 'endHold') => d.page.evaluate(flag => new Promise(resolve => {
        window[flag] = false; const db = indexedDB.open('tap',1);
        db.onsuccess = () => {
          const t = db.result.transaction('docs','readwrite'), store = t.objectStore('docs');
          const loop = () => { if (!window[flag]) store.get('wait').onsuccess = loop; };
          loop(); resolve(); t.oncomplete = () => db.result.close();
        };
      }), flag);
  for (const slow of [false,true]) for (const added of [false,true]) t(`G7-4-09 chu kỳ 2 bấm đúp H05 ${slow?'kho chậm':'bình thường'}, ${added?'thêm':'sửa'} hiệp`,async () => {
    const d = await on({docs:[one('wpu',2,{kg:8})]}); await begin(d,'Buổi thử'); await reps(d,1); await stop(d);
    const w = await two(d); await openLatest(d); await d.tap('Xóa buổi');
    w.a();
    if (added) { await d.tap('Quay lại tập tiếp'); await d.tap(/^Không nghỉ/); await reps(d,1); await stop(d); }
    else { await d.tap('Xong'); await openLatest(d); await edit(d,0,13); }
    const before = await d.sessions(); w.b();
    const button = d.page.locator('.dlg button').last();
    if (slow) {
      await holdDB(d);
      try { await button.click(); await d.pass(225); await button.click(); }
      finally { await d.page.evaluate(() => { window.endHold = true; }); }
    } else await button.click({clickCount:2});
    await d.has('.dlg','Buổi này vừa thay đổi.'); await d.tap('Giữ lại');
    await d.reopen(); assert.deepEqual(await d.sessions(),before); await openLatest(d);
    await d.has('.fin',added?'2/2':'1/2'); return d;
  });
  for (const action of ['Thử lại','quay lại','sau kết thúc','xung đột trước','xung đột sau']) t(`G7-4-10 chu kỳ 2 tập tiếp khi hết chỗ, ${action}`,async () => {
    const d = await on({docs:[one('wpu',3,{kg:8})]}); await begin(d,'Buổi thử'); await log(d,7,8);
    const before = (await d.db()).live;
    await fill(d,true); await stop(d); await d.has('.full','Máy không còn chỗ lưu');
    const other = async () => { const w = await two(d); await d.tap(/^Không nghỉ/); await log(d,9,8); w.a(); };
    if (action==='xung đột trước') await other();
    await d.tap('Quay lại tập tiếp');
    if (action==='xung đột trước') {
      await d.has('.dlg','Buổi tập vừa đổi ở cửa sổ khác'); await fill(d,false); await d.tap('Tải bản mới nhất');
      assert.deepEqual((await d.db()).live.s.items[0].done.map(x=>x.r),[7,9]); return d;
    }
    await d.has('.prog','1/3'); await d.has('.full','Máy không còn chỗ lưu');
    await d.tap(/^Không nghỉ/); await log(d,11,3); await d.has('.prog','2/3');
    if (action==='sau kết thúc') await stop(d);
    if (action==='xung đột sau') {
      await other(); await fill(d,false); await d.tap('Thử lại'); await d.has('.dlg','Buổi tập vừa đổi ở cửa sổ khác');
      await d.has('.dlg','11 rep'); await d.tap('Tải bản mới nhất');
      assert.deepEqual((await d.db()).live.s.items[0].done.map(x=>x.r),[7,9]); return d;
    }
    await retry(d,action==='quay lại');
    if (action!=='sau kết thúc') await stop(d);
    await d.has('.fin','67% 2/3'); await d.reopen(); await openLatest(d);
    const rows = await d.sessions(); assert.equal(rows.length,1); assert.equal(rows[0].id,before.id);
    assert.deepEqual(rows[0].data.items[0].done.map(x=>[x.r,x.kg]),[[7,8],[11,3]]); return d;
  });

  const pair = async () => {
    const d = await on({docs:[one('wpu',3,{kg:8})]}); await begin(d,'Buổi thử');
    await log(d,7,8); await d.tap(/^Không nghỉ/); await log(d,11,3); await stop(d);
    const w = await two(d); await openLatest(d); return { d,w };
  };
  for (const key of [true,false]) t(`G7-4-11 lần hỏi mới, ${key?'Enter':'chuột'}`,async () => {
    const {d,w} = await pair(); await d.tap('Xóa buổi');
    w.a(); await d.tap('Quay lại tập tiếp'); await d.tap(/^Không nghỉ/); await log(d,8,8); await stop(d);
    w.b(); const page = d.page, button = page.locator('.dlg button').last();
    for (let n=0;n<2;n++) {
      if (n) { w.a(); await d.tap('Xong'); await openLatest(d); await edit(d,1,16); w.b(); }
      // Câu hỏi mới thay hẳn các nút. Nút cũ rời trang là lúc câu mới đã hiện, kể cả khi chữ giống câu trước.
      const old = await button.elementHandle(), asked = () => page.waitForFunction(e => !e.isConnected, old);
      if (key) {
        await button.focus(); await page.keyboard.down('Enter'); await d.pass(600);
        await page.keyboard.down('Enter'); await page.keyboard.up('Enter');
      } else {
        const box = await button.boundingBox();
        await holdDB(d);
        try {
          await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
          await d.pass(600); await page.mouse.down();
        } finally { await page.evaluate(()=>{window.endHold=true;}); }
        await asked(); await page.mouse.up();
      }
      await asked(); await d.has('.dlg','Buổi này vừa thay đổi.'); await d.pass(100);
      assert.equal((await d.sessions()).length,1); assert.equal(await button.evaluate(e=>document.activeElement===e),false);
    }
    if (key) await page.keyboard.press('Escape'); else await d.tap('Giữ lại');
    await d.reopen(); await openLatest(d); await d.has('.fin','3/3');
    assert.deepEqual((await d.sessions())[0].data.items[0].done.map(x=>x.r),[7,16,8]); return d;
  });
  for (const auto of [false,true]) for (const action of ['đầu','cuối','sửa']) t(`G7-4-12 mở tiếp khi chưa ghi, ${action}, ${auto?'Thử lại':'mở lại'}`,async () => {
    const {d,w} = await pair();
    w.a(); await fill(d,true); await d.tap('Quay lại tập tiếp'); await d.has('.full','Máy không còn chỗ lưu');
    w.b(); if (action==='sửa') await edit(d,0,16); else {
      await d.tap(d.page.locator('.cells button').nth(action==='đầu'?0:1)); await d.tap('Xóa hiệp này'); await d.has('.fin','1/3');
    }
    w.a(); await stop(d);
    if (!auto) await fill(d,false);
    await d.tap('Quay lại tập tiếp'); if (auto) await retry(d,false);
    await d.page.waitForSelector('.full',{state:'detached'});
    const check = async () => {
      const z=await d.db(), logs=z.live.s.items[0].done;
      assert.deepEqual(logs,z.docs.find(x=>x.id===z.live.id).data.items[0].done);
      assert.deepEqual(logs.filter(x=>!(x.x%2)).map(x=>x.r),action==='đầu'?[11]:action==='cuối'?[7]:[16,11]);
      await d.has('.prog',action==='sửa'?'2/3':'1/3');
    };
    await check(); await d.reopen(); await check();
    if (action==='đầu') {
      await d.tap('Hoàn tác'); await d.tap('Danh sách'); await d.tap('Kết thúc buổi');
      await d.has('main','Hôm nay tập gì'); await d.reopen(); assert.equal((await d.sessions()).length,0);
    } else {
      if (action==='cuối') assert.equal(await d.b('Hoàn tác').count(),0);
      await stop(d); await d.reopen(); await openLatest(d); await d.has('.fin',action==='sửa'?'2/3':'1/3');
    }
    return d;
  });

  // Chu kỳ 3. Bản đang tập chỉ nhận thay đổi của lịch sử khi mỗi mục vẫn góp đúng số hiệp như trước.
  const prog = '.prog', box = 'Buổi tập vừa đổi ở cửa sổ khác';
  const swapTo = async (d, name) => {
    await d.tap('Danh sách'); await d.tap('Đổi bài'); await d.tap(d.page.locator('.ei .er1').last());
    await d.tap('Thay bài'); await d.tap(new RegExp('^' + name)); await d.tap('Xong');
  };
  const cell = (d, n) => d.tap(d.page.locator('.cells button').nth(n));
  const again = async d => { await d.tap('Quay lại tập tiếp'); await d.page.waitForSelector('.tap'); };
  /** Nhúng xà kép chữ L 1 hiệp, thay bằng Nhúng vòng treo 1 hiệp, kết thúc 2/3. A mở lại và kết thúc lần nữa khi hết chỗ, B sửa ở S10. */
  const swapped = async (change, more = async () => {}) => {
    const d = await on({docs:[one('lsit',3,{lo:5})]}); await begin(d,'Buổi thử'); await reps(d,1);
    await swapTo(d,'Nhúng vòng treo'); await reps(d,1); await stop(d); await d.has('.fin','67% 2/3');
    const w = await two(d); await openLatest(d);
    w.a(); await fill(d,true); await again(d); w.b(); await change(d);
    w.a(); await more(d); await stop(d); return { d, w };
  };
  /** Ghi lại bằng Thử lại ở S03, hoặc có chỗ ngay trước khi bấm Quay lại tập tiếp. */
  const leave = async (d, auto) => {
    if (!auto) await fill(d,false);
    await d.tap('Quay lại tập tiếp'); if (auto) { await fill(d,false); await d.tap('Thử lại'); }
  };
  /** Bị chặn: kho giữ nguyên từng chữ trước và sau khi tải lại, S09 và S10 đúng số. */
  const blocked = async (d, before, fin, lost) => {
    await d.has('.dlg',box); if (lost) await d.has('.dlg',lost); else assert.ok(!(await d.text('.dlg')).includes('Chưa lưu'));
    assert.deepEqual(await d.db(),before); await d.tap('Tải bản mới nhất'); await d.page.waitForSelector('.full',{state:'detached'});
    assert.deepEqual(await d.db(),before); await d.reopen(); assert.deepEqual(await d.db(),before);
    await d.tap('Lịch sử'); await d.has('.past',fin.split(' ')[1]); await d.tap(d.page.locator('.past').first()); await d.has('.fin',fin);
  };
  const drop0 = async d => { await cell(d,0); await d.tap('Xóa hiệp này'); await d.has('.fin','33% 1/3'); };
  for (const auto of [true,false]) for (const more of ['','hiệp mới','số mới']) t(`G7-4-13 xóa hiệp của bài đã thay, ${auto?'Thử lại':'mở lại'}${more?', có '+more:''}`,async () => {
    const { d } = await swapped(drop0,async d => {
      if (more==='hiệp mới') { await d.tap(/^Không nghỉ/); await log(d,8); }
      if (more==='số mới') { await d.tap(/^Sửa hiệp 1/); await d.page.getByRole('textbox',{name:'rep',exact:true}).fill('9'); await d.tap('Xong'); }
    });
    const before = await d.db(); await leave(d,auto);
    await blocked(d,before,'33% 1/3',more && `Chưa lưu: Nhúng vòng treo ${more==='hiệp mới'?8:9} rep.`); return d;
  });
  t('G7-4-13 xóa hiệp của bài đã thay, Thử lại ở S08 rồi tập tiếp', async () => {
    const { d } = await swapped(drop0); await retry(d,false); await d.has('.fin','33% 1/3');
    const before = await d.db(); await d.tap('Quay lại tập tiếp'); await d.see('Buổi này vừa đổi ở cửa sổ khác.');
    assert.deepEqual(await d.db(),before); assert.equal(before.live,null); await openLatest(d); await d.has('.fin','33% 1/3'); return d;
  });
  for (const auto of [true,false]) for (const what of ['sửa hiệp của bài đã thay','xóa hiệp của bài đang mở']) t(`G7-4-13 ${what} vẫn trộn được, ${auto?'Thử lại':'mở lại'}`,async () => {
    const fix = what.startsWith('sửa');
    const { d } = await swapped(async d => {
      if (fix) await edit(d,0,4); else { await cell(d,1); await d.tap('Xóa hiệp này'); await d.has('.fin','33% 1/3'); }
    },async d => { await d.tap(/^Không nghỉ/); await log(d,8); });
    await leave(d,auto); await d.page.waitForSelector('.full',{state:'detached'});
    const want = fix ? [[4],[5,8]] : [[5],[8]], logs = s => s.items.map(i => i.done.filter(x=>!(x.x%2)).map(x=>x.r));
    const check = async () => { await d.has(prog,fix?'3/3':'2/3'); assert.deepEqual(logs((await d.db()).live.s),want); };
    await check(); await d.reopen(); await check(); await stop(d); await d.has('.fin',fix?'100% 3/3':'67% 2/3');
    await d.reopen(); await openLatest(d); await d.has('.fin',fix?'100% 3/3':'67% 2/3'); assert.deepEqual(logs((await d.sessions())[0].data),want); return d;
  });

  const PAIR = plan('p','Buổi thử',[{ex:'pike',sets:3,lo:9,hi:12},{ex:'lsit',sets:3,lo:6,hi:8}]);
  /** Pike 1 hiệp, Nhúng xà kép chữ L 1 hiệp rồi thay bằng Nhúng vòng treo chưa ghi, kết thúc 2/6. B đứng ở S10. */
  const hidden = async (solo, replace = true) => {
    const d = await on({docs:[PAIR]}); await begin(d,'Buổi thử'); await reps(d,1);
    await d.tap('Danh sách'); await d.tap(/^Nhúng xà kép chữ L/); await reps(d,1); if (replace) await swapTo(d,'Nhúng vòng treo'); await stop(d); await d.has('.fin','33% 2/6');
    if (solo) return { d }; const w = await two(d); await openLatest(d); return { d, w };
  };
  const undone = async d => { await again(d); await d.tap('Hoàn tác'); await d.has(prog,'1/6'); };
  const flip = async d => { await cell(d,1); await d.tap('Xóa hiệp này'); await d.has('.fin','17% 1/6'); await d.tap('Hoàn tác'); await d.has('.fin','33% 2/6'); };
  for (const at of ['Thử lại','mở lại','ở S08','sau khi kết thúc lần nữa']) for (const more of [false,true]) t(`G7-4-13 khôi phục hiệp của mục đã ẩn, ${at}${more?', có hiệp mới':''}`,async () => {
    const { d, w } = await hidden(); w.a(); await fill(d,true); await undone(d);
    if (more) { await d.tap('Danh sách'); await d.tap(/^Nhúng vòng treo/); await log(d,8); } await stop(d);
    w.b(); await flip(d); const before = await d.db(); w.a();
    if (at==='ở S08') { await fill(d,false); await d.tap('Thử lại'); }
    else if (at==='sau khi kết thúc lần nữa') { await again(d); await stop(d); await fill(d,false); await d.tap('Thử lại'); }
    else await leave(d,at==='Thử lại');
    await blocked(d,before,'33% 2/6',more && 'Chưa lưu: Nhúng vòng treo 8 rep.'); return d;
  });
  // G7-4-15. Một cửa sổ, hết chỗ, kết thúc nhiều lần. Dấu xóa của hiệp đã Hoàn tác chỉ nằm trong bản đang chờ ghi.
  const resolve = { 'Thử lại': async d => { await fill(d,false); await d.tap('Thử lại'); }, 'về lại trang': async d => { await fill(d,false); await wake(d); }, 'mở tiếp': async d => { await fill(d,false); await again(d); await stop(d); } };
  const clean = async (d, fin, want) => {
    await d.page.waitForSelector('.full',{state:'detached'}); assert.equal(await d.page.locator('.dlg').count(),0); await d.has('.fin',fin);
    const check = async () => { const l = await d.sessions(); assert.equal(l.length,1); assert.deepEqual(l[0].data.items.map(i=>[i.ex,i.done.filter(x=>!(x.x%2)).map(x=>x.r)]).filter(([,l])=>l.length),want); };
    await check(); await d.reopen(); await check(); await d.tap('Lịch sử'); await d.has('.past',fin.split(' ')[1]); await d.tap(d.page.locator('.past').first()); await d.has('.fin',fin);
    assert.ok(!(await d.text('.record')).includes('Nhúng xà kép chữ L')); return d;
  };
  const ring = async (d, r) => { await d.tap('Danh sách'); await d.tap(/^Nhúng vòng treo/); await log(d,r); };
  t('F-007 G7-4-16 late S10 restore after another finish cannot inflate the session', async () => {
    const { d, w } = await hidden();
    w.a(); await fill(d,true); await undone(d); await fill(d,false);
    w.b(); await cell(d,1); await d.tap('Xóa hiệp này'); await d.has('.fin','17% 1/6');
    w.a(); await stop(d); await d.has('.fin','17% 1/6');
    const before = await d.sessions();
    w.b(); await d.tap('Hoàn tác'); await d.see('Chưa khôi phục.');
    assert.deepEqual(await d.sessions(),before);
    return clean(d,'17% 1/6',[['pike',[9]]]);
  });
  for (const replace of [false, true]) t(`F-007 G7-4-17 finish and reopen time out in turn, previous swap: ${replace}`, async () => {
    const { d } = await hidden(true,replace);
    await undone(d); await swapTo(d,'Nhúng xà kép đeo tạ');
    await d.tap('Danh sách'); await holdDB(d);
    try {
      await d.tap('Kết thúc buổi'); await d.sleep(4100); await d.has('.fin','17% 1/6');
      await holdDB(d,'endSecond');
      await d.tap('Quay lại tập tiếp');
      await d.page.evaluate(() => { window.endHold = true; });
      await d.sleep(4100); await d.has(prog,'1/6');
      await d.tap('Danh sách'); await d.tap(/^Nhúng xà kép đeo tạ/);
      await d.sleep(4100);
      await d.tap(/^Xong hiệp/);
    } finally { await d.page.evaluate(() => { window.endHold = window.endSecond = true; }); }
    await d.has(prog,'2/6');
    await d.page.waitForSelector('.full',{state:'detached'});
    await d.reopen(); await d.has(prog,'2/6'); await stop(d);
    return clean(d,'33% 2/6',[['pike',[9]],['w-dips',[6]]]);
  });
  for (const at of Object.keys(resolve)) for (const [ends, more] of [[2,true],[2,false],[3,true]]) t(`G7-4-15 một cửa sổ, kết thúc ${ends} lần khi hết chỗ, ${more?'có':'không có'} hiệp mới, ${at}`,async () => {
    const { d } = await hidden(true); await fill(d,true); await undone(d);
    for (let n=0;n<ends;n++) { if (n) await again(d); if (more) await ring(d,5+n); await stop(d); await d.has('.fin',`${more?n+2:1}/6`); }
    await resolve[at](d); const k = more ? ends : 0;
    return clean(d,`${Math.round((k+1)/6*100)}% ${k+1}/6`,[['pike',[9]],...(k?[['ring-dips',Array.from({length:k},(_,n)=>5+n)]]:[])]);
  });
  t('G7-4-15 một bài, thay bài sau khi Hoàn tác, kết thúc hai lần khi hết chỗ', async () => {
    const d = await on({docs:[one('lsit',3,{lo:5})]}); await begin(d,'Buổi thử'); await reps(d,1); await stop(d); await d.has('.fin','33% 1/3');
    await fill(d,true); await again(d); await d.tap('Hoàn tác'); await swapTo(d,'Nhúng vòng treo'); await ring(d,6); await stop(d); await again(d); await ring(d,7); await stop(d);
    await resolve['Thử lại'](d); return clean(d,'67% 2/3',[['ring-dips',[6,7]]]);
  });
  for (const ended of [false,true]) t(`G7-4-13 khôi phục chờ ghi ở S10, cửa sổ kia ${ended?'đã kết thúc lại':'đang tập tiếp'}`,async () => {
    const { d, w } = await hidden(); await fill(d,true); await flip(d); await edit(d,0,12);
    w.a(); await undone(d); if (ended) await stop(d);
    w.b(); await retry(d,false); if (ended) { await d.see('Chưa khôi phục.'); await d.has('.fin','17% 1/6'); } w.a(); if (!ended) await stop(d);
    await d.reopen(); await openLatest(d); await d.has('.fin','17% 1/6');
    const l = (await d.sessions())[0].data.items; assert.deepEqual(l.flatMap(i=>i.done.map(x=>[i.ex,x.r,x.x%2])),[['pike',12,0],['lsit',6,1]]); return d;
  });

  for (const key of ['Escape','Enter']) t(`G7-4-14 H05 từ hiệp cuối, ${key==='Enter'?'Giữ lại':'Esc'} trả tiêu điểm về ô hiệp`,async () => {
    const d = await history([make(23,[wpu([7,8])])],23), { keyboard } = d.page, back = name => d.page.waitForFunction(n => (document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent) === n, name);
    const press = async k => { await d.pass(1100); await keyboard.press(k); await d.pass(50); };
    const tile = d.page.locator('.cells button'), name = await tile.getAttribute('aria-label'); await tile.focus();
    for (let n=0;n<2;n++) {
      await press('Enter'); await d.page.waitForSelector('.sheet'); await d.b('Xóa hiệp này').focus(); await press('Enter');
      await d.has('.dlg','Xóa buổi tập này?'); await d.page.waitForFunction(() => document.activeElement?.closest('.dlg'));
      if (key==='Enter') await d.b('Giữ lại').focus(); await press(key); await d.page.waitForSelector('.dlg',{state:'detached'}); await back(name);
    }
    await d.b('Xóa buổi').focus(); await press('Enter'); await d.page.waitForSelector('.dlg'); await press('Escape'); await d.page.waitForSelector('.dlg',{state:'detached'}); await back('Xóa buổi');
    assert.equal((await d.sessions())[0].data.items[0].done[0].x,0); return d;
  });
}

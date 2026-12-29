// Dữ liệu mẫu cho bản chạy thử (npm run build:thu). Bản thật không có sẵn buổi nào.
// Lấy theo D05 mục 4: số ví dụ, không phải giáo án.
import type { Plan, PlanItem } from './types.ts';

const I = (n: number, ex: string, sec: string, sets: number, lo: number, hi: number, kg = 0, r1 = 0, r2 = r1): PlanItem => ({ id: `mau-${n}`, ex, sec, sets, lo, hi, kg, band: 0, r1, r2 });
export const SAMPLE_ID = 'mau-upper-1';
export const upper1: Plan = {
  v: 1, name: 'Upper 1', by: 'mẫu', made: 1,
  items: [
    I(1, 'skin-the-cat', 'Warm up', 3, 3, 5, 0, 90, 120),
    I(2, 'xoay-vai', 'Warm up', 1, 12, 15, 3),
    I(3, 'dang-vai', 'Warm up', 1, 12, 15, 3),
    I(4, 'day-vai', 'Warm up', 1, 10, 12, 3),
    I(5, 'pike', 'Push up', 4, 8, 12, 0, 90),
    I(6, 'tricep-ring', 'Push up', 3, 8, 10, 0, 90),
    I(7, 'wpu', 'Pull up', 4, 6, 8, 8, 90, 120),
    I(8, 'apu', 'Pull up', 3, 3, 5, 0, 90, 120),
    I(9, 'lsit', 'Core', 3, 5, 8, 0, 90),
    I(10, 'hang', 'Core', 2, 30, 30, 0, 60),
  ],
};

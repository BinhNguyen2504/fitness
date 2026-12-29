// Cấu trúc dữ liệu theo D06A mục 3.2 và D05 mục 2. Đổi ở đây thì phải nâng số v và viết hàm chuyển.
export const DATA_V = 1;

export type Load = 'không' | 'mỗi tay' | 'đeo' | 'dây';
/** Tính theo, tập từng bên, tạ hoặc dây. Cố định theo mã bài. */
export type Calc = ['rep' | 'giây', boolean, Load];

/** Hướng dẫn chữ. Bài tự thêm có thể thiếu bất kỳ phần nào, phần trống thì ẩn. */
export interface Guide {
  /** Lỗi và cách sửa. */
  errors: [string, string][];
  /** Vùng cần cẩn thận, và lý do. */
  care: string;
  why: string;
  prime: string;
  assist: string;
  setup: string;
  motion: string;
  feel: string;
}
export interface Exercise {
  id: string;
  name: string;
  calc: Calc;
  lo: number;
  hi: number;
  group: string;
  gear: string;
  /** Ảnh nhóm cơ. */
  pic?: string;
  /** Ảnh tĩnh cùng tư thế với 3D. */
  still?: string;
  /** Mã chuyển động 3D trong three/moves.js. */
  move?: string;
  cue: string[];
  guide?: Guide;
  own?: boolean;
}

export interface PlanItem {
  id: string;
  ex: string;
  sec: string;
  sets: number;
  lo: number;
  hi: number;
  kg: number;
  band: number;
  /** Nghỉ từ, đến, tính bằng giây. 0 là không đặt. */
  r1: number;
  r2: number;
}
export interface Plan {
  v: number;
  name: string;
  /** Máy sửa lần cuối, dùng cho H01. */
  by: string;
  /** Giờ tạo, để xếp danh sách ở S01. */
  made: number;
  items: PlanItem[];
}

export interface SetLog {
  id: string;
  n: number;
  /** Rep hoặc giây. Bài đổi bên thì đây là bên phải. */
  r: number;
  l?: number;
  kg: number;
  band: number;
  /** Giờ ghi. */
  at: number;
  /** Giờ sửa cuối. */
  ed: number;
  /** Số lần xóa và khôi phục, lẻ là đang xóa. */
  x: number;
}
export interface Item extends PlanItem {
  n: number;
  /** Tên và cách tính chép lúc bài vào buổi. */
  name: string;
  calc: Calc;
  /** Số hiệp gốc trong plan. */
  orig: number;
  fin: number;
  done: SetLog[];
  /** Mã mục trong plan. */
  plan?: string;
  /** Mục gốc nếu là bài thay. */
  from?: string;
  skip?: boolean;
  closed?: boolean;
}
export interface Session {
  v: number;
  plan: string;
  name: string;
  start: number;
  /** Ngày theo giờ máy lúc bắt đầu, dạng 2026-12-28. */
  day: string;
  end: number | null;
  /** Số lần đã kết thúc. */
  fin: number;
  items: Item[];
}

export interface Draft { r: number; l?: number; kg: number; band: number }
export interface Rest { at: number; lo: number; hi: number }
/** Buổi đang tập. Chỉ nằm trên máy này. */
export interface Live {
  v: number;
  id: string;
  s: Session;
  /** Bản plan lúc bắt đầu, dùng để biết buổi này đã đổi gì. */
  base: Plan;
  cur: string;
  phase: 'work' | 'logged';
  draft: Draft;
  rest: Rest | null;
  /** Hiệp vừa ghi và mọi thứ ngay trước đó, để Hoàn tác một bước. */
  last: { item: string; set: string; rest: Rest | null; draft: Draft } | null;
  /** Bên trái đã giữ xong, chờ bên phải. rest là đồng hồ nghỉ trước khi giữ. */
  half: { l: number; rest: Rest | null } | null;
  /** Vừa tự sang bài kế. */
  adv: boolean;
  /** Lần gần nhất chọn Tập tiếp ở H03. */
  calm: number;
  /** Mã các hiệp từng nằm trong lịch sử. Bỏ chúng là xóa có dấu, không phải bỏ hẳn. */
  kept: string[];
}
/** Hiệp tính giây đang chạy. Không lưu: đóng ứng dụng thì hiệp đó chưa ghi. */
export interface Run { step: 'count' | 'hold'; at: number; rest: Rest | null }

/** Cài đặt của riêng máy này. */
export interface Device { count: number; sound: boolean; awake: boolean }
export interface Doc<T = unknown> { kind: string; id: string; data: T; deleted?: boolean }
export interface Past { id: string; s: Session }

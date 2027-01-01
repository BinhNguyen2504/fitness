/** Tư thế: số, dãy số hoặc nhóm các tư thế con. rig.js là nơi hiểu ý nghĩa từng trường. */
export interface Pose { arms: { hand: [number, number, number]; fingers?: number[]; palm?: number[] }; [k: string]: unknown }
export interface Move {
  name: string;
  /** Tên và số giây của từng giai đoạn. */
  phases: [string, number][];
  keys: Pose[];
  track: [number, number][];
  swing?: boolean;
  view: { yaw: number; pitch: number; dist: number; y: number; wide?: number };
  prime: string[];
  assist: string[];
  /** Tên khớp cần khoanh. */
  care: string[];
  bar?: number;
  bars?: number;
  floor?: boolean;
  belt?: boolean;
  /** Mỗi tay một quả tạ đơn. */
  dumbbells?: boolean;
  /** Chiều cao mặt ghế. */
  seat?: number;
  rings?: [number, number, number];
}
export const MOVES: Record<string, Move>;

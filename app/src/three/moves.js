// Tư thế mốc tự soạn. Đơn vị mét và độ, y hướng lên, z hướng trước mặt. Tay và chân ghi cho bên trái, bên phải tự đối xứng.
// Nhịp chỉ để minh họa. Nội dung kỹ thuật chờ người có chuyên môn xem.
const overhead = { fingers: [0, 1, .12], palm: [0, 0, 1], curl: 78 };
export const MOVES = {
  'weighted-pull-up': {
    name: 'Weighted Pull-ups', bar: 2.25, belt: true, view: { yaw: 205, pitch: 4, dist: 3.15, y: 1.84 }, // bản thử để y 1,66, đầu bị cắt lúc cằm qua xà
    prime: ['latissimus_dorsi', 'brachialis'], assist: ['long_head_of_biceps_brachii', 'short_head_of_biceps_brachii', 'brachioradialis', 'teres_major', 'rhomboid', 'ascending_part_of_trapezius', 'scapular_spinal_part_of_deltoid'],
    care: ['arm_L', 'arm_R', 'ulna_L', 'ulna_R'],
    phases: [['Treo, ép vai xuống', .7], ['Kéo lên', 1.3], ['Cằm qua xà', .5], ['Hạ có kiểm soát', 2]],
    keys: [
      { pelvis: [0, .818, -.005], tilt: [4, 0, 0], thoracic: [0, 0, 0], neck: [-6, 0, 0], arms: { hand: [.3, 2.25, 0], pole: [1, 0, .25], shoulder: [26, 4, 30], ...overhead }, legs: { hip: [6, 2, 0], knee: 14, point: 32 } },
      { pelvis: [0, .85, -.01], tilt: [3, 0, 0], thoracic: [-4, 0, 0], neck: [-8, 0, 0], arms: { hand: [.3, 2.25, 0], pole: [1, -.1, .25], shoulder: [14, 2, 24], ...overhead }, legs: { hip: [7, 2, 0], knee: 16, point: 32 } },
      { pelvis: [0, 1.23, -.09], tilt: [8, 0, 0], thoracic: [-10, 0, 0], neck: [-6, 0, 0], arms: { hand: [.3, 2.25, 0], pole: [1, -.7, .15], shoulder: [4, -3, 12], ...overhead }, legs: { hip: [9, 3, 0], knee: 24, point: 32 } },
      { pelvis: [0, 1.565, -.13], tilt: [10, 0, 0], thoracic: [-14, 0, 0], neck: [0, 0, 0], arms: { hand: [.3, 2.25, 0], pole: [.7, -1, -.1], shoulder: [-4, -10, 0], ...overhead }, legs: { hip: [11, 3, 0], knee: 30, point: 32 } },
    ],
    // vị trí trên dãy mốc theo từng giai đoạn
    track: [[0, 1], [1, 3], [3, 3], [3, 0]],
  },
  'archer-pull-up': {
    name: 'Archer Pull-ups', bar: 2.25, view: { yaw: 200, pitch: 4, dist: 3.15, y: 1.72, wide: 1 },
    prime: ['latissimus_dorsi_muscle_L', 'brachialis_muscle_L'], assist: ['long_head_of_biceps_brachii_L', 'short_head_of_biceps_brachii_L', 'brachioradialis_muscle_L', 'teres_major_muscle_L', 'rhomboid', 'ascending_part_of_trapezius', 'latissimus_dorsi_muscle_R'],
    care: ['arm_L', 'ulna_L', 'arm_R', 'ulna_R'],
    phases: [['Treo, hai tay rộng', .8], ['Kéo về một bên', 1.5], ['Cằm qua tay kéo', .5], ['Hạ có kiểm soát', 2.2]],
    // Khác bản thử: tay phải gần thẳng cả vòng, vai phải đi theo cung quanh bàn tay phải nên cần nhiều mốc. Mốc nào cũng ghi đủ hướng bàn tay phải,
    // vì mix lấy ngay giá trị của mốc sau khi mốc trước không có, làm tay giật.
    keys: [
      { pelvis: [0, .885, 0], tilt: [3, 0, 0], thoracic: [0, 0, 0], neck: [-6, 0, 0], arms: { hand: [.5, 2.25, 0], pole: [1, -.2, .2], shoulder: [22, 2, 24], ...overhead }, armR: { pole: [1, -.2, .2], shoulder: [22, 2, 24], fingers: [0, 1, .12], palm: [0, 0, 1] }, legs: { hip: [6, 1, 0], knee: 14, point: 32 } },
      { pelvis: [.076, .953, -.013], tilt: [3.66, 0, -.66], thoracic: [-1.319, 0, -.66], neck: [-5.6, 0, 0], arms: { hand: [.5, 2.25, 0], pole: [1, -.266, .178], shoulder: [18.9, 1.12, 21.8], ...overhead }, armR: { pole: [1, -.288, .156], shoulder: [20.2, 1.56, 21.8], fingers: [-.077, .967, .118], palm: [0, 0, 1] }, legs: { hip: [6.4, 1, 0], knee: 15.3, point: 32 } },
      { pelvis: [.142, 1.038, -.03], tilt: [4.495, 0, -1.495], thoracic: [-2.989, 0, -1.495], neck: [-5, 0, 0], arms: { hand: [.5, 2.25, 0], pole: [1, -.349, .15], shoulder: [15, .007, 19], ...overhead }, armR: { pole: [1, -.399, .1], shoulder: [18, 1.004, 19], fingers: [-.174, .925, .115], palm: [0, 0, 1] }, legs: { hip: [7, 1, 0], knee: 17, point: 32 } },
      { pelvis: [.184, 1.139, -.05], tilt: [5.5, 0, -2.479], thoracic: [-4.958, 0, -2.479], neck: [-4.347, 0, 0], arms: { hand: [.5, 2.25, 0], pole: [1, -.448, .117], shoulder: [10.4, -1.305, 15.7], ...overhead }, armR: { pole: [1, -.531, .035], shoulder: [15.4, .347, 15.7], fingers: [-.289, .876, .112], palm: [0, 0, 1] }, legs: { hip: [7.7, 1, 0], knee: 19, point: 32 } },
      { pelvis: [.206, 1.252, -.068], tilt: [6.4, 0, -3.388], thoracic: [-6.8, 0, -3.194], neck: [-3.225, 2.326, 0], arms: { hand: [.5, 2.25, 0], pole: [.961, -.597, .061], shoulder: [5.9, -3.163, 11.7], ...overhead }, armR: { pole: [1, -.678, 0], shoulder: [12.4, -.775, 12.1], fingers: [-.418, .821, .108], palm: [0, 0, 1] }, legs: { hip: [8.4, 1, 0], knee: 21.2, point: 32 } },
      { pelvis: [.209, 1.374, -.084], tilt: [7.2, 0, -4.178], thoracic: [-8.4, 0, -3.589], neck: [-1.643, 7.1, 0], arms: { hand: [.5, 2.25, 0], pole: [.882, -.795, -.018], shoulder: [1.519, -5.5, 6.9], ...overhead }, armR: { pole: [1, -.836, 0], shoulder: [9.3, -2.357, 8.1], fingers: [-.556, .762, .104], palm: [0, 0, 1] }, legs: { hip: [9.2, 1, 0], knee: 23.5, point: 32 } },
      { pelvis: [.194, 1.5, -.1], tilt: [8, 0, -5], thoracic: [-10, 0, -4], neck: [0, 12, 0], arms: { hand: [.5, 2.25, 0], pole: [.8, -1, -.1], shoulder: [-3, -8, 2], ...overhead }, armR: { pole: [1, -1, 0], shoulder: [6, -4, 4], fingers: [-.7, .7, .1], palm: [0, 0, 1] }, legs: { hip: [10, 1, 0], knee: 26, point: 32 } },
    ],
    track: [[0, 0], [0, 6], [6, 6], [6, 0]],
  },
  'passive-hang': {
    name: 'Passive Hang', bar: 2.25, view: { yaw: 200, pitch: 4, dist: 3.7, y: 1.6 },
    prime: ['flexor_digitorum_profundus', 'humero_ulnar_head_of_flexor', 'radial_head_of_flexor', 'flexor_carpi', 'humeral_head_of_flexor'], assist: ['latissimus_dorsi', 'teres_major'], care: ['arm_L', 'arm_R'],
    phases: [['Thả lỏng, thở đều', 4]],
    keys: [
      { pelvis: [0, .775, 0], tilt: [2, 0, 0], thoracic: [0, 0, 0], neck: [-2, 0, 0], arms: { hand: [.24, 2.25, 0], pole: [1, 0, .2], shoulder: [32, 3, 34], ...overhead }, legs: { hip: [3, 1, 0], knee: 6, point: 34 } },
      { pelvis: [0, .782, 0], tilt: [2, 0, 0], thoracic: [-2, 0, 0], neck: [-3, 0, 0], arms: { hand: [.24, 2.25, 0], pole: [1, 0, .2], shoulder: [31, 3, 34], ...overhead }, legs: { hip: [4, 1, 0], knee: 8, point: 34 } },
    ],
    track: [[0, 1]], swing: true,
  },
  'l-sit-dip': {
    name: 'L-Sit Dips', bars: 1.15, view: { yaw: 32, pitch: 6, dist: 3.8, y: 1.42, wide: 1.18 }, // bản thử nhìn gần hơn, bàn chân bị cắt. Hông gập thêm để chân ngang thật, bản thử dốc xuống 7 đến 14 độ
    prime: ['sternocostal_head_of_pectoralis_major', 'long_head_of_triceps_brachii', 'lateral_head_of_triceps_brachii', 'medial_head_of_triceps_brachii'], assist: ['clavicular_part_of_deltoid', 'rectus_abdominis', 'clavicular_head_of_pectoralis_major'],
    care: ['arm_L', 'arm_R', 'ulna_L', 'ulna_R'],
    phases: [['Chống thẳng tay', .7], ['Hạ người', 1.8], ['Điểm dừng', .4], ['Đẩy lên', 1.3]],
    keys: [
      { pelvis: [0, 1.262, -.03], tilt: [-4, 0, 0], thoracic: [8, 0, 0], neck: [-6, 0, 0], arms: { hand: [.28, 1.15, .02], pole: [.35, 0, -1], fingers: [.55, -.6, .5], palm: [-.4, -.9, 0], shoulder: [-4, 4, 0], curl: 55 }, legs: { hip: [90, 2, 0], knee: 4, point: 30 } },
      { pelvis: [0, 1.06, -.1], tilt: [12, 0, 0], thoracic: [10, 0, 0], neck: [-18, 0, 0], arms: { hand: [.28, 1.15, .02], pole: [.35, .1, -1], fingers: [.55, -.6, .5], palm: [-.4, -.9, 0], shoulder: [0, 0, 0], curl: 55 }, legs: { hip: [108, 2, 0], knee: 6, point: 30 } },
    ],
    track: [[0, 0], [0, 1], [1, 1], [1, 0]],
  },
  'pike-push-up': {
    name: 'Pike Push-ups', floor: true, view: { yaw: 62, pitch: 10, dist: 3, y: .5, wide: 1.2 },
    prime: ['clavicular_part_of_deltoid', 'acromial_part_of_deltoid'], assist: ['long_head_of_triceps_brachii', 'lateral_head_of_triceps_brachii', 'medial_head_of_triceps_brachii', 'clavicular_head_of_pectoralis_major', 'serratus_anterior'],
    care: ['arm_L', 'arm_R', 'c5'],
    phases: [['Hông cao, tay thẳng', .6], ['Hạ đầu ra trước hai tay', 1.8], ['Gần chạm sàn', .3], ['Đẩy lên', 1.3]],
    // Khác bản thử: ở đó khuỷu gập 107 độ ngay lúc “tay thẳng”. Tay và mũi chân đứng yên cả vòng, gối gần thẳng, đỉnh đầu hạ xuống phía trước hai tay.
    keys: [
      { pelvis: [0, 1.016, -.342], tilt: [123.5, 0, 0], thoracic: [0, 0, 0], neck: [4, 0, 0], arms: { hand: [.27, .025, .5], pole: [.6, .3, -1], fingers: [.1, 0, 1], palm: [0, -1, 0], shoulder: [18, 0, 20], curl: 4 }, legs: { foot: [.1, .174, -.686], pole: [.1, 0, 1], pitch: 42.3, toes: -38.3 } },
      { pelvis: [0, .918, -.12], tilt: [126.4, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [.27, .025, .5], pole: [.6, .3, -1], fingers: [.1, 0, 1], palm: [0, -1, 0], shoulder: [13, 0, 15], curl: 4 }, legs: { foot: [.1, .182, -.653], pole: [.1, 0, 1], pitch: 54, toes: -50 } },
      { pelvis: [0, .754, .08], tilt: [135.5, 0, 0], thoracic: [0, 0, 0], neck: [-7.6, 0, 0], arms: { hand: [.27, .025, .5], pole: [.6, .3, -1], fingers: [.1, 0, 1], palm: [0, -1, 0], shoulder: [8, 0, 10], curl: 4 }, legs: { foot: [.1, .177, -.638], pole: [.1, 0, 1], pitch: 62.1, toes: -58.1 } },
    ],
    track: [[0, 0], [0, 2], [2, 2], [2, 0]],
  },
  'ring-triceps-extension': {
    name: 'Tricep extension', floor: true, rings: [0, 2.35, .62], view: { yaw: 68, pitch: 4, dist: 3.7, y: .78, wide: 1.24 },
    prime: ['long_head_of_triceps_brachii', 'lateral_head_of_triceps_brachii', 'medial_head_of_triceps_brachii'], assist: ['rectus_abdominis', 'serratus_anterior', 'anconeus'], care: ['ulna_L', 'ulna_R'],
    phases: [['Người thẳng, tay thẳng', .6], ['Gập khuỷu, trán về phía tay', 1.8], ['Dừng', .3], ['Duỗi thẳng khuỷu', 1.3]],
    // Khác bản thử: chân lùi ra để gối thẳng khi nhãn ghi “Người thẳng”. Khuỷu nằm trong bề rộng vai cả vòng, hướng xuống và ra trước.
    keys: [
      { pelvis: [0, .79, -.36], tilt: [38, 0, 0], thoracic: [0, 0, 0], neck: [-4, 0, 0], arms: { hand: [.15, .85, .605], pole: [0, -1, .1], fingers: [0, -.35, .9], palm: [0, -.9, -.35], shoulder: [0, 6, 0], curl: 78 }, legs: { foot: [.07, .176, -1.025], pole: [.1, 0, 1], pitch: 48, toes: -44 } },
      { pelvis: [0, .67, -.24], tilt: [51, 0, 0], thoracic: [0, 0, 0], neck: [-4, 0, 0], arms: { hand: [.15, 1.07, .59], pole: [0, -1, .25], fingers: [0, .85, .5], palm: [0, -.5, .85], shoulder: [8, 6, 8], curl: 78 }, legs: { foot: [.07, .182, -1.003], pole: [.1, 0, 1], pitch: 56, toes: -52 } },
    ],
    track: [[0, 0], [0, 1], [1, 1], [1, 0]],
  },
  // Người đứng, dùng cho hình nhỏ và bài chưa có động tác. Cơ truyền vào khi gọi.
  stand: {
    name: 'Đứng', view: { yaw: 180, pitch: 2, dist: 4.4, y: .95 }, prime: [], assist: [], care: [], phases: [['Đứng', 1]],
    keys: [0, 1].map(() => ({ pelvis: [0, .955, 0], tilt: [0, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [.36, .84, .06], pole: [.5, 0, -1], fingers: [.1, -1, .05], palm: [-1, 0, .1], shoulder: [0, 0, 0], curl: 18 }, legs: { hip: [0, 3, 0], knee: 2, point: 0 } })),
    track: [[0, 1]],
  },
};

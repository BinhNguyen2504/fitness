// Tư thế mốc tự soạn. Đơn vị mét và độ, y hướng lên, z hướng trước mặt. Tay và chân ghi cho bên trái, bên phải tự đối xứng.
// Nhịp chỉ để minh họa. Nội dung kỹ thuật chờ người có chuyên môn xem.
const overhead = { fingers: [0, 1, .12], palm: [0, 0, 1], curl: 78 };
export const MOVES = {
  'weighted-pull-up': {
    name: 'Weighted Pull-ups', bar: 2.25, belt: true, view: { yaw: 205, pitch: 4, dist: 3.15, y: 1.88 }, // bản thử để y 1,66, đầu bị cắt lúc cằm qua xà
    prime: ['latissimus_dorsi', 'brachialis'], assist: ['long_head_of_biceps_brachii', 'short_head_of_biceps_brachii', 'brachioradialis', 'teres_major', 'rhomboid', 'ascending_part_of_trapezius', 'scapular_spinal_part_of_deltoid'],
    care: ['arm_L', 'arm_R', 'ulna_L', 'ulna_R'],
    phases: [['Treo, ép vai xuống', .7], ['Kéo lên', 1.3], ['Cằm qua xà', .5], ['Hạ có kiểm soát', 2]],
    // Người lùi ra sau xà khi đầu đi qua, để mặt và cổ không chạm xà (G7-2-09). Cằm lên trên xà ở đỉnh.
    keys: [
      { pelvis: [0, 0.806, -0.005], tilt: [4, 0, 0], thoracic: [0, 0, 0], neck: [-6, 0, 0], arms: { hand: [0.3, 2.25, 0], pole: [1, 0, 0.25], shoulder: [26, 4, 30], fingers: [0, 1, 0.12], palm: [0, 0, 1], curl: 78 }, legs: { hip: [6, 2, 0], knee: 14, point: 32 } },
      { pelvis: [0, 0.842, -0.01], tilt: [3, 0, 0], thoracic: [-4, 0, 0], neck: [-8, 0, 0], arms: { hand: [0.3, 2.25, 0], pole: [1, -0.1, 0.25], shoulder: [14, 2, 24], fingers: [0, 1, 0.12], palm: [0, 0, 1], curl: 78 }, legs: { hip: [7, 2, 0], knee: 16, point: 32 } },
      { pelvis: [0, 0.975, -0.04], tilt: [2.833, 0, 0], thoracic: [-5.333, 0, 0], neck: [-7, 0, 0], arms: { hand: [0.3, 2.25, 0], pole: [0.95, -0.417, 0.292], shoulder: [11, 0.333, 20], fingers: [0, 1, 0.12], palm: [0, 0, 1], curl: 78 }, legs: { hip: [7.667, 2.167, 0], knee: 18.333, point: 32 } },
      { pelvis: [0, 1.1, -0.068], tilt: [2.667, 0, 0], thoracic: [-6.667, 0, 0], neck: [-6, 0, 0], arms: { hand: [0.3, 2.25, 0], pole: [0.9, -0.533, 0.283], shoulder: [8, -1.333, 16], fingers: [0, 1, 0.12], palm: [0, 0, 1], curl: 78 }, legs: { hip: [8.333, 2.333, 0], knee: 20.667, point: 32 } },
      { pelvis: [0, 1.225, -0.1], tilt: [2.5, 0, 0], thoracic: [-8, 0, 0], neck: [-5, 0, 0], arms: { hand: [0.3, 2.25, 0], pole: [0.85, -0.65, 0.275], shoulder: [5, -3, 12], fingers: [0, 1, 0.12], palm: [0, 0, 1], curl: 78 }, legs: { hip: [9, 2.5, 0], knee: 23, point: 32 } },
      { pelvis: [0, 1.35, -0.132], tilt: [2.333, 0, 0], thoracic: [-9.333, 0, 0], neck: [-4, 0, 0], arms: { hand: [0.3, 2.25, 0], pole: [0.8, -0.767, 0.267], shoulder: [2, -4.667, 8], fingers: [0, 1, 0.12], palm: [0, 0, 1], curl: 78 }, legs: { hip: [9.667, 2.667, 0], knee: 25.333, point: 32 } },
      { pelvis: [0, 1.475, -0.147], tilt: [2.167, 0, 0], thoracic: [-10.667, 0, 0], neck: [-3, 0, 0], arms: { hand: [0.3, 2.25, 0], pole: [0.75, -0.883, 0.258], shoulder: [-1, -6.333, 4], fingers: [0, 1, 0.12], palm: [0, 0, 1], curl: 78 }, legs: { hip: [10.333, 2.833, 0], knee: 27.667, point: 32 } },
      { pelvis: [0, 1.6, -0.127], tilt: [2, 0, 0], thoracic: [-12, 0, 0], neck: [-2, 0, 0], arms: { hand: [0.3, 2.25, 0], pole: [0.7, -1, 0.25], shoulder: [-4, -8, 0], fingers: [0, 1, 0.12], palm: [0, 0, 1], curl: 78 }, legs: { hip: [11, 3, 0], knee: 30, point: 32 } },
    ],
    track: [[0, 1], [1, 7], [7, 7], [7, 0]],
  },
  'archer-pull-up': {
    name: 'Archer Pull-ups', bar: 2.25, view: { yaw: 200, pitch: 4, dist: 3.15, y: 1.88, wide: 1 },
    prime: ['latissimus_dorsi_muscle_L', 'brachialis_muscle_L'], assist: ['long_head_of_biceps_brachii_L', 'short_head_of_biceps_brachii_L', 'brachioradialis_muscle_L', 'teres_major_muscle_L', 'rhomboid', 'ascending_part_of_trapezius', 'latissimus_dorsi_muscle_R'],
    care: ['arm_L', 'ulna_L', 'arm_R', 'ulna_R'],
    phases: [['Treo, hai tay rộng', .8], ['Kéo về một bên', 1.5], ['Cằm qua tay kéo', .5], ['Hạ có kiểm soát', 2.2]],
    // Tay phải gần thẳng cả vòng, bàn tay nối tiếp cẳng tay (G7-2-08), nên vai phải đi theo cung quanh cổ tay phải và cần nhiều mốc. Người lùi sau xà khi đầu đi qua (G7-2-09).
    // Mốc nào cũng ghi đủ các trường, vì mix lấy ngay giá trị của mốc sau khi mốc trước không có, làm tay giật.
    keys: [
      { pelvis: [0, 0.882, 0], tilt: [3, 0, 0], thoracic: [0, 0, 0], neck: [-4, 0, 0], arms: { hand: [0.5, 2.25, 0], pole: [1, -0.2, 0.2], shoulder: [22, 2, 24], fingers: [0, 1, 0.12], palm: [0, 0, 1], curl: 78 }, armR: { pole: [1, -0.2, 0.2], shoulder: [22, 2, 24], fingers: [0, 1, 0.12], palm: [0, 0, 1], curl: 78 }, legs: { hip: [4, 2, 0], knee: 8, point: 32 } },
      { pelvis: [0.046, 0.913, -0.011], tilt: [3, 0, -0.3], thoracic: [-0.343, 0, -0.171], neck: [-4, 0, 0.171], arms: { hand: [0.5, 2.25, 0], pole: [0.957, -0.269, 0.191], shoulder: [20.929, 1.571, 23.057], fingers: [-0.034, 0.993, 0.12], palm: [0, 0, 1], curl: 78 }, armR: { pole: [1, -0.234, 0.191], shoulder: [21.4, 1.829, 23.486], fingers: [0.133, 0.979, 0.119], palm: [0.015, -0.026, 0.987], curl: 78 }, legs: { hip: [4, 2, 0], knee: 8, point: 32 } },
      { pelvis: [0.142, 0.985, -0.035], tilt: [3, 0, -1], thoracic: [-1.143, 0, -0.571], neck: [-4, 0, 0.571], arms: { hand: [0.5, 2.25, 0], pole: [0.857, -0.429, 0.171], shoulder: [18.429, 0.571, 20.857], fingers: [-0.108, 0.978, 0.12], palm: [0, 0, 1], curl: 78 }, armR: { pole: [1, -0.314, 0.171], shoulder: [20, 1.429, 22.286], fingers: [0.21, 0.929, 0.117], palm: [0.05, -0.086, 0.957], curl: 78 }, legs: { hip: [4, 2, 0], knee: 8, point: 32 } },
      { pelvis: [0.227, 1.087, -0.084], tilt: [3, 0, -2], thoracic: [-2.286, 0, -1.56], neck: [-4, 0, 1.143], arms: { hand: [0.5, 2.25, 0], pole: [0.764, -0.724, 0.21], shoulder: [15.19, -0.857, 17.714], fingers: [-0.195, 0.961, 0.12], palm: [0, 0, 1], curl: 78 }, armR: { pole: [1, -0.429, 0.143], shoulder: [18, 0.857, 20.571], fingers: [0.32, 0.859, 0.114], palm: [0.1, -0.171, 0.914], curl: 78 }, legs: { hip: [4, 2, 0], knee: 8, point: 32 } },
      { pelvis: [0.276, 1.19, -0.135], tilt: [3, 0, -3], thoracic: [-3.429, 0, -2.547], neck: [-4, 0, 1.714], arms: { hand: [0.5, 2.25, 0], pole: [0.671, -1.019, 0.247], shoulder: [11.953, -2.286, 14.571], fingers: [-0.244, 0.951, 0.12], palm: [0, 0, 1], curl: 78 }, armR: { pole: [1, -0.543, 0.114], shoulder: [16, 0.286, 18.857], fingers: [0.43, 0.788, 0.111], palm: [0.15, -0.257, 0.871], curl: 78 }, legs: { hip: [4, 2, 0], knee: 8, point: 32 } },
      { pelvis: [0.303, 1.292, -0.185], tilt: [3, 0, -4], thoracic: [-4.571, 0, -3.536], neck: [-4, 1.429, 2.286], arms: { hand: [0.5, 2.25, 0], pole: [0.65, -1.2, 0.3], shoulder: [8.714, -3.714, 11.429], fingers: [-0.244, 0.951, 0.12], palm: [0, 0, 1], curl: 78 }, armR: { pole: [1, -0.657, 0.086], shoulder: [14, -0.286, 17.143], fingers: [0.54, 0.717, 0.107], palm: [0.2, -0.343, 0.829], curl: 78 }, legs: { hip: [4, 2, 0], knee: 8, point: 32 } },
      { pelvis: [0.312, 1.395, -0.224], tilt: [3, 0, -5], thoracic: [-5.714, 0, -4.524], neck: [-4, 4.286, 2.857], arms: { hand: [0.5, 2.25, 0], pole: [0.7, -1.267, 0.367], shoulder: [5.476, -5.143, 8.286], fingers: [-0.195, 0.961, 0.12], palm: [0, 0, 1], curl: 78 }, armR: { pole: [1, -0.771, 0.057], shoulder: [12, -0.857, 15.429], fingers: [0.65, 0.646, 0.104], palm: [0.25, -0.429, 0.786], curl: 78 }, legs: { hip: [4, 2, 0], knee: 8, point: 32 } },
      { pelvis: [0.314, 1.497, -0.218], tilt: [3, 0, -6], thoracic: [-6.857, 0, -5.512], neck: [-4, 7.143, 3.429], arms: { hand: [0.5, 2.25, 0], pole: [0.75, -1.333, 0.433], shoulder: [2.238, -6.571, 5.143], fingers: [-0.108, 0.978, 0.12], palm: [0, 0, 1], curl: 78 }, armR: { pole: [1, -0.886, 0.029], shoulder: [10, -1.429, 13.714], fingers: [0.76, 0.576, 0.101], palm: [0.3, -0.514, 0.743], curl: 78 }, legs: { hip: [4, 2, 0], knee: 8, point: 32 } },
      { pelvis: [0.302, 1.6, -0.2], tilt: [3, 0, -7], thoracic: [-8, 0, -6.5], neck: [-4, 10, 4], arms: { hand: [0.5, 2.25, 0], pole: [0.8, -1.4, 0.5], shoulder: [-1, -8, 2], fingers: [0, 1, 0.12], palm: [0, 0, 1], curl: 78 }, armR: { pole: [1, -1, 0], shoulder: [8, -2, 12], fingers: [0.8, 0.55, 0.1], palm: [0.35, -0.6, 0.7], curl: 78 }, legs: { hip: [4, 2, 0], knee: 8, point: 32 } },
    ],
    track: [[0, 0], [0, 8], [8, 8], [8, 0]],
  },
  'passive-hang': {
    name: 'Passive Hang', bar: 2.25, view: { yaw: 28, pitch: 4, dist: 3.7, y: 1.6 }, // nhìn từ trước, vì cơ chính là mặt trong cẳng tay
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
  'xoay-vai': {
    name: 'Xoay vai', floor: true, dumbbells: true, view: { yaw: 148, pitch: 10, dist: 3.3, y: 1.28 }, // nhìn chéo từ sau để thấy cơ xoay vai. Chủ dự án chốt khuỷu sát thân
    prime: ['infraspinatus', 'teres_minor'], assist: ['scapular_spinal_part_of_deltoid'], care: ['arm_L', 'arm_R'],
    phases: [['Khuỷu gập vuông, sát thân', .5], ['Xoay ra ngoài', 1.3], ['Dừng', .3], ['Về chậm', 1.9]],
    keys: [
      { pelvis: [0, 1.009, 0], tilt: [0, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [0.111, 1.299, 0.359], pole: [0.179, -0.709, -0.682], fingers: [-0.208, 0, 0.978], palm: [-0.978, 0, -0.208], shoulder: [0, 0, 0], curl: 78 }, legs: { hip: [0, 4, 0], knee: 2, point: 0 } },
      { pelvis: [0, 1.009, 0], tilt: [0, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [0.234, 1.299, 0.374], pole: [-0.026, -0.715, -0.699], fingers: [0.096, 0, 0.995], palm: [-0.995, 0, 0.096], shoulder: [0, 0, -1], curl: 78 }, legs: { hip: [0, 4, 0], knee: 2, point: 0 } },
      { pelvis: [0, 1.009, 0], tilt: [0, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [0.355, 1.298, 0.35], pole: [-0.229, -0.722, -0.654], fingers: [0.391, 0, 0.921], palm: [-0.921, 0, 0.391], shoulder: [0, 0, -2], curl: 78 }, legs: { hip: [0, 4, 0], knee: 2, point: 0 } },
      { pelvis: [0, 1.009, 0], tilt: [0, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [0.463, 1.298, 0.29], pole: [-0.41, -0.728, -0.549], fingers: [0.649, 0, 0.76], palm: [-0.76, 0, 0.649], shoulder: [0, 0, -3], curl: 78 }, legs: { hip: [0, 4, 0], knee: 2, point: 0 } },
      { pelvis: [0, 1.009, 0], tilt: [0, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [0.549, 1.297, 0.201], pole: [-0.553, -0.735, -0.393], fingers: [0.848, 0, 0.53], palm: [-0.53, 0, 0.848], shoulder: [0, 0, -4], curl: 78 }, legs: { hip: [0, 4, 0], knee: 2, point: 0 } },
    ],
    track: [[0, 0], [0, 4], [4, 4], [4, 0]],
  },
  'dang-vai': {
    name: 'Dang vai', floor: true, dumbbells: true, view: { yaw: 155, pitch: 8, dist: 3.5, y: 1.15, wide: 1.34 },
    prime: ['acromial_part_of_deltoid'], assist: ['supraspinatus', 'scapular_spinal_part_of_deltoid'], care: ['arm_L', 'arm_R'],
    phases: [['Tay xuôi theo thân', .5], ['Nâng tới ngang vai', 1.3], ['Dừng', .3], ['Hạ chậm', 1.9]],
    keys: [
      { pelvis: [0, 1.009, 0], tilt: [0, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [0.276, 0.904, -0.006], pole: [0.1, -0.2, -1], fingers: [0.135, -0.99, 0.034], palm: [-0.961, -0.139, -0.24], shoulder: [0, 0, 0], curl: 78 }, legs: { hip: [0, 4, 0], knee: 2, point: 0 } },
      { pelvis: [0, 1.009, 0], tilt: [0, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [0.516, 0.986, 0.052], pole: [0.1, -0.2, -1], fingers: [0.456, -0.883, 0.114], palm: [-0.857, -0.469, -0.214], shoulder: [3, 0, 6], curl: 78 }, legs: { hip: [0, 4, 0], knee: 2, point: 0 } },
      { pelvis: [0, 1.009, 0], tilt: [0, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [0.718, 1.148, 0.101], pole: [0.1, -0.2, -1], fingers: [0.721, -0.669, 0.18], palm: [-0.649, -0.743, -0.162], shoulder: [6, 0, 12], curl: 78 }, legs: { hip: [0, 4, 0], knee: 2, point: 0 } },
      { pelvis: [0, 1.009, 0], tilt: [0, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [0.857, 1.371, 0.135], pole: [0.1, -0.2, -1], fingers: [0.9, -0.375, 0.224], palm: [-0.363, -0.927, -0.091], shoulder: [9, 0, 18], curl: 78 }, legs: { hip: [0, 4, 0], knee: 2, point: 0 } },
      { pelvis: [0, 1.009, 0], tilt: [0, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [0.918, 1.63, 0.149], pole: [0.1, -0.2, -1], fingers: [0.97, -0.035, 0.242], palm: [-0.034, -0.999, -0.008], shoulder: [12, 0, 24], curl: 78 }, legs: { hip: [0, 4, 0], knee: 2, point: 0 } },
    ],
    track: [[0, 0], [0, 4], [4, 4], [4, 0]],
  },
  'day-vai': {
    name: 'Đẩy vai', floor: true, dumbbells: true, seat: .4, view: { yaw: 30, pitch: 5, dist: 4.2, y: 1.1 }, // chủ dự án chốt tư thế ngồi
    prime: ['clavicular_part_of_deltoid', 'acromial_part_of_deltoid'], assist: ['long_head_of_triceps_brachii', 'lateral_head_of_triceps_brachii', 'medial_head_of_triceps_brachii'], care: ['arm_L', 'arm_R', 'l3'],
    phases: [['Tạ ngang vai', .5], ['Đẩy thẳng lên', 1.3], ['Tay gần thẳng', .3], ['Hạ chậm', 1.9]],
    keys: [
      { pelvis: [0, 0.525, -0.02], tilt: [0, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [0.4, 1.25, 0.05], pole: [0.5, -1, 0.2], fingers: [0, 1, 0], palm: [0, 0, 1], shoulder: [2, 0, 4], curl: 78 }, legs: { foot: [0.16, 0.095, 0.41], pole: [0.12, 0.4, 1], out: 10 } },
      { pelvis: [0, 0.525, -0.02], tilt: [0, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [0.391, 1.429, 0.038], pole: [0.625, -0.825, 0.213], fingers: [0, 1, 0], palm: [0, 0, 1], shoulder: [7.5, 0, 10.5], curl: 78 }, legs: { foot: [0.16, 0.095, 0.41], pole: [0.12, 0.4, 1], out: 10 } },
      { pelvis: [0, 0.525, -0.02], tilt: [0, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [0.363, 1.608, 0.025], pole: [0.75, -0.65, 0.225], fingers: [0, 1, 0], palm: [0, 0, 1], shoulder: [13, 0, 17], curl: 78 }, legs: { foot: [0.16, 0.095, 0.41], pole: [0.12, 0.4, 1], out: 10 } },
      { pelvis: [0, 0.525, -0.02], tilt: [0, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [0.316, 1.787, 0.012], pole: [0.875, -0.475, 0.237], fingers: [0, 1, 0], palm: [0, 0, 1], shoulder: [18.5, 0, 23.5], curl: 78 }, legs: { foot: [0.16, 0.095, 0.41], pole: [0.12, 0.4, 1], out: 10 } },
      { pelvis: [0, 0.525, -0.02], tilt: [0, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [0.25, 1.966, 0], pole: [1, -0.3, 0.25], fingers: [0, 1, 0], palm: [0, 0, 1], shoulder: [24, 0, 30], curl: 78 }, legs: { foot: [0.16, 0.095, 0.41], pole: [0.12, 0.4, 1], out: 10 } },
    ],
    track: [[0, 0], [0, 4], [4, 4], [4, 0]],
  },
  // Khuỷu thẳng cả vòng, vai đi theo cung quanh cổ tay nên cần nhiều mốc. Chân co gọn để lọt giữa hai tay, dưới xà.
  'skin-the-cat': {
    name: 'Skin The Cat', bar: 2.25, view: { yaw: 66, pitch: 4, dist: 3.8, y: 1.6, wide: 1.1 },
    prime: ['latissimus_dorsi'], assist: ['scapular_spinal_part_of_deltoid', 'rhomboid', 'teres_major', 'rectus_abdominis'], care: ['arm_L', 'arm_R'],
    phases: [['Treo, khuỷu thẳng', .7], ['Co gối, lộn ra sau', 3.4], ['Hạ chân, vai căng vừa', 1.8], ['Dừng ngắn', .5], ['Lộn ngược về', 4.8]],
    keys: [
      { pelvis: [0, 0.848, -0.057], tilt: [4, 0, 0], lumbar: [0, 0, 0], thoracic: [0, 0, 0], neck: [-4, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [22, 0, 0], curl: 78 }, legs: { hip: [6, 2, 0], knee: 12, point: 35 } },
      { pelvis: [0, 0.864, -0.014], tilt: [-3.509, 0, 0], lumbar: [2.86, 0, 0], thoracic: [1.788, 0, 0], neck: [-1.497, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [18.782, 0, 0], curl: 78 }, legs: { hip: [19.587, 2.179, 0], knee: 29.52, point: 30.531 } },
      { pelvis: [0, 0.881, 0.028], tilt: [-11.086, 0, 0], lumbar: [5.747, 0, 0], thoracic: [3.592, 0, 0], neck: [1.029, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [15.535, 0, 0], curl: 78 }, legs: { hip: [33.298, 2.359, 0], knee: 47.2, point: 26.02 } },
      { pelvis: [0, 0.902, 0.071], tilt: [-18.871, 0, 0], lumbar: [8.713, 0, 0], thoracic: [5.446, 0, 0], neck: [3.624, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [12.198, 0, 0], curl: 78 }, legs: { hip: [47.386, 2.545, 0], knee: 65.366, point: 21.386 } },
      { pelvis: [0, 0.937, 0.109], tilt: [-26.863, 0, 0], lumbar: [11.757, 0, 0], thoracic: [7.348, 0, 0], neck: [6.288, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [8.773, 0, 0], curl: 78 }, legs: { hip: [61.848, 2.735, 0], knee: 84.014, point: 16.629 } },
      { pelvis: [0, 0.974, 0.151], tilt: [-35.51, 0, 0], lumbar: [15.051, 0, 0], thoracic: [9.407, 0, 0], neck: [9.17, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [5.067, 0, 0], curl: 78 }, legs: { hip: [77.494, 2.941, 0], knee: 104.19, point: 11.482 } },
      { pelvis: [0, 1.037, 0.232], tilt: [-48.715, 0, 0], lumbar: [19.948, 0, 0], thoracic: [12.82, 0, 0], neck: [11.41, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [2.59, 0, 0], curl: 78 }, legs: { hip: [85.384, 3.282, 0], knee: 115.076, point: 7.18 } },
      { pelvis: [0, 1.124, 0.323], tilt: [-64.775, 0, 0], lumbar: [25.864, 0, 0], thoracic: [17.046, 0, 0], neck: [13.523, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [0.477, 0, 0], curl: 78 }, legs: { hip: [90.455, 3.705, 0], knee: 122.683, point: 2.954 } },
      { pelvis: [0, 1.252, 0.415], tilt: [-83.045, 0, 0], lumbar: [30.252, 0, 0], thoracic: [21.258, 0, 0], neck: [15, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [-1.252, 0, 0], curl: 78 }, legs: { hip: [94.252, 4.252, 0], knee: 131.271, point: -1.258 } },
      { pelvis: [0, 1.438, 0.492], tilt: [-103.476, 0, 0], lumbar: [30.981, 0, 0], thoracic: [24.906, 0, 0], neck: [15, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [-1.981, 0, 0], curl: 78 }, legs: { hip: [94.981, 4.981, 0], knee: 140.757, point: -4.906 } },
      { pelvis: [0, 1.509, 0.482], tilt: [-122.176, 0, 0], lumbar: [49.872, 0, 0], thoracic: [22.12, 0, 0], neck: [12.02, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [-6.37, 0, 0], curl: 78 }, legs: { hip: [107.416, 5, 0], knee: 145.867, point: -24.865 } },
      { pelvis: [0, 1.683, 0.425], tilt: [-141.449, 0, 0], lumbar: [50, 0, 0], thoracic: [26.798, 0, 0], neck: [9.631, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [-7.427, 0, 0], curl: 78 }, legs: { hip: [114.015, 5, 0], knee: 148.308, point: -25 } },
      { pelvis: [0, 1.846, 0.311], tilt: [-162.202, 0, 0], lumbar: [50, 0, 0], thoracic: [31.89, 0, 0], neck: [7.064, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [-8.539, 0, 0], curl: 78 }, legs: { hip: [121.075, 5, 0], knee: 150.919, point: -25 } },
      { pelvis: [0, 1.964, 0.164], tilt: [-179.327, 0, 0], lumbar: [47.85, 0, 0], thoracic: [33.005, 0, 0], neck: [4.579, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [-9, 0, 0], curl: 78 }, legs: { hip: [121.673, 5, 0], knee: 146.315, point: -23.188 } },
      { pelvis: [0, 2.048, 0.018], tilt: [-192.947, 0, 0], lumbar: [44.417, 0, 0], thoracic: [31.416, 0, 0], neck: [2.309, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [-9, 0, 0], curl: 78 }, legs: { hip: [117.956, 5, 0], knee: 137.236, point: -20.294 } },
      { pelvis: [0, 2.071, -0.14], tilt: [-205.77, 0, 0], lumbar: [41.185, 0, 0], thoracic: [29.92, 0, 0], neck: [0.172, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [-9, 0, 0], curl: 78 }, legs: { hip: [114.456, 5, 0], knee: 128.687, point: -17.569 } },
      { pelvis: [0, 2.086, -0.305], tilt: [-218.8, 0, 0], lumbar: [37.9, 0, 0], thoracic: [28.4, 0, 0], neck: [-2, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [-9, 0, 0], curl: 78 }, legs: { hip: [110.9, 5, 0], knee: 120, point: -14.8 } },
      { pelvis: [0, 2.057, -0.33], tilt: [-224.556, 0, 0], lumbar: [29.233, 0, 0], thoracic: [20.904, 0, 0], neck: [-6.016, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [-3.311, 0, 0], curl: 78 }, legs: { hip: [102.568, 4.331, 0], knee: 114.646, point: -6.501 } },
      { pelvis: [0, 2.012, -0.357], tilt: [-230.521, 0, 0], lumbar: [20.25, 0, 0], thoracic: [13.135, 0, 0], neck: [-10.178, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [2.585, 0, 0], curl: 78 }, legs: { hip: [93.931, 3.637, 0], knee: 109.097, point: 2.1 } },
      { pelvis: [0, 1.949, -0.387], tilt: [-236.613, 0, 0], lumbar: [11.509, 0, 0], thoracic: [5.632, 0, 0], neck: [-14.491, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [8, 0, 0], curl: 78 }, legs: { hip: [84.528, 2.939, 0], knee: 101.302, point: 11.533 } },
      { pelvis: [0, 1.885, -0.434], tilt: [-241.103, 0, 0], lumbar: [7.918, 0, 0], thoracic: [2.938, 0, 0], neck: [-18.082, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [8, 0, 0], curl: 78 }, legs: { hip: [73.753, 2.49, 0], knee: 81.546, point: 22.758 } },
      { pelvis: [0, 1.808, -0.474], tilt: [-246, 0, 0], lumbar: [4, 0, 0], thoracic: [0, 0, 0], neck: [-22, 0, 0], arms: { hand: [0.27, 2.25, 0], pole: [1, 0, 0.2], fingers: [0, 1, 0.12], palm: [0, 0, 1], shoulder: [8, 0, 0], curl: 78 }, legs: { hip: [62, 2, 0], knee: 60, point: 35 } },
    ],
    track: [[0, 0], [0, 16], [16, 21], [21, 21], [21, 0]],
  },
  'ring-skin-the-cat': {
    name: 'Ring Skin The Cat', rings: [0, 3.4, 0], view: { yaw: 66, pitch: 4, dist: 3.8, y: 1.66, wide: 1.1 },
    prime: ['latissimus_dorsi'], assist: ['scapular_spinal_part_of_deltoid', 'rhomboid', 'teres_major', 'rectus_abdominis'], care: ['arm_L', 'arm_R'],
    phases: [['Treo, khuỷu thẳng', .7], ['Co gối, lộn ra sau', 3.4], ['Hạ chân, vai căng vừa', 1.8], ['Dừng ngắn', .5], ['Lộn ngược về', 4.8]],
    keys: [],
    track: [[0, 0], [0, 16], [16, 21], [21, 21], [21, 0]],
  },
  // Người đứng, dùng cho hình nhỏ và bài chưa có động tác. Cơ truyền vào khi gọi.
  stand: {
    name: 'Đứng', view: { yaw: 180, pitch: 2, dist: 4.4, y: .95 }, prime: [], assist: [], care: [], phases: [['Đứng', 1]],
    keys: [0, 1].map(() => ({ pelvis: [0, .955, 0], tilt: [0, 0, 0], thoracic: [0, 0, 0], neck: [0, 0, 0], arms: { hand: [.36, .84, .06], pole: [.5, 0, -1], fingers: [.1, -1, .05], palm: [-1, 0, .1], shoulder: [0, 0, 0], curl: 18 }, legs: { hip: [0, 3, 0], knee: 2, point: 0 } })),
    track: [[0, 1]],
  },
};
// Cùng động tác trên vòng treo. Vòng xoay tự do nhưng bản này giữ tay như trên xà.
MOVES['ring-skin-the-cat'].keys = MOVES['skin-the-cat'].keys;

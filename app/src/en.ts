// Bản tiếng Anh (CR-05). Khóa là câu tiếng Việt trong mã. Thiếu hoặc thừa khóa thì test/i18n.test.ts báo hỏng.
import type { Words } from './i18n.ts';

const s = (n: string | number, one: string, many = `${one}s`) => `${n} ${String(n) === '1' ? one : many}`;
const sets = (n: string | number) => s(n, 'set'), items = (n: string | number) => s(n, 'item'), workouts = (n: string | number) => s(n, 'workout'), exercises = (n: string | number) => s(n, 'exercise');

export const EN: Words = {
  // Chung
  'Không làm được việc này. Thử lại.': 'That did not work. Try again.',
  'Thử lại': 'Try again', 'Hủy': 'Cancel', 'Lưu': 'Save', 'Sửa': 'Edit', 'Xóa': 'Delete', 'Xong': 'Done', 'Đóng': 'Close', 'Thêm': 'Add', 'Quay lại': 'Back', 'Giữ lại': 'Keep', 'Đã hiểu': 'OK', 'Hoàn tác': 'Undo',
  'Có': 'Yes', 'Không': 'No', 'Bật': 'On', 'Tắt': 'Off', 'Khác': 'Other', 'Trái': 'Left', 'Phải': 'Right', 'Ngôn ngữ': 'Language',
  'Tập': 'Train', 'Thư viện': 'Library', 'Lịch sử': 'History', 'Cài đặt': 'Settings', 'Màn hình chính': 'Main screens',
  'hôm nay': 'today', 'nay': 'today', 'giây': 'sec', 'Giây': 'Seconds', 'Rep': 'Reps', 'phút': 'min', ' và ': ' and ',
  ' mỗi tay': ' per hand', 'mỗi tay': 'per hand', ' mỗi bên': ' per side', 'mỗi bên': 'per side', ' đeo': ' added', ' giây': ' sec',
  'dây {0} kg': '{0} kg band', 'Dây {0} kg': '{0} kg band', 'Không dây': 'No band', 'không dây': 'no band', ', không dây': ', no band', 'Không tạ': 'No weight', 'không tạ': 'no weight', ', không tạ': ', no weight',
  'Trái {0}, phải {1}{2}': 'Left {0}, right {1}{2}',
  '{0} hiệp, {1} {2}{3}{4}': (n, range, unit, side, load) => `${sets(n!)}, ${range} ${unit}${side}${load}`,
  '{0} hiệp': (n) => sets(n!), '{0} bài': (n) => exercises(n!), '{0} bài, {1} hiệp': (a, b) => `${exercises(a!)}, ${sets(b!)}`, '{0}/{1} hiệp': '{0}/{1} sets', '{0}/{1} hiệp.': '{0}/{1} sets.', '{0}/{1} hiệp, {2}%': '{0}/{1} sets, {2}%',
  // Nhóm cơ, dụng cụ, tên nhóm do ứng dụng đặt
  'Lưng': 'Back', 'Vai': 'Shoulders', 'Ngực': 'Chest', 'Tay': 'Arms', 'Bụng': 'Core',
  'Xà đơn': 'Pull-up bar', 'Xà kép': 'Dip bars', 'Vòng treo': 'Rings', 'Tạ đơn': 'Dumbbells', 'Đai tạ': 'Dip belt', 'Không dụng cụ': 'No equipment',
  'Nhóm mới {0}': 'New group {0}',

  // app.ts, auth.ts, records.ts
  'Phần này đã được sửa bằng bản ứng dụng mới hơn. Cập nhật ứng dụng rồi sửa lại.': 'This was changed with a newer version of the app. Update the app, then edit again.',
  'Buổi này đang được tập tiếp ở cửa sổ khác. Chưa {0}.': 'This workout is being continued in another window. Not {0}.',
  'Buổi này vừa được tập tiếp ở cửa sổ khác. Chưa {0}.': 'This workout was just continued in another window. Not {0}.',
  'xóa': 'deleted', 'khôi phục': 'restored',
  'Buổi này đang được tập tiếp ở cửa sổ khác.': 'This workout is being continued in another window.',
  'Buổi này đã được xóa trên thiết bị khác.': 'This workout was deleted on another device.',
  '{0} trái {1} giây': '{0} left {1} sec',
  'Buổi này có bài chưa tải về máy.': 'This plan has an exercise that is not on this device yet.',
  'Cần cập nhật ứng dụng.': 'The app needs an update.', 'Cần cập nhật ứng dụng': 'The app needs an update',
  'Buổi chưa ghi hiệp nào nên không lưu.': 'No sets were logged, so the workout was not saved.',
  'Buổi này vừa đổi ở cửa sổ khác.': 'This workout just changed in another window.',
  'Xong hiệp {0} trên {1}. Đã ghi {2}.': 'Set {0} of {1} done. Logged {2}.',
  'Bắt đầu nghỉ.': 'Rest started.', 'Đã bỏ bên trái.': 'Left side removed.', 'Đã bỏ hiệp vừa ghi.': 'Last set removed.', 'Vào tư thế.': 'Get in position.',
  'Trái đã giữ {0} giây.': 'Left held for {0} seconds.', 'Đã đủ mục tiêu.': 'Target reached.', 'Đã nghỉ đủ {0}.': 'Rested for {0}.',
  'Chưa mở được dữ liệu trên máy. Thử lại.': 'Could not open the data on this device. Try again.',
  'Chưa kết nối được nơi lưu dữ liệu. Dữ liệu của bạn chưa mất.': 'Could not reach the server. Your data is not lost.',
  'Dữ liệu trên máy này thuộc tài khoản khác. Đăng nhập đúng tài khoản cũ để gửi.': 'The data on this device belongs to another account. Sign in to that account to send it.',
  'Thử lại sau ít phút.': 'Try again in a few minutes.', 'Email hoặc mật khẩu chưa đúng.': 'Wrong email or password.', 'Cần có mạng để đăng nhập.': 'You need to be online to sign in.',
  'Đóng các cửa sổ khác của ứng dụng rồi thử lại.': 'Close the other windows of this app, then try again.',
  'Đã xóa hiệp.': 'Set deleted.',

  // Tiến bộ và thay đổi của plan
  'Hiệp {0}': 'Set {0}', ' tới': ' up to', 'nặng hơn': 'heavier by', 'dùng dây nhẹ hơn': 'with a band lighter by',
  'Hiệp {0} lâu hơn {1} giây': 'Set {0} longer by {1} sec', 'Hiệp {0} hơn {1} rep': (n, by) => `Set ${n} up by ${s(by!, 'rep')}`,
  'Lâu hơn {0} giây ở {1} hiệp': (by, n) => `${by} sec longer over ${sets(n!)}`, 'Hơn {0} rep ở {1} hiệp': (by, n) => `${by} more ${String(by) === '1' ? 'rep' : 'reps'} over ${sets(n!)}`,
  'Tốt nhất{0}: {1} {2}': 'Best{0}: {1} {2}', ' với ': ' with ', ' không dây': ' without a band', ' không tạ': ' without weight',
  '{0} bản sao': '{0} copy', 'Bài đã xóa': 'Deleted exercise',
  'Thêm {0}, {1} hiệp': (x, n) => `Added ${x}, ${sets(n!)}`, 'Thay {0} bằng {1}, lưu {2} hiệp': (a, b, n) => `Replaced ${a} with ${b}, ${sets(n!)}`,
  '{0}: {1} thành {2} hiệp': (x, a, b) => `${x}: ${a} to ${sets(b!)}`, '{0}: {1} thành {2} {3}': '{0}: {1} to {2} {3}', '{0}: {1} thành {2}': '{0}: {1} to {2}',
  'không đặt': 'not set', '{0}: nghỉ {1} thành {2}{3}': '{0}: rest {1} to {2}{3}', 'Đổi nhóm {0} thành {1}': 'Changed group {0} to {1}', 'Bỏ {0}': 'Removed {0}', 'Đổi thứ tự bài': 'Changed the exercise order', 'Đổi tên thành {0}': 'Renamed to {0}',

  // Soạn buổi, H01
  'Buổi này quá dài để lưu. Bỏ bớt bài rồi thử lại.': 'This plan is too long to save. Remove an exercise, then try again.',
  'Đã thêm {0}.': '{0} added.', 'Đã bỏ bài khỏi buổi.': 'Exercise removed from the plan.', 'Đã lưu {0}.': '{0} saved.', 'Đã tạo {0}.': '{0} created.', 'Đã xóa {0}.': '{0} deleted.', 'Đã lưu thay đổi vào {0}.': 'Changes saved to {0}.',
  'Giữ cả hai thì buổi không còn bài nào. Chọn một trong hai bản.': 'Keeping both would leave no exercises. Choose one of the two versions.',
  'Buổi này đã bị xóa ở nơi khác': 'This plan was deleted elsewhere', 'Phần bạn đã sửa vẫn còn trên máy này.': 'Your changes are still on this device.', 'Phần bạn đang sửa vẫn còn trên máy này.': 'Your changes are still on this device.',
  'Giữ buổi này với phần tôi sửa': 'Keep the plan with my changes', 'Xóa buổi': 'Delete',
  '{0} ở nơi lưu khác với máy này': '{0} on the server differs from this device', 'Ở nơi lưu': 'On the server', 'Trên máy này': 'On this device', 'Chỉ giữ bản ở nơi lưu': 'Keep only the server version', 'Chỉ giữ bản máy này': 'Keep only this device’s version',
  '{0} vừa được sửa trên {1}': '{0} was just changed on {1}', 'Trên {0}: {1}.\nTrên {2}: đã xóa buổi này.': 'On {0}: {1}.\nOn {2}: this plan was deleted.', 'không đổi bài nào': 'no exercise changed',
  'Giữ bản {0}': 'Keep the version from {0}', 'Trên {0}': 'On {0}', 'Buổi này vừa thay đổi.\n{0}': 'This plan just changed.\n{0}', 'máy khác': 'another device', 'máy này': 'this device', 'máy tính': 'the computer',
  'Giữ cả hai thay đổi': 'Keep both changes', 'Chỉ giữ bản {0}': 'Keep only the version from {0}', 'Plan vừa sửa': 'Plan just edited', 'Chỉ giữ plan vừa sửa': 'Keep only the edited plan',
  '{0} đã được sửa trong lúc bạn soạn': '{0} was changed while you were editing', 'Bản đang soạn': 'Your draft', 'Chỉ giữ bản đang soạn': 'Keep only your draft',
  '{0} đã được sửa trong lúc bạn tập': '{0} was changed while you were training', 'Hôm nay khi tập': 'Today while training', 'Chỉ giữ thay đổi hôm nay': 'Keep only today’s changes', 'Trên': 'On', 'Hôm nay trên': 'Today on',
  'Đã thay {0} bằng {1}.': '{0} replaced with {1}.', 'Đang ở {0}.': 'Now on {0}.',
  'Không đọc được ảnh này. Chọn ảnh khác.': 'This photo could not be read. Choose another one.', 'Đã thêm ảnh.': 'Photo added.', 'Đã bỏ ảnh.': 'Photo removed.',
  'Đặt tên cho bài trước khi lưu.': 'Name the exercise before saving.', 'Phần chữ quá dài để lưu. Rút ngắn rồi thử lại.': 'The text is too long to save. Shorten it, then try again.', 'Đã lưu hướng dẫn.': 'Guide saved.', 'Đã khôi phục bản gốc.': 'Original restored.',
  'buổi mới đang soạn': 'a new plan you are drafting', 'Gõ số kg lớn hơn 0, tối đa 300.': 'Enter a weight above 0 kg, up to 300.', 'Đã có mức này.': 'You already have this one.', 'Tối đa {0} mức. Bỏ bớt một mức trước.': 'Up to {0} weights. Remove one first.',

  // Sao lưu, nạp lại, đăng xuất
  'Chưa tải bản nào.': 'No backup downloaded yet.', 'Lần gần nhất {0}.': 'Last one {0}.', ' Nên tải bản mới.': ' Time for a new one.',
  'Tệp này không phải bản sao lưu của ứng dụng.': 'This file is not a backup from this app.', 'Bản sao lưu này tạo từ phiên bản mới hơn. Cập nhật ứng dụng rồi nạp lại.': 'This backup comes from a newer version. Update the app, then restore again.',
  'Máy này đang có dữ liệu của phiên bản mới hơn. Cập nhật ứng dụng rồi nạp lại.': 'This device has data from a newer version. Update the app, then restore again.', 'Dữ liệu trên máy vừa thay đổi. Xem lại rồi nạp.': 'The data on this device just changed. Check again, then restore.',
  'Máy còn thay đổi chưa lưu được. Giải phóng chỗ trống rồi nạp lại.': 'This device has changes that could not be saved. Free up space, then restore again.',
  '{0} bản nháp': (n) => s(n!, 'draft'), '{0} thay đổi chưa trả lời': (n) => s(n!, 'unanswered change'), '{0} mục sẽ thêm.': (n) => `${items(n!)} will be added.`, 'Thêm lại {0}.': 'Also restores {0}.',
  '{0} mục khác với bản đang có.': (n) => `${items(n!)} ${String(n) === '1' ? 'differs' : 'differ'} from what you have.`, 'Mọi mục trong tệp đã có trên máy này.': 'Everything in this file is already on this device.', 'Thiếu {0} ảnh.': (n) => `${s(n!, 'photo')} missing.`,
  'đã xóa': 'deleted', 'chưa xóa': 'not deleted', 'Đang có: {0}. Trong tệp: {1}.': 'Here: {0}. In the file: {1}.',
  'Gộp lại thì quá dài, nên chỉ giữ được bản đang có.': 'Combined they would be too long, so only the current version can be kept.', 'Đang tập tiếp buổi này, nên chỉ giữ được bản đang có.': 'This workout is in progress, so only the current version can be kept.',
  'Đã tải đủ.': 'Everything is downloaded.', 'Đã tải đủ {0} buổi.': (n) => `${s(n!, 'plan')} ready.`, 'Còn {0} buổi chưa tải xong.': (n) => `${s(n!, 'plan')} not downloaded yet.`, 'Còn {0}.': 'Still downloading {0}.',
  'Chưa thể đăng xuất': 'Cannot sign out yet', 'Kết thúc buổi đang tập trước khi đăng xuất.': 'Finish the current workout before signing out.',
  'Còn {0} buổi chưa gửi': (n) => `${workouts(n!)} not sent yet`, 'Còn {0} mục chưa gửi': (n) => `${items(n!)} not sent yet`, 'Còn {0} ảnh chưa gửi': (n) => `${s(n!, 'photo')} not sent yet`, 'Còn {0} bản nháp chưa lưu': (n) => `${s(n!, 'draft')} not saved yet`, 'Còn {0} thay đổi chưa trả lời': (n) => `${s(n!, 'change')} not answered yet`,
  'Chỉ máy này có phần đó.': 'Only this device has them.', 'Đăng xuất khỏi máy này?': 'Sign out on this device?',
  '{0} mục chỉ còn trong bản sao lưu đã tải. Kiểm tra tệp đó đã nằm trong máy. Máy này sẽ xóa bản lưu của nó.': (n) => `${items(n!)} only ${String(n) === '1' ? 'exists' : 'exist'} in the backup you downloaded. Check that you have the file. This device will delete its copy.`,
  'Plan và lịch sử vẫn còn trên tài khoản. Máy này sẽ xóa bản lưu của nó.': 'Your plans and history stay in your account. This device will delete its copy.',
  'chưa đặt tên': 'untitled', 'Chưa đăng xuất được. Thử lại.': 'Could not sign out. Try again.', 'Chưa kiểm tra được dữ liệu trên máy. Thử lại.': 'Could not check the data on this device. Try again.', 'Đã đăng nhập lại.': 'Signed in again.',
  'Tài khoản': 'Account', 'Đăng xuất': 'Sign out', 'Chưa gửi được. Thử lại.': 'Could not send. Try again.', 'Ở lại': 'Stay', 'Đăng nhập lại để gửi': 'Sign in again to send', 'Gửi rồi đăng xuất': 'Send, then sign out', 'Đang gửi.': 'Sending.', 'Đang đăng xuất': 'Signing out',
  'Tải bản sao lưu': 'Download backup', 'Đang tạo tệp': 'Creating the file', 'Tệp đã sẵn sàng. Chạm Tải bản sao lưu lần nữa để lưu.': 'The file is ready. Tap Download backup again to save it.', 'Chưa lưu tệp nào.': 'No file was saved.', 'Đã tải bản sao lưu.': 'Backup downloaded.',
  'Chưa tạo được bản sao lưu. Bản nháp “{0}” quá dài, bớt bài hoặc bỏ nháp rồi thử lại.': 'Could not create the backup. The draft “{0}” is too long. Remove an exercise or discard the draft, then try again.', 'Chưa tạo được bản sao lưu. Thử lại.': 'Could not create the backup. Try again.',
  'Đang làm việc khác. Thử lại sau giây lát.': 'Busy with something else. Try again in a moment.', 'Chưa nạp được tệp này. Thử lại.': 'Could not restore this file. Try again.', 'Đang đọc tệp': 'Reading the file', 'Đang nạp': 'Restoring', 'Đã nạp bản sao lưu.': 'Backup restored.',
  'Dữ liệu': 'Data', 'Buổi đang tập chưa nằm trong tệp này.': 'The current workout is not in this file.', 'Nạp bản sao lưu': 'Restore backup', 'Chọn bản sao lưu': 'Choose a backup', 'Hướng dẫn ': 'Guide for ', 'Giữ bản đang có': 'Keep current', 'Lấy bản trong tệp': 'Use file version', 'Nạp': 'Restore',

  // Đồng bộ
  '{0} mục chờ gửi': (n) => `${items(n!)} waiting to send`, '{0} mục đang chờ gửi': (n) => `${items(n!)} waiting to send`, 'Cần đăng nhập lại để đồng bộ{0}': 'Sign in again to sync{0}', 'Đang gửi': 'Sending',
  'Không có mạng. Mọi thứ đang lưu trên máy.': 'You are offline. Everything is saved on this device.', 'Nơi lưu dữ liệu đang trống. Dữ liệu trên máy này vẫn còn nguyên.': 'The server is empty. The data on this device is intact.',
  'Chưa gửi được lên nơi lưu dữ liệu. Bạn vẫn tập và soạn buổi được.': 'Could not reach the server. You can still train and edit plans.', '{0} mục chưa đồng bộ được': (n) => `${items(n!)} could not sync`,
  'Phần sửa từ máy khác sẽ nhận sau khi kết thúc buổi đang tập': 'Changes from other devices arrive after you finish this workout', 'Đã đồng bộ lúc {0}': 'Synced at {0}', 'Chưa đồng bộ': 'Not synced yet',
  'cách tính khác với dữ liệu đã có của cùng bài': 'it is counted differently from the existing data for this exercise', 'quá dài để gửi. Rút ngắn rồi gửi lại': 'it is too long to send. Shorten it, then send again',
  'một hiệp được khôi phục ở máy này sau khi buổi đã tập tiếp ở máy khác. Xóa lại hiệp đó rồi gửi lại': 'a set was restored here after the workout was continued on another device. Delete that set again, then send',
  'nơi lưu không nhận một ảnh của bài. Bỏ ảnh đó hoặc chọn ảnh khác': 'the server did not accept one of its photos. Remove that photo or choose another', 'kho ảnh chưa nhận ảnh của bài này': 'its photos have not been accepted yet', 'nơi lưu dữ liệu không nhận nội dung này': 'the server did not accept it',
  'Buổi {0} ngày {1}': '{0} on {1}', 'Tạ và dây': 'Weights and bands', 'Một bài tập': 'An exercise',
  '{0} đã bị xóa ở máy khác. Mở Tập để chọn bản giữ lại.': '{0} was deleted on another device. Open Train to choose which version to keep.', '{0} đã được sửa ở máy khác. Mở Tập để chọn bản giữ lại.': '{0} was changed on another device. Open Train to choose which version to keep.',
  '{0} chưa gửi được: {1}.': '{0} was not sent: {1}.', '{0} từ máy khác chưa nhận được: {1}.': '{0} from another device was not received: {1}.',
  'Đồng bộ': 'Sync', 'Đăng nhập lại': 'Sign in again', 'Gửi lại tất cả': 'Send everything again', 'Gửi ngay': 'Send now',

  // Hộp thoại
  'Xóa buổi tập này?': 'Delete this workout?', '{0}Các hiệp của {1} {2} sẽ mất khỏi lịch sử và kết quả từng bài. Plan không đổi.': '{0}The sets of {1} {2} will disappear from your history and results. The plan stays as it is.', 'Buổi này vừa thay đổi. ': 'This just changed. ', 'ngày ': 'on ',
  'Có bản đang soạn dở': 'You have an unfinished draft', 'Có buổi mới đang soạn dở': 'You have an unfinished new plan', 'Soạn tiếp': 'Continue', 'Bỏ bản dở': 'Discard draft', 'Bỏ các thay đổi?': 'Discard changes?', 'Sửa tiếp': 'Keep editing', 'Bỏ thay đổi': 'Discard',
  'Xóa {0}?': 'Delete {0}?', 'buổi này': 'this plan', '{0}Buổi này không còn trong danh sách. Lịch sử đã tập vẫn giữ.': '{0}It will no longer be in your list. Your training history stays.',
  'Bỏ phần bạn đã sửa?': 'Discard your edits?', 'Giữ phần đã sửa': 'Keep my edits', 'Khôi phục': 'Restore', 'bài này': 'this exercise', 'Bài này không còn trong thư viện. Lịch sử đã tập vẫn giữ.': 'It will no longer be in the library. Your training history stays.',
  'Chưa xóa được bài này': 'This exercise cannot be deleted yet', 'Bài này đang có trong {0}. Bỏ khỏi buổi trước khi xóa.': 'It is used in {0}. Remove it there first.',
  'Không mở được dữ liệu trên máy': 'Could not open the data on this device', 'Đóng hẳn ứng dụng rồi mở lại. Các buổi đã ghi không bị đổi.': 'Close the app completely, then open it again. Your logged workouts are unchanged.',
  'Buổi này bắt đầu đã lâu': 'This workout started a while ago', '{0} đã xong {1}': '{0}: {1} done', 'Tập tiếp': 'Continue', 'Kết thúc, lưu ở {0}%': 'Finish, save at {0}%', 'Bỏ buổi': 'Discard workout',
  'Bạn đang tập dở {0}': '{0} is still in progress', 'Tiếp tục {0}': 'Continue {0}', 'Đã xong {0}': '{0} done', 'Lưu {0} ở {1}%, tập tiếp {2}': 'Save {0} at {1}%, continue {2}', 'Bỏ {0}, tập tiếp {1}': 'Discard {0}, continue {1}', 'Lưu {0} ở {1}%, bắt đầu {2}': 'Save {0} at {1}%, start {2}', 'Bỏ {0}, bắt đầu {1}': 'Discard {0}, start {1}',
  'Buổi tập vừa đổi ở cửa sổ khác': 'This workout just changed in another window', 'Thao tác vừa rồi ở đây chưa được ghi. Bản mới nhất vẫn còn trên máy.{0}': 'Your last action here was not saved. The latest version is still on this device.{0}', ' Chưa lưu: {0}.': ' Not saved: {0}.', 'Tải bản mới nhất': 'Load the latest version',

  // S01, S02, S05
  'Hôm nay tập gì?': 'What’s today’s workout?', 'Tạo buổi mới': 'New plan', 'Bản chạy thử. Upper 1 là dữ liệu mẫu, mọi thứ chỉ nằm trên máy này.': 'Preview version. Upper 1 is sample data, and everything stays on this device.',
  'Buổi đang tập dở được ghi bằng bản mới hơn. Dữ liệu vẫn còn nguyên.': 'The workout in progress was saved by a newer version. The data is intact.', 'Đang tập dở {0}': '{0} in progress', 'Thay đổi của {0}': 'Changes to {0}', '{0} hôm nay có thay đổi': '{0} changed today', 'Chỉ hôm nay': 'Only today', 'Lưu vào plan': 'Save to plan',
  'Lần gần nhất {0}': 'Last done {0}', 'Chưa tập lần nào': 'Not done yet', 'Chưa tải xong để tập khi mất mạng': 'Not ready for offline use yet', 'Nhân bản': 'Duplicate', 'Chưa có buổi tập nào. Tạo buổi đầu tiên, đặt tên và chọn bài.': 'No plans yet. Create your first one, name it and choose exercises.',
  'Tuần này đã tập {0} buổi': (n) => `${workouts(n!)} this week`,
  'Buổi khác': 'Plans', 'Lần trước {0} phút': '{0} min last time', 'Buổi này chưa có bài.': 'This plan has no exercises yet.', 'Bài chưa tải về máy': 'Exercise not on this device yet', 'Mở ứng dụng trên iPhone để tập buổi này.': 'Open the app on your iPhone to do this workout.', 'Bắt đầu tập': 'Start workout',
  'Thêm bài': 'Add exercise', 'Bài của tôi': 'My exercises', 'Tìm bài tập': 'Search exercises', 'Có 3D': '3D', ', có 3D': ', 3D', 'Lọc theo dụng cụ': 'Filter by equipment', 'Mọi dụng cụ': 'All equipment', 'Không có bài nào khớp.': 'No exercise matches.', 'Xóa bộ lọc': 'Clear filters',

  // S03, bảng trượt
  'Ra ngoài': 'Leave', 'Danh sách': 'List', '{0}/{1} hiệp, {2}/{3} bài': '{0}/{1} sets, {2}/{3} exercises', '{0}/{1} hiệp, {2}/{3} bài, {4}%': '{0}/{1} sets, {2}/{3} exercises, {4}%', ', bên phải': ', right side', ', bên trái': ', left side', '{0}, hiệp {1}/{2}{3}': '{0}, set {1}/{2}{3}',
  'Vào tư thế': 'Get in position', 'Đã đủ mục tiêu {0} giây': 'Target of {0} sec reached', 'Mục tiêu {0} giây': 'Target {0} sec', ', lần trước {0}': ', last time {0}', 'Dừng': 'Stop', 'Mục tiêu {0}': 'Target {0}', 'Mục tiêu': 'Target',
  'Đã xong tất cả các hiệp của hôm nay.': 'All of today’s sets are done.', 'Không nghỉ, sang {0}': 'Skip rest, go to {0}', 'Không nghỉ, sang hiệp {0}': 'Skip rest, go to set {0}', 'Kết thúc buổi': 'Finish workout', 'Bắt đầu nghỉ': 'Start rest', 'Bài này đã đủ hiệp.': 'All sets done here.', 'Hôm nay bỏ qua bài này.': 'Skipped today.', 'Sang {0}': 'Go to {0}',
  'Giữ {0} giây': 'Hold {0} sec', 'Trái đã giữ {0}': 'Left held {0}', 'Lần trước {0}': 'Last time {0}', 'Chưa có lần trước': 'No last time yet', 'Bắt đầu bên phải': 'Start right side', 'Bắt đầu bên trái': 'Start left side', 'Bắt đầu': 'Start', 'Lần trước': 'Last time', 'Xong hiệp {0}': 'Set {0} done',
  'Vừa xong': 'Just did', 'Tiếp theo ': 'Next ', 'Xong hiệp': 'Done, set', 'Hiệp': 'Set', 'Hướng dẫn': 'Guide', 'Đã ghi': 'Logged', 'Sửa hiệp {0}, đang là {1}': 'Edit set {0}, now {1}', 'Hiệp {0}, đang tới': 'Set {0}, up next', 'Hiệp {0}, chưa làm': 'Set {0}, not done', 'Bỏ bên trái': 'Remove left side',
  'Tiến độ buổi tập': 'Workout progress', 'Đủ {0}': '{0} up', 'Nghỉ': 'Rest', 'Máy không còn chỗ lưu.': 'No space left on this device.', ' Giải phóng bộ nhớ rồi thử lại.': ' Free up space, then try again.', 'Đóng ứng dụng lúc này sẽ mất phần chưa lưu.': 'Closing the app now loses what is not saved.', 'Giảm {0}': 'Decrease {0}', 'Tăng {0}': 'Increase {0}',
  'Danh sách bài': 'Exercise list', 'Đổi bài': 'Change', '{0}, đã thay': '{0}, replaced', 'Bỏ qua': 'Skip', 'Sửa kết quả': 'Edit result', 'Sửa hiệp {0}, {1}': 'Edit set {0}, {1}', 'Hiệp {0}, chưa ghi': 'Set {0}, not logged', 'Lần trước: {0}': 'Last time: {0}', 'Chưa có lần trước.': 'No last time yet.',
  '{0} bên trái': '{0}, left side', '{0} bên phải': '{0}, right side', 'kg đeo': 'kg added', 'kg mỗi tay': 'kg per hand', 'số kg': 'weight in kg', 'Tổng số tạ đeo.': 'Total added weight.', 'Số kg mỗi tay.': 'Weight in each hand.', 'Dây trợ lực, số kg là lực đỡ của dây.': 'Assist band. The kg is how much it supports.', 'Xóa hiệp này': 'Delete this set',
  'Đổi bài hôm nay': 'Change today’s exercises', 'Chạm một bài để thay, bỏ qua hoặc đổi số hiệp. Cuối buổi mới hỏi có lưu vào plan không.': 'Tap an exercise to replace it, skip it or change its sets. You decide at the end whether to save this to the plan.', 'Thay bài': 'Replace', 'Không bỏ qua': 'Don’t skip', 'Số hiệp hôm nay': 'Sets today', 'số hiệp hôm nay, {0}': 'sets today, {0}',
  'Đã có trong buổi': 'Already in this workout', 'Cùng nhóm {0}': 'Also for {0}', 'Bài khác': 'Other exercises', 'Thay {0}': 'Replace {0}', 'Đã làm {0}/{1} hiệp, phần này vẫn giữ. Bài mới nhận {2} hiệp còn lại.': (a, b, n) => `${a}/${b} sets done, and they stay. The new exercise gets the remaining ${sets(n!)}.`,

  // S04
  'Cơ chính': 'Main', 'Hỗ trợ': 'Assisting', 'Cẩn thận': 'Take care', 'Tạm dừng': 'Pause', 'Phát': 'Play', 'Chậm': 'Slow', 'Góc đầu': 'Reset view',
  'Chưa có hướng dẫn cho bài này.': 'No guide for this exercise yet.', 'Thêm hướng dẫn': 'Add a guide', 'Lỗi cần tránh': 'Mistakes to avoid', 'Vùng cần cẩn thận': 'Areas to protect', 'Nhóm cơ': 'Muscles', 'Chính: {0}.': 'Main: {0}.', 'Hỗ trợ: {0}.': 'Assisting: {0}.', 'Chuẩn bị': 'Setup', 'Chuyển động và nhịp thở': 'Movement and breathing', 'Cảm nhận cơ': 'What to feel',
  'Hướng dẫn này đã được bạn sửa. ': 'You edited this guide. ', 'Nội dung chưa được người có chuyên môn thẩm định. Mô hình: Z-Anatomy và BodyParts3D, CC BY-SA 4.0, đã giản lược và phủ da.': 'This content has not been reviewed by a professional. Model: Z-Anatomy and BodyParts3D, CC BY-SA 4.0, simplified and covered with skin.',
  'Chưa tập bài này lần nào.': 'You have not done this exercise yet.', 'Giữ lâu nhất': 'Longest hold', 'Nhiều rep nhất': 'Most reps', 'Nặng nhất': 'Heaviest', 'Các lần tập': 'Past results', '{0} cao nhất mỗi lần': '{0}, best set each time', 'Ảnh {0}': 'Photo {0}', 'Về hiệp {0}': 'Back to set {0}', 'Nội dung': 'Content', 'Kết quả': 'Results',
  'Mô hình {0}.{1}': 'Model of {0}.{1}', ' Cơ chính: {0}. Cẩn thận: {1}.': ' Main muscles: {0}. Take care: {1}.', 'Hình bài {0}': 'Picture of {0}', 'Chưa tải được 3D, đang dùng ảnh.': 'The 3D view did not load, so this is a picture.', 'Thử lại 3D': 'Retry 3D', 'Nhóm cơ, bài này chưa có 3D': 'Muscles, no 3D for this one yet', 'Bài tự thêm, không có 3D': 'Your own exercise, no 3D',
  // Pha của chuyển động 3D
  'Treo, ép vai xuống': 'Hang, shoulders down', 'Kéo lên': 'Pull up', 'Cằm qua xà': 'Chin over the bar', 'Hạ có kiểm soát': 'Lower with control', 'Treo, hai tay rộng': 'Hang with a wide grip', 'Kéo về một bên': 'Pull to one side', 'Cằm qua tay kéo': 'Chin over the pulling hand', 'Thả lỏng, thở đều': 'Relax and breathe', 'Chống thẳng tay': 'Support, arms straight', 'Hạ người': 'Lower your body', 'Điểm dừng': 'Bottom position', 'Đẩy lên': 'Push up',
  'Hông cao, tay thẳng': 'Hips high, arms straight', 'Hạ đầu ra trước hai tay': 'Lower your head in front of your hands', 'Gần chạm sàn': 'Just above the floor', 'Người thẳng, tay thẳng': 'Body straight, arms straight', 'Gập khuỷu, trán về phía tay': 'Bend elbows, forehead to hands', 'Duỗi thẳng khuỷu': 'Straighten your elbows', 'Khuỷu gập vuông, sát thân': 'Elbows at 90°, close to your body', 'Xoay ra ngoài': 'Rotate outward', 'Về chậm': 'Return slowly',
  'Tay xuôi theo thân': 'Arms at your sides', 'Nâng tới ngang vai': 'Raise to shoulder height', 'Hạ chậm': 'Lower slowly', 'Tạ ngang vai': 'Weights at shoulder height', 'Đẩy thẳng lên': 'Press straight up', 'Tay gần thẳng': 'Arms almost straight', 'Treo, khuỷu thẳng': 'Hang, elbows straight', 'Co gối, lộn ra sau': 'Tuck and rotate backward', 'Hạ chân, vai căng vừa': 'Lower your legs, mild shoulder stretch', 'Dừng ngắn': 'Short pause', 'Lộn ngược về': 'Rotate back', 'Đứng': 'Stand',

  // S06, S07
  'Tên nhóm {0}': 'Group name {0}', 'Bài tập': 'Exercises', 'Tạ hoặc dây': 'Weight or band', 'Dây trợ lực, {0}': 'Assist band, {0}', 'Mức tạ đang có, {0}': 'Your weights, {0}', 'Lên': 'Up', 'Xuống': 'Down', 'Tách nhóm từ đây': 'Split group here', 'Bỏ khỏi buổi': 'Remove', ', nghỉ {0} giây': ', rest {0} sec',
  'Số hiệp': 'Sets', '{0} từ': '{0} from', '{0} đến': '{0} to', 'Tạ, kg': 'Weight, kg', 'Nghỉ từ': 'Rest from', 'Nghỉ đến': 'Rest to', 'Chạm vào số để gõ.': 'Tap a number to type.', 'Tạ đeo, kg': 'Added weight, kg', 'Tạ mỗi tay, kg': 'Weight per hand, kg', 'Dây trợ lực': 'Assist band', 'Nghỉ từ, giây': 'Rest from, sec', 'Nghỉ đến, giây': 'Rest to, sec',
  'Thêm ít nhất một bài trước khi lưu.': 'Add at least one exercise before saving.', 'Đặt tên cho buổi trước khi lưu.': 'Name the plan before saving.', 'Tên buổi': 'Plan name', 'Ví dụ: Buổi tập xô': 'For example: Pull day', 'Buổi này chưa có bài. Thêm bài đầu tiên từ thư viện.': 'No exercises yet. Add the first one from the library.', 'Chưa lưu': 'Not saved', 'Sửa buổi': 'Edit plan', 'Buổi mới': 'New plan', 'Soạn buổi': 'Plan editor', 'Thêm {0}': 'Add {0}',
  'Tạ tay': 'Dumbbells', 'Tạ đeo': 'Added', 'Dây': 'Band', 'Nhóm cơ chính': 'Main muscles', 'Bỏ ảnh {0}': 'Remove photo {0}', 'Bỏ ảnh': 'Remove photo', 'Bạn đã sửa hướng dẫn này': 'You edited this guide', 'Bản gốc vẫn còn.': 'The original is still there.', 'Khôi phục bản gốc': 'Restore original', 'Tên bài': 'Exercise name', 'Bắt buộc': 'Required', 'Đã có bài tên này.': 'You already have an exercise with this name.',
  'Tính theo': 'Count in', 'Tập từng bên': 'One side at a time', 'Không đổi được cách tính của bài đã lưu, để số đã ghi không sai nghĩa. Cần cách tính khác thì thêm bài mới.': 'You cannot change how a saved exercise is counted, so that logged numbers keep their meaning. Add a new exercise instead.', 'Ba mục này không đổi được sau khi lưu.': 'These three cannot be changed after saving.', 'Nhóm': 'Group',
  'Sửa được phần chữ. Tên, cách tính và 3D giữ nguyên để lịch sử không lẫn.': 'You can edit the text. The name, the way it is counted and the 3D view stay the same, so your history stays clear.', 'Còn {0} ký tự': (n) => `${s(n!, 'character')} left`, 'Lưu ý khi tập, dòng {0}': 'Cue while training, line {0}', 'Ảnh': 'Photos', 'Thêm ảnh': 'Add photo', 'Chọn ảnh': 'Choose photo', 'Tối đa {0} ảnh.': 'Up to {0} photos.', 'Mỗi dòng một lỗi, cách sửa viết sau dấu hai chấm.': 'One mistake per line, with the fix after a colon.', 'Bài tự thêm không có 3D.': 'Your own exercises have no 3D view.', 'Xóa bài': 'Delete exercise',

  // S08, S09, S10
  'Quay lại tập tiếp': 'Back to training', 'Trọn vẹn cả buổi!': 'Full workout done!', 'Xong buổi tập!': 'Workout done!', '{0}, {1} phần trăm, {2} phút': '{0}, {1} percent, {2} minutes', 'bài tiến bộ': 'improved', 'Buổi thứ {0} trong tuần này': 'Workout {0} this week', 'Buổi thứ {0} trong tuần trước': 'Workout {0} last week',
  'Buổi này đã bị xóa trên thiết bị khác nên không còn trong lịch sử.': 'This workout was deleted on another device, so it is no longer in your history.', 'Đã lưu vào lịch sử.': 'Saved to your history.', 'Đã lưu trên máy, sẽ gửi khi có mạng.': 'Saved on this device. It will be sent when you are online.',
  'Lần đầu tập các bài này, chưa có gì để so.': 'First time doing these, so there is nothing to compare yet.', 'Tiến bộ so với lần trước': 'Better than last time', 'Lần này chưa có bài nào hơn lần trước.': 'Nothing above last time today.', 'Hôm nay bạn đã đổi': 'What you changed today', 'Lưu thay đổi': 'Save changes', 'Xong, lưu vào plan': 'Done, save to plan', 'Xong, chỉ hôm nay': 'Done, only today',
  'Tháng trước': 'Previous month', 'Không có buổi nào trước đó': 'No earlier workouts', 'Tháng sau': 'Next month', '{0}, {1} phần trăm': '{0}, {1} percent', 'Chưa có buổi tập nào. Buổi đầu tiên sẽ hiện ở đây.': 'No workouts yet. Your first one will show up here.', 'buổi tuần này': 'this week', 'buổi trong tháng {0}': 'in {0}', 'Hay bỏ': 'Often skipped', 'bỏ {0} trong {1} buổi': (a, b) => `skipped ${a} of ${workouts(b!)}`,
  'Đã tập': 'Workouts', 'Tháng này không có buổi nào.': 'No workouts this month.', '{0}, {1} phút, {2}': '{0}, {1} min, {2}', 'Chờ gửi': 'Waiting to send', 'Chạm một hiệp để sửa số ghi nhầm.': 'Tap a set to fix a wrong number.', ', sau đó thay bằng ': ', then replaced with ', 'Đã bỏ qua': 'Skipped',

  // S11, S12
  'Tập khi mất mạng': 'Offline use', 'Đang kiểm tra.': 'Checking.', 'Chưa tải xong ứng dụng.': 'The app is not fully downloaded yet.', 'Tải ngay': 'Download now', 'Bỏ mức {0} kg': 'Remove {0} kg', '{0} kg, bỏ': '{0} kg, remove', 'Chưa có mức nào.': 'None yet.', 'Mức mới, kg': 'New, kg', 'Mức mới, kg, {0}': 'New, kg, {0}', 'Thêm mức vào {0}': 'Add to {0}',
  'Khi tập': 'While training', 'Đếm ngược, giây': 'Countdown, sec', 'đếm ngược chuẩn bị, giây': 'countdown to get ready, seconds', 'Âm báo': 'Sound', 'Phát chung với nhạc đang mở': 'Plays along with your music', 'Nghe thử': 'Try it', 'Giữ màn hình sáng': 'Keep screen on', 'Giữ màn hình sáng khi tập': 'Keep the screen on while training', 'Tạ đang có': 'Your weights', 'Dây đang có': 'Your bands',
  'Giới thiệu': 'About', 'Phiên bản': 'Version', ', chạy thử': ', preview', 'Hình cơ thể: Z-Anatomy và MoveAtlas (': 'Body pictures: Z-Anatomy and MoveAtlas (', '). Đã giản lược, phủ da và tô lại nhóm cơ, hình giữ giấy phép CC BY-SA 4.0. Chữ Archivo:': '). Simplified, covered with skin and recoloured by muscle group. The pictures keep the CC BY-SA 4.0 licence. Archivo typeface:', '. Phần mềm:': '. Software:',
  'Đăng nhập lại để đồng bộ. Dữ liệu trên máy này vẫn còn nguyên.': 'Sign in again to sync. The data on this device is intact.', 'Đăng nhập một lần trên máy này để thấy plan và lịch sử của bạn.': 'Sign in once on this device to see your plans and history.', 'Mật khẩu': 'Password', 'Ẩn mật khẩu': 'Hide password', 'Hiện mật khẩu': 'Show password', 'Ẩn': 'Hide', 'Hiện': 'Show', 'Đang đăng nhập': 'Signing in', 'Đăng nhập': 'Sign in', 'Ứng dụng này chỉ có một tài khoản.': 'This app has a single account.',
};

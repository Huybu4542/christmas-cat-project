# Christmas Cat

## Chạy phiên bản web

Mở PowerShell trong thư mục dự án và chạy:

```powershell
python -m http.server 8000
```

Sau đó mở <http://localhost:8000>. Trang web phủ kín khung hình và dùng cùng kiểu đồ họa ký tự như ứng dụng Python: lưới 9 pixel, mèo, cây thông, tuyết rơi và đèn nhấp nháy. Màn hình chào có ô nhập tên, icon Facebook tròn ở góc dưới bên trái của thẻ liên kết tới nhà phát triển Huychallu, và bộ đếm tổng lượt xem; bộ đếm chỉ hiện trên trang đã xuất bản, nằm trong thẻ nhập tên và dùng dịch vụ bên ngoài [Visitor Badge](https://visitorbadge.io/). Con số là lượt tải trang, không phải số người duy nhất. Sau khi bắt đầu, lời chúc hiện giữa cảnh theo từng chữ rồi vỡ thành các dấu chấm, `*`, `+` bay tản và biến mất; không có khung nền. Trình phát nhạc ở góc trái cho chọn nhạc trong `assets/`, tăng giảm âm lượng hoặc thu gọn thành bong bóng nổi; nhấn `M` để bật/tắt nhạc.

Miu đội mũ Noel, đeo vòng cổ xanh với chuông vàng và ngồi bên những hộp quà dưới cây thông lớn hơn, với góc nhìn được phóng gần hơn. Cảnh được vẽ ở độ phân giải cao hơn với lưới chi tiết hơn. Cây có nhiều dây đèn đổi màu và nhấp nháy; bầu trời có mây xanh dịu cùng những vì sao vàng và xanh băng. Mắt Miu nhìn theo con trỏ, chớp mắt, thỉnh thoảng quay mặt rồi ngáp khoảng mỗi 20 giây với một chiếc nanh nhỏ xinh. Khi nhạc phát, chuyển động của Miu tăng tốc theo nhịp và cường độ âm trầm. Các file M4A trong `assets/` có bản MP3 tương thích để phát trên trình duyệt; nhạc tự chuyển sang bài tiếp theo khi bài hiện tại kết thúc và quay lại đầu danh sách sau bài cuối. Di chuyển chuột chạm vào Miu hoặc nhấp bất kỳ đâu trong cảnh để Miu vươn chân tới con trỏ, bật tia sáng và trái tim rồi kêu “meow~~”. Mỗi lần nhấp cũng đổi chế độ đèn.

Khung cảnh tự co giãn theo kích thước màn hình trên máy tính và điện thoại. Trên điện thoại dọc, trang yêu cầu xoay ngang trước khi hiện cảnh.

## Chạy phiên bản Python

```bash
python main.py
```

- Di chuyển chuột để mèo nhìn theo.
- Nhấp chuột để đổi chế độ đèn và tạo pháo sáng.
- Nhấn `M` để bật/tắt nhạc nền.

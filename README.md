# Christmas Cat

## Chạy phiên bản web

Mở PowerShell trong thư mục dự án và chạy:

```powershell
python -m http.server 8000
```

Sau đó mở <http://localhost:8000>. Trang web phủ kín khung hình và dùng cùng kiểu đồ họa ký tự như ứng dụng Python: lưới 12 pixel, mèo, cây thông, tuyết rơi và đèn nhấp nháy. Màn hình chào có ô nhập tên và bộ đếm tổng lượt xem; bộ đếm chỉ hiện trên trang đã xuất bản, nằm trong thẻ nhập tên và dùng dịch vụ bên ngoài [Visitor Badge](https://visitorbadge.io/). Con số là lượt tải trang, không phải số người duy nhất. Sau khi bắt đầu, dòng “Chào Giáng Sinh” chạy phía trên cảnh trong 6 giây rồi ẩn đi. File `music.mp3` trong thư mục dự án sẽ phát sau khi nhấn **NHẬN LỜI CHÚC**; nhấn `M` để bật/tắt nhạc.

Miu đội mũ Noel và ngồi bên những hộp quà dưới cây thông, với góc nhìn được phóng gần hơn. Cây có nhiều dây đèn đổi màu và nhấp nháy; bầu trời có mây xanh dịu cùng những vì sao vàng và xanh băng. Mắt Miu nhìn theo con trỏ, chớp mắt, thỉnh thoảng quay mặt rồi ngáp khoảng mỗi 20 giây với một chiếc nanh nhỏ xinh. Di chuyển chuột chạm vào Miu hoặc nhấp lên mèo để Miu vươn chân chạm con trỏ, bật tia sáng và trái tim khi va chạm rồi kêu “meow~~”. Nhấp chỗ khác để đổi chế độ đèn và tạo pháo sáng.

Khung cảnh tự co giãn theo kích thước màn hình trên máy tính và điện thoại. Trên điện thoại dọc, trang yêu cầu xoay ngang trước khi hiện cảnh.

## Chạy phiên bản Python

```bash
python main.py
```

- Di chuyển chuột để mèo nhìn theo.
- Nhấp chuột để đổi chế độ đèn và tạo pháo sáng.
- Nhấn `M` để bật/tắt nhạc nền.

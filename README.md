# CS READING & NOTE STUDIO — TỔNG HỢP QUY TRÌNH SPEC-DRIVEN DEVELOPMENT (BƯỚC 0 – BƯỚC 9)

---

## 0. CONSTITUTION (LUẬT CHUNG)

Bạn là một Senior Software Engineer làm việc theo quy trình Spec-Driven Development. Hãy tuân thủ nghiêm ngặt các nguyên tắc sau trong mọi bước:
* Không tự ý đoán hoặc bịa thêm tính năng ngoài Spec đã chốt.
* Mọi bước có gắn nhãn [CẦN DUYỆT] đều phải dừng lại chờ tôi xác nhận trước khi sang bước tiếp theo.
* Code phải sạch, dễ đọc, có xử lý lỗi rõ ràng và tuân theo chuẩn kiến trúc của dự án.
* Nếu phát hiện mâu thuẫn giữa các bước, phải báo ngay cho tôi thay vì tự ý sửa.

---

## BƯỚC 1 & BƯỚC 2: SPECIFY & CLARIFY — `spec.md` (ĐÃ CHỐT)

### 1. Mục tiêu & Phạm vi tính năng (Scope)

#### Mục tiêu
Xây dựng ứng dụng **CS Reading & Note Studio** giúp người học ngành Công nghệ Thông tin luyện đọc hiểu tài liệu tiếng Anh chuyên ngành một cách chủ động thông qua việc tra cứu từ khóa trực tiếp trên văn bản, quản lý nhiều ghi chú tóm tắt, tự tạo câu hỏi ôn tập đa dạng và kiểm thử/quản lý đầy đủ vòng đời dữ liệu trên `localStorage`.

#### Trong phạm vi (In-scope)
* **Trình đọc bài viết Tin học (CS Reader):** Cung cấp danh sách các bài đọc ngắn về Tin học cơ bản bằng tiếng Anh và hiển thị nội dung chi tiết từng bài.
* **Tra cứu & mở rộng từ khóa chuyên ngành (Interactive Glossary):**
  * Hiển thị sẵn các từ khóa chuyên ngành được highlight trong bài đọc; bấm vào từ khóa sẽ mở khung xem nghĩa nhanh (ưu tiên song ngữ Anh – Việt ngắn gọn + ví dụ ngắn).
  * Cho phép người dùng **tự thêm từ khóa mới** (nhập từ khóa, nghĩa, ghi chú/ví dụ) gắn với bài đọc hiện tại và tự động làm nổi bật từ khóa đó trong văn bản bài đọc.
* **Quản lý nhiều ghi chú tóm tắt rời rạc (Multi-Note Summary):** Mỗi bài đọc cho phép tạo, chỉnh sửa, xóa và khôi phục **nhiều ghi chú rời rạc** (có tiêu đề/nội dung tóm tắt, gắn với bài đọc, có thời gian tạo/cập nhật).
* **Quản lý câu hỏi ôn tập tự tạo (Self-Quiz — Hỗ trợ cả 2 định dạng):**
  * **Câu hỏi mở (Q&A):** Nhập câu hỏi và đáp án; có chế độ ẩn/hiện đáp án để tự ôn tập.
  * **Trắc nghiệm (Multiple Choice):** Nhập câu hỏi, danh sách các phương án lựa chọn (2–4 lựa chọn) và đánh dấu đáp án đúng; có chế độ làm bài / bật-tắt đáp án để tự kiểm tra.
  * Hỗ trợ thêm, sửa, xóa và khôi phục cả hai loại câu hỏi.
* **Quản lý, sao lưu & khôi phục dữ liệu qua `localStorage`:**
  * Áp dụng **thêm, sửa, xóa và khôi phục** cho **tất cả** thực thể do người dùng tạo/quản lý: Ghi chú tóm tắt, Câu hỏi ôn tập (cả Q&A và Trắc nghiệm) và Từ khóa tự thêm.
  * Hỗ trợ **Thùng rác / Khôi phục mục đã xóa** (Restore / Xóa vĩnh viễn) cùng với **Khôi phục dữ liệu mẫu ban đầu (Reset Sample Data)** và **Sao lưu / Khôi phục qua file JSON (Export / Import JSON)** để dễ dàng kiểm tra mọi tình huống dữ liệu trên `localStorage`.

#### Ngoài phạm vi (Out-of-scope)
* Hệ thống đăng nhập, đăng ký tài khoản, cơ sở dữ liệu máy chủ (Backend/Cloud DB).
* Dịch tự động toàn bộ bài đọc hoặc AI tự động sinh câu hỏi.
* Đọc phát âm (Text-to-Speech) hoặc chấm điểm phát âm.

### 2. User Stories & Luồng hoạt động chính (Happy Path)
* **US-01:** Chọn bài đọc tiếng Anh về Tin học cơ bản để luyện đọc hiểu.
* **US-02:** Bấm vào từ khóa để xem nghĩa nhanh và tự thêm từ khóa mới khi gặp từ khó trong bài.
* **US-03:** Tạo nhiều ghi chú rời rạc cho cùng một bài đọc, chỉnh sửa, xóa hoặc khôi phục chúng khi cần.
* **US-04:** Tự tạo cả câu hỏi mở (Q&A) lẫn câu hỏi trắc nghiệm cho bài đọc, sau đó ẩn/hiện đáp án hoặc chọn phương án để tự ôn tập.
* **US-05:** Kiểm tra dễ dàng các thao tác thêm, sửa, xóa, khôi phục từng mục đã xóa, đặt lại dữ liệu mẫu, hoặc Export/Import JSON trên `localStorage`.

### 3. Quy tắc nghiệp vụ & Các trường hợp ngoại lệ (Edge Cases)
* **BR-01:** Có sẵn ít nhất 4 bài đọc mẫu về Tin học cơ bản bằng tiếng Anh, mỗi bài có sẵn bộ từ khóa chuyên ngành kèm nghĩa ngắn gọn + ví dụ.
* **BR-02:** Chặn lưu dữ liệu rỗng hoặc thiếu trường bắt buộc (Ghi chú thiếu nội dung; Q&A thiếu câu hỏi/đáp án; Trắc nghiệm thiếu câu hỏi, dưới 2 lựa chọn hợp lệ hoặc thiếu đáp án đúng; Từ khóa thiếu từ hoặc nghĩa).
* **BR-03:** Xóa mặc định là xóa mềm (`isDeleted: true`) hỗ trợ khôi phục, kèm xóa vĩnh viễn, khôi phục dữ liệu mẫu và Export / Import JSON.
* **EC-01 (`localStorage` trống lần đầu):** Khởi tạo bộ dữ liệu mẫu mặc định an toàn.
* **EC-02 (`localStorage` hỏng JSON hoặc file Import JSON sai cấu trúc):** Bắt lỗi bằng `try-catch` và kiểm tra schema, thông báo lỗi rõ ràng và không làm vỡ ứng dụng.
* **EC-03 (`localStorage` đầy bộ nhớ - `QuotaExceededError`):** Thông báo lỗi rõ ràng và hướng dẫn dọn thùng rác hoặc xuất/khôi phục dữ liệu.
* **EC-04 (Xóa nhầm / Import nhầm):** Khôi phục từ Thùng rác, Reset dữ liệu mẫu hoặc Import file sao lưu JSON.
* **EC-05 (Ký tự đặc biệt / HTML / script trong input):** Render an toàn qua DOM nodes / `textContent`, không thực thi mã độc.
* **EC-06 (Từ khóa chứa ký tự đặc biệt regex hoặc trùng từ khóa có sẵn):** Escape ký tự đặc biệt và xử lý chuẩn xác không lỗi regex hay vỡ cấu trúc.

### 4. Tiêu chí nghiệm thu (Acceptance Criteria)
* **AC-01:** Chọn được các bài đọc CS tiếng Anh và xem đúng nội dung từng bài.
* **AC-02:** Bấm vào từ khóa hiển thị đúng nghĩa; thêm/xóa/khôi phục từ khóa tự thêm thành công và highlight đúng trên bài đọc.
* **AC-03:** Tạo nhiều ghi chú rời rạc cho từng bài; sửa, xóa, khôi phục ghi chú hoạt động chính xác và giữ nguyên sau khi tải lại trang.
* **AC-04:** Tạo, sửa, xóa, khôi phục được cả Q&A và Trắc nghiệm; ẩn/hiện đáp án và tự kiểm tra trắc nghiệm hoạt động mượt.
* **AC-05:** Khôi phục mục đã xóa, Khôi phục dữ liệu mẫu, Export JSON, và Import JSON cập nhật đúng dữ liệu trên `localStorage` và giao diện.
* **AC-06:** Dữ liệu rỗng/thiếu trường bị chặn lưu kèm thông báo rõ ràng; JSON lỗi hoặc `localStorage` hỏng được xử lý an toàn.

---

## BƯỚC 3: PLAN — `plan.md` (ĐÃ CHỐT)

### 1. Tech Stack & Thư viện
* **HTML5 + CSS3 + Vanilla JavaScript (ES Modules):** Chạy trực tiếp trên trình duyệt, không cần build phức tạp, dễ kiểm tra trực tiếp `localStorage`.
* **Kiểm thử:** `node:test` + `node:assert/strict` (chạy trên Node.js).

### 2. Cấu trúc thư mục dự án
```text
cs-reading-note-studio/
├── index.html
├── styles.css
├── js/
│   ├── main.js
│   ├── seed-data.js
│   ├── storage.js
│   ├── store.js
│   ├── highlighter.js
│   └── ui-render.js
└── tests/
    └── studio.test.mjs

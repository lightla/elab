# 020 — Frontend và React từ nền tảng tới nâng cao

Trạng thái: DONE

## Yêu cầu

Hoàn thiện Lab làm bộ tham khảo chạy được; người học sẽ tự tạo sample app riêng. Không dừng ở bảng tên library. Mỗi bài có cơ chế, demo nhỏ, code tách component, giải thích hook/dependency/cleanup, lỗi thường gặp và bài tập có tiêu chí.

## Phạm vi triển khai

- 24 bài hiện có + 28 bài mới: 8 nền tảng web/JS, 8 render/concurrency/escape hatch, 8 hooks nâng cao và 4 bài server/client, hydration, Activity, frontend security. Tổng 52 bài / 8 chặng.
- Danh mục hooks đối chiếu tài liệu React chính thức, phân biệt hook phổ biến, escape hatch/library-only, React DOM hook và API `use` không phải hook thông thường.
- Tổ chức chặng học từ cơ bản tới chuyên sâu, không cài thêm UI kit hoặc dịch vụ cloud.
- Demo dùng dữ liệu local có nhãn rõ, không giả lập rằng đang gửi backend thật; không busy-loop lớn để minh họa performance.
- Lint/type/build và browser tương tác đại diện từng nhóm, đặc biệt pending/cleanup/error/reset.

## Không tuyên bố

48 bài không đồng nghĩa bao phủ mọi API React/browser hoặc production readiness. Server Components/framework cache/hydration có giới hạn cần giải thích đúng; không đo benchmark từ render counter.

## Nghiệm thu

52 bài / 8 chặng, mỗi bài ít nhất 2 code examples và source path hợp lệ. Trang `/react-guide` có 18 React hooks, useFormStatus và API use, có phạm vi/when/avoid/code/docs. Demo browser kiểm tra 28 bài mới theo các hành vi chính; không công bố benchmark hoặc đảm bảo production.

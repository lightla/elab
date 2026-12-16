# 025 — Audit Learning Workspace và định hướng Guided Project

Ngày audit: 2026-12-16  
Phạm vi: `apps/web/src/app`, `components/layout`, `components/lab`, `components/learning`, `lib/lessons.ts`, tài liệu frontend và task history.  
Trạng thái: Audit hoàn tất; chưa thay đổi runtime/UI trong bước này.

## 1. Hiện trạng đã xác minh

- Home tại `src/app/page.tsx` hiển thị số lượng 52 bài/8 chặng, CTA bắt đầu một bài cố định, các lối tắt React Guide, Stack, Workflows, Curriculum toàn bộ và sample cafe.
- Sidebar tại `components/layout/site-sidebar.tsx` có mục lộ trình, 8 nhóm bài có thể mở, cộng thêm React Guide, Workflows, Stack, Libraries và Sample. Sidebar lặp lại cấu trúc curriculum.
- Curriculum tại `components/lab/curriculum.tsx` render toàn bộ bài theo 8 chặng thành các card tương đương nhau. Không có phân loại bắt buộc/nâng cao, prerequisite, mục tiêu project hoặc thời lượng.
- Data bài học tại `lib/lessons.ts` là một nguồn dữ liệu tĩnh gồm 52 bài/8 chặng. Lesson type hiện có title/group/description/why/source/code/exercise/check; chưa có learning outcome chuẩn hóa, prerequisite, level, project mapping, milestone mapping hoặc completion metadata.
- Lesson page tại `app/learn/[slug]/page.tsx` có demo, phần “vì sao”, code ví dụ, bài tập và tiêu chí tự kiểm tra; cấu trúc nền tảng tốt nhưng phần đọc và thực hành chưa thành một flow có trạng thái/tiến độ.
- Các khu vực tra cứu chuyên sâu là các route độc lập: `/react-guide`, `/stack`, `/libraries`, `/workflows`. Workflow Lab có 8 mô phỏng in-memory hữu ích nhưng tài liệu đã cảnh báo không phải production/cloud.
- Root layout đưa sidebar cố định vào mọi route, gồm cả các route tra cứu và sample; sidebar hiện là nơi điều hướng chính nhưng có mật độ lựa chọn cao.
- Repo có các lệnh kiểm tra `pnpm --filter web lint`, `pnpm --filter web build`, `node scripts/check-learning-content.mjs`, và `node scripts/check-workflow-simulator.mjs`. Root script `pnpm check:learning` chạy hai content/simulator checks.

## 2. Vấn đề UX chính

### P0 — Người học phải tự quyết định quá nhiều
Home đang nói “chọn một chủ đề”, nhưng không hỏi người học muốn tạo gì hoặc đang ở trình độ nào. Người mới phải tự chọn trong 52 bài hoặc tự hiểu các nhãn kỹ thuật.

### P0 — Không có đường đi từ project tới kiến thức
Các bài học là danh mục tuần tự tương đối tốt, nhưng không có workflow: mục tiêu project → milestone → bước thực hiện → kiến thức cần → kiểm chứng → bước kế tiếp. Người học phải tự nối kiến thức thành sản phẩm.

### P1 — Tất cả bài/chặng có trọng lượng thị giác gần như nhau
Curriculum đưa 8 chặng và tất cả bài ra cùng lúc; sidebar cũng cho phép mở tất cả nhóm. Không phân biệt “cần biết ngay”, “học sau”, “tra cứu khi gặp vấn đề”. Kết quả là người học dễ hiểu nhầm phải học hết trước khi bắt đầu.

### P1 — Thiếu trạng thái học tập
Không thấy mô hình lưu tiến độ, bước đang làm, bài đã hoàn thành, checkpoint, hoặc gợi ý quay lại. Bài tập có tiêu chí nhưng việc hoàn thành không được nối vào next action.

### P1 — Các khu vực tri thức rời rạc
React Guide, Stack, Libraries, Workflows đều có giá trị, nhưng cấu trúc hiện tại buộc người học tự biết nên mở khu vực nào. Tra cứu và lộ trình học chưa được phân tầng rõ.

### P2 — Ngữ cảnh nội dung chưa nhất quán
Một số bài mô tả code source cụ thể và bài thực hành; các chủ đề sâu có demo/pattern riêng. Chưa có hợp đồng nội dung bắt buộc cho mỗi bài (vấn đề, kết quả, bước thực hành, xác minh, lỗi phổ biến, liên kết áp dụng).

## 3. Những gì nên giữ

- Một nguồn dữ liệu bài học tập trung và route động theo slug.
- Demo tương tác, code ví dụ chia nhỏ, giải thích “vì sao”, bài tập và tiêu chí tự kiểm tra.
- 8 chặng hiện tại như taxonomy/knowledge base, không nhất thiết làm navigation mặc định.
- React Guide, Stack, Libraries và Workflows làm lớp tra cứu/đào sâu, không bỏ nội dung.
- Sample cafe chỉ là sample độc lập; không biến domain cafe thành roadmap sản phẩm.
- Domain ví dụ trung tính (ví dụ thư viện sách cá nhân), không đưa business rules hoặc dữ liệu riêng của dự án khác vào nội dung học.
- Light theme, design tokens, responsive/accessibility hiện có.

## 4. Kiến trúc thông tin đề xuất

### Lớp 1 — Start / Dashboard
Một câu hỏi chính: “Bạn muốn xây gì?” với một số mục tiêu khởi đầu hữu ích (web app CRUD, dashboard, API service, authentication, upload/media, workflow/background jobs). Cho phép chọn “Tôi chưa biết, hãy dẫn tôi từ đầu”.

Mỗi lựa chọn dẫn tới một roadmap được đề xuất, không mở 52 bài cùng lúc. Dashboard tiếp tục hiển thị project đang học, milestone hiện tại, tiến độ, bước tiếp theo và các checkpoint gần nhất.

### Lớp 2 — Guided Project
Mỗi project roadmap được chia thành milestone tuần tự. Mỗi milestone gồm:
1. Kết quả cụ thể cần tạo.
2. Vì sao bước này tồn tại.
3. Kiến thức tối thiểu cần biết (chỉ mở các bài liên quan).
4. Hướng dẫn thực hành theo bước nhỏ.
5. Checklist thay đổi/đầu ra.
6. Cách chạy, test hoặc quan sát để xác minh.
7. Lỗi thường gặp và cách xử lý.
8. Điều kiện hoàn thành và bước tiếp theo.

Người học có thể mở bài học liên quan ngay từ milestone, rồi quay lại đúng vị trí project.

### Lớp 3 — Learn / Knowledge
Giữ 52 bài nhưng tổ chức theo chủ đề, prerequisite và độ sâu. Mặc định chỉ hiện phần thiết yếu cho mục tiêu đang làm; cho phép mở rộng phần nâng cao. Các bài cần có liên kết “Dùng kiến thức này ở bước project nào?”.

### Lớp 4 — Reference
React Guide, Stack, Libraries, Workflows nằm dưới một khu “Tra cứu & phòng thử”. Chúng là tài liệu tham khảo theo nhu cầu, không phải danh sách việc cần học tuần tự.

## 5. Lộ trình kiến thức cấp cao

1. Bản chất web, HTML/CSS, JavaScript, TypeScript và Git.
2. Cấu trúc app, routing, component, props và layout.
3. State, form, validation, UI states và accessibility.
4. HTTP, API contract, loading/error/retry và data fetching.
5. Backend module/controller/service, validation và persistence boundary.
6. Database/schema/migration (khi project chọn dùng database).
7. Authentication, session, authorization và security.
8. Testing, debugging, observability và reliability.
9. Architecture, deployment và vận hành.

Không ép người học đi hết các bước trên trước khi bắt đầu. Roadmap cần chọn subset phù hợp mục tiêu; phần nâng cao chỉ xuất hiện khi có lý do.

## 6. Nguyên tắc UI/UX triển khai

- Một primary action rõ ràng trên Home; không trình bày toàn bộ catalog ngay phần đầu.
- Progressive disclosure: mặc định hiển thị điều cần làm ngay, phần giải thích/advanced có thể mở.
- Phân biệt rõ “Học để bắt đầu”, “Cần khi tới bước này”, “Tra cứu thêm”.
- Dùng ngôn ngữ kết quả trước thuật ngữ: “Lưu dữ liệu để không mất khi tải lại” trước “Persistence”.
- Mỗi màn hình chỉ có một next action chính.
- Giữ điều hướng phụ gọn; catalog đầy đủ vẫn truy cập được qua trang Knowledge Map.
- Có progress/checkpoint bền vững, có khả năng resume. Chỉ tuyên bố lưu tiến độ khi đã có cơ chế persistence rõ ràng; không giả lập lưu server.
- Responsive và keyboard accessible; dùng token từ `globals.css`, không dùng pure white.
- Không thêm UI kit/service/cloud dependency nếu không cần thiết.

## 7. Mô hình dữ liệu/định nghĩa nội dung cần bổ sung

- `LearningGoal`: mục tiêu người học chọn.
- `ProjectPath`: roadmap phù hợp goal, có thứ tự milestone.
- `Milestone`: đầu ra, lý do, checklist, điều kiện hoàn thành, lesson links.
- `ProjectStep`: hành động nhỏ, hướng dẫn, verify steps, common pitfalls.
- Lesson metadata: level, prerequisites, outcomes, estimated effort, required/optional, related goals/milestones.
- Progress: trạng thái theo project/milestone/step/lesson; cần chọn persistence strategy và xử lý reset/resume rõ ràng.

Ưu tiên mô hình nội dung tĩnh có type-safe schema trước; tiến độ có thể bắt đầu local nếu UX ghi rõ giới hạn và có thiết kế nâng cấp, không giả vờ đồng bộ account.

## 8. Phạm vi triển khai theo thứ tự

1. Audit này và kiến trúc thông tin (hoàn tất).
2. Learning map + metadata prerequisite/level/outcomes/project links.
3. Dashboard/Home mới, giảm độ nổi bật của catalog.
4. Chuẩn hóa lesson page theo mục tiêu → giải thích → demo → thực hành → verify → next.
5. Guided Project với một project mẫu xuyên suốt (đề xuất “thư viện sách cá nhân”) để chứng minh flow.
6. Tiến độ/resume và liên kết hai chiều giữa project step và lesson.
7. Biên tập nội dung, kiểm thử trải nghiệm mới và regression toàn bộ route.

## 9. Rủi ro và điều chưa được phép giả định

- Không tuyên bố Moka tự động sinh được project production hoàn chỉnh nếu hiện chỉ có nội dung hướng dẫn.
- Không coi simulator in-memory là chứng minh durability, concurrency hoặc cloud semantics.
- Không bắt đầu bằng việc viết lại cả 52 bài; trước tiên cần taxonomy và metadata để tái sử dụng nội dung hiện có.
- Không thêm database/auth cho progress trước khi chốt yêu cầu; phải phân biệt local progress và synced progress.
- Không phá sample cafe, auth boundary, API demo hoặc các reference routes.
- Không đổi palette hoặc vi phạm accessibility để tạo cảm giác “smart”.

## 10. Kiểm chứng bước audit

- Đã đọc home, root layout, sidebar, curriculum, lesson page/layout, lesson catalog và frontend docs.
- Đã liệt kê public page routes: home, learn lesson/examples, libraries, React Guide, sample pages, stack, workflows.
- `git status --short` sạch tại thời điểm audit.
- Đã xác nhận các lệnh lint/build/content/simulator check hiện có; chưa chạy lại vì bước này chỉ audit và chưa sửa runtime.

# Từ điển thuật ngữ và cấu trúc Agent của Moka

> **Trạng thái: APPROVED (ĐÃ CHỐT)**

Tài liệu này là quy ước chung cho Agent khi làm việc trong Moka. Mục tiêu là mọi Agent dùng cùng thuật ngữ, cùng cách hiểu về công việc và cùng một entrypoint hướng dẫn.

## 1. Nguyên tắc hợp nhất

- Entrypoint chung là [`agent/README.md`](README.md). Đây là nơi mô tả cấu trúc Agent và cách phối hợp trong dự án.
- Root `AGENTS.md` và `CLAUDE.md` đều chỉ có một dòng: `Read agent/README.md before working in this repository.`
- Hai tệp trên là điểm vào theo tên mà công cụ có thể tìm kiếm; chúng cùng dẫn tới một nguồn hướng dẫn và không chứa các bộ quy tắc riêng.
- Nội dung dự án được viết theo thuật ngữ Moka. Nếu một công cụ dùng tên khác, Agent có thể ghi tên đó trong ngoặc để đối chiếu, nhưng dùng thuật ngữ Moka trong tài liệu của dự án.
- Chỉ tạo thư mục hoặc hồ sơ khi có nội dung thực tế cần quản lý.

## 2. Thuật ngữ về Agent

| Thuật ngữ | Nghĩa dùng trong Moka |
|---|---|
| **AI Agent** | Hệ thống AI nhận mục tiêu, sử dụng context và tool, rồi thực hiện các bước để tạo kết quả. |
| **Agent Harness** | Phần hệ thống bao quanh mô hình: cung cấp hướng dẫn, context, tool, quyền, vòng lặp chạy và khả năng quan sát kết quả. |
| **Agent Runtime** | Môi trường hoặc tiến trình nơi Agent thực thi. Runtime thường là một phần của Harness. |
| **Session** | Phiên làm việc liên tục giữa người dùng và Agent. Một công việc có thể đi qua nhiều Session; nội dung chat không tự động là hồ sơ chính thức của dự án. |
| **Run** | Một lần Agent thực hiện một yêu cầu hoặc một lượt công việc trong Runtime. Một Run có thể gồm nhiều Step và Tool Call. |
| **Turn** | Một lượt trao đổi của người dùng và Agent trong Session. Cách chia Turn cụ thể có thể khác theo công cụ. |
| **Step** | Một bước xử lý trong Run, chẳng hạn đọc context, suy luận, gọi tool hoặc đánh giá kết quả. |
| **Tool Call / Action** | Một lần Agent yêu cầu thực hiện thao tác cụ thể bằng tool, ví dụ đọc tệp hoặc chạy lệnh. |
| **Context** | Thông tin Agent có thể dùng tại thời điểm làm việc: yêu cầu, chỉ dẫn, tệp, kết quả tool và phần hội thoại liên quan. |
| **Context Window** | Lượng thông tin mô hình có thể xử lý trong một lần. Đây không phải nơi lưu trữ lâu dài của dự án. |
| **Memory** | Thông tin được lưu hoặc truy xuất giữa nhiều lần làm việc. Tài liệu trong repository là tri thức được lưu tường minh, không mặc nhiên là Memory nội bộ của Agent. |
| **Compaction / Summarization** | Tóm tắt hoặc rút gọn lịch sử làm việc để tiếp tục khi context dài; cần giữ lại quyết định, trạng thái và việc kế tiếp có ích. |
| **Instruction** | Chỉ dẫn Agent cần làm hoặc cách Agent cần hành xử. |
| **Rule** | Chỉ dẫn có phạm vi và điều kiện áp dụng cụ thể. Rule viết bằng văn bản không tự nó cưỡng chế hành vi. |
| **Guardrail** | Kiểm tra hoặc ràng buộc giúp phát hiện/chặn đầu vào, đầu ra hay hành động không đạt yêu cầu. Guardrail có thể dựa trên chỉ dẫn hoặc được thực thi bằng kỹ thuật. |
| **Permission** | Quyền cho phép hoặc giới hạn Agent thực hiện hành động, truy cập công cụ hay dữ liệu. |
| **Approval** | Sự chấp thuận của người có thẩm quyền trước khi tiếp tục một quyết định hoặc hành động. Approval khác với Permission của Runtime. |
| **Sandbox** | Môi trường giới hạn quyền truy cập hoặc tác động của lệnh và tệp mà Agent thực thi. |
| **Skill** | Hướng dẫn đóng gói cho một quy trình có thể tái sử dụng; Skill không phải một Agent riêng. |
| **Subagent** | Agent được giao một phạm vi công việc riêng, thường để nghiên cứu, review hoặc xử lý song song. Kết quả có thể được trả lại cho Agent điều phối. |
| **Tool** | Khả năng thực hiện một thao tác mà Agent có thể gọi. Tool có thể được tích hợp sẵn hoặc kết nối từ hệ thống khác. |
| **MCP** | Giao thức kết nối ứng dụng AI với tool và nguồn dữ liệu thông qua MCP Server. MCP chuẩn hóa giao tiếp, không đảm bảo chất lượng của từng tool. |
| **Hook** | Hành động tự kích hoạt khi một sự kiện đã cấu hình xảy ra trong vòng đời Agent hoặc Tool. |
| **Orchestration** | Việc sắp xếp Agent, Tool và các bước để hoàn thành một mục tiêu. Có thể do người dùng, Agent điều phối hoặc hệ thống thực hiện. |
| **Trace** | Bản ghi các bước, tool call và kết quả của một Run để có thể theo dõi hoặc tìm nguyên nhân lỗi. |
| **Evaluation (Eval)** | Cách đánh giá đầu ra hoặc hành vi của Agent theo tiêu chí đã xác định. |

### Quan hệ giữa các khái niệm thực thi

```text
Session
└── Turn
    └── Run
        └── Step
            └── Tool Call / Action (nếu cần)
```

Đây là mô hình khái niệm để trao đổi trong Moka. Ranh giới kỹ thuật chính xác giữa Turn, Run và Step có thể khác nhau theo từng sản phẩm.

## 3. Thuật ngữ về công việc và phát triển phần mềm

| Thuật ngữ | Nghĩa dùng trong Moka |
|---|---|
| **Project** | Sản phẩm hoặc nỗ lực phát triển tổng thể. Moka là một Project. |
| **Specification (Spec)** | Mô tả nhu cầu, phạm vi, quy tắc và tiêu chí cần đạt trước hoặc trong khi lập kế hoạch. Spec có thể nằm trong tài liệu sản phẩm hoặc trong hồ sơ Task tùy quy mô. |
| **Task** | Đơn vị công việc có mục tiêu, phạm vi và kết quả có thể kiểm tra. Đây là đơn vị quản lý công việc chính của Moka. |
| **Subtask** | Phần việc nhỏ cần theo dõi độc lập bên trong một Task. Nếu chỉ là các bước thực hiện, dùng checklist trong Task thay vì tạo Subtask riêng. |
| **Workflow** | Chuỗi bước có thể lặp lại để hoàn thành một loại công việc. |
| **Plan** | Định hướng một mục tiêu hoặc kết quả lớn hơn, chia thành các Task có thể thực hiện và kiểm tra độc lập. Plan liên kết tới hồ sơ Task; trạng thái của từng Task được theo dõi tại danh sách Task. |
| **Execution Plan** | Các bước và phương án triển khai cho một Task cụ thể. Chỉ cần ghi phần này trong Task khi công việc đủ phức tạp; không phải một Plan cấp dự án khác. |
| **Execution** | Quá trình thực hiện Task theo Plan; cần ghi nhận sai khác đáng kể và lý do. |
| **Progress / State** | Trạng thái thực tế: việc đã làm, việc đang làm, việc còn lại và trở ngại. `agent/tasks/README.md` là bảng trạng thái tổng hợp; hồ sơ Task giữ tiến độ, ghi chú và bằng chứng chi tiết. |
| **Artifact** | Đầu ra được tạo ra hoặc duy trì để review hay dùng tiếp, ví dụ quyết định kỹ thuật, sơ đồ hoặc kết quả kiểm thử. Không phải tệp nào trong repository cũng là Artifact. |
| **Review** | Xem xét Task, kế hoạch, thay đổi hoặc kết quả dựa trên tiêu chí. Cần nêu người hoặc Agent thực hiện và phát hiện quan trọng. |
| **Verification** | Kiểm tra bằng chứng để xác nhận kết quả đáp ứng tiêu chí đã nêu, ví dụ test hoặc build. |
| **Validation** | Kiểm tra giải pháp có đáp ứng nhu cầu thực tế của người dùng/nghiệp vụ hay không. |
| **Handoff** | Bàn giao trạng thái, quyết định, bằng chứng và bước kế tiếp cho người, Agent hoặc Session khác. Trong một số Runtime, từ này còn chỉ việc chuyển quyền điều khiển giữa các Agent; khi dùng nghĩa đó cần ghi rõ. |
| **Checkpoint** | Mốc có thể đối chiếu hoặc khôi phục, chẳng hạn một commit hoặc trạng thái đã lưu. |
| **Decision Record** | Hồ sơ quyết định quan trọng, gồm bối cảnh, lựa chọn, quyết định và hệ quả. ADR là một dạng Decision Record cho kiến trúc. |
| **Source of Truth** | Nơi chính thức cần đọc và cập nhật cho một loại thông tin. Mỗi thông tin chỉ có một nguồn chính. |
| **Human-in-the-loop (HITL)** | Cách làm có người tham gia định hướng, review hoặc approval ở các điểm cần thiết. |

## 4. Các phân biệt cần giữ

- **Skill / Subagent / Tool / Hook:** Skill hướng dẫn quy trình; Subagent nhận việc; Tool thực hiện thao tác khi được gọi; Hook tự chạy theo sự kiện đã cấu hình.
- **Instruction / Rule / Permission / Guardrail:** Instruction và Rule định hướng hành vi; Permission giới hạn quyền thực thi; Guardrail kiểm tra hoặc chặn điều kiện không đạt. Nội dung Markdown không thay thế cơ chế bảo vệ kỹ thuật.
- **Plan / Task:** Plan xác định mục tiêu và tập hợp các Task cần hoàn thành; Task là đơn vị thực thi có kết quả và trạng thái riêng.
- **Plan / Execution Plan / Progress:** Plan cấp mục tiêu tổ chức các Task; Execution Plan mô tả cách làm một Task; Progress ghi việc đã thực hiện và bằng chứng thực tế.
- **Review / Approval / Verification / Validation:** Review là xem xét; Approval là chấp thuận; Verification kiểm tra theo tiêu chí; Validation kiểm tra sự phù hợp với nhu cầu.
- **Tài liệu đầu vào / Artifact:** Tài liệu có sẵn như yêu cầu sản phẩm là đầu vào. Đầu ra Agent tạo ra trong quá trình xử lý có thể là Artifact.
- **Handoff công việc / Handoff Runtime:** Bàn giao hồ sơ để người khác tiếp tục khác với chuyển quyền điều khiển giữa Agent trong một hệ thống chạy.

## 5. Monorepo và Git

Moka là một monorepo: một Git repository ở thư mục gốc chứa nhiều app độc lập. Hiện tại monorepo có `apps/web` và `apps/api`.

- Git repository chỉ nằm ở root `moka/`.
- `apps/web` và `apps/api` không có Git repository riêng.
- Hai app có `package.json` và dependency riêng, nhưng dùng chung `pnpm-workspace.yaml`, `pnpm-lock.yaml`, script root và lịch sử Git.
- Thay đổi frontend, backend và tài liệu có thể nằm trong cùng một branch/commit khi chúng thuộc cùng một Task.
- Chỉ tạo thư mục `packages/` khi xuất hiện code dùng chung thực tế giữa frontend và backend.

## 6. Cấu trúc thư mục cuối cùng

```text
moka/
├── AGENTS.md                     # Một dòng dẫn tới agent/README.md
├── CLAUDE.md                     # Cùng một dòng dẫn tới agent/README.md
├── README.md                     # Giới thiệu repository và cách khởi động tổng quát
├── package.json                  # Script và cấu hình package ở root (khi workspace được khởi tạo)
├── pnpm-workspace.yaml           # Khai báo workspace pnpm (khi workspace được khởi tạo)
├── pnpm-lock.yaml                # Lockfile chung (khi workspace được khởi tạo)
│
├── apps/
│   ├── web/                      # Ứng dụng frontend Next.js
│   └── api/                      # Ứng dụng backend NestJS
│
├── docs/
│   └── PROJECT_OVERVIEW.md       # Mục tiêu, nghiệp vụ và định hướng sản phẩm
│
├── agent/
│   ├── README.md                 # Entrypoint chung: cấu trúc và cách Agent phối hợp
│   ├── keywords-decided.md       # Quy ước đã chốt về thuật ngữ và cấu trúc
│   ├── plans/
│   │   ├── README.md             # Danh sách Plan và mục tiêu của từng Plan
│   │   └── 001-project-foundation.md # Plan cấp mục tiêu, liên kết các Task bên dưới
│   ├── tasks/
│   │   ├── README.md             # Danh sách Task và trạng thái
│   │   ├── 001-project-setup.md  # Hồ sơ chi tiết Task, liên kết về Plan
│   │   └── ...                   # Các Task độc lập được Plan tham chiếu
│   └── artifacts/
│       ├── README.md             # Quy tắc lưu Artifact
│       └── 001-setup-decisions.md # Artifact gắn với Task tương ứng
│
└── .agents/
    └── skills/                   # Chỉ tạo khi Moka có Skill dùng chung thực tế
        └── <skill-name>/
            └── SKILL.md
```

`apps/web`, `apps/api` và các tệp cấu hình pnpm được tạo trong Task khởi tạo workspace. `.agents/skills/` chỉ xuất hiện khi có Skill cần lưu; không tạo thư mục rỗng trước.

### Vai trò và cách tổ chức

- **`AGENTS.md` và `CLAUDE.md`:** hai điểm vào theo tên tệp mà công cụ có thể nhận biết; cùng dẫn đến `agent/README.md`.
- **`agent/README.md`:** entrypoint vận hành. Khi quy tắc phối hợp hoặc cấu trúc Agent thay đổi, cập nhật tại đây.
- **`agent/keywords-decided.md`:** từ điển và cấu trúc đã chốt để Agent tra cứu.
- **`agent/plans/`:** lưu các Plan cấp mục tiêu. Mỗi Plan nêu kết quả cần đạt, phạm vi, thứ tự/phụ thuộc và liên kết tới các Task cần hoàn thành.
- **`agent/tasks/`:** lưu hồ sơ Task độc lập với Plan. Một Task có mục tiêu, phạm vi, tiêu chí hoàn thành và trạng thái riêng; Task có thể được tham chiếu từ một Plan.
- **Quan hệ Plan–Task:** Plan là phần cha về mục tiêu và điều phối; Task là phần việc có thể thực hiện riêng. Plan giữ liên kết và thứ tự, còn danh sách Task giữ trạng thái chính thức để không phải cập nhật cùng trạng thái ở nhiều nơi.
- **Execution Plan:** nếu một Task phức tạp cần các bước triển khai chi tiết, ghi checklist/Execution Plan trong hồ sơ Task. Không tạo thêm hồ sơ Plan cấp dự án cho phần này.
- **Task file:** lưu mục tiêu, phạm vi, tiêu chí, ghi chú thực hiện và bằng chứng cần thiết. Không bắt buộc tạo `PROGRESS.md` và `REVIEW.md` riêng cho từng Task.
- **`agent/artifacts/`:** lưu đầu ra có giá trị dùng lại hoặc cần version-control; mỗi Artifact ghi rõ Task liên quan. Không sao chép mọi log, diff hay kết quả tạm vào đây.
- **`docs/`:** lưu kiến thức sản phẩm và kỹ thuật có giá trị vượt ra ngoài một lần chạy Agent hoặc một Task.
- **`.agents/skills/`:** lưu Skill theo cấu trúc `<skill-name>/SKILL.md` khi có nhu cầu thật.
- **Không tạo `STATE.md` ở root `agent/`:** trạng thái từng việc nằm trong Task tương ứng; danh sách Task tổng hợp nằm trong `agent/tasks/README.md`.

## 7. Quan hệ Plan và Task

```text
Plan: Project Foundation
├── Task 001: Khởi tạo workspace
├── Task 002: Tìm hiểu cấu trúc frontend
└── Task 003: Tìm hiểu cấu trúc backend

agent/plans/                     agent/tasks/
001-project-foundation.md ─────► 001-project-setup.md
                              ├► 002-frontend-structure.md
                              └► 003-backend-structure.md
```

Plan không sao chép nội dung chi tiết hoặc trạng thái của Task; Plan liên kết tới Task và thể hiện quan hệ/phụ thuộc giữa chúng. `agent/tasks/README.md` là bảng tổng hợp trạng thái Task. Khi một Task có nhiều bước triển khai nội bộ, các bước là checklist trong Task.

## 8. Vòng đời Task

```text
Yêu cầu
  → Làm rõ phạm vi và tiêu chí hoàn thành
  → Gắn Task vào Plan phù hợp (hoặc tạo Task độc lập nếu không thuộc Plan lớn)
  → Ghi tiêu chí và Execution Plan trong Task khi cần
  → Thực hiện từng bước
  → Kiểm chứng bằng chứng
  → Review và Validation khi phù hợp
  → Cập nhật trạng thái Task và bàn giao
```

Task trong Moka phục vụ cả việc xây dựng phần mềm và việc học. Agent cần giải thích thay đổi, ghi lại cách kiểm tra và giúp người học hiểu kết quả trước khi chuyển sang Task tiếp theo.

## 9. Nguồn thông tin chính

| Loại thông tin | Nguồn chính |
|---|---|
| Hướng dẫn phối hợp với Agent | `agent/README.md` |
| Thuật ngữ và cấu trúc đã chốt | `agent/keywords-decided.md` |
| Mục tiêu và nghiệp vụ sản phẩm | `docs/PROJECT_OVERVIEW.md` |
| Mục tiêu Plan và liên kết tới Task | Hồ sơ Plan trong `agent/plans/` |
| Danh sách và trạng thái Task | `agent/tasks/README.md` |
| Chi tiết phạm vi và tiêu chí Task | Hồ sơ Task trong `agent/tasks/` |
| Quyết định hoặc đầu ra dùng lại | Artifact tương ứng trong `agent/artifacts/` |

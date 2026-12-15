# Từ điển thuật ngữ AI Agent và cấu trúc đề xuất cho Moka

> **Trạng thái: DRAFT (BẢN NHÁP) — ĐANG THẢO LUẬN, CHƯA CHỐT.**
>
> Tài liệu này là bản đề xuất từ điển thuật ngữ và cấu trúc làm việc cho Moka. Các Agent khác (Claude Code, Codex, Gemini/Antigravity...) được mời phản biện độc lập. Chỉ khi chủ dự án xác nhận **APPROVED (ĐÃ CHỐT)** thì các thuật ngữ và quy ước trong tài liệu mới trở thành chuẩn dùng chung. Trong thời gian còn Draft/Đang thảo luận, không xem đề xuất là quy định bắt buộc và không tự ý tổ chức lại repository hoặc tạo các thư mục đề xuất.

## 1. Mục đích và nguyên tắc sử dụng thuật ngữ

Moka dự kiến sử dụng luân phiên hoặc đồng thời nhiều coding agent khác nhau, ví dụ Claude Code, OpenAI Codex và Gemini/Google Antigravity. Mục tiêu của `keywords.md` không chỉ là giải thích thuật ngữ, mà còn là **hợp nhất ngôn ngữ làm việc của tất cả Agent trong cùng một dự án**.

Khi một thuật ngữ đã được chủ dự án chốt trong tài liệu này, mọi Agent tham gia Moka đều phải dùng thống nhất thuật ngữ đó khi lập kế hoạch, trao đổi, tạo tài liệu, cập nhật trạng thái và bàn giao công việc. Không Agent nào được tự ý đổi tên, tạo cách gọi riêng hoặc dùng một thuật ngữ khác thay thế chỉ vì công cụ đó quen dùng cách gọi khác. Nếu Claude, Codex hay Gemini có tên gọi hoặc cách triển khai riêng, Agent cần ghi nhận đó là **tên gọi riêng của sản phẩm/alias**, giải thích quan hệ với thuật ngữ chuẩn của Moka, nhưng vẫn dùng thuật ngữ chuẩn khi làm việc trong phạm vi dự án.

Ví dụ: nếu Moka chốt dùng `Task` làm đơn vị công việc chuẩn, Agent không tự đổi sang `Issue` hoặc một tên khác trong tài liệu của Moka. Nếu một công cụ dùng từ `Issue` cho đối tượng tương đương, cần ghi chú ánh xạ `Issue` của công cụ → `Task` theo quy ước Moka.

### 1.1. Trạng thái của tài liệu và thuật ngữ

Sử dụng thống nhất các trạng thái sau:

| Trạng thái | Ý nghĩa | Cách áp dụng |
|---|---|---|
| **DRAFT (BẢN NHÁP)** | Mới được đề xuất, chưa có đủ thảo luận/phản biện. | Chỉ là nội dung tham khảo; Agent được quyền đề xuất sửa và không được coi là quy định đã chốt. |
| **DISCUSSING (ĐANG THẢO LUẬN)** | Đang được người dùng và các Agent xem xét, phản biện hoặc chỉnh sửa. | Có thể đưa ra ý kiến và đề xuất thay thế; chưa được tự áp dụng như chuẩn bắt buộc. |
| **APPROVED (ĐÃ CHỐT)** | Chủ dự án đã xác nhận quyết định. | Trở thành quy ước chính thức; tất cả Agent làm việc trong Moka phải tuân thủ. Muốn thay đổi phải đề xuất và chờ xác nhận lại. |

Trạng thái hiện tại của tài liệu: **DRAFT / DISCUSSING — đang chờ các Agent phản biện và chủ dự án quyết định**. Trạng thái của từng thuật ngữ hoặc đề xuất cụ thể có thể được ghi riêng nếu cần; không mặc định toàn bộ nội dung trong tài liệu đều đã chốt.

### 1.2. Quyết định đã chốt: một entrypoint chung cho mọi Agent

Mục tiêu hợp nhất là để các Agent khác nhau cùng đọc một nguồn hướng dẫn và cấu trúc dự án, bất kể chúng tự động tìm `AGENTS.md`, `CLAUDE.md` hay một tệp chỉ dẫn riêng khác.

- `AGENTS.md` và `CLAUDE.md` ở root đều là tệp đầu mối mỏng.
- Mỗi tệp chỉ cần một dòng hướng dẫn Agent đọc entrypoint chung: [`agent/README.md`](README.md).
- Nội dung về cấu trúc repository và cách làm việc của Agent được duy trì tại entrypoint chung, không nhân đôi trong các tệp nhà cung cấp.
- Tên tệp đầu mối khác nhau chỉ là điểm tương thích với từng công cụ; chúng không tạo ra hai bộ quy tắc hay hai nguồn sự thật.

Quyết định này chốt nguyên tắc hợp nhất và đích entrypoint. Cách diễn đạt chính xác trong từng tệp cần giữ ngắn, rõ và không phụ thuộc khả năng tự động phát hiện của mọi Agent.

Cần phân biệt:

- Có những thuật ngữ là khái niệm chung, được nhiều hệ thống sử dụng, ví dụ Agent, Context, Tool, Task.
- Có những thuật ngữ hoặc quy ước gắn với một sản phẩm cụ thể, ví dụ `CLAUDE.md`, `AGENTS.md` hoặc cách Antigravity trình bày Artifacts.
- Một số thuật ngữ quản lý dự án phần mềm, ví dụ Epic và Task, khá phổ biến nhưng cách phân cấp và vòng đời có thể khác nhau giữa các đội nhóm/công cụ.
- Cùng một tên gọi không có nghĩa là các sản phẩm triển khai giống hệt nhau. Khi phụ thuộc vào hành vi cụ thể của một sản phẩm, cần kiểm tra tài liệu chính thức của sản phẩm đó.

**Nguyên tắc:** Ưu tiên thuật ngữ đã được sử dụng rộng rãi; ghi rõ khi đó là cách triển khai riêng của một sản phẩm; không tự tạo nhãn mới chỉ để làm quy trình của Moka có vẻ đặc biệt.

## 2. Các khái niệm trong hệ thống AI Agent

| Thuật ngữ | Ý nghĩa | Ghi chú / phân biệt |
|---|---|---|
| **AI Agent** | Hệ thống AI có thể tiếp nhận mục tiêu, sử dụng công cụ và thực hiện hành động để hoàn thành công việc. | Một mô hình chỉ trả lời câu hỏi chưa chắc đã hoạt động như một Agent. |
| **Agent Harness** | Hệ thống bao quanh mô hình, cung cấp context, công cụ, quyền hạn, vòng lặp thực thi và cơ chế quan sát/kiểm chứng hành động. | Thuật ngữ hữu ích để nói về hệ thống vận hành Agent; không phải một tính năng được mọi nhà cung cấp triển khai giống nhau. |
| **Agent Runtime** | Môi trường hoặc tiến trình nơi Agent chạy và tương tác với công cụ. | Thường là một phần của Harness. |
| **Session** | Một phiên làm việc có giới hạn với Agent. | Một Task có thể kéo dài qua nhiều Session. Lịch sử hội thoại không tự động trở thành trạng thái dự án lâu dài. |
| **Context** | Thông tin Agent có thể sử dụng để đưa ra quyết định ở thời điểm hiện tại: chỉ dẫn, yêu cầu, tệp, kết quả công cụ, hội thoại... | Không nên giả định Agent đã đọc hoặc biết toàn bộ repository. |
| **Context Window** | Lượng thông tin mô hình có thể xử lý trong một lần làm việc. | Khác với Memory hoặc tài liệu dự án được lưu lâu dài. |
| **Memory** | Thông tin được lưu giữ hoặc truy xuất qua nhiều lần tương tác để hỗ trợ công việc sau này. | Cách triển khai khác nhau tùy sản phẩm. Tài liệu trong repository là tri thức dự án được lưu tường minh, không nhất thiết là Memory nội bộ của Agent. |
| **Instruction** | Chỉ dẫn về cách Agent cần hành xử hoặc thực hiện công việc. | Có thể là chỉ dẫn cho một lần yêu cầu hoặc chỉ dẫn lâu dài trong dự án. |
| **Project Guidance** | Các chỉ dẫn và quy ước lâu dài áp dụng cho công việc trong repository. | Codex sử dụng `AGENTS.md`; Claude Code thường sử dụng `CLAUDE.md`; Antigravity hỗ trợ Rules và các tệp chỉ dẫn của dự án. |
| **Rule** | Quy tắc hoặc ràng buộc cần áp dụng trong một phạm vi xác định. | Tùy sản phẩm, Rule có thể luôn được áp dụng hoặc chỉ áp dụng cho một số đường dẫn. Một câu trong Markdown không mặc nhiên là cơ chế cưỡng chế kỹ thuật. |
| **Skill** | Gói hướng dẫn/quy trình có thể tái sử dụng và được Agent nạp khi phù hợp. | Quy ước Agent Skills sử dụng thư mục chứa `SKILL.md`, có thể kèm tài liệu tham khảo, script và tài nguyên. |
| **Subagent** | Một Agent riêng được giao thực hiện một phần công việc có phạm vi cụ thể, thường có context riêng. | Phù hợp với nghiên cứu độc lập, review hoặc xử lý song song. Không đồng nghĩa với Skill. |
| **Tool** | Khả năng mà Agent có thể gọi để thực hiện một thao tác, ví dụ đọc tệp, chạy kiểm thử hoặc tìm kiếm. | Tool có thể được tích hợp sẵn hoặc được cung cấp qua hệ thống kết nối. |
| **MCP (Model Context Protocol)** | Giao thức mở để ứng dụng AI kết nối với công cụ và dữ liệu bên ngoài thông qua MCP Server. | MCP chuẩn hóa cách kết nối, không đảm bảo ngữ nghĩa hay chất lượng của mọi công cụ được kết nối. |
| **Hook** | Cơ chế kích hoạt hành động khi một sự kiện xác định xảy ra trong vòng đời Agent hoặc Tool. | Có thể dùng cho tự động hóa và kiểm soát có tính xác định khi sản phẩm hỗ trợ. |
| **Orchestration** | Điều phối nhiều Agent, Tool và bước công việc để hoàn thành một mục tiêu lớn hơn. | Có thể do con người, Agent chính hoặc hệ thống bên ngoài thực hiện. |
| **Permission / Approval** | Cơ chế xác định Agent được phép tự thực hiện hành động nào và hành động nào cần con người cho phép. | Cần phân biệt quyền thực thi với việc con người duyệt một kế hoạch hoặc sản phẩm đầu ra. |
| **Sandbox** | Môi trường thực thi cô lập hoặc giới hạn quyền truy cập của Agent đối với lệnh và tệp. | Không giống Approval: Sandbox giới hạn khả năng; Approval là bước cho phép một hành động. |

## 3. Các khái niệm quản lý và phát triển phần mềm

| Thuật ngữ | Ý nghĩa | Ghi chú / phân biệt |
|---|---|---|
| **Project** | Toàn bộ sản phẩm hoặc nỗ lực phát triển phần mềm. | Moka là một Project. |
| **Epic** | Nhóm công việc lớn có liên quan, cùng đóng góp vào một năng lực hoặc mục tiêu sản phẩm. | Phổ biến trong Agile/quản lý công việc; không phải thành phần bắt buộc của AI Agent. |
| **Task / Issue** | Đơn vị công việc có mục tiêu rõ ràng và kết quả có thể kiểm tra. | Các công cụ có thể định nghĩa hai từ này khác nhau. Moka có thể dùng Task làm đơn vị công việc và liên kết Task với Epic. |
| **Subtask** | Công việc nhỏ hơn được phân rã từ một Task. | Chỉ nên thêm cấp này khi thực sự cần theo dõi riêng. Nếu không, checklist trong Plan có thể đã đủ. |
| **Milestone** | Mốc quan trọng trong dự án, thường thể hiện việc hoàn thành một nhóm công việc hoặc đạt một mục tiêu. | Không mặc nhiên đồng nghĩa với Epic hay Task. |
| **Workflow** | Chuỗi hoạt động, quyết định và bàn giao có thể lặp lại để hoàn thành một loại công việc. | Ví dụ: hiểu yêu cầu → lập kế hoạch → triển khai → kiểm chứng → báo cáo. Một sản phẩm cũng có thể dùng từ Workflow để chỉ tính năng thực thi riêng. |
| **Plan** | Phương án và các bước dự kiến để hoàn thành công việc. | Có kế hoạch không có nghĩa là công việc đã được thực hiện. |
| **Execution** | Quá trình thực hiện kế hoạch đã được chọn hoặc phê duyệt. | Cần ghi nhận thay đổi thực tế và các điểm khác kế hoạch, không âm thầm sửa lịch sử kế hoạch ban đầu. |
| **Artifact** | Đầu ra cụ thể được tạo ra trong một giai đoạn công việc, để con người kiểm tra/duyệt hoặc để sử dụng ở bước tiếp theo. | Antigravity sử dụng thuật ngữ này rõ ràng cho các đầu ra như kế hoạch triển khai, diff mã nguồn, sơ đồ và walkthrough. Sản phẩm khác có thể gọi hoặc trình bày các đầu ra tương tự theo cách khác. |
| **Human-in-the-loop (HITL)** | Quy trình có con người tham gia xem xét, định hướng hoặc cho phép một số quyết định/hành động của Agent. | Nên đặt điểm kiểm tra ở những quyết định quan trọng hoặc rủi ro, không nhất thiết sau mọi thao tác nhỏ. |
| **Review** | Việc xem xét kế hoạch, Artifact, thay đổi mã nguồn hoặc kết quả dựa trên các tiêu chí đã xác định. | Người review có thể là con người hoặc Agent khác; cần ghi rõ ai đã review. |
| **Approval** | Quyết định chấp thuận một đề xuất hoặc cho phép chuyển sang bước/hành động tiếp theo. | “Đã review” không tự động có nghĩa là “đã approve”. |
| **Verification** | Kiểm tra bằng chứng để xác nhận một kết quả kỳ vọng thực sự đúng. | Ví dụ: kiểm thử thành công, build thành công, API hoạt động đúng đặc tả. |
| **Validation** | Kiểm tra xem giải pháp được tạo ra có đáp ứng nhu cầu nghiệp vụ/người dùng hay không. | Verification hỏi “đã làm đúng theo yêu cầu chưa?”; Validation hỏi “đã làm đúng thứ cần làm chưa?”. |
| **Handoff** | Bàn giao context, trạng thái hiện tại, quyết định và hành động tiếp theo cho người khác, Agent khác hoặc Session khác. | Handoff cần ngắn gọn và đủ thông tin để người nhận tiếp tục. |
| **Checkpoint** | Một điểm có thể khôi phục hoặc đối chiếu trong quá trình làm việc, thường gắn với commit, trạng thái đã lưu hoặc mốc hoàn thành. | Không mặc nhiên đồng nghĩa với Git commit. |
| **Progress / State** | Trạng thái hiện tại của công việc: đã xong gì, đang làm gì, còn gì và đang bị chặn ở đâu. | Nên có một nguồn thông tin chính thức, tránh lặp cùng trạng thái ở nhiều tài liệu. |
| **Decision Record** | Tài liệu lưu lại một quyết định quan trọng, bối cảnh, các lựa chọn và hệ quả. | Architecture Decision Record (ADR) là định dạng phổ biến để ghi lại quyết định kiến trúc. |
| **Source of Truth** | Nơi lưu trữ được xem là nguồn thông tin chính thức cho một loại dữ liệu cụ thể. | Mỗi loại thông tin nên có một nơi chịu trách nhiệm chính rõ ràng. |

## 4. Những khái niệm dễ nhầm lẫn

### 4.1 Skill vs Subagent vs Tool vs Hook

- **Skill:** hướng dẫn một quy trình có thể tái sử dụng; bản thân Skill không phải một Agent riêng.
- **Subagent:** giao việc cho một Agent khác; không chỉ đơn thuần là một tài liệu hướng dẫn.
- **Tool:** thực hiện một thao tác cụ thể khi được gọi.
- **Hook:** tự kích hoạt khi một sự kiện trong vòng đời được cấu hình xảy ra.

Ví dụ: Skill review code hướng dẫn Agent chính cách kiểm tra diff; Agent chính có thể giao một số kiểm tra độc lập cho Subagent; các Agent sử dụng Tool để đọc tệp/chạy test; Hook có thể tự chạy formatter hoặc chặn một lệnh không được phép.

### 4.2 Instruction vs Rule vs Permission vs Hook

- **Instruction/Rule:** chỉ dẫn cho mô hình biết nên làm gì.
- **Permission policy:** kiểm soát hành động nào được phép hoặc cần xin quyền.
- **Hook:** có thể thực hiện kiểm tra có tính xác định tại các sự kiện được hỗ trợ.

Không nên coi một câu trong Markdown là ranh giới bảo mật. Các giới hạn quan trọng cần được thực thi bằng quyền Tool, Sandbox hoặc cơ chế kiểm soát kỹ thuật phù hợp.

### 4.3 Plan vs Artifact vs Progress

- **Plan:** mô tả công việc dự kiến sẽ làm.
- **Tài liệu Plan** cũng có thể là **Artifact** nếu Agent tạo ra và gửi con người xem xét/phê duyệt.
- **Progress/State:** ghi lại những gì thực tế đã xảy ra.
- **Implementation Report** hoặc **Test Report** có thể là Artifact.
- Mã nguồn và tài liệu đầu vào không tự động trở thành Artifact chỉ vì chúng là tệp.

### 4.4 Tài liệu đầu vào vs Artifact được tạo ra

Một tài liệu yêu cầu sản phẩm hoặc SRS đã có sẵn thường là **tài liệu đầu vào/tham chiếu** của Task, không phải Artifact do Task đó tạo ra.

Nếu Agent phân tích SRS và tạo ra tài liệu phân rã yêu cầu, tài liệu phân rã đó mới là Artifact được tạo ra trong quá trình làm việc.

## 5. Cấu trúc thư mục đề xuất cho Moka

**Đây mới là đề xuất, chưa được duyệt và chưa triển khai.**

Cấu trúc này tách biệt:
1. Tài liệu sản phẩm và yêu cầu.
2. Chỉ dẫn dành cho Agent.
3. Skills có thể tái sử dụng và tương thích nhiều Agent.
4. Theo dõi công việc (Epic và Task).
5. Artifact do Agent tạo ra và các quyết định kỹ thuật lâu dài.

```text
moka/
├── AGENTS.md                         # Một dòng: hướng Agent đọc agent/README.md
├── CLAUDE.md                         # Một dòng: hướng Agent đọc agent/README.md
├── README.md
│
├── docs/                             # Tài liệu sản phẩm và kỹ thuật do dự án quản lý
│   ├── product/
│   │   ├── overview.md
│   │   └── requirements/             # SRS, user story, business rule (tài liệu đầu vào/nền tảng)
│   ├── architecture/
│   │   ├── overview.md
│   │   └── decisions/                # ADR: các quyết định kiến trúc lâu dài
│   └── engineering/
│       └── conventions.md
│
├── agent/                            # Theo dõi công việc và hồ sơ phối hợp với Agent
│   ├── README.md                     # Điểm bắt đầu và hướng dẫn làm việc trong thư mục
│   ├── keywords.md                   # Từ điển thuật ngữ chung; chính tài liệu này
│   ├── STATE.md                      # Trạng thái hiện tại của dự án/task (nếu thực sự cần)
│   ├── epics/
│   │   ├── EPIC-001-project-foundation/
│   │   │   ├── EPIC.md
│   │   │   └── tasks/
│   │   │       ├── TASK-001/
│   │   │       │   ├── TASK.md       # Mục tiêu, phạm vi, tài liệu tham chiếu, tiêu chí nghiệm thu
│   │   │       │   ├── PLAN.md       # Kế hoạch thực hiện dự kiến
│   │   │       │   ├── PROGRESS.md   # Tiến độ thực tế, bằng chứng, vướng mắc, sai khác
│   │   │       │   ├── REVIEW.md     # Nhận xét review và kết quả phê duyệt
│   │   │       │   └── artifacts/    # Đầu ra được tạo ra để review/sử dụng ở bước tiếp theo
│   │   │       └── TASK-002/
│   │   └── EPIC-002-menu-management/
│   │       ├── EPIC.md
│   │       └── tasks/
│   └── templates/                    # Mẫu Epic/Task/ADR, chỉ tạo khi thực sự cần
│
├── .agents/
│   └── skills/                       # Quy ước Agent Skills: <tên-skill>/SKILL.md
│       └── example-skill/
│           └── SKILL.md
│
├── .claude/                          # Cấu hình riêng Claude Code, chỉ thêm khi cần
│   ├── rules/
│   └── agents/
│
└── apps/
    ├── web/
    └── api/
```

### 5.1. Vai trò của từng vị trí

| Vị trí | Trách nhiệm | Lý do đề xuất |
|---|---|---|
| `AGENTS.md` ở root | Tệp đầu mối một dòng, dẫn Agent tới `agent/README.md` | Là điểm vào cho công cụ nhận diện `AGENTS.md`; không chứa bản sao của quy tắc dự án. |
| `CLAUDE.md` ở root | Tệp đầu mối một dòng, dẫn Agent tới `agent/README.md` | Là điểm vào cho công cụ nhận diện `CLAUDE.md`; cùng trỏ tới nguồn hướng dẫn chung. |
| `docs/` | Yêu cầu sản phẩm và tài liệu kỹ thuật | Đây là tri thức/tham chiếu của dự án, không phải lịch sử thực thi của Agent. |
| `agent/epics/` | Phân rã công việc và hồ sơ Task | Thể hiện rõ phân cấp quản lý công việc mà không tự tạo thêm cấp mới. |
| `PLAN.md` trong Task | Phương án triển khai dự kiến | Cho phép con người xem xét cách làm trước khi thực thi. |
| `PROGRESS.md` trong Task | Tiến độ và bằng chứng thực tế | Hỗ trợ bàn giao qua Session/Agent khác mà không phải dựa vào lịch sử chat làm nguồn thông tin chính thức. |
| `artifacts/` trong Task | Đầu ra được tạo ra và có giá trị review/tái sử dụng | Đặt Artifact gần Task đã tạo ra nó. |
| `.agents/skills/` | Các quy trình Agent có thể tái sử dụng | Theo quy ước thư mục Agent Skills được Antigravity và các công cụ tương thích sử dụng. |
| `.claude/` | Cấu hình riêng Claude Code | Tránh đưa cấu hình riêng của một nhà cung cấp vào tài liệu dùng chung. |

### 5.2. Các giới hạn có chủ đích ở phiên bản đầu

- Chưa thêm cấp thư mục Subtask. Dùng checklist/các bước trong `PLAN.md` trừ khi thực sự cần theo dõi công việc con độc lập.
- Không tạo thư mục riêng cho từng Session hoặc cuộc hội thoại. Lịch sử Session không phải nguồn thông tin chính thức của dự án.
- Không lặp cùng một trạng thái ở nhiều nơi như tracker root, Epic, Task và progress log. Cần xác định một nơi chịu trách nhiệm lưu trạng thái chính thức.
- Không bắt buộc tạo đủ mọi tệp cho mọi Task. Task nhỏ có thể chỉ cần `TASK.md` và ghi nhận kiểm chứng ngắn gọn.
- Chưa tạo các thư mục rỗng như `.claude/`, `.agents/` hoặc thư mục riêng cho công cụ khác nếu chưa có cấu hình/Skill thực tế.
- Không trộn hành vi riêng của từng nhà cung cấp vào bộ thuật ngữ dùng chung. Ghi rõ giới hạn tương thích khi có khác biệt.
- Điểm phê duyệt của con người là chính sách quy trình; chỉ viết trong Markdown không thể kỹ thuật ngăn Agent chỉnh sửa tệp. Cần kết hợp Plan Mode, quyền truy cập hoặc Sandbox phù hợp nếu muốn cưỡng chế.

## 6. Vòng đời Task đề xuất

Đây là quy trình đề xuất cho Moka, không phải khẳng định rằng cả ba sản phẩm đều triển khai cùng một vòng đời.

```text
Yêu cầu
  ↓
Làm rõ yêu cầu và đọc tài liệu tham chiếu
  ↓
Lập kế hoạch / thiết kế
  ↓
Plan Artifact → Con người review / approve (khi cần)
  ↓
Thực thi
  ↓
Bằng chứng triển khai / Artifact
  ↓
Kiểm chứng (test, build, kiểm tra thủ công)
  ↓
Artifact / báo cáo kiểm chứng
  ↓
Con người review và nghiệm thu
  ↓
Cập nhật trạng thái dự án + bàn giao
```

Task nhỏ, rủi ro thấp và yêu cầu rõ ràng có thể không cần bước phê duyệt chính thức. Các quyết định có ảnh hưởng lớn (mô hình dữ liệu, kiến trúc, bảo mật, thao tác phá hủy dữ liệu, thay đổi phạm vi) nên có điểm review rõ ràng.

## 7. Đối chiếu thuật ngữ theo từng hệ sinh thái

| Sản phẩm / hệ sinh thái | Khái niệm hoặc tệp đáng chú ý | Điều Moka có thể tham khảo |
|---|---|---|
| **OpenAI Codex** | `AGENTS.md`, Skills, Subagents, MCP, cấu hình dự án, Sandbox và cơ chế Approval | Giữ chỉ dẫn repository lâu dài, ngắn gọn; dùng Skills cho quy trình tái sử dụng; dùng Subagents cho công việc được giao có phạm vi rõ. |
| **Anthropic Claude Code** | `CLAUDE.md`, Rules, Skills, Subagents, Hooks, Permissions, Plan Mode | Tách chỉ dẫn luôn áp dụng khỏi quy trình chỉ nạp khi cần và cơ chế tự động có tính xác định. |
| **Google Antigravity** | Rules, Agent Skills, MCP, Hooks, Artifacts (cùng các giao diện Agent/review riêng của sản phẩm) | Xem Plan, Diff, Diagram và Walkthrough do Agent tạo ra là các đầu ra có thể kiểm tra; ưu tiên quy ước Agent Skills dùng chung thay vì phụ thuộc quy trình độc quyền cũ. |

Các sản phẩm này liên tục thay đổi. Trước khi cấu hình công cụ, cần kiểm tra lại tên tệp, cách phát hiện và hành vi thực tế theo tài liệu chính thức mới nhất.

## 8. Tài liệu tham khảo chính thức

- OpenAI Codex — Customization: https://learn.chatgpt.com/docs/customization/overview
- OpenAI Codex — Subagents: https://learn.chatgpt.com/docs/agent-configuration/subagents
- Anthropic — How Claude Code works: https://code.claude.com/docs/en/how-claude-code-works
- Anthropic — Steering Claude Code (CLAUDE.md, Rules, Skills, Subagents, Hooks): https://claude.com/resources/articles/steering-claude-code-skills-hooks-rules-subagents-and-more
- Google Antigravity — Feature overview: https://antigravity.google/docs/features/
- Google Antigravity — Workflows to Skills migration: https://antigravity.google/docs/migration/workflows-to-skills/
- Google Developers Codelab — Getting started with Antigravity (Rules và Skills): https://codelabs.developers.google.com/getting-started-google-antigravity
- Agent Skills specification: https://agentskills.io/

---

## 9. Câu hỏi dành cho các Agent phản biện

Hãy đánh giá độc lập và có phản biện, đặc biệt tập trung vào các câu hỏi sau:

1. Đặt `AGENTS.md` ở root làm chỉ dẫn chung, còn `CLAUDE.md` chỉ làm tệp đầu mối riêng khi cần, có hợp lý không?
2. `.agents/skills/<tên-skill>/SKILL.md` có phải vị trí phù hợp cho Skills dùng chung nhiều Agent không? Cần ghi rõ những giới hạn tương thích nào?
3. Cấu trúc `agent/epics/<epic>/tasks/<task>/` có hữu ích không, hay tạo thêm thủ tục không cần thiết cho một dự án học tập?
4. Việc tách `PLAN.md`, `PROGRESS.md`, `REVIEW.md` và `artifacts/` đã hợp lý chưa, hay nên gộp một số phần?
5. Khái niệm hoặc thư mục nào đang bị trùng lặp, phụ thuộc sản phẩm cụ thể hoặc được đưa vào quá sớm?

Khi đề xuất thay đổi, hãy nêu lý do và dẫn tài liệu chính thức nếu có. Không mặc định bản nháp này là kiến trúc đã được phê duyệt.

---

## ANTIGRAVITY - PHẢN BIỆN/ĐỒNG Ý

> Đánh giá độc lập dựa trên đối chiếu thuật ngữ thực tế của các hệ sinh thái AI Agent & Coding Agent phổ biến: **OpenAI Agents SDK**, **Anthropic (Building Effective Agents / Claude Code)**, **LangGraph**, **CrewAI**, **AutoGen**, **Cursor**, **AWS Kiro**, **Cognition Devin**, **Google Antigravity**, **Beads (`bd`)**, **BMAD-METHOD** và chuẩn **Agent Skills (`agentskills.io`)**.

### 1. Những điểm ĐỒNG Ý (Hợp lý & Chuẩn xác)

1. **Nguyên tắc tách "Khái niệm chung" khỏi "Tên gọi riêng của sản phẩm" (Mục 1 & 7):**
   - Hoàn toàn hợp lý. Việc quy chuẩn một bộ ngôn ngữ chung cho Moka và coi `CLAUDE.md`, `AGENTS.md`, `Artifacts` là cơ chế/tên gọi theo từng công cụ giúp tránh vendor lock-in khi dùng luân phiên nhiều Agent.
2. **Phân biệt rạch ròi các cặp khái niệm dễ nhầm lẫn (Mục 4):**
   - Tách `Skill` vs `Subagent` vs `Tool` vs `Hook` rất chuẩn với tài liệu chính thức của Anthropic/Claude Code, OpenAI Codex và `agentskills.io`.
   - Nhận định *"Không nên coi một câu trong Markdown là ranh giới bảo mật"* (Mục 4.2) là hoàn toàn chính xác: prompt/rule chỉ mang tính định hướng xác suất, còn cưỡng chế kỹ thuật phải nằm ở Permissions, Sandbox hoặc deterministic Hooks.
   - Tách `Tài liệu đầu vào` (`docs/`) khỏi `Artifact` được tạo ra trong quá trình làm việc (Mục 4.4) rất rõ ràng, tránh biến thư mục Task thành chỗ copy lại SRS.
3. **`AGENTS.md` ở root + `CLAUDE.md` mỏng khi cần (Trả lời câu hỏi 1 - Mục 9):**
   - Hợp lý. `AGENTS.md` đang được dùng rộng rãi làm chuẩn mở (OpenAI Codex, Cursor, Antigravity đều nhận diện). Giữ `AGENTS.md` làm nguồn chính và để `CLAUDE.md` chỉ tham chiếu tới `AGENTS.md` (tránh nhân bản nội dung) là phương án tối ưu.
4. **`.agents/skills/<tên-skill>/SKILL.md` (Trả lời câu hỏi 2 - Mục 9):**
   - Đúng chuẩn mở `agentskills.io` (progressive disclosure).
   - **Lưu ý tương thích cần ghi rõ:** OpenAI Codex và Google Antigravity đọc trực tiếp `.agents/skills/`, trong khi Claude Code mặc định tìm ở `.claude/skills/` (cần symlink hoặc ghi chú cách đồng bộ nếu dùng cả Claude Code).
5. **Các giới hạn có chủ đích ở phiên bản đầu (Mục 5.2):**
   - Rất tỉnh táo: không tạo thư mục rỗng, không lưu lịch sử từng `Session` làm Source of Truth, không lặp trạng thái ở nhiều nơi.

---

### 2. Những điểm PHẢN BIỆN & ĐỀ XUẤT ĐIỀU CHỈNH

#### A. Về `Epic` / `Task` (Trả lời câu hỏi 3 - Mục 9 & băn khoăn về từ `Epic`)
- **Thực tế ngoài hệ sinh thái AI Agent:**
  - Các framework và coding agent cốt lõi (**OpenAI Agents SDK, LangGraph, CrewAI, AutoGen, Claude Code, Cursor, AWS Kiro, Google Antigravity**) **KHÔNG dùng `Epic`** làm khái niệm gốc của Agent.
  - Chuẩn phân cấp ý định/công việc phổ biến trong thế giới AI Agent là: **`Goal / Objective` → `Spec` → `Plan` → `Task / Subtask`**.
  - Chuẩn phân cấp vòng đời chạy thực thi (runtime) là: **`Session / Thread` → `Run` → `Turn` → `Step` → `Action (Tool Call)`**.
- **Khi nào `Epic` mới xuất hiện?**
  - `Epic` chỉ xuất hiện ở các quy trình **lai Agile / Issue-Tracker** để quản lý backlog nhiều phiên hoặc tích hợp Jira/Linear — ví dụ: **Beads (`bd`)** (dùng graph `Epic → Task` trên Git để chống mất trí nhớ giữa các session), **BMAD-METHOD** (`Epic → Story → Task`), hoặc **Devin** khi map với Jira/Linear.
- **Kết luận cho Moka:**
  - Định nghĩa `Epic` trong Mục 3 và ghi chú *"không phải thành phần bắt buộc của AI Agent"* là đúng.
  - **Tuy nhiên**, ép cấu trúc thư mục `agent/epics/EPIC-xxx/tasks/TASK-xxx/` ngay từ đầu là **dư thủ tục (over-structured)** cho quy mô hiện tại.
  - **Đề xuất:** Dùng cấu trúc phẳng `agent/tasks/TASK-001-.../` ở giai đoạn đầu; chỉ nâng cấp lên `epics/` (hoặc dùng tag/field `epic:` trong metadata của `TASK.md`) khi dự án thực sự có hàng chục Task cần gom nhóm theo tính năng lớn. Đồng thời nên bổ sung khái niệm **`Spec` (Specification)** (chuẩn của Kiro, GitHub Spec Kit, Cursor) vì với coding agent, bản đặc tả kỹ thuật + acceptance criteria trước khi lập `Plan` quan trọng hơn `Epic`.

#### B. Về tách 4 file `TASK.md`, `PLAN.md`, `PROGRESS.md`, `REVIEW.md` trong 1 Task (Trả lời câu hỏi 4 - Mục 9)
- **Phản biện:** Quá phân mảnh. Mỗi lần `Handoff` sang Session/Agent mới, Agent phải đọc tới 4–5 file chỉ cho 1 Task, vừa tốn context window vừa dễ sinh lỗi lệch trạng thái giữa `PROGRESS.md` và `STATE.md`.
- **Đề xuất gộp gọn:**
  - Chỉ giữ **1 file chính `TASK.md`** (gồm Mục tiêu, Acceptance Criteria, Checklist tiến độ và Log/Bằng chứng ngắn gọn) — đóng vai trò Single Source of Truth cho Task đó.
  - **`PLAN.md`**: Chỉ tạo khi Task lớn/rủi ro cao cần con người review/approve kiến trúc trước khi code.
  - **`REVIEW.md`**: Nên bỏ ở giai đoạn đầu (kết quả review/walkthrough có thể ghi trực tiếp vào cuối `TASK.md` hoặc trên PR/Artifact).

#### C. Các thuật ngữ AI Agent quan trọng đang thiếu (Trả lời câu hỏi 5 - Mục 9)
Nên bổ sung vào Mục 2 và Mục 3 để từ điển phản ánh đúng ngôn ngữ kỹ thuật của Agent hiện đại:
1. **Nhóm thực thi (Runtime Hierarchy):** **`Run`** (1 lần chạy end-to-end), **`Turn`** (1 chu kỳ User input → Agent response), **`Step`** (1 vòng lặp LLM + Tool), **`Tool Call / Action`** (lời gọi công cụ cụ thể). Thiếu nhóm này sẽ dễ nhầm lẫn giữa `Session`, `Task` và một lần chạy `Run`.
2. **Nhóm kiểm soát & Context Engineering:**
   - **`Guardrails`**: Bộ kiểm tra đầu vào/đầu ra/tool call để chặn hành vi sai lệch (chuẩn OpenAI Agents SDK) — khác với `Rule` (chỉ dẫn bằng chữ) và `Permission` (quyền truy cập).
   - **`Compaction / Summarization`**: Cơ chế nén lịch sử hội thoại khi gần chạm ngưỡng `Context Window`.
   - **`Trace / Trajectory`**: Log đầy đủ từng `Step` và `Tool Call` để debug hoặc đánh giá (eval) Agent.
3. **Phân biệt `Subagent` vs `Handoff`:**
    - Trong OpenAI Agents SDK / AutoGen, **`Handoff`** thường có nghĩa hẹp hơn: chuyển quyền kiểm soát cuộc hội thoại hiện tại từ Agent A sang Agent B (tiếp nối context), khác với **`Subagent`** là gọi Agent con chạy cô lập rồi trả kết quả tóm tắt về cho Agent cha. Mục 3 đang định nghĩa `Handoff` theo nghĩa bàn giao công việc chung giữa các `Session` — nên ghi chú rõ hai nghĩa này để tránh nhầm khi đọc tài liệu framework.

---

## CODEX - PHẢN BIỆN ĐỘC LẬP

### 1. Điểm mạnh

Tài liệu có mục tiêu đúng: xây dựng ngôn ngữ chung mà không giả định các sản phẩm khác nhau có cùng cơ chế. Các phân biệt `Instruction/Rule` với `Permission/Sandbox`, `Plan` với `Progress`, và tài liệu đầu vào với Artifact là những ranh giới hữu ích. Việc giữ tài liệu ở trạng thái Draft cũng phù hợp, vì cách phát hiện tệp chỉ dẫn của các sản phẩm có thể thay đổi.

### 2. Phản biện về tính tương thích

1. **Không nên khẳng định một tệp được nhiều Agent “nhận diện” nếu chưa kiểm chứng theo phiên bản cụ thể.** `AGENTS.md`, `.agents/skills/` và `agentskills.io` có thể là quy ước hoặc đặc tả được một số công cụ hỗ trợ, nhưng không đồng nghĩa mọi Agent sẽ tự động đọc chúng. Nên dùng cách diễn đạt “quy ước tương thích mục tiêu của Moka”, đồng thời ghi rõ Agent nào đã được kiểm thử thực tế.

2. **Tệp chỉ dẫn chung không phải lúc nào cũng là nguồn chính duy nhất.** Một Agent có thể nhận cấu hình cấp người dùng, cấp repository, cấp thư mục, hoặc chỉ dẫn từ giao diện. Vì vậy, `AGENTS.md` nên chứa nguyên tắc tối thiểu và cách làm việc của Moka; không nên giả định nó luôn thắng mọi lớp chỉ dẫn khác.

3. **Symlink không nên là giải pháp tương thích mặc định.** Symlink có thể hoạt động khác nhau trên Windows, trong bản archive, hoặc trong công cụ chỉ đọc tệp thường. Một tệp đầu mối ngắn, trỏ rõ tới nội dung chuẩn, cộng với kiểm tra đồng bộ khi cần, sẽ dễ bảo trì hơn.

### 3. Phản biện về cấu trúc thư mục

1. **`agent/epics/.../tasks/...` vẫn có nguy cơ over-engineering.** Với dự án nhỏ, `agent/tasks/` hoặc issue/PR tracker có thể đủ. Tuy nhiên, cấu trúc phẳng cũng không nên là mặc định tuyệt đối: khi có nhiều dòng công việc song song, `Epic` giúp định vị và tìm kiếm. Nên quyết định theo nhu cầu thực tế thay vì một ngưỡng số Task cứng.

2. **Không nên biến mọi Artifact thành tệp trong repository.** Log, trace, screenshot, diff và kết quả kiểm thử có thể lớn, nhạy cảm hoặc đã có nơi lưu tốt hơn. `artifacts/` nên chứa các đầu ra cần version-control; phần còn lại chỉ cần đường dẫn, mã tham chiếu hoặc bản tóm tắt bằng chứng.

3. **`STATE.md` và `PROGRESS.md` có nguy cơ cạnh tranh vai trò.** Nên định nghĩa rõ `STATE.md` là trạng thái cấp dự án, còn `TASK.md`/`PROGRESS.md` là trạng thái cấp Task. Nếu không, nguyên tắc “một Source of Truth” sẽ mâu thuẫn với cấu trúc đề xuất.

### 4. Phản biện về vòng đời và trạng thái

1. `DRAFT`, `DISCUSSING`, `APPROVED` đang có thể áp dụng cho tài liệu, thuật ngữ và đề xuất. Nên tách `document_status` khỏi `decision_status`; nếu không, một mục đã được duyệt trong tài liệu Draft sẽ khó biểu diễn chính xác.

2. `Review`, `Approval`, `Verification` và `Validation` được phân biệt đúng về khái niệm, nhưng quy trình chưa chỉ rõ bằng chứng tối thiểu cho từng bước. Nên cân nhắc các trường `reviewer`, `approved_by`, `verified_by`, `evidence` và thời điểm; nếu không, trạng thái dễ trở thành lời tự khai của Agent.

3. “Không âm thầm sửa lịch sử kế hoạch” là nguyên tắc tốt, nhưng chưa có cơ chế thực thi. Có thể dùng mục `Plan changes` trong cùng `TASK.md`, hoặc commit/PR để lưu thay đổi; không nhất thiết phải tách thêm file.

### 5. Thuật ngữ nên bổ sung có chọn lọc

Nên thêm `Specification/Spec`, `Run`, `Step`, `Tool Call/Action`, `Guardrail`, `Trace`, `Evaluation/Eval` và `Compaction`. Tuy vậy, chỉ nên đưa vào từ điển khi Moka thực sự dùng hoặc cần phân biệt chúng. Một từ điển quá rộng sẽ làm tăng chi phí thống nhất thuật ngữ mà chưa tạo giá trị vận hành.

Đặc biệt, cần ghi rõ `Handoff` có hai nghĩa: (a) bàn giao công việc giữa người/Agent/Session; và (b) chuyển quyền điều khiển giữa các Agent trong một runtime/framework. Đây là cùng một từ nhưng không phải cùng một sự kiện hay cùng lượng context được chuyển giao.

### 6. Kiến nghị trước khi APPROVED

- Đổi các câu khẳng định về khả năng tự động nhận diện tệp thành tuyên bố có điều kiện, kèm phiên bản/công cụ đã kiểm chứng.
- Chọn mô hình tối thiểu cho Task: trước mắt có thể dùng `TASK.md` gồm mục tiêu, tiêu chí nghiệm thu, kế hoạch ngắn, tiến độ và bằng chứng; chỉ tạo `PLAN.md` hoặc `REVIEW.md` riêng khi Task lớn/rủi ro cao.
- Định nghĩa rõ phạm vi của `STATE.md`, `TASK.md` và tracker/Issue nếu có; mỗi thông tin chỉ có một nơi chính thức.
- Thêm metadata tối thiểu cho hồ sơ có vòng đời: `status`, `owner`, `updated_at`, `source_of_truth`, và `evidence` khi cần.
- Tạo bảng ánh xạ giữa thuật ngữ Moka và tên gọi của từng công cụ, đồng thời đánh dấu mục nào “đã kiểm chứng” và mục nào là “giả định cần kiểm tra”.

### 7. Kết luận

Hướng hiện tại phù hợp để làm bản thảo quy ước, nhưng chưa nên biến toàn bộ cấu trúc thư mục thành chính sách bắt buộc. Điều cần chốt trước không phải là số lượng thư mục, mà là ba nguyên tắc: nguồn sự thật của từng loại thông tin, bằng chứng để chuyển trạng thái, và phạm vi tương thích thực tế của mỗi Agent. Khi ba điểm này rõ, cấu trúc thư mục có thể tiến hóa mà không làm mất lịch sử hay tạo thủ tục thừa.

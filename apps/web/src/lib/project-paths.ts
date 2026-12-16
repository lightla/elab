import { learningGoals } from './learning-map';

export type ProjectMilestone = {
  id: string;
  title: string;
  outcome: string;
  why: string;
  lessonSlugs: string[];
  steps: string[];
  verify: string;
  pitfalls: string[];
};

export type ProjectPath = {
  goalId: string;
  title: string;
  description: string;
  milestones: ProjectMilestone[];
};

const paths: ProjectPath[] = [
  {
    goalId: 'fullstack-crud',
    title: 'Ứng dụng quản lý dữ liệu full-stack',
    description: 'Từ project trống tới một luồng tạo, xem, sửa và xóa dữ liệu chạy xuyên frontend và backend.',
    milestones: [
      { id: 'scope', title: 'Xác định phạm vi và cấu trúc project', outcome: 'Có một project chạy được và biết mỗi phần code nằm ở đâu.', why: 'Chốt phạm vi nhỏ trước giúp tránh xây quá nhiều thứ cùng lúc. Cấu trúc rõ giúp bạn tìm đúng nơi sửa.', lessonSlugs: ['structure', 'typescript'], steps: ['Chọn một loại dữ liệu chính cần quản lý, ví dụ sách trong thư viện cá nhân.', 'Liệt kê các trường tối thiểu và hành động người dùng cần làm.', 'Tạo hoặc xác nhận cấu trúc frontend/backend và lệnh chạy từng app.'], verify: 'Chạy được frontend và backend; mô tả được request đi từ browser tới API như thế nào.', pitfalls: ['Đừng thêm đăng nhập, thanh toán hoặc upload ngay từ đầu.', 'Đừng tạo nhiều entity trước khi CRUD đầu tiên chạy được.'] },
      { id: 'ui-list', title: 'Dựng giao diện danh sách', outcome: 'Có màn hình hiển thị dữ liệu mẫu và các trạng thái rỗng/loading.', why: 'Bắt đầu từ giao diện giúp nhìn thấy sản phẩm và chốt cách người dùng thao tác trước khi nối dữ liệu thật.', lessonSlugs: ['components', 'events', 'state', 'lists'], steps: ['Tạo page và component cho tiêu đề, danh sách và một item.', 'Hiển thị dữ liệu mẫu từ một mảng có kiểu rõ ràng.', 'Thêm thao tác chọn item hoặc lọc danh sách.'], verify: 'Thêm/xóa một item mẫu làm UI cập nhật; mỗi component có trách nhiệm rõ ràng.', pitfalls: ['Không lưu dữ liệu suy ra vào nhiều state khác nhau.', 'Không tạo component cho từng thẻ HTML nếu chưa có trách nhiệm riêng.'] },
      { id: 'form', title: 'Tạo form và kiểm tra dữ liệu', outcome: 'Người dùng nhập dữ liệu hợp lệ và nhận lỗi dễ hiểu khi nhập sai.', why: 'Validation ở giao diện giúp trải nghiệm tốt, nhưng backend vẫn phải kiểm tra độc lập.', lessonSlugs: ['forms', 'web-accessibility'], steps: ['Xác định trường bắt buộc và quy tắc hợp lệ.', 'Tạo form với label, thông báo lỗi và trạng thái đang gửi.', 'Thử gửi dữ liệu rỗng, sai định dạng và dữ liệu hợp lệ.'], verify: 'Lỗi hiển thị cạnh trường tương ứng; keyboard có thể điền và gửi form.', pitfalls: ['Không chỉ dựa vào placeholder thay cho label.', 'Không coi validation frontend là ranh giới bảo mật.'] },
      { id: 'api-contract', title: 'Thiết kế API và hợp đồng dữ liệu', outcome: 'Có endpoint đọc/tạo dữ liệu với request/response rõ ràng.', why: 'Hợp đồng ổn định giúp frontend và backend phối hợp mà không phải đoán kiểu dữ liệu hoặc lỗi.', lessonSlugs: ['api', 'http-status', 'nestjs', 'openapi'], steps: ['Tạo DTO cho dữ liệu đầu vào và đầu ra.', 'Tách controller nhận HTTP khỏi service xử lý quy tắc.', 'Mô tả status code và kiểm tra contract qua Swagger/OpenAPI.'], verify: 'Gọi endpoint bằng Swagger hoặc curl; request sai nhận lỗi có cấu trúc.', pitfalls: ['Không đặt toàn bộ business logic trong controller.', 'Không trả status 200 cho mọi trường hợp lỗi.'] },
      { id: 'connect-crud', title: 'Nối UI với API và hoàn thiện CRUD', outcome: 'Danh sách đọc từ API; tạo/sửa/xóa cập nhật đúng trạng thái giao diện.', why: 'Đây là lúc UI và API trở thành một luồng thực tế. Loading, error và retry là một phần của trải nghiệm.', lessonSlugs: ['api', 'state', 'async-await', 'notifications'], steps: ['Thay dữ liệu mẫu bằng query gọi API.', 'Nối submit form với mutation tạo/sửa.', 'Thêm xóa, trạng thái loading, lỗi và cập nhật danh sách sau mutation.'], verify: 'Tạo, sửa, xóa rồi tải lại trang; dữ liệu vẫn đúng theo cơ chế lưu của backend.', pitfalls: ['Không báo thành công trước khi server xác nhận.', 'Không bỏ qua response.ok khi dùng fetch.'] },
      { id: 'quality', title: 'Kiểm thử và làm gọn kiến trúc', outcome: 'Các luồng quan trọng có kiểm tra và code dễ thay đổi hơn.', why: 'Project nhỏ vẫn cần cách kiểm tra để thay đổi sau này không làm hỏng chức năng đã chạy.', lessonSlugs: ['testing', 'architecture', 'error-boundary'], steps: ['Viết test cho quy tắc dữ liệu và các API chính.', 'Kiểm tra form sai, API lỗi và danh sách rỗng.', 'Tách adapter/mapper khi có logic chuyển đổi lặp lại.'], verify: 'Lint, typecheck, test và build đều chạy; có thể chỉ ra cách tái hiện một lỗi đã được test.', pitfalls: ['Không viết test chỉ kiểm tra implementation detail.', 'Không refactor toàn bộ app trước khi có một luồng CRUD chạy end-to-end.'] },
    ],
  },
  {
    goalId: 'frontend-product',
    title: 'Ứng dụng frontend responsive',
    description: 'Xây một giao diện dễ dùng, responsive, có tương tác, form và trạng thái rõ ràng.',
    milestones: [
      { id: 'layout', title: 'Tạo bố cục responsive', outcome: 'Có page semantic, layout hoạt động trên màn hình nhỏ và lớn.', why: 'Nền tảng HTML/CSS tốt giúp UI dễ truy cập và ít phải vá khi thêm tính năng.', lessonSlugs: ['semantic-html', 'css-layout', 'responsive-css', 'web-accessibility'], steps: ['Phác thảo các vùng nội dung chính của page.', 'Dùng semantic HTML cho header, nav, main, section và form.', 'Kiểm tra layout ở viewport hẹp và rộng.'], verify: 'Không có scroll ngang ngoài ý muốn; nội dung có thứ bậc và keyboard focus rõ.', pitfalls: ['Không cố định chiều rộng cho mọi màn hình.', 'Không dùng div cho mọi thành phần nếu có semantic element phù hợp.'] },
      { id: 'components', title: 'Chia component và thêm tương tác', outcome: 'Các phần UI có thể tái sử dụng và phản hồi thao tác.', why: 'Component nên đại diện cho một trách nhiệm UI hoặc logic có ý nghĩa, không chỉ là một wrapper.', lessonSlugs: ['components', 'events', 'state', 'lists'], steps: ['Tách header, card, list item và form thành component phù hợp.', 'Truyền dữ liệu qua props.', 'Thêm state cho thao tác lọc, chọn hoặc mở/đóng.'], verify: 'Tương tác hoạt động và state được đặt ở component gần nhất cần quản lý.', pitfalls: ['Không mutate object/array state trực tiếp.', 'Không tạo bản sao state cho dữ liệu có thể tính từ state hiện tại.'] },
      { id: 'forms-routing', title: 'Thêm form và điều hướng', outcome: 'Người dùng nhập dữ liệu và quay lại được trạng thái qua URL khi cần.', why: 'Form và URL là hai cách tương tác quan trọng; cần phân biệt state tạm với state cần chia sẻ.', lessonSlugs: ['forms', 'routing', 'url-state'], steps: ['Tạo form với validation và lỗi theo trường.', 'Tách route cho các màn hình chính.', 'Đưa bộ lọc có thể bookmark vào query string.'], verify: 'Reload và Back/Forward không làm mất bộ lọc được lưu trên URL.', pitfalls: ['Không đưa token hoặc dữ liệu nhạy cảm vào query string.', 'Không dùng URL cho mọi state tạm thời.'] },
      { id: 'feedback', title: 'Xử lý loading, lỗi và phản hồi', outcome: 'UI không bị im lặng khi request chậm hoặc thất bại.', why: 'Một sản phẩm dễ hiểu cần phản hồi rõ khi hệ thống đang làm việc hoặc không thể hoàn tất.', lessonSlugs: ['async-await', 'notifications', 'error-boundary'], steps: ['Xác định trạng thái idle/loading/success/error.', 'Hiển thị thông báo đúng thời điểm.', 'Tạo đường phục hồi khi dữ liệu tải lỗi.'], verify: 'Có thể quan sát và thử cả success lẫn error state.', pitfalls: ['Không chỉ dùng toast cho lỗi người dùng cần sửa ngay.', 'Không báo thành công khi Promise còn pending.'] },
      { id: 'frontend-quality', title: 'Kiểm tra chất lượng UI', outcome: 'Các luồng chính có thể kiểm thử và dùng bằng keyboard.', why: 'Kiểm tra sớm giúp tránh UI chỉ hoạt động với thao tác chuột hoặc dữ liệu lý tưởng.', lessonSlugs: ['testing', 'web-accessibility'], steps: ['Viết test cho tương tác chính.', 'Kiểm tra focus, label, lỗi và trạng thái rỗng.', 'Thử layout ở viewport nhỏ.'], verify: 'Test, lint và typecheck PASS; thao tác chính không cần chuột.', pitfalls: ['Không chỉ test snapshot tĩnh.', 'Không bỏ qua empty/error state.'] },
    ],
  },
  {
    goalId: 'backend-api',
    title: 'API backend có cấu trúc',
    description: 'Thiết kế contract, tách controller/service, kiểm tra dữ liệu và test endpoint.',
    milestones: [
      { id: 'api-shape', title: 'Xác định resource và HTTP contract', outcome: 'Có danh sách endpoint và request/response dự kiến.', why: 'Contract là thỏa thuận giữa client và server; rõ từ đầu giúp giảm thay đổi không tương thích.', lessonSlugs: ['typescript', 'api', 'http-status'], steps: ['Chọn một resource và các hành động cần hỗ trợ.', 'Thiết kế route, method, body và response.', 'Quy định status code cho success và lỗi thường gặp.'], verify: 'Có thể mô tả từng endpoint mà không cần nói về implementation.', pitfalls: ['Không dùng GET để thay đổi dữ liệu.', 'Không trả status code tùy tiện hoặc thiếu nhất quán.'] },
      { id: 'nestjs-structure', title: 'Tổ chức module, controller và service', outcome: 'Request được điều phối qua các lớp có trách nhiệm riêng.', why: 'Tách HTTP khỏi business rules giúp test và thay implementation dễ hơn.', lessonSlugs: ['nestjs', 'architecture'], steps: ['Tạo module cho resource.', 'Tạo controller nhận request và gọi service.', 'Đưa quy tắc xử lý vào service và đăng ký dependency qua module.'], verify: 'Controller mỏng; service có thể test mà không cần gọi HTTP.', pitfalls: ['Không inject mọi thứ vào controller nếu service đã sở hữu trách nhiệm.', 'Không tạo abstraction chỉ để thêm lớp không có ích.'] },
      { id: 'validation', title: 'Validation và lỗi nhất quán', outcome: 'Input sai bị từ chối với response dễ hiểu.', why: 'Dữ liệu từ client luôn không đáng tin; server phải tự xác thực.', lessonSlugs: ['http-status', 'nestjs', 'api'], steps: ['Định nghĩa DTO và quy tắc validation.', 'Xử lý not found và conflict nếu có.', 'Chuẩn hóa response lỗi để client xử lý.'], verify: 'Gửi payload thiếu/sai trường và kiểm tra status + body.', pitfalls: ['Không chỉ kiểm tra ở frontend.', 'Không để stack trace nội bộ lộ ra response public.'] },
      { id: 'openapi', title: 'Tài liệu hóa contract', outcome: 'API có schema được mô tả và client có thể sinh type.', why: 'OpenAPI giảm việc phải đoán request/response giữa các app.', lessonSlugs: ['openapi', 'typescript'], steps: ['Gắn metadata Swagger cho DTO và endpoint.', 'Xuất OpenAPI schema.', 'Sinh type client và đối chiếu với response thật.'], verify: 'Schema phản ánh đúng endpoint và type generation chạy được.', pitfalls: ['Không sửa tay file generated.', 'Không để schema lỗi thời so với runtime.'] },
      { id: 'api-tests', title: 'Test và kiểm tra boundary', outcome: 'Endpoint và business rules có test cho success/error.', why: 'Test giúp thay đổi implementation mà không phá contract.', lessonSlugs: ['testing', 'architecture'], steps: ['Test service với input hợp lệ và không hợp lệ.', 'Test endpoint và status code.', 'Kiểm tra dependency boundary và error handling.'], verify: 'Test có assertion cho cả kết quả lẫn trường hợp lỗi.', pitfalls: ['Không chỉ test mock mà không kiểm tra wiring HTTP.', 'Không xem test pass là bằng chứng production readiness.'] },
    ],
  },
  {
    goalId: 'secure-app',
    title: 'Ứng dụng có đăng nhập và phân quyền',
    description: 'Thiết kế session, bảo vệ API và xử lý quyền ở phía server.',
    milestones: [
      { id: 'auth-boundary', title: 'Hiểu ranh giới browser và server', outcome: 'Biết dữ liệu nào được giữ ở client và phần nào phải do server kiểm soát.', why: 'Bảo mật bắt đầu từ việc không tin dữ liệu hoặc quyền do browser tự khai báo.', lessonSlugs: ['server-client', 'api', 'nestjs'], steps: ['Vẽ luồng đăng nhập từ browser tới backend.', 'Xác định nơi tạo và kiểm tra session.', 'Liệt kê dữ liệu nhạy cảm không được đưa vào client bundle.'], verify: 'Giải thích được vì sao UI ẩn nút không thay thế kiểm tra quyền ở API.', pitfalls: ['Không lưu secret trong localStorage.', 'Không tin role gửi từ client.'] },
      { id: 'session', title: 'Tạo session và đăng nhập', outcome: 'Có luồng login/logout và trạng thái phiên rõ ràng.', why: 'Session là bằng chứng xác thực; cần có vòng đời và cách thu hồi.', lessonSlugs: ['auth', 'nestjs', 'http-status'], steps: ['Thiết kế request login và response an toàn.', 'Thiết lập cookie/session theo threat model.', 'Thực hiện logout và thu hồi phiên.'], verify: 'Không có session nhận 401; logout khiến session cũ không dùng lại được.', pitfalls: ['Không trả token nhạy cảm trong JSON nếu không cần.', 'Không bỏ qua cookie flags và CSRF considerations.'] },
      { id: 'authorization', title: 'Kiểm tra quyền theo hành động', outcome: 'API từ chối đúng người dùng không có quyền.', why: 'Authentication trả lời “bạn là ai”; authorization trả lời “bạn được làm gì”.', lessonSlugs: ['auth', 'frontend-security'], steps: ['Xác định role/permission theo hành động.', 'Áp dụng guard/policy tại server.', 'Giữ UI chỉ là lớp hiển thị trạng thái quyền.'], verify: 'Thử request không login, login sai role và đúng role; nhận kết quả khác nhau đúng quy tắc.', pitfalls: ['Không chỉ kiểm tra quyền trong component.', 'Không suy luận quyền chỉ từ việc nút có hiển thị hay không.'] },
      { id: 'security-tests', title: 'Kiểm thử luồng bảo mật', outcome: 'Có test cho login, logout, session hết hạn và quyền.', why: 'Các lỗi auth thường nằm ở edge cases và đường đi không mong muốn.', lessonSlugs: ['testing', 'frontend-security', 'architecture'], steps: ['Test request không có session.', 'Test user có session nhưng thiếu permission.', 'Test logout và session hết hạn.'], verify: 'Test chứng minh server từ chối request trái quyền; UI không làm lộ dữ liệu nhạy cảm.', pitfalls: ['Không chỉ test happy path.', 'Không dùng dữ liệu production trong ví dụ học tập.'] },
    ],
  },
  {
    goalId: 'reliable-workflow',
    title: 'Workflow bất đồng bộ đáng tin cậy',
    description: 'Mô hình hóa trạng thái, xử lý lỗi/retry và kiểm thử các tình huống gián đoạn.',
    milestones: [
      { id: 'workflow-contract', title: 'Mô tả công việc và trạng thái', outcome: 'Có state model và hợp đồng đầu vào/đầu ra cho workflow.', why: 'Nếu không định nghĩa trạng thái, retry và recovery sẽ trở thành các nhánh if khó hiểu.', lessonSlugs: ['async-await', 'api', 'http-status'], steps: ['Chọn một tác vụ nhiều bước trong domain giả.', 'Liệt kê trạng thái và chuyển trạng thái hợp lệ.', 'Xác định điều kiện thành công, retry và terminal failure.'], verify: 'Vẽ được state transition và nêu invariant cần luôn đúng.', pitfalls: ['Không chỉ dùng một boolean isProcessing cho nhiều trạng thái.', 'Không retry mọi lỗi giống nhau.'] },
      { id: 'backend-boundary', title: 'Tách handler và business boundary', outcome: 'Có handler mỏng và phần xử lý nghiệp vụ có thể test độc lập.', why: 'Ranh giới rõ giúp tránh request handler ôm luôn retry, persistence và side effects.', lessonSlugs: ['nestjs', 'architecture', 'api'], steps: ['Tách tiếp nhận request khỏi xử lý workflow.', 'Định nghĩa interface cho persistence/queue thay vì phụ thuộc trực tiếp implementation.', 'Ghi lại idempotency key hoặc invariant chống tác động lặp.'], verify: 'Có thể test logic với adapter in-memory và nêu rõ giới hạn của mô phỏng.', pitfalls: ['Không coi in-memory Set là đảm bảo chống trùng production.', 'Không gọi external side effect trong hàm thuần dùng để render.'] },
      { id: 'ui-states', title: 'Hiển thị trạng thái bất đồng bộ', outcome: 'Người dùng hiểu tác vụ đang chờ, thành công hay cần xử lý.', why: 'UI phải phản ánh trạng thái thực tế, không tạo cảm giác hoàn thành giả.', lessonSlugs: ['effects', 'error-boundary', 'notifications', 'optimistic-ui'], steps: ['Thiết kế pending/success/error state.', 'Chỉ hiển thị success sau xác nhận phù hợp.', 'Xử lý retry và tránh submit lặp.'], verify: 'Có thể mô phỏng lỗi và giải thích UI đang phản ánh trạng thái nào.', pitfalls: ['Không dùng optimistic UI khi không có rollback/reconciliation.', 'Không bỏ qua cleanup/cancellation của request.'] },
      { id: 'failure-testing', title: 'Thử crash, retry và duplicate', outcome: 'Có checklist cho các failure cases quan trọng.', why: 'Happy path không đủ để đánh giá workflow; cần xem điều gì xảy ra khi tiến trình dừng giữa chừng.', lessonSlugs: ['testing', 'async-await', 'architecture'], steps: ['Chạy các mô phỏng workflow và ghi snapshot trước/sau lỗi.', 'Thử duplicate delivery và retry.', 'Kiểm tra invariant sau từng bước phục hồi.'], verify: 'Mô tả được điều gì được bảo đảm trong mô phỏng và điều gì vẫn cần test integration thật.', pitfalls: ['Không xem simulator deterministic là chứng minh cloud durability/concurrency.', 'Không sửa expected result để test xanh.'] },
      { id: 'operational-review', title: 'Rà soát và chuẩn bị vận hành', outcome: 'Có danh sách metrics/logs/alerts và chiến lược rollback cần thiết.', why: 'Một workflow chạy được trên máy chưa chắc quan sát và phục hồi được khi vận hành.', lessonSlugs: ['architecture', 'testing'], steps: ['Liệt kê các event và trạng thái cần log.', 'Chọn metrics phản ánh backlog, retry và thời gian xử lý.', 'Viết kế hoạch rollback/compensation cho thao tác không thể undo.'], verify: 'Có checklist vận hành và phân biệt test unit, integration, load và failure testing.', pitfalls: ['Không log secret hoặc dữ liệu cá nhân không cần thiết.', 'Không tuyên bố production readiness khi chưa có hạ tầng/test tương ứng.'] },
    ],
  },
];

export const projectPaths: ProjectPath[] = paths.map((path) => {
  const goal = learningGoals.find((item) => item.id === path.goalId);
  if (!goal) throw new Error(`Unknown learning goal: ${path.goalId}`);
  return { ...path, title: goal.title, description: path.description };
});

export function getProjectPath(goalId: string) {
  return projectPaths.find((path) => path.goalId === goalId) ?? projectPaths[0];
}

export function getProjectApplications(lessonSlug: string) {
  return projectPaths.flatMap((path) => path.milestones
    .filter((milestone) => milestone.lessonSlugs.includes(lessonSlug))
    .map((milestone) => ({ goalId: path.goalId, goalTitle: path.title, milestone })));
}

# Workflow chuyên sâu: thiết kế để lỗi vẫn không làm sai dữ liệu

Ví dụ thiết kế thư viện sách cá nhân. Mọi contract, tên operation và code dưới đây là đề xuất học tập, chưa phải endpoint/adapter đã có.

Demo `/workflows` chỉ thực hiện model đồng bộ in-memory với clock giả, một dòng sách và các điểm lỗi có chủ ý. Nó không chứng minh persistence, concurrency, IAM, latency hoặc transaction production. Đọc [bản đồ giải pháp](solution-patterns.md), [kiến thức file/AWS](aws-file-workflows.md) và [cách đọc UI bằng React](../../web/docs/workflow-lab.md) trước nếu thuật ngữ còn mới.

## 1. Bắt đầu từ điều không được phép sai

Tình huống: chủ thư viện tải CSV danh mục sách; worker kiểm tra và nhập; UI theo dõi kết quả. Ảnh bìa và bản export cũng là file nhưng có vòng đời khác.

- Upload xong không có nghĩa import xong.
- Cùng logical operation được giao lại không tăng số sách hoặc counter thêm lần nữa.
- Kết quả không được lùi về revision cũ chỉ vì event cũ đến muộn.
- Worker đã mất quyền sở hữu lượt xử lý không được ghi muộn.
- Job hoàn tất không có nghĩa mọi thông báo downstream đã được nhận.
- Bị từ chối quyền không được tạo công việc, file intent hoặc dữ liệu có tác động.

Các invariant này là quyết định của domain giả. Trước khi chọn thư viện, hãy viết test cho chúng. Số lần gọi handler không phải số dòng đã commit.

## 2. Contract cần lưu gì và vì sao?

Ví dụ TypeScript dưới đây chỉ mô tả hình dạng dữ liệu; TypeScript không validate input runtime, không tạo unique index và không thực thi transaction.

```ts
type UploadIntent = {
  id: string;
  libraryId: string;             // server suy ra sau kiểm tra quyền
  requestedBy: string;
  purpose: 'catalog' | 'cover';
  expiresAt: string;
  state: 'issued' | 'confirmed' | 'expired';
};
type ImmutableFile = {
  id: string;
  objectKey: string;             // tên nội bộ, không dùng tên file client làm path
  versionId?: string;            // chỉ có ý nghĩa nếu storage hỗ trợ và đã bật
  checksum: string;
  bytes: number;
  schemaVersion: number;
};
type ImportJob = {
  id: string;
  libraryId: string;
  fileId: string;
  parserVersion: number;
  policy: 'partial' | 'atomic';
  state: 'queued' | 'running' | 'retry_wait' | 'cancel_requested'
    | 'succeeded' | 'partial' | 'rejected' | 'failed' | 'cancelled';
  committedRows: number;
  rejectedRows: number;
  checkpoint: number;            // mốc liên tục đã xử lý, không phải max row tùy ý
  revision: number;              // conditional update của job
};
type Attempt = {
  jobId: string;
  owner: string;
  fencingToken: number;
  leaseUntil: string;
  attempt: number;
};
type RowOperation = {
  operationId: string;
  jobId: string;
  rowNumber: number;
  inputFingerprint: string;
  result: 'committed' | 'rejected';
};
type OutboxEvent = {
  eventId: string;
  aggregateId: string;
  revision: number;
  schemaVersion: number;
  state: 'pending' | 'sent';
};
type InboxReceipt = { consumer: string; eventId: string; processedAt: string };
```

Không lưu presigned URL làm file identity. Một object key có thể bị ghi đè nếu policy cho phép: cần version pinning hoặc key bất biến cùng cơ chế xác minh. Checksum dùng đối soát byte; không tự thay quyền hoặc chứng minh nội dung an toàn. Checksum do client gửi cũng chưa phải bằng chứng đáng tin nếu server chưa đối chiếu.

`RowOperation` cần unique constraint theo operation identity. `InboxReceipt` cần uniqueness theo **consumer + eventId**, vì hai consumer khác nhau đều có thể cần xử lý cùng event. Retention phải dài hơn khoảng replay được hỗ trợ; xóa marker quá sớm mở cửa ghi trùng.

## 3. Luồng và ranh giới atomic

```text
Client → API kiểm tra quyền → tạo UploadIntent
Client → upload byte → API confirm và xác minh object
API → commit ImportJob + OutboxEvent trong cùng transaction
Dispatcher → publish tham chiếu job → đánh dấu sent
Worker → nhận → acquire lease → parse/validate → commit row + marker
Worker → cập nhật progress/checkpoint → ACK
UI → GET trạng thái job → hiển thị kết quả đã xác nhận
```

DB commit và publish queue là hai hệ thống khác nhau. Outbox giữ ý định phát cùng transaction với dữ liệu; dispatcher có thể phát lại. Consumer vẫn cần xử lý trùng an toàn. Đây không phải distributed transaction bao trùm DB, S3 và email. [AWS transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html).

Nếu chỉ ghi sách vào DB thì row + operation marker + counter có thể nằm cùng transaction DB. Nếu thêm gửi email, không giữ transaction DB mở rồi coi email đã được rollback cùng DB. Tách intent và trạng thái delivery, thiết kế đối soát/compensation cho hệ thống ngoài.

## 4. Transition phải có điều kiện

| Từ | Sang | Điều kiện đề xuất | Không được suy diễn |
|---|---|---|---|
| queued | running | acquire lease thành công | nhận message không tự sở hữu job |
| running | retry_wait | lỗi transient; còn retry budget | timeout không chứng minh chưa ghi |
| retry_wait | running | đến hạn, owner/token mới hợp lệ | worker cũ chắc chắn đã chết |
| running | succeeded | mọi dòng cần thiết có kết quả, không reject theo policy | outbox downstream đã xử lý hết |
| running | partial | policy cho phép, có dòng commit và dòng reject | import toàn bộ thành công |
| running | rejected | input không hợp lệ, chưa có effect theo policy | retry vô hạn sẽ sửa input |
| running | failed | lỗi hệ thống không phục hồi theo budget | mọi side effect đã được hoàn tác |
| queued/running | cancel_requested | yêu cầu hủy đã được ghi | đã hủy ngay |
| cancel_requested | cancelled | worker xác nhận dừng tại safe boundary | effect đã commit bị xóa tự động |

Terminal state không bị một callback chậm kéo về running. Cập nhật job dùng revision/token điều kiện; mất race thì reload, không ghi đè mù. Các tên state là thiết kế sample, không phải state AWS chuẩn áp dụng cho mọi dịch vụ.

## 5. Ba loại thời hạn khác nhau

| Cơ chế | Bảo vệ gì? | Không bảo đảm gì? |
|---|---|---|
| HTTP timeout | giới hạn chờ của request/client | server đã dừng hoặc transaction rollback |
| Queue visibility | tạm ẩn message đang được nhận | application chỉ có một worker đang chạy |
| Application lease | quyền xử lý job trong khoảng thời gian | worker cũ không thể tiếp tục gửi write |

Heartbeat chỉ gia hạn khi còn là owner/token hiện hành. Fencing token tăng khi takeover và phải được nơi ghi kiểm tra **cùng boundary với write**. Kiểm tra token rồi ghi ở lời gọi riêng vẫn có race. Dùng thời gian/điều kiện do nơi lưu trữ tin cậy quyết định; clock logic trong demo không giải bài toán đồng bộ đồng hồ.

Worker không được coi việc “vẫn chạy được” là bằng chứng lease còn hiệu lực. Sau khi bị mất lease, ngừng tạo effect mới và để owner mới đối soát kết quả.

## 6. Idempotency: key, fingerprint và kết quả

```ts
// Pseudocode repository, không phải API Prisma đã triển khai.
transaction(() => {
  assertCurrentLease(jobId, owner, fencingToken);
  const previous = findOperation(operationId);
  if (previous) {
    assertSameFingerprint(previous, inputFingerprint);
    return previous.result;
  }
  const book = upsertBookWithRevision(validatedBook);
  insertUniqueOperation({ operationId, inputFingerprint, result: book });
  incrementCommittedCounterOnce(jobId);
  insertOutboxForCommittedOperation(operationId);
  return book;
});
```

Phải thiết kế unique/conditional write và xử lý xung đột ở repository thật; `find` rồi `insert` ngoài transaction không đủ. Hai requests cùng key nhưng input khác phải conflict hoặc theo contract rõ, không lặng lẽ trả kết quả của input cũ.

Có thể tạo row identity từ job identity + file identity bất biến + parser version + row number; request retry dùng lại identity cũ. Một import mới có được coi là cùng ý định hay không là quyết định riêng, không chỉ hash file rồi mặc định mọi lần upload đều là một thao tác.

Powertools có utility idempotency với persistence và thời hạn bản ghi; dùng nó vẫn cần xác định key/input/result/expiry và boundary side effect của ứng dụng. Không tự bảo đảm mọi effect bên ngoài cùng transaction. [Powertools TypeScript idempotency](https://docs.aws.amazon.com/powertools/typescript/latest/features/idempotency/).

## 7. Checkpoint, chunk và trùng xuyên chunk

Ví dụ row 1–100 đã có kết quả, worker chết khi xử lý 101–200:

1. Persist kết quả row và mốc liên tục đã xác nhận trước khi ACK chunk.
2. Khi retry, đọc marker và xử lý phần chưa commit; đếm lại theo nguồn sự thật, không cộng nguyên số row đã đọc.
3. Chỉ advance checkpoint khi mọi row trước nó đã có kết quả theo policy. Nếu row 150 xong nhưng 149 chưa xong, checkpoint không thể nhảy lên 150.
4. Định nghĩa parser version/file encoding/newline để replay cùng một file ra cùng identity.

Một `Set` chỉ nằm trong từng chunk không bắt được book code trùng giữa row 5 và row 505. Cần staging có unique scope theo job, hoặc constraint/upsert domain rõ ràng. Giữ toàn bộ file trong RAM chỉ để tìm duplicate có thể phá mục tiêu streaming.

Byte offset không mặc định là ranh giới row CSV: quoted field có thể chứa newline; UTF-8 có ký tự nhiều byte. Chọn checkpoint ở ranh giới parser được hỗ trợ, hoặc replay từ đầu và bỏ những operation đã commit. Đánh đổi giữa chi phí đọc lại và độ phức tạp resume.

## 8. Atomic toàn file hay partial success?

**Partial:** mỗi row/chunk commit độc lập, lưu lỗi theo row number + error code, kết quả cuối có số accepted/rejected. Dễ resume nhưng người dùng phải biết dữ liệu đã thay đổi một phần. Nếu thiếu quyền giữa chừng, policy phải nói rõ có dừng phần còn lại và giữ phần đã commit hay không.

**Atomic:** parse/validate/stage toàn bộ rồi promote trong một boundary phù hợp; constraint cuối vẫn cần kiểm tra vì dữ liệu có thể đổi sau validation. Transaction rất dài giữ lock, tốn tài nguyên và khó mở rộng. Có thể dùng revision dataset rồi atomically đổi pointer active, nhưng reader/query/cleanup phải hỗ trợ kiến trúc đó.

Không gọi loop nhiều transactions là atomic toàn file. Không tự xóa sách đã nhập để “rollback” nếu người dùng khác đã sửa chúng. Compensation là một hành động mới có điều kiện và lịch sử, không phải quay ngược thời gian.

## 9. Crash matrix và test oracle

| Điểm lỗi tiêm vào | Trạng thái có thể còn | Kết quả cần kiểm tra |
|---|---|---|
| Trước commit job | chưa có job được xác nhận | retry không tạo nhiều job cho cùng request identity |
| Sau job/outbox commit, trước publish | job và intent pending | dispatcher tìm lại intent, không mất việc |
| Sau publish, trước mark sent | bên nhận có thể đã nhận | phát lại cùng event ID; inbox chặn effect trùng |
| Sau row write, trước ACK | row và marker đã commit | replay không tăng counter/effect |
| Giữa row và marker ở thiết kế sai | có row nhưng không marker | test phải phát hiện duplicate; sửa boundary |
| Sau lease expiry, worker cũ ghi | owner mới đã takeover | storage từ chối token cũ |
| UI timeout | job có thể tiếp tục | tra job ID; không tự tạo import mới |
| Sau yêu cầu cancel, trước safe boundary | một số row đã commit | UI còn cancel_requested, không hứa rollback |
| Event revision cũ tới sau | read model mới hơn | revision không lùi |

Test crash thật phải cắt process/kết nối đúng vị trí rồi khởi động lại với persistence còn nguyên. Demo in-memory giữ model giữa các bước nên không thay được bài test này.

## 10. Retry, DLQ, Standard/FIFO và batch

Phân loại trước khi retry: lỗi mạng/rate limit có thể transient; thiếu cột bắt buộc thường permanent; lỗi lập trình cần sửa và có thể thành poison message. Dùng retry budget theo attempt/thời gian, backoff có jitter và giới hạn concurrency. Tránh nhiều tầng cùng retry làm nhân tải ngoài ý muốn.

Với Lambda/SQS, partial batch cần cấu hình `ReportBatchItemFailures` và trả ID message thất bại. Throw cả invocation khiến batch bị coi là lỗi; FIFO cần dừng sau lỗi đầu và trả cả phần chưa xử lý để giữ thứ tự. [AWS SQS error handling](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html).

Không áp policy xử lý song song tùy ý của Standard lên một FIFO message group. FIFO/transport dedup cũng không thay idempotency tại nơi ghi domain. Ordering tổng thể không cần thiết nếu chỉ cần ordering theo một aggregate; chọn phạm vi nhỏ nhất đúng với invariant.

DLQ không phải kho bỏ quên. Cần owner xử lý, cảnh báo tuổi message, quy trình sửa nguyên nhân và redrive có giới hạn. Redrive giữ logical identity phù hợp; nếu cố tạo identity mới để bypass dedup, phải coi đó là thao tác mới và giải thích hệ quả. Không dump payload gốc vào log để điều tra.

## 11. Cancellation, schema evolution và tài nguyên mồ côi

- Abort request browser chỉ dừng chờ/gửi ở client, không tự hủy job đã accepted. Tạo cancellation request có quyền và worker kiểm tra tại safe boundary.
- Nếu export đã tạo object nhưng DB chưa đánh dấu ready, dùng reconciliation/cleanup dựa vào identity và tuổi tài nguyên; đừng xóa mọi object không thấy trong một query tạm lỗi.
- File/job/event ghi schema/parser version. Worker đang deploy mới vẫn phải biết đọc job cũ hoặc reject có lý do; đừng replay dữ liệu cũ bằng parser mới mà không kiểm chứng thay đổi semantics.
- Có thể giữ decoder cũ hoặc migration explicit. Event mới nên thêm trường tương thích trước; consumer không được mặc định trường chưa có là hợp lệ.

## 12. Quyền và file không đáng tin

API kiểm tra session, membership và purpose trước khi cấp intent/enqueue/download. Worker đọc scope từ job tin cậy, không từ message body do client tùy ý chỉ định. Quyết định việc kiểm tra lại quyền khi chạy job: tài khoản có thể bị thu hồi trong lúc job chờ. Ghi rõ policy snapshot quyền hay quyền hiện hành; không âm thầm chọn.

Giới hạn byte/row/column/độ dài cell/thời gian parse; kiểm tra nội dung chứ không chỉ extension/MIME client. Không dùng object key từ người dùng để mở tài nguyên khác scope. Chặn công thức nguy hiểm khi xuất CSV theo policy ứng dụng spreadsheet, không coi escaping dấu phẩy là đủ.

URL ký là capability nhạy cảm: không ghi vào log, analytics hay error tracking. Dữ liệu test dùng sách giả. Error report chỉ cần row number + code + hướng sửa an toàn; tránh nhúng cả cell/file/session.

## 13. Quan sát và kiểm thử theo tầng

Log có cấu trúc: correlation ID, job ID, operation ID, attempt, owner/token, state transition, duration, error category. Không dùng ID cardinality cao làm metric label vô hạn. Metrics hữu ích: tuổi job chờ, thời gian không có progress, lease takeover, retry rate, outbox backlog/oldest age, DLQ count, accepted/rejected rows.

| Tầng | Điều cần chứng minh | Không thể thay thế |
|---|---|---|
| Pure engine | transition/invariant, deterministic replay | DB transaction, concurrency |
| Repository contract | unique key, rollback, revision/fencing conflict | IAM/CORS/cloud queue |
| API integration | quyền, DTO runtime, status/error contract | browser rendering |
| Fault integration | crash/restart/retry với persistence | tải thật và chi phí |
| Browser | loading/partial/cancel, thao tác bàn phím | worker durability |
| Cloud sandbox | policy/delivery/config service thật | mọi failure mode production |

Test quan trọng ngoài demo: hai worker tranh cùng operation; cùng key khác fingerprint; duplicate xuyên chunk; cursor có khoảng trống; quyền bị thu hồi; schema cũ; dispatcher crash; consumer crash sau side effect trước receipt; cancellation khi row đang commit. Nếu side effect không transactional với receipt, cần cơ chế idempotency của nơi nhận hoặc reconciliation, không chỉ thêm inbox table.

## 14. Chọn giải pháp nhỏ nhất đủ đúng

- **HTTP đồng bộ:** việc ngắn, có giới hạn, client có thể chờ; vẫn cần xử lý timeout/retry mơ hồ.
- **Job + queue:** việc dài hoặc cần hấp thụ tải; thêm job state, persistence, retry, DLQ và quan sát.
- **Workflow orchestrator:** nhiều bước/nhánh/chờ/cancel/compensation cần điều phối rõ; không bắt buộc cho một worker nhỏ.
- **Outbox:** khi write bền vững phải dẫn tới một event mà không muốn khoảng trống dual write; có chi phí dispatcher, cleanup và dedup consumer.

Đây là lựa chọn kiến trúc, không phải danh sách package phải cài cùng lúc. Khi tự làm sample, bắt đầu một row và một invariant, rồi thêm persistence/test concurrency trước khi đưa lên cloud. Chỉ triển khai AWS khi đã có budget, tài khoản sandbox, quyền tối thiểu, cleanup và bài test cụ thể cần service thật.

## 15. Bài tự triển khai từ số 0

1. Tự viết DTO import một sách và repository interface; validation runtime, tự kiểm tra behavior qua test.
2. Thêm operation identity/fingerprint, test gọi hai lần và gọi cùng key khác input.
3. Thêm DB adapter riêng; chứng minh row/marker/counter cùng commit bằng fault test.
4. Thêm queue adapter in-memory, rồi chạy hai consumer để hiểu race trước khi chọn broker thật.
5. Thêm outbox/inbox và crash-before-mark test; ghi rõ side effect nào atomic được.
6. Viết UI theo job state, không dùng spinner/toast làm nguồn sự thật; thử đóng tab rồi truy vấn lại job.

Mốc hoàn thành không phải “đã dùng S3/SQS”. Bạn cần giải thích được tại sao invariant còn đúng ở mỗi điểm crash, test nào chứng minh nó và phần nào vẫn chưa được kiểm chứng.

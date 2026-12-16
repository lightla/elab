# Giải pháp kỹ thuật qua ví dụ: thư viện sách cá nhân

Ví dụ thư viện sách cá nhân giúp giải thích pattern có thể áp dụng ở nhiều app. Code là trích đoạn/pseudocode TypeScript với các port/helper giả định; **chưa phải endpoint, demo hay adapter đã triển khai trong Lab**.

Bạn có thể triển khai các port bằng in-memory trước. Chưa cần AWS, Docker hoặc PostgreSQL. Khi chuyển sang cloud, phải kiểm thử riêng IAM, CORS, presign, delivery/retry và persistence.

## Ngữ cảnh chung

Một người tạo các **kệ sách**. Mỗi kệ có thành viên với quyền `reader` hoặc `editor`; người tạo là `owner`. Sách có mã do người học tự đặt, tiêu đề và ảnh bìa. Thành viên có thể lưu ghi chú đọc sách và file đính kèm private. Một website nội dung bên ngoài gửi cập nhật bài giới thiệu sách.

Các mã như `shelf-demo` và tiêu đề sách bên dưới chỉ là dữ liệu giả.

## 1. Upload ảnh bìa: tách cấp quyền khỏi truyền byte

### Vấn đề

Không muốn API giữ toàn bộ ảnh trong RAM hoặc chuyển byte hai lần. Nhưng người biết ID cuốn sách không được tự đổi bìa của kệ khác. Upload xong cũng chưa có nghĩa ảnh đã được kiểm tra và công bố.

### Luồng

```text
Trang sửa sách → API kiểm tra editor của kệ
             → tạo upload intent và key riêng cho ảnh
             → cấp presigned PUT URL có hạn
Browser → S3: gửi byte theo header đã ký
API/worker → kiểm tra object → ảnh hợp lệ → gắn vào sách
```

```ts
// Pseudocode server: session đã được xác thực, không lấy userId từ body.
async function requestBookCover(session: Session, input: CoverRequest) {
  await access.requireEditor(session.userId, input.shelfId);
  validateCoverMetadata(input); // giới hạn của app giả, kiểm tra ở server
  const book = await books.findInShelf(input.bookId, input.shelfId);
  if (!book) throw new NotFoundError();
  const intent = await uploads.createPending({
    ownerId: session.userId,
    shelfId: book.shelfId,
    bookId: book.id,
    expectedBytes: input.bytes,
  });
  return storage.signCoverUpload(intent); // key do server chọn
}
```

`storage` là port tự thiết kế, không phải API của AWS SDK. `signCoverUpload` phải ký operation/key/header đúng policy; không trao AWS credential cho client. URL có thể dùng lại tới khi hết hiệu lực và cùng key có thể bị ghi đè, nên không mặc định intent là one-time. [AWS presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html).

### Lỗi và kiểm thử

- Reader xin upload: bị từ chối trước khi ký URL; book ở kệ khác: không được cấp quyền.
- MIME khai báo là ảnh nhưng nội dung không phải ảnh: không công bố. Kiểm tra byte/size/checksum/giải mã ảnh ở phía xử lý tin cậy theo policy; checksum không phát hiện mọi nội dung nguy hiểm.
- Upload thành công nhưng confirm mất mạng: vẫn tra được intent, không bắt người dùng tạo thêm file vô hạn.
- Confirm và event cùng tới: một intent chỉ được finalize một lần theo thao tác có điều kiện, không dùng cờ trong RAM làm bảo đảm production.
- Bìa mới chưa sẵn sàng: giữ bìa cũ; chỉ đổi pointer sau xác nhận, sau đó mới xử lý cleanup theo chính sách.

### Đánh đổi

Direct upload giảm tải API, đổi lại cần quản lý intent, CORS, URL expiry và file mồ côi. Proxy upload qua API có thể dễ kiểm soát luồng hơn với file nhỏ nhưng API chịu byte/timeout. Không có lựa chọn tốt nhất cho mọi app.

## 2. Import danh mục sách: upload khác xử lý dữ liệu

### Vấn đề

Người học tải CSV chứa `bookCode,title`. Một dòng sai không nên khiến UI nói toàn bộ danh mục đã lưu. File lớn cần giới hạn RAM, worker concurrency và cách chạy lại sau lỗi.

```csv
bookCode,title
BK-001,Học web từng bước
BK-002,Ghi chép về JavaScript
```

### Luồng

```text
Upload CSV → API tạo job queued → queue → worker
                                       → stream parse/schema check
                                       → validate từng dòng
                                       → ghi theo chunk có giới hạn
                                       → lưu counters/error report
Trang import ← polling job status / thông báo có jobId
```

Trong ví dụ này **tự chọn partial success**: dòng hợp lệ được lưu, dòng sai có báo cáo riêng. App khác có thể chọn all-or-nothing; khi đó cần staging/transaction và kế hoạch publish khác, không thể chỉ đổi thông báo UI.

```ts
// Pseudocode port: không nhận CSV bằng split(',').
async function importBookRows(job: ImportJob) {
  for await (const chunk of parser.readValidatedChunks(job.objectRef)) {
    // Chạy các chunk lần lượt để có checkpoint/memory bound.
    // Bên trong chunk, mapBounded giới hạn số thao tác đồng thời.
    await mapBounded(chunk.rows, job.concurrency, async row => {
      if (!row.valid) return results.recordRejectedOnce(job.id, row.line);
      return catalog.commitRowOnce({
        operationKey: `${job.id}:${row.line}`,
        shelfId: job.shelfId, // từ job tin cậy, không tin trường trong CSV
        bookCode: row.value.bookCode,
        title: row.value.title,
      });
    });
    await checkpoints.recordCompletedChunk(job.id, chunk.id);
  }
}
```

`commitRowOnce` là **hợp đồng cần triển khai/test**, không phải một câu gọi hàm tự tạo exactly-once. Marker và thay đổi dữ liệu cần tính atomic phù hợp kho lưu trữ. Operation key dựa trên dòng chỉ hợp lý khi job gắn với file/version bất biến; đổi file hoặc parser mà giữ job cũ có thể sai.

### Lỗi và kiểm thử

- CSV có dấu phẩy/newline trong quoted field, BOM, dòng rỗng, header thiếu; dùng parser và schema có giới hạn.
- Hai dòng trùng `bookCode`: ví dụ tự chọn báo lỗi trùng trong file trước khi ghi; cần thiết kế validation hai giai đoạn nếu phải chắc chắn điều này trên toàn file. Đoạn worker trên chưa thể hiện giai đoạn đó.
- Worker crash sau ghi nhưng trước checkpoint: retry không tạo bản sách hoặc counter trùng.
- Queue giao lại message: lưu idempotency bền vững; lease hết hạn phải phục hồi được. In-memory chỉ mô phỏng, reset khi restart.
- Không tăng `processed` ngay khi đọc byte; tách `read`, `accepted`, `committed`, `rejected` với định nghĩa rõ.

### Đánh đổi

HTTP đồng bộ ít thành phần cho file nhỏ; async job tăng độ tin cậy/khả năng theo dõi nhưng thêm retry, state machine và cleanup. Queue buffer công việc; Step Functions chỉ cần khi nhiều bước/nhánh thật sự đáng điều phối, không bắt buộc cho mọi import. [AWS workflow practices](https://docs.aws.amazon.com/step-functions/latest/dg/sfn-best-practices.html).

## 3. Quyền tải ghi chú: scope và role thay vì đoán từ object key

### Vấn đề

Mỗi kệ có ghi chú private. Một reader được tải file ở kệ đã tham gia, nhưng không được đổi `shelfId` trong URL để xem file kệ khác. Biết ID/file key không phải có quyền.

### Luồng và code

```ts
// Pseudocode server; fileId là ID tài nguyên, không nhận raw S3 key từ browser.
async function downloadReadingNote(session: Session, fileId: string) {
  const file = await attachments.findById(fileId);
  if (!file) throw new NotFoundError();
  await access.requireReader(session.userId, file.shelfId);
  if (file.status !== 'ready') throw new FileNotReadyError();
  return storage.signPrivateDownload(file.objectRef);
}
```

Server lấy scope từ record và kiểm tra membership; không tin client gửi `role: owner`. Tùy chính sách, có thể trả cùng một thông báo not-found cho tài nguyên thiếu và không có quyền để hạn chế lộ tồn tại; đây là lựa chọn app mới, không có một đáp án chung.

### Lỗi và kiểm thử

- Chưa login; reader ở kệ khác; membership vừa bị thu hồi; file pending/quarantine.
- Kiểm tra cả API cấp URL và cache ứng dụng: query key cần chứa scope/người dùng ảnh hưởng kết quả; xóa cache khi đổi phiên phù hợp.
- URL đã ký còn hạn có thể vẫn dùng được sau khi membership bị thu hồi. Cần TTL ngắn hoặc cơ chế tải qua lớp luôn kiểm tra quyền nếu yêu cầu thu hồi ngay; đừng hứa thu hồi tức thì bằng việc ẩn nút.
- Không log URL tải private hoặc metadata cá nhân. CORS không phải authorization.

### Đánh đổi

URL ký cho download giảm tải server nhưng là capability có thời hạn. Download qua proxy dễ kiểm tra quyền mỗi lần hơn, đổi lại server chịu băng thông. Backend authorization là bắt buộc dù UI dùng phương án nào.

## 4. Đồng bộ bài giới thiệu sách: webhook → queue → read model

### Vấn đề

Một website nội dung giả gửi thay đổi bài giới thiệu sách. Request webhook phải phản hồi nhanh, nhưng nội dung có thể được cập nhật liên tiếp, gửi trùng hoặc đến sai thứ tự.

### Luồng

```text
Webhook → xác minh theo contract provider → ghi inbox bền vững
        → enqueue qua outbox/dispatcher → worker lấy nội dung tin cậy
        → normalize/validate → ghi read model theo revision
Trang giới thiệu sách → API đọc read model
```

```ts
// Pseudocode: commit inbox + outbox trong cùng boundary bền vững.
async function acceptArticleUpdate(request: WebhookRequest) {
  const verified = await webhookVerifier.verify(request);
  await inbox.acceptOnceAndSchedule({
    eventId: verified.eventId,
    contentId: verified.contentId,
    revision: verified.revision,
  });
  return { accepted: true }; // chưa có nghĩa read model đã cập nhật
}
```

Verifier phụ thuộc contract provider: chữ ký/HMAC phải dùng raw bytes, cách so sánh và timestamp/replay policy phù hợp nếu provider hỗ trợ; token check đơn thuần không được gọi là xác minh HMAC. Không tự đặt secret/header rồi tuyên bố tương thích mọi CMS.

### Lỗi và kiểm thử

- Event ID gửi hai lần: không enqueue effect trùng; inbox cần unique/conditional write, không check-then-set rời rạc.
- Ghi DB thành công nhưng publish queue lỗi: outbox dispatcher retry; nếu không có outbox phải có cơ chế đối soát khác.
- Revision cũ tới sau revision mới: conditional update không ghi đè dữ liệu mới. Không so chuỗi revision tùy tiện; dùng semantics provider hoặc tải trạng thái mới nhất.
- Worker nhận URL nội dung tùy ý: tránh fetch URL untrusted; dựng request từ cấu hình server/provider đã kiểm soát, không thành SSRF proxy.
- Notification tới UI chỉ báo “có thay đổi”, UI tải lại nguồn chuẩn; không coi event payload là dữ liệu đã xác thực toàn bộ.

### Đánh đổi

Webhook phản hồi nhanh nhưng thêm eventual consistency và replay. Đồng bộ trực tiếp trong request ít thành phần nhưng chịu timeout/provider retry. Inbox/outbox giải quyết ranh giới mất message, không tự làm side effect bên ngoài exactly-once.

## 5. Event/worker: thu nhỏ ảnh bìa và xử lý lỗi

### Vấn đề

Sau khi ảnh bìa được lưu, worker tạo thumbnail. Event có thể trùng, một ảnh bị lỗi nhưng các ảnh khác vẫn nên được xử lý, output không được trigger vòng lặp chính nó.

```text
Object ảnh gốc → sự kiện → queue → worker tạo thumbnail
Object thumbnail nằm ngoài phạm vi trigger ảnh gốc
Message lỗi → retry có giới hạn → DLQ + alarm/điều tra
```

S3 notifications là at-least-once; cần xử lý trùng và tránh trigger loop. Thiết kế này có thể dùng SQS, SNS fan-out hoặc EventBridge tùy nhu cầu, không bắt buộc cả ba cho một thumbnail. [AWS S3 notifications](https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html).

```ts
// Pseudocode cho batch Standard SQS, không áp nguyên lên FIFO.
async function handleCoverBatch(records: QueueRecord[]) {
  const failedIds = await mapBounded(records, 4, async record => {
    try {
      await thumbnails.processIdempotently(record);
      return null;
    } catch (error) {
      logger.error('cover_processing_failed', safeErrorMetadata(error));
      return record.messageId;
    }
  });
  return {
    batchItemFailures: failedIds
      .filter((id): id is string => id !== null)
      .map(itemIdentifier => ({ itemIdentifier })),
  };
}
```

Phải bật `ReportBatchItemFailures` ở mapping để Lambda dùng partial batch response. Dữ liệu lỗi vĩnh viễn cần chính sách reject/quarantine có lưu kết quả; lỗi tạm thời retry. Với FIFO cần giữ ordering và quy tắc trả các record chưa xử lý, không dùng nguyên vòng xử lý song song này. [Lambda/SQS errors](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html).

### Kiểm thử và đánh đổi

Một record lỗi không khiến UI nói cả batch thành công. Replay không tạo thumbnail/effect trùng; lỗi sau ghi output nhưng trước marker phải có hướng phục hồi. Concurrency 4 chỉ là lựa chọn giả cho bài học, không phải cấu hình production khuyến nghị. Queue cải thiện backpressure, đổi lại có visibility timeout, DLQ và chi phí vận hành.

## 6. Export danh sách sách: UI không giữ request mãi

### Vấn đề và luồng

Người học export kệ sách ra CSV. Tạo file có thể lâu; đóng tab không nên làm người dùng phải tạo lại mọi lần.

```text
Nút Export → API kiểm tra quyền → trả job ID
Worker → đọc có giới hạn → stream CSV an toàn → lưu artifact
UI → polling job → ready → API kiểm tra quyền → cấp link tải
```

```ts
type ExportView =
  | { status: 'queued'; jobId: string }
  | { status: 'running'; jobId: string }
  | { status: 'ready'; artifactId: string }
  | { status: 'failed'; errorCode: string };
// Query key ví dụ: ['book-export', sessionScope, jobId]
// Chỉ polling khi queued/running; abort request khi unmount.
```

### Lỗi và kiểm thử

- File có công thức spreadsheet: áp policy export an toàn; CSV escaping không tự chống formula injection.
- Người dùng mất quyền trong khi job chạy: kiểm tra quyền khi cấp download, không chỉ lúc tạo job.
- File đã hết retention: trả trạng thái rõ, cho tạo lại; không giữ link ký hết hạn trong cache vô thời hạn.
- Request UI timeout: hiển thị “chưa xác nhận”, tra job trước khi tạo lại; 202 accepted không phải ready.
- Error/report/log chỉ dùng mã lỗi và correlation ID tự tạo; không log nội dung ghi chú hoặc URL ký.

### Đánh đổi

Job/artifact phục vụ tải lại và retry, nhưng cần quota, cleanup và quyết định snapshot dữ liệu lúc export. Export trực tiếp trong response có thể đủ cho tập dữ liệu nhỏ. Hai hướng dùng cùng nguyên lý quyền/giới hạn dữ liệu, không bắt buộc cùng số lớp.

## Tự dựng sample app từ những pattern này

1. Làm kệ/sách bằng repository in-memory và role giả lập local; viết test scope trước.
2. Dùng object-storage port giả và job store in-memory; hiển thị rõ mất dữ liệu sau restart.
3. Mô phỏng lỗi/trùng/crash/timeout, kiểm tra invariant thay vì chỉ bấm happy path.
4. Chọn một khả năng để thay adapter thật: storage, queue hoặc persistence. Không đổi tất cả cùng lúc.
5. Khi dùng cloud, tạo tài nguyên học độc lập và kiểm thử quyền/chi phí riêng; không dùng cấu hình hoặc account của hệ thống tham khảo.

Đọc [nguyên lý file workflows](aws-file-workflows.md) cho semantics AWS, multipart, CORS, ordering, DLQ và checklist. Thư viện dùng chung là một ngữ cảnh giải thích, không phải chỉ định bạn bắt buộc xây sản phẩm về sách.

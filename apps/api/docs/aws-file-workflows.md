# Kiến thức chung: file, object storage và xử lý bất đồng bộ

Để đọc cùng một ngữ cảnh cụ thể, xem [sáu pattern qua thư viện sách cá nhân](solution-patterns.md): upload ảnh bìa, import danh mục, quyền tải ghi chú, webhook bài giới thiệu, worker thumbnail và export CSV. Tất cả là ví dụ tự viết, không phải tính năng đã triển khai trong Lab.

Các mô hình và pseudocode dưới đây là đề xuất giáo dục, không phải hệ thống đã triển khai. Không cần bật AWS, Docker hay PostgreSQL để đọc/học.

## 1. Tách đúng các bài toán

| Bài toán | Kết quả cần đạt | Không đồng nghĩa với |
| --- | --- | --- |
| Upload | Đưa byte vào nơi lưu trữ | File đã an toàn hoặc đã import thành công |
| Download | Cấp quyền lấy byte | Công khai bucket hoặc bỏ quyền API |
| Import | Parse, validate và áp dụng dữ liệu | Chỉ đưa file lên S3 |
| Export | Tạo file từ dữ liệu, rồi cấp quyền tải | Giữ mọi record trong RAM của request HTTP |
| Notification | Báo một thay đổi cần xử lý | Xác nhận công việc nghiệp vụ hoàn tất |

S3 là object storage: bucket chứa object theo key. Key có dấu `/` không biến S3 thành filesystem có thư mục/giao dịch nhiều file. Cần tự thiết kế metadata/job state và quyền ở application. Strong consistency của object operations không bảo đảm worker/read model của ứng dụng đã xử lý xong. [S3 overview và consistency](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html).

## 2. Upload trực tiếp bằng presigned URL

```text
Browser → API: xin quyền upload metadata
API: kiểm tra người dùng/phạm vi/quota, chọn object key
API → Browser: URL ký có hạn và header cần gửi
Browser → object storage: gửi byte
API/worker: kiểm tra object và chuyển trạng thái tiếp theo
```

Presigned URL cấp quyền giới hạn theo operation/key và thời gian, dựa vào quyền của principal ký. Không gửi AWS secret xuống browser. URL có thể được dùng lại đến khi hết hiệu lực; không mặc định là one-time token. Ghi cùng key có thể thay object cũ, nên thiết kế key/version/overwrite policy có chủ ý. Thời hạn credential tạm có thể ngắn hơn thời hạn URL. Không ghi URL ký vào log, analytics hoặc báo lỗi. [Presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html).

API xác nhận sau upload hoặc event storage là lựa chọn thiết kế; nếu dùng cả hai phải cùng cập nhật một state machine/idempotency boundary, tránh khởi động import hai lần.

## 3. An toàn file không kết thúc ở presign

- Giữ dữ liệu private; cấp quyền tối thiểu theo thao tác và phạm vi. Không coi filename/object key do client gửi là quyền truy cập.
- Xác minh kích thước, định dạng thực, checksum và policy nội dung theo nhu cầu. Extension/Content-Type khai báo có thể sai; checksum kiểm tra toàn vẹn không chứng minh file không có mã độc.
- Có thể dùng vùng cách ly trước khi cho người khác tải. Tách quyền upload khỏi quyền công bố nội dung.
- Không biến giới hạn UI thành enforcement server. Presigned PUT không tự áp mọi giới hạn size nghiệp vụ; cơ chế kiểm soát phải được chọn và kiểm tra rõ.

Đây là checklist thiết kế, không phải chứng nhận bảo mật hoàn chỉnh. [S3 security practices](https://docs.aws.amazon.com/AmazonS3/latest/userguide/security-best-practices.html).

CORS cho phép browser tương tác cross-origin theo origin/method/header được cấu hình; không thay IAM, URL signature hoặc authorization application. Request chạy được ngoài browser không có nghĩa CORS browser đã đúng. [S3 CORS](https://docs.aws.amazon.com/AmazonS3/latest/userguide/cors.html).

## 4. File lớn và multipart

Multipart chia object thành các part: có thể upload/retry từng part rồi complete. Cần quản lý upload ID, danh sách part và trạng thái complete/abort. Hủy request browser không tự đảm bảo multipart upload đã bị abort; phải có cleanup cho upload bỏ dở và kiểm soát chi phí part chưa hoàn tất. Giới hạn concurrency thay vì bắn mọi part đồng thời. Đừng mặc định ETag là MD5 của toàn file. [Multipart upload](https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html).

## 5. Import bất đồng bộ

```text
File đã lưu → job được chấp nhận → queue → worker
                                         ├─ parse + validate
                                         ├─ xử lý theo chunk có giới hạn
                                         └─ lưu progress và kết quả/lỗi
UI ← polling hoặc notification ← job status
```

Mô hình gợi ý, không phải yêu cầu mọi app phải dùng đủ dịch vụ:

```ts
type ImportState =
  | { status: 'queued'; jobId: string }
  | { status: 'running'; processed: number; rejected: number }
  | { status: 'succeeded'; processed: number }
  | { status: 'partial'; processed: number; rejected: number }
  | { status: 'failed'; errorCode: string };
```

Lưu checkpoint/counters có nghĩa rõ: số dòng đọc khác số dòng validate, ghi thành công và commit bền vững. Chọn chính sách atomic whole-file hay partial success trước khi viết worker. Đây là quyết định của app mới, không trích quy tắc dự án nào.

CSV/Excel cần xem encoding/BOM, header/schema version, dòng trống, delimiter, giới hạn dòng/cell và định dạng ngày/số. CSV không được parse bằng `split(',')` khi có quoted field/newline. File nén cần giới hạn kích thước sau giải nén; export cho spreadsheet cần xử lý formula injection. Stream/chunk giúp giới hạn RAM nhưng không tự giải quyết uniqueness, concurrency, authorization hoặc rollback.

Queue giữ message tham chiếu job/object, không phải nơi nhét cả file. Lambda event source mapping poll SQS và chuyển một batch tới handler; thành công và acknowledge khác với chỉ log “đã nhận”. [Lambda với SQS](https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html).

## 6. Duplicate, ordering và idempotency

S3 notifications được thiết kế at-least-once: phải chịu được event trùng. Không để worker ghi output quay lại đúng prefix đang trigger chính nó, tạo vòng lặp. Không mặc định có S3 event tới SQS FIFO trực tiếp; khi cần kiến trúc đó hãy kiểm tra destination hỗ trợ. [S3 notifications](https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html).

Không dựa vào thứ tự event đến. `sequencer` chỉ hữu ích để so thứ tự thay đổi của cùng object key, không so giữa mọi object. Decode key từ event theo encoding quy định, tránh tự nối key từ chuỗi chưa decode. [Event structure](https://docs.aws.amazon.com/AmazonS3/latest/userguide/notification-content-structure.html).

Thiết kế idempotency cần bền vững: operation ID/object identity/version phù hợp, unique constraint hoặc conditional write, lease/lock timeout và trạng thái completed. `if (!seen) { apply(); markSeen(); }` không an toàn khi hai worker chạy cùng lúc hoặc crash sau side effect trước mark. Set trong RAM chỉ dùng cho mô phỏng local. Không hứa exactly-once cho toàn pipeline chỉ vì có deduplication.

## 7. Retry, partial batch và DLQ

Phân biệt lỗi tạm thời (timeout/throttling) với lỗi dữ liệu vĩnh viễn. Backoff/jitter, visibility timeout, giới hạn lần thử và worker concurrency phải phù hợp tài nguyên phía sau. Catch rồi chỉ log có thể làm transport hiểu là xử lý thành công.

Với Lambda/SQS, muốn chỉ retry message lỗi phải bật `ReportBatchItemFailures` ở event source mapping và trả đúng danh sách thất bại. Nếu throw toàn invocation, cả batch có thể bị retry; FIFO cần giữ quy tắc ordering khi dừng/xử lý phần còn lại. [SQS error handling](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html).

DLQ cách ly message lỗi để điều tra; không tự sửa dữ liệu. Cần alarm, retention/redrive policy và quy trình replay sau khi sửa nguyên nhân. Replay vẫn phải idempotent; không dump payload nhạy cảm để debug. [SQS DLQ](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html).

## 8. Export, workflow và vận hành

Export lớn có thể tạo job → worker stream dữ liệu → lưu artifact → báo ready → API kiểm tra quyền mới cấp link tải. Không coi bucket listing là danh sách file được phép xem. Theo dõi artifact expiry, file mồ côi và lifecycle; log correlation ID/counters thay vì nội dung file.

Step Functions phù hợp khi cần điều phối nhiều bước/retry/nhánh và timeout rõ, không bắt buộc cho một worker đơn giản. Truyền tham chiếu S3 thay vì file lớn trong state payload; chọn loại workflow và retry theo đặc tính thực tế, kiểm tra cấu hình trước khi sử dụng. [Workflow practices](https://docs.aws.amazon.com/step-functions/latest/dg/sfn-best-practices.html).

## 9. Tự luyện trước khi dùng cloud

Viết adapter object storage và queue in-memory bằng dữ liệu tự tạo. Không cần PostgreSQL hoặc AWS credentials. Đây là bài tập đề xuất, chưa phải demo đã được triển khai trong tài liệu này.

Tự kiểm tra các trường hợp:

1. Upload thành công nhưng confirm/event bị trễ hoặc tới hai lần.
2. Một file sai schema, một chunk sai, hoặc worker crash giữa chừng.
3. Hai worker nhận cùng job; retry không tạo dữ liệu trùng.
4. Hủy multipart; file mồ côi được dọn nhưng không xóa nhầm file hợp lệ.
5. User không có quyền không được cấp link, kể cả biết object key.
6. UI không báo import xong chỉ vì upload đã xong; timeout hiển thị chưa xác nhận thay vì kết luận thất bại chắc chắn.
7. Log/error report không chứa credentials, URL ký, file content hoặc định danh thật.

Mock giúp hiểu boundary và state machine; không chứng minh IAM, S3 event delivery, presign, CORS hay semantics queue thật đã đúng. Khi triển khai cloud cần integration test riêng với tài nguyên học tập độc lập và kiểm soát chi phí.

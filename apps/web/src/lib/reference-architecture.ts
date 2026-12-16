export const architectureFlow = `React/Next UI → form/schema → API adapter → HTTP → Nest controller/service
  ├─ UI state / URL / server cache                     ├─ repository → SQL/NoSQL
  ├─ identity/session                                 └─ job → queue → worker
  └─ realtime (optional)
Các nhánh optional: object storage/CDN · email · payment · observability
Hạ tầng: reverse proxy/API gateway → Node/container/function theo nhu cầu.`;

export const infrastructureRoles = [
  ['API Gateway', 'Cửa vào HTTP, route và authorizer; không thay nghiệp vụ backend.'],
  ['Lambda / ECS Fargate', 'Function và container là hai mô hình thực thi; chọn theo tải và cách vận hành.'],
  ['Cognito / IAM', 'Identity người dùng khác quyền của workload trên AWS.'],
  ['SQL / DynamoDB', 'Chọn mô hình dữ liệu theo access pattern; nhiều kho cần policy đồng bộ và đối soát.'],
  ['S3 / CloudFront / Route 53', 'Object storage, phân phối nội dung và DNS là ba vai trò.'],
  ['SQS / SNS / Step Functions', 'Queue, pub/sub và orchestration giải quyết những nhu cầu khác nhau.'],
  ['AppSync', 'GraphQL/realtime có thể bổ sung REST nếu cần cập nhật trực tiếp.'],
  ['SES', 'Dịch vụ email; tách intent, delivery và retry.'],
  ['SSM / KMS', 'Cấu hình/parameter khác quản lý khóa; chỉ truy cập từ server với quyền hẹp.'],
  ['VPC / security group', 'Ranh giới mạng và luật truy cập.'],
  ['CloudWatch', 'Log, metric, alarm; không log token/password.'],
  ['CDK / CodePipeline / CodeBuild', 'IaC và pipeline build/deploy; luôn có kiểm tra và rollback.'],
] as const;

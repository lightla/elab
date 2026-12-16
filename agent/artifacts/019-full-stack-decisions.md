# 019 — Vai trò trước, công cụ sau

Yêu cầu: chỉ dùng một lựa chọn chính mỗi vai trò, nhưng hiểu các alternatives giống/khác và lúc nào nên chọn. Phạm vi FE/BE/infrastructure/tooling, không giới hạn AWS. Không cài toàn bộ stack tham khảo hoặc triển khai cloud.

## Đầu ra

`/stack`: so sánh lựa chọn, roadmap và vai trò hạ tầng. `tool-catalog.json` chỉ giữ tên công cụ, `tool-purpose.ts` giải thích mục đích; không lưu provenance.

## Phân biệt bắt buộc

- Vai trò khác nhau có thể bổ sung: OpenAPI contract → generator → transport → cache → UI. Không nói Hey API thay Swagger.
- Same-role alternatives không có nghĩa thay import là xong: API, lifecycle, style, migration và vận hành khác nhau.
- Material Design là design system, Material UI là React library; Ant Design và shadcn là các hướng UI chính có trade-off khác nhau.
- Chỉ kiểm kê direct declarations, không hứa exhaustive transitive graph. Static imports có thể type-only; file config/generated/vendor bị loại khỏi scan. Source cloud không chứng minh deployed.
- Báo cáo backend có chọn mẫu ở `019-backend-stack-evidence.md`; import undeclared như MBC task/Nest config được ghi riêng, không che giấu bằng snapshot direct manifests.

## Tài liệu chính thức đã đối chiếu

- [Ant Design](https://ant.design/docs/react/introduce/), [Material UI](https://mui.com/material-ui/getting-started/).
- [Nest Swagger](https://docs.nestjs.com/openapi/introduction), [Hey API](https://heyapi.dev/), [Orval](https://orval.dev/), [OpenAPI Generator TypeScript fetch](https://openapi-generator.tech/docs/generators/typescript-fetch/).
- [Amplify server context](https://docs.amplify.aws/nextjs/frontend/local-context/), [Apollo](https://www.apollographql.com/docs/react).
- [Valibot](https://valibot.dev/guides/introduction/), [Auth.js](https://authjs.dev/), [Drizzle](https://orm.drizzle.team/docs/overview), [BullMQ](https://docs.bullmq.io/), [CDK](https://docs.aws.amazon.com/cdk/v2/guide/home.html).

## Kiểm tra

Web lint/build PASS. Đối chiếu 328 dependency declarations với manifest nguồn PASS. Production HTML có đủ 159 package và các chủ đề chính, cột mục đích PASS. Browser thao tác anchor/disclosure và bảng manifest PASS. Không chứng nhận runtime cloud hay mọi alternative hoạt động trong Next hiện tại; cần triển khai/test riêng khi chọn công cụ đó. Không thay package manifests/lockfile, không push trong yêu cầu cập nhật nội dung này.

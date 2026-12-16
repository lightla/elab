import type { Lesson } from './lessons';

export const renderingLessons: Lesson[] = [
  {
    "slug": "render-cycle",
    "title": "Render & Commit",
    "group": "React",
    "description": "UI là phép chiếu thuần từ state; commit chỉ đổi DOM cần thiết.",
    "why": "Render có thể chạy lại hoặc bị bỏ; không tạo side effect trong render.",
    "source": "apps/web/src/components/lab/rendering/core-demos.tsx · https://react.dev/learn/render-and-commit",
    "code": "const greeting = `Xin chào ${name}`; // thuần từ state\nreturn <p>{greeting}</p>;",
    "exercise": "Đổi tên rồi cập nhật state khác.",
    "check": "Lời chào không cần đổi khi chỉ số khác đổi."
  },
  {
    "slug": "state-snapshots",
    "title": "State Snapshots",
    "group": "React",
    "description": "Closure của timeout giữ state ở lần render tạo handler.",
    "why": "setState yêu cầu render mới, không sửa biến trong handler đang chạy.",
    "source": "apps/web/src/components/lab/rendering/core-demos.tsx · https://react.dev/learn/state-as-a-snapshot",
    "code": "const timer = setTimeout(() => show(count), 1000);\n// count thuộc snapshot tạo callback, show là callback hiển thị.",
    "exercise": "Chụp rồi tăng số trước một giây; thử chụp lại.",
    "check": "Kết quả giữ số khi chụp, timer trước bị hủy."
  },
  {
    "slug": "effect-dependencies",
    "title": "Effect Dependencies",
    "group": "React",
    "description": "Subscription local theo phòng với dependency đầy đủ và cleanup.",
    "why": "Đưa handler vào effect để tránh dependency function thay đổi không cần thiết.",
    "source": "apps/web/src/components/lab/rendering/core-demos.tsx · https://react.dev/reference/react/useEffect",
    "code": "useEffect(() => {\n  const receive = () => setMessages(xs => [...xs, room]);\n  rooms.addEventListener(room, receive);\n  return () => rooms.removeEventListener(room, receive);\n}, [room]); // room là dependency thật",
    "exercise": "Gửi tin, đổi phòng, gửi tiếp và gõ ghi chú.",
    "check": "Chỉ listener của phòng hiện tại nhận tin, không nhân đôi trong Strict Mode."
  },
  {
    "slug": "memoization",
    "title": "Memoization",
    "group": "React",
    "description": "memo, useMemo và useCallback phối hợp qua props thật.",
    "why": "Identity ổn định giúp tối ưu; không dựa vào cache để logic đúng. Compiler khi bật có thể tự memo hóa.",
    "source": "apps/web/src/components/lab/rendering/core-demos.tsx · https://react.dev/reference/react/memo",
    "code": "const items = useMemo(() => topics.filter(matches), [matches]);\n// matches phải ổn định nếu muốn cache được tái sử dụng.",
    "exercise": "Đổi state cha khác rồi lọc và chọn chủ đề.",
    "check": "UI vẫn đúng kể cả khi bỏ memo; Profiler mới giúp đánh giá hiệu năng."
  },
  {
    "slug": "transitions",
    "title": "Transitions & Actions",
    "group": "React",
    "description": "Action bất đồng bộ local có pending, input vẫn cập nhật riêng.",
    "why": "Transition ưu tiên cập nhật UI, không chuyển CPU sang worker.",
    "source": "apps/web/src/components/lab/rendering/concurrency-demos.tsx · https://react.dev/reference/react/useTransition",
    "code": "startTransition(async () => {\n  const result = await saveLocal(); // I/O local, không busy-loop\n  startTransition(() => setResult(result)); // đánh dấu lại sau await\n});",
    "exercise": "Lưu bản nháp rồi tiếp tục gõ trong lúc chờ.",
    "check": "Kết quả là snapshot lúc bấm; pending kết thúc, không gửi backend."
  },
  {
    "slug": "deferred-value",
    "title": "Deferred Value",
    "group": "React",
    "description": "List memo gồm 180 mục nhận giá trị truy vấn ưu tiên thấp hơn input.",
    "why": "Cho phép React giữ kết quả cũ khi chuẩn bị UI mới, không thêm độ trễ cố định.",
    "source": "apps/web/src/components/lab/rendering/concurrency-demos.tsx · https://react.dev/reference/react/useDeferredValue",
    "code": "const deferred = useDeferredValue(query);\n// query đi vào input; deferred đi vào list memo.\n<DeferredList query={deferred} />;",
    "exercise": "Gõ React, Next, rồi xóa truy vấn.",
    "check": "Kết quả cuối khớp input; pending có thể không nhìn thấy trên máy nhanh."
  },
  {
    "slug": "suspense",
    "title": "Suspense, use & Error Boundary",
    "group": "React",
    "description": "Đọc Promise local ổn định với fallback và thử lỗi/reset.",
    "why": "Promise tạo trong event và giữ trong state; không tạo lại khi render retry.",
    "source": "apps/web/src/components/lab/rendering/suspense-demo.tsx · https://react.dev/reference/react/use",
    "code": "// Trong event: tạo resource một lần, giữ Promise trong state.\nconst next = createResource(fail);\nsetResource(next); // không gọi createResource trong render",
    "exercise": "Thử thành công, thử lỗi rồi tải lại; rời bài khi đang chờ.",
    "check": "Fallback xuất hiện; lỗi tới boundary; key mới reset boundary và timer được dọn."
  },
  {
    "slug": "portals",
    "title": "Portals & Native Dialog",
    "group": "React",
    "description": "createPortal đổi vị trí DOM, showModal cung cấp modal và focus.",
    "why": "Portal không tự làm accessibility; native dialog quản lý inert và Escape.",
    "source": "apps/web/src/components/lab/rendering/portals-demo.tsx · https://react.dev/reference/react-dom/createPortal · https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal",
    "code": "// Event handler: lấy target sau khi DOM đã tồn tại.\nconst opener = event.currentTarget;\nsetTarget({ body: opener.ownerDocument.body, opener });",
    "exercise": "Mở hộp thoại, dùng Tab, Escape và mở lại rồi đóng.",
    "check": "Focus ở trong modal, trở về nút mở sau khi đóng."
  }
];


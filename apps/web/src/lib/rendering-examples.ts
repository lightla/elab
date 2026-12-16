import type { Example } from './lesson-examples';

export const renderingExamples: Record<string, Example[]> = {
  "render-cycle": [
    {
      "title": "1. Cơ chế chính",
      "code": "const greeting = `Xin chào ${name}`; // thuần từ state\nreturn <p>{greeting}</p>;",
      "explanation": "Đoạn rút gọn minh họa cơ chế; xem demo đầy đủ để có khai báo và UI. Nguồn: https://react.dev/learn/render-and-commit"
    },
    {
      "title": "2. Vòng đời và giới hạn",
      "code": "setVersion(n => n + 1); // event yêu cầu render\n// React tính JSX rồi commit phần DOM khác trước.",
      "explanation": "Đọc cùng demo chạy local và cleanup trong file source. Nguồn chính thức: https://react.dev/learn/render-and-commit"
    }
  ],
  "state-snapshots": [
    {
      "title": "1. Cơ chế chính",
      "code": "const timer = setTimeout(() => show(count), 1000);\n// count thuộc snapshot tạo callback, show là callback hiển thị.",
      "explanation": "Đoạn rút gọn minh họa cơ chế; xem demo đầy đủ để có khai báo và UI. Nguồn: https://react.dev/learn/state-as-a-snapshot"
    },
    {
      "title": "2. Vòng đời và giới hạn",
      "code": "setCount(n => n + 1); // updater nhận state đang chờ\n// Cleanup timer trong effect khi component unmount.",
      "explanation": "Đọc cùng demo chạy local và cleanup trong file source. Nguồn chính thức: https://react.dev/learn/state-as-a-snapshot"
    }
  ],
  "effect-dependencies": [
    {
      "title": "1. Cơ chế chính",
      "code": "useEffect(() => {\n  const receive = () => setMessages(xs => [...xs, room]);\n  rooms.addEventListener(room, receive);\n  return () => rooms.removeEventListener(room, receive);\n}, [room]); // room là dependency thật",
      "explanation": "Đoạn rút gọn minh họa cơ chế; xem demo đầy đủ để có khai báo và UI. Nguồn: https://react.dev/reference/react/useEffect"
    },
    {
      "title": "2. Vòng đời và giới hạn",
      "code": "// rooms là EventTarget ổn định ngoài component.\nrooms.dispatchEvent(new Event(room)); // chỉ phát ở event handler",
      "explanation": "Đọc cùng demo chạy local và cleanup trong file source. Nguồn chính thức: https://react.dev/reference/react/useEffect"
    }
  ],
  "memoization": [
    {
      "title": "1. Cơ chế chính",
      "code": "const items = useMemo(() => topics.filter(matches), [matches]);\n// matches phải ổn định nếu muốn cache được tái sử dụng.",
      "explanation": "Đoạn rút gọn minh họa cơ chế; xem demo đầy đủ để có khai báo và UI. Nguồn: https://react.dev/reference/react/memo"
    },
    {
      "title": "2. Vòng đời và giới hạn",
      "code": "const choose = useCallback(item => setChosen(item), []);\nconst List = memo(function List({ items, onChoose }) {\n  return items.map(item => <button key={item} onClick={() => onChoose(item)}>{item}</button>);\n});",
      "explanation": "Đọc cùng demo chạy local và cleanup trong file source. Nguồn chính thức: https://react.dev/reference/react/memo"
    }
  ],
  "transitions": [
    {
      "title": "1. Cơ chế chính",
      "code": "startTransition(async () => {\n  const result = await saveLocal(); // I/O local, không busy-loop\n  startTransition(() => setResult(result)); // đánh dấu lại sau await\n});",
      "explanation": "Đoạn rút gọn minh họa cơ chế; xem demo đầy đủ để có khai báo và UI. Nguồn: https://react.dev/reference/react/useTransition"
    },
    {
      "title": "2. Vòng đời và giới hạn",
      "code": "const [pending, startTransition] = useTransition();\n// Input dùng setDraft trực tiếp; nút lưu disabled={pending}.",
      "explanation": "Đọc cùng demo chạy local và cleanup trong file source. Nguồn chính thức: https://react.dev/reference/react/useTransition"
    }
  ],
  "deferred-value": [
    {
      "title": "1. Cơ chế chính",
      "code": "const deferred = useDeferredValue(query);\n// query đi vào input; deferred đi vào list memo.\n<DeferredList query={deferred} />;",
      "explanation": "Đoạn rút gọn minh họa cơ chế; xem demo đầy đủ để có khai báo và UI. Nguồn: https://react.dev/reference/react/useDeferredValue"
    },
    {
      "title": "2. Vòng đời và giới hạn",
      "code": "const stale = query !== deferred;\n// Đây không phải debounce và không tự giảm request mạng.",
      "explanation": "Đọc cùng demo chạy local và cleanup trong file source. Nguồn chính thức: https://react.dev/reference/react/useDeferredValue"
    }
  ],
  "suspense": [
    {
      "title": "1. Cơ chế chính",
      "code": "// Trong event: tạo resource một lần, giữ Promise trong state.\nconst next = createResource(fail);\nsetResource(next); // không gọi createResource trong render",
      "explanation": "Đoạn rút gọn minh họa cơ chế; xem demo đầy đủ để có khai báo và UI. Nguồn: https://react.dev/reference/react/use"
    },
    {
      "title": "2. Vòng đời và giới hạn",
      "code": "function Result({ promise }) {\n  const value = use(promise); // pending → Suspense; rejection → boundary\n  return <p>{value}</p>;\n}",
      "explanation": "Đọc cùng demo chạy local và cleanup trong file source. Nguồn chính thức: https://react.dev/reference/react/use"
    }
  ],
  "portals": [
    {
      "title": "1. Cơ chế chính",
      "code": "// Event handler: lấy target sau khi DOM đã tồn tại.\nconst opener = event.currentTarget;\nsetTarget({ body: opener.ownerDocument.body, opener });",
      "explanation": "Đoạn rút gọn minh họa cơ chế; xem demo đầy đủ để có khai báo và UI. Nguồn: https://react.dev/reference/react-dom/createPortal"
    },
    {
      "title": "2. Vòng đời và giới hạn",
      "code": "useEffect(() => {\n  const node = dialog.current;\n  node?.showModal(); // sau commit\n  return () => { node?.close(); opener.focus(); };\n}, [opener]);",
      "explanation": "Đọc cùng demo chạy local và cleanup trong file source. Nguồn chính thức: https://react.dev/reference/react-dom/createPortal"
    }
  ]
};


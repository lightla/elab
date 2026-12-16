export const scenarioNames = ['happy-path', 'duplicate-event', 'crash-after-write', 'lease-recovery', 'poison-message', 'permission-denied', 'stale-event', 'outbox-recovery'] as const;
export type ScenarioName = (typeof scenarioNames)[number];

type Snapshot = {
  clock: number;
  jobStatus: string;
  books: Array<{ code: string; title: string }>;
  messages: Array<{ id: string; attempt: number; status: string }>;
  outbox: Array<{ id: string; status: string }>;
  processedOperations: string[];
  quarantine: string[];
  effects: number;
  notificationEffects: number;
  receivedEvents: string[];
  logs: string[];
};
type Result = {
  title: string;
  steps: Array<{ label: string; explanation: string; snapshot: Snapshot }>;
  summary: string;
  limitations: string;
};
type Event = { operation: string; code: string; title: string; revision: number };
type Lease = { owner: string; fence: number; until: number };
type Model = Snapshot & { revisions: Record<string, number>; lease?: Lease; fence: number; consumedEvents: string[] };

const titles: Record<ScenarioName, string> = {
  'happy-path': 'Nhập sách thành công',
  'duplicate-event': 'Sự kiện được giao trùng',
  'crash-after-write': 'Dừng sau ghi, trước xác nhận',
  'lease-recovery': 'Thu hồi lượt xử lý hết hạn',
  'poison-message': 'Thông điệp lỗi và hàng đợi cách ly',
  'permission-denied': 'Từ chối quyền trước tác động',
  'stale-event': 'Phiên bản cũ đến muộn',
  'outbox-recovery': 'Khôi phục bộ phát thông báo',
};

function initial(): Model {
  return { clock: 0, jobStatus: 'Chờ xử lý', books: [], messages: [], outbox: [], processedOperations: [], quarantine: [], effects: 0, notificationEffects: 0, receivedEvents: [], consumedEvents: [], logs: [], revisions: {}, fence: 0 };
}

function snapshot(state: Model): Snapshot {
  // Chỉ xuất dữ liệu quan sát; mỗi bước sở hữu toàn bộ bản sao của nó.
  return {
    clock: state.clock, jobStatus: state.jobStatus, effects: state.effects,
    notificationEffects: state.notificationEffects, receivedEvents: [...state.receivedEvents],
    books: state.books.map((book) => ({ ...book })),
    messages: state.messages.map((message) => ({ ...message })),
    outbox: state.outbox.map((intent) => ({ ...intent })),
    processedOperations: [...state.processedOperations], quarantine: [...state.quarantine], logs: [...state.logs],
  };
}

function enqueue(state: Model, id: string) {
  state.messages.push({ id, attempt: 0, status: 'Chờ nhận' });
}

function receive(state: Model, id: string) {
  const message = state.messages.find((item) => item.id === id);
  if (!message || !['Chờ nhận', 'Chờ thử lại'].includes(message.status)) throw new Error('Thông điệp không sẵn sàng để nhận');
  message.attempt += 1;
  message.status = 'Đang xử lý';
  state.jobStatus = 'Đang xử lý';
  return message;
}

function acquire(state: Model, owner: string): Lease {
  if (state.lease && state.clock < state.lease.until) throw new Error('Lượt xử lý vẫn thuộc chủ hiện tại');
  const lease = { owner, fence: ++state.fence, until: state.clock + 5 };
  state.lease = lease;
  state.logs.push(`Cấp lượt cho ${owner}, hàng rào ${lease.fence}, hết hạn tại ${lease.until}.`);
  return { ...lease };
}

function authorize(state: Model, permitted: boolean): boolean {
  if (!permitted) {
    state.jobStatus = 'Bị từ chối quyền';
    state.logs.push('Kiểm tra quyền thất bại trước khi đưa tin vào hàng đợi, ghi sách, dấu xử lý và ý định phát.');
  }
  return permitted;
}

function commit(state: Model, event: Event, permitted: boolean, lease?: Lease) {
  if (!authorize(state, permitted)) return;
  if (lease && (!state.lease || lease.owner !== state.lease.owner || lease.fence !== state.lease.fence || state.clock >= state.lease.until)) {
    state.logs.push(`Từ chối chủ cũ ${lease.owner}: hàng rào hoặc thời hạn không còn hợp lệ.`);
    return;
  }
  if (state.processedOperations.includes(event.operation)) {
    state.logs.push('Bỏ qua thao tác đã ghi nhận: định danh ổn định qua mọi lần giao.');
    return;
  }
  if (!event.code.trim() || !event.title.trim() || !Number.isInteger(event.revision) || event.revision < 1) throw new Error('Dòng sách không hợp lệ');
  if ((state.revisions[event.code] ?? 0) >= event.revision) {
    state.logs.push('Bỏ qua phiên bản cũ hoặc bằng phiên bản sách hiện tại.');
    return;
  }
  // Một chuyển trạng thái đồng bộ là ranh giới nguyên tử của mô hình:
  // sách, revision, dấu chống trùng và ý định outbox cùng được công bố.
  const books = state.books.filter((book) => book.code !== event.code);
  books.push({ code: event.code, title: event.title });
  Object.assign(state, {
    books, revisions: { ...state.revisions, [event.code]: event.revision },
    processedOperations: [...state.processedOperations, event.operation],
    outbox: [...state.outbox, { id: event.operation, status: 'Chờ phát' }],
    effects: state.effects + 1,
  });
  state.logs.push(`Đã ghi sách ${event.code}, phiên bản ${event.revision}, cùng dấu xử lý và ý định phát.`);
}

function acknowledge(state: Model, id: string) {
  const message = state.messages.find((item) => item.id === id);
  if (!message || message.status !== 'Đang xử lý') throw new Error('Không thể xác nhận thông điệp chưa nhận');
  message.status = 'Đã xác nhận';
  state.jobStatus = 'Hoàn tất';
}

function retry(state: Model, id: string, poison = false) {
  const message = state.messages.find((item) => item.id === id);
  if (!message || message.status !== 'Đang xử lý') throw new Error('Không có lượt nhận để thử lại');
  state.clock += 5;
  if (poison && message.attempt >= 3) {
    message.status = 'Đã cách ly';
    state.quarantine.push(id);
    state.jobStatus = 'Cần kiểm tra thông điệp cách ly';
    state.logs.push('Đã hết ba lần thử; chuyển sang hàng đợi lỗi để kiểm tra thủ công.');
  } else {
    message.status = 'Chờ thử lại';
    state.jobStatus = 'Chờ thử lại';
    state.logs.push('Clock giả tiến năm đơn vị; thông điệp được nhận lại sau thời hạn chờ.');
  }
}

function consumeNotification(state: Model, eventId: string) {
  state.receivedEvents.push(eventId);
  state.logs.push(`Bên nhận nhận thông báo cho thao tác ${eventId}.`);
  if (state.consumedEvents.includes(eventId)) {
    state.logs.push('Bên nhận bỏ qua thông báo trùng nhờ dấu sự kiện đã xử lý.');
    return;
  }
  // Tác động thông báo và dấu chống trùng cùng được ghi trong mô hình đồng bộ.
  Object.assign(state, {
    consumedEvents: [...state.consumedEvents, eventId],
    notificationEffects: state.notificationEffects + 1,
  });
}

function publish(state: Model, crashBeforeMark = false) {
  for (const intent of state.outbox.filter((item) => item.status === 'Chờ phát')) {
    consumeNotification(state, intent.id);
    if (crashBeforeMark) {
      state.logs.push('Bộ phát dừng trước khi đánh dấu đã phát; ý định vẫn chờ.');
      return;
    }
    intent.status = 'Đã phát';
  }
}

export function runScenario(name: ScenarioName): Result {
  if (!Object.prototype.hasOwnProperty.call(titles, name)) throw new Error('Kịch bản không được hỗ trợ');
  const state = initial();
  const steps: Result['steps'] = [];
  const record = (label: string, explanation: string) => steps.push({ label, explanation, snapshot: snapshot(state) });
  const event: Event = { operation: 'nhap-sach-001', code: 'SACH-001', title: 'Khu vườn trên gác', revision: 1 };
  const id = 'tin-nhap-001';
  record('Tiếp nhận yêu cầu', 'Một yêu cầu nhập sách giả có định danh thao tác ổn định; kiểm tra quyền trước khi đưa vào hàng đợi.');
  if (authorize(state, name !== 'permission-denied')) {
    enqueue(state, id);
    record('Đưa vào hàng đợi', 'Quyền đã được kiểm tra; message đang chờ, chưa có lần ghi sách nào.');
    receive(state, id);
  }

  switch (name) {
    case 'permission-denied':
      record('Chặn tại kiểm tra quyền', 'Người gửi không được sửa thư viện; không tạo thông điệp, ghi sách, dấu xử lý hoặc outbox.');
      break;
    case 'poison-message':
      for (let attempt = 1; attempt <= 3; attempt += 1) {
        if (attempt > 1) receive(state, id);
        try { commit(state, { ...event, title: '' }, true); }
        catch { state.logs.push('Dòng sách thiếu tiêu đề; kiểm tra dữ liệu chặn ghi.'); }
        retry(state, id, true);
        record(`Lần thử ${attempt}`, attempt < 3 ? 'Dữ liệu không hợp lệ; chờ lần nhận tiếp theo.' : 'Đạt giới hạn ba lần thử; cách ly để tránh lặp vô hạn.');
      }
      break;
    case 'lease-recovery': {
      const oldLease = acquire(state, 'Máy xử lý cũ');
      record('Giữ lượt xử lý', 'Chủ cũ có hàng rào 1 và thời hạn năm đơn vị clock giả.');
      retry(state, id);
      receive(state, id);
      const newLease = acquire(state, 'Máy xử lý mới');
      record('Nhận lại sau hết hạn', 'Chủ mới nhận hàng rào 2; chủ cũ vẫn giữ bản sao hàng rào 1.');
      commit(state, event, true, oldLease);
      record('Chặn ghi từ chủ cũ', 'Điều kiện hàng rào tại điểm ghi từ chối chủ cũ dù nó tiếp tục chạy.');
      commit(state, event, true, newLease);
      acknowledge(state, id);
      record('Chủ mới hoàn thành', 'Chỉ chủ giữ lượt còn hạn và hàng rào hiện tại được ghi.');
      break;
    }
    default:
      commit(state, event, true);
      record('Ghi nguyên tử trong mô hình', 'Ghi một sách cùng dấu thao tác và ý định outbox; chưa xác nhận thông điệp.');
      if (name === 'crash-after-write') {
        retry(state, id);
        record('Dừng trước xác nhận', 'Sách đã ghi; mất lượt nhận khiến chính thông điệp này trở lại hàng đợi.');
        receive(state, id);
        commit(state, event, true);
        record('Thử lại sau dừng', 'Dấu thao tác tồn tại trong bộ nhớ mô phỏng nên không tăng số lần ghi sách.');
      }
      acknowledge(state, id);
      if (name === 'duplicate-event') {
        enqueue(state, 'tin-giao-trung-002');
        receive(state, 'tin-giao-trung-002');
        commit(state, event, true);
        acknowledge(state, 'tin-giao-trung-002');
        record('Nhận bản giao trùng', 'Thông điệp khác định danh nhưng cùng thao tác; số lần ghi vẫn là một.');
      }
      if (name === 'stale-event') {
        commit(state, { ...event, operation: 'sua-sach-002', title: 'Khu vườn trên gác — bản sửa', revision: 2 }, true);
        record('Nhận phiên bản mới', 'Phiên bản 2 cập nhật tiêu đề và ghi một dấu thao tác mới.');
        enqueue(state, 'tin-cu-003');
        receive(state, 'tin-cu-003');
        commit(state, { ...event, operation: 'ban-cu-003' }, true);
        acknowledge(state, 'tin-cu-003');
        record('Phiên bản cũ đến muộn', 'Một thao tác khác mang phiên bản 1 bị chặn; tiêu đề phiên bản 2 được giữ.');
      }
      if (name === 'outbox-recovery') {
        publish(state, true);
        record('Phát rồi dừng', 'Bên nhận đã nhận thông báo nhưng outbox chưa được đánh dấu; không mất ý định phát.');
        state.clock += 5;
        publish(state);
        record('Bộ phát thử lại', 'Thông báo tới bên nhận hai lần; dấu sự kiện ổn định chặn tác động thông báo lần thứ hai.');
      } else {
        publish(state);
        record('Hoàn thành xử lý', 'Các lượt nhận đã được xác nhận; ý định thông báo đã được phát trong mô hình.');
      }
  }
  return {
    title: titles[name], steps,
    summary: `Kết quả: ${state.jobStatus.toLocaleLowerCase('vi')}; ${state.books.length} sách, ${state.effects} lần ghi, ${state.receivedEvents.length} lượt nhận thông báo, ${state.notificationEffects} tác động thông báo, ${state.quarantine.length} thông điệp cách ly.`,
    limitations: 'Mô hình thuần trong bộ nhớ, clock giả và lỗi được tiêm có chủ ý. Ranh giới nguyên tử chỉ là một chuyển trạng thái đồng bộ; không chứng minh độ bền sau khởi động lại tiến trình, giao dịch phân tán, quyền dịch vụ thật hay bảo đảm xử lý đúng một lần trong production. Dừng sau ghi chỉ giữ lại bộ nhớ mô hình; phát outbox có thể trùng.',
  };
}

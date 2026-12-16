import { lessons } from './lessons';

export type LearningLevel = 'foundation' | 'core' | 'advanced' | 'reference';

export type LearningArea = {
  id: string;
  title: string;
  summary: string;
  outcome: string;
  level: LearningLevel;
  lessonSlugs: string[];
};

export type LearningGoal = {
  id: string;
  title: string;
  description: string;
  outcome: string;
  estimatedMilestones: number;
  recommendedLessons: string[];
  optionalLessons: string[];
};

export const learningAreas: LearningArea[] = [
  {
    id: 'web-foundation',
    title: 'Nền tảng web',
    summary: 'Hiểu trình duyệt, cấu trúc ứng dụng và những khái niệm cần trước khi xây tính năng.',
    outcome: 'Đọc được cấu trúc app, hiểu request/render cơ bản và biết nơi bắt đầu sửa code.',
    level: 'foundation',
    lessonSlugs: ['structure', 'typescript', 'semantic-html', 'css-layout', 'responsive-css', 'javascript-closures', 'immutable-data', 'event-loop', 'browser-storage', 'web-accessibility', 'server-client', 'hydration'],
  },
  {
    id: 'react-ui',
    title: 'Xây giao diện React',
    summary: 'Tạo component, quản lý tương tác và tổ chức state cho giao diện.',
    outcome: 'Tự xây được một màn hình có component, form state, danh sách và điều hướng.',
    level: 'core',
    lessonSlugs: ['components', 'events', 'state', 'lists', 'refs', 'context', 'derived-state', 'routing'],
  },
  {
    id: 'async-rendering',
    title: 'Render và xử lý bất đồng bộ',
    summary: 'Hiểu vòng đời render, effect, request và các công cụ tối ưu/nâng cao khi thực sự cần.',
    outcome: 'Biết chọn đúng state/effect, xử lý async và giải thích các trạng thái render phổ biến.',
    level: 'advanced',
    lessonSlugs: ['effects', 'custom-hooks', 'async-await', 'error-boundary', 'render-cycle', 'state-snapshots', 'effect-dependencies', 'memoization', 'transitions', 'deferred-value', 'suspense', 'portals', 'activity', 'use-id', 'layout-effect', 'imperative-handle', 'external-store', 'action-state', 'optimistic-ui', 'form-status', 'effect-event'],
  },
  {
    id: 'forms-and-ux',
    title: 'Form và trải nghiệm người dùng',
    summary: 'Xử lý nhập liệu, URL state, thông báo và khả năng truy cập.',
    outcome: 'Tạo được form có validation và feedback rõ ràng; giữ bộ lọc có thể chia sẻ.',
    level: 'core',
    lessonSlugs: ['forms', 'url-state', 'notifications', 'web-accessibility'],
  },
  {
    id: 'api-backend',
    title: 'API và backend',
    summary: 'Nối frontend với API, hiểu HTTP và cấu trúc backend theo trách nhiệm.',
    outcome: 'Tạo và gọi API có hợp đồng, validation, loading/error và kiểm thử.',
    level: 'core',
    lessonSlugs: ['api', 'http-status', 'nestjs', 'openapi', 'architecture', 'testing'],
  },
  {
    id: 'data-security',
    title: 'Dữ liệu và bảo mật',
    summary: 'Hiểu ranh giới dữ liệu, phiên đăng nhập và quyền truy cập.',
    outcome: 'Phân biệt xác thực với phân quyền, biết dữ liệu cần được kiểm tra ở server.',
    level: 'core',
    lessonSlugs: ['browser-storage', 'auth', 'frontend-security'],
  },
  {
    id: 'reliability',
    title: 'Kiểm thử và độ tin cậy',
    summary: 'Phát hiện lỗi, kiểm thử hành vi và hiểu giới hạn của mô phỏng.',
    outcome: 'Viết được kiểm tra cho hành vi chính và nhận diện lỗi ở ranh giới hệ thống.',
    level: 'advanced',
    lessonSlugs: ['testing', 'error-boundary', 'async-await', 'effects', 'architecture'],
  },
];

export const learningGoals: LearningGoal[] = [
  {
    id: 'fullstack-crud',
    title: 'Xây web app quản lý dữ liệu',
    description: 'Một ứng dụng có danh sách, form tạo/sửa, API và dữ liệu được quản lý rõ ràng.',
    outcome: 'Hoàn thành một luồng CRUD xuyên suốt từ giao diện tới API.',
    estimatedMilestones: 6,
    recommendedLessons: ['structure', 'typescript', 'components', 'events', 'state', 'forms', 'api', 'http-status', 'nestjs', 'openapi', 'testing'],
    optionalLessons: ['architecture', 'url-state', 'notifications', 'error-boundary'],
  },
  {
    id: 'frontend-product',
    title: 'Xây giao diện frontend',
    description: 'Tập trung vào layout, component, tương tác, form và trải nghiệm người dùng.',
    outcome: 'Tự xây được frontend responsive, có trạng thái và thao tác rõ ràng.',
    estimatedMilestones: 5,
    recommendedLessons: ['structure', 'semantic-html', 'css-layout', 'responsive-css', 'web-accessibility', 'components', 'events', 'state', 'lists', 'forms', 'testing'],
    optionalLessons: ['routing', 'url-state', 'notifications', 'memoization'],
  },
  {
    id: 'backend-api',
    title: 'Xây API backend',
    description: 'Tổ chức endpoint, validation, service và hợp đồng API có thể kiểm tra.',
    outcome: 'Tạo API có cấu trúc rõ, response/error nhất quán và tài liệu hợp đồng.',
    estimatedMilestones: 5,
    recommendedLessons: ['structure', 'typescript', 'api', 'http-status', 'nestjs', 'openapi', 'testing'],
    optionalLessons: ['architecture', 'auth', 'async-await'],
  },
  {
    id: 'secure-app',
    title: 'Thêm đăng nhập và phân quyền',
    description: 'Hiểu session, cookie, xác thực và kiểm tra quyền ở đúng ranh giới.',
    outcome: 'Giải thích được luồng đăng nhập và bảo vệ được thao tác theo quyền.',
    estimatedMilestones: 4,
    recommendedLessons: ['structure', 'server-client', 'api', 'nestjs', 'auth', 'frontend-security', 'forms', 'testing'],
    optionalLessons: ['architecture', 'browser-storage'],
  },
  {
    id: 'reliable-workflow',
    title: 'Xử lý tác vụ bất đồng bộ đáng tin cậy',
    description: 'Học cách suy nghĩ về retry, trạng thái, lỗi và kiểm thử workflow nhiều bước.',
    outcome: 'Mô tả được trạng thái, invariant, failure case và cách xác minh workflow.',
    estimatedMilestones: 5,
    recommendedLessons: ['structure', 'async-await', 'effects', 'api', 'http-status', 'nestjs', 'architecture', 'testing'],
    optionalLessons: ['error-boundary', 'optimistic-ui', 'transitions'],
  },
];

export const lessonPrerequisites: Record<string, string[]> = {
  typescript: [],
  'semantic-html': [],
  'css-layout': ['semantic-html'],
  'responsive-css': ['css-layout'],
  'javascript-closures': ['typescript'],
  'immutable-data': ['javascript-closures'],
  'event-loop': ['javascript-closures'],
  'browser-storage': ['javascript-closures'],
  'web-accessibility': ['semantic-html'],
  'server-client': ['structure'],
  hydration: ['server-client'],
  components: ['structure'],
  events: ['components'],
  state: ['components', 'events'],
  lists: ['components', 'state'],
  refs: ['components'],
  context: ['state'],
  'derived-state': ['state'],
  routing: ['structure'],
  effects: ['state', 'javascript-closures'],
  'custom-hooks': ['effects'],
  'async-await': ['javascript-closures'],
  'error-boundary': ['components'],
  'render-cycle': ['components', 'state'],
  'state-snapshots': ['state', 'render-cycle'],
  'effect-dependencies': ['effects', 'state-snapshots'],
  memoization: ['render-cycle', 'derived-state'],
  transitions: ['state'],
  'deferred-value': ['state', 'transitions'],
  suspense: ['server-client', 'async-await'],
  portals: ['components'],
  activity: ['render-cycle'],
  'use-id': ['components'],
  'layout-effect': ['effects'],
  'imperative-handle': ['refs'],
  'external-store': ['state'],
  'action-state': ['forms', 'state'],
  'optimistic-ui': ['api', 'state'],
  'form-status': ['forms', 'server-client'],
  'effect-event': ['effects', 'effect-dependencies'],
  forms: ['components', 'state'],
  'url-state': ['routing', 'state'],
  notifications: ['events', 'async-await'],
  api: ['structure', 'async-await'],
  'http-status': ['api'],
  nestjs: ['typescript', 'http-status'],
  openapi: ['nestjs'],
  auth: ['api', 'nestjs'],
  'frontend-security': ['server-client', 'auth'],
  architecture: ['components', 'api', 'nestjs'],
  testing: ['components', 'api'],
};

export function getLearningAreaForLesson(slug: string) {
  return learningAreas.find((area) => area.lessonSlugs.includes(slug));
}

export function getLessonPrerequisites(slug: string) {
  return lessonPrerequisites[slug] ?? [];
}

export function validateLearningMap() {
  const known = new Set(lessons.map((lesson) => lesson.slug));
  const references = [
    ...learningAreas.flatMap((area) => area.lessonSlugs),
    ...learningGoals.flatMap((goal) => [...goal.recommendedLessons, ...goal.optionalLessons]),
    ...Object.entries(lessonPrerequisites).flatMap(([slug, prerequisites]) => [slug, ...prerequisites]),
  ];
  const missing = [...new Set(references.filter((slug) => !known.has(slug)))];
  const cycles: string[] = [];
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const visit = (slug: string) => {
    if (visiting.has(slug)) { cycles.push(slug); return; }
    if (visited.has(slug)) return;
    visiting.add(slug);
    for (const prerequisite of lessonPrerequisites[slug] ?? []) visit(prerequisite);
    visiting.delete(slug);
    visited.add(slug);
  };
  for (const slug of Object.keys(lessonPrerequisites)) visit(slug);
  return { missing, cycles, totalLessons: lessons.length, mappedLessons: new Set(learningAreas.flatMap((area) => area.lessonSlugs)).size };
}

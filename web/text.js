// All interface text and roadmap data. Lesson text lives in content/.

/** Data that is the same in both languages, in phase order (the capstone is last). */
const PHASES = [
  { tab: 'JS/TS & Git', weeks: '1–6', hours: 54 },
  { tab: 'Playwright', weeks: '7–11', hours: 45 },
  { tab: 'POM & Fixtures', weeks: '12–16', hours: 45 },
  { tab: 'API Testing', weeks: '17–19', hours: 27 },
  { tab: 'SAP UI5', weeks: '20–22', hours: 27 },
  { tab: 'CI/CD', weeks: '23–24', hours: 18 },
  { tab: 'Capstone', weeks: '25–28', hours: 36 },
];

/** Official documentation in the footer. The description is TEXT[lang].docs[i]. */
const DOCS = [
  { name: 'Playwright', url: 'https://playwright.dev/docs/intro', phases: 'Phase 2–4' },
  {
    name: 'MDN JavaScript Guide',
    url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
    phases: 'Phase 1',
  },
  { name: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/handbook/', phases: 'Phase 1, 3' },
  { name: 'Git', url: 'https://git-scm.com/doc', phases: 'Phase 1, 6' },
  { name: 'SAPUI5 SDK', url: 'https://ui5.sap.com/', phases: 'Phase 5' },
  { name: 'GitLab CI/CD', url: 'https://docs.gitlab.com/ci/quick_start/', phases: 'Phase 6' },
];

const TEXT = {
  vi: {
    code: 'VN',
    weeks: 'Tuần',
    weekShort: 'T',
    hours: 'giờ',
    items: 'mục',
    youBuild: 'Bạn xây',
    lessonList: 'Danh mục bài học',
    exam: 'kiểm tra',
    phaseExam: 'Bài kiểm tra cuối chặng',
    previous: 'Bài trước',
    next: 'Bài tiếp theo',
    markFinished: 'Đánh dấu đã làm xong',
    finished: 'Đã làm xong',
    start: 'Bắt đầu học',
    resume: 'Học tiếp',
    review: 'Xem lại từ đầu',
    progress: 'Tiến độ',
    toLight: 'Chuyển sang giao diện sáng',
    toDark: 'Chuyển sang giao diện tối',
    chooseLanguage: 'Chọn ngôn ngữ',
    copied: 'Đã copy',
    loadError: 'Không tải được nội dung. Hãy tải lại trang.',
    headline: 'Từ QA thành Automation Engineer độc lập',
    intro:
      'Học Playwright, TypeScript và POM theo từng chặng. Mỗi chặng có một dự án và một bài kiểm tra chấm điểm tự động. Cuối cùng là một framework do chính bạn viết.',
    facts: ['28 tuần', '45 bài học', '9 giờ mỗi tuần'],

    phasesTitle: 'Sáu chặng và một capstone',
    phases: [
      {
        title: 'Nền tảng lập trình',
        topics: ['Công cụ và Git', 'TypeScript', 'Async / await', 'Đọc code thật'],
        output: 'Result Analyzer và thư viện polling',
      },
      {
        title: 'Playwright cốt lõi',
        topics: ['Chọn và thiết kế case', 'Locator, auto-wait', 'Assertion', 'Debug, bug report'],
        output: 'Bộ 12 test UI cho cửa hàng',
      },
      {
        title: 'POM và thiết kế test',
        topics: ['Class và POM', 'Fixture, hook', 'Đăng nhập, vai trò', 'Dữ liệu test'],
        output: 'Bộ test mang đi được',
      },
      {
        title: 'API automation',
        topics: ['HTTP, client có kiểu', 'Schema, xác thực', 'SQL cho QA', 'Kết hợp API + UI'],
        output: 'Bộ test Booking API',
      },
      {
        title: 'SAP UI5 và framework thật',
        topics: ['Control UI5', 'page.evaluate', 'Phân loại lỗi', 'Verdict'],
        output: 'Một bản sửa và một case mới',
      },
      {
        title: 'Kiến trúc và CI',
        topics: ['Phân tầng, tái sử dụng', 'Review code', 'Merge request', 'GitLab CI, GitHub Actions'],
        output: 'Pipeline hoàn chỉnh',
      },
      {
        title: 'Framework của bạn',
        topics: ['Từ thư mục rỗng', '12–15 case', 'Tự viết toàn bộ', 'Bảo vệ trực tiếp'],
        output: 'Bộ regression cho ứng dụng thật',
      },
    ],

    weekTitle: 'Nhịp học mỗi tuần',
    week: [
      ['T2', 'Bài học mới', '1 giờ'],
      ['T3', 'Bài tập cơ bản', '1 giờ'],
      ['T4', 'Bài tập trung bình', '1 giờ'],
      ['T5', 'Đọc code dự án thật', '1 giờ'],
      ['T6', 'Review code', '30 phút'],
      ['T7', 'Mini-project', '3 giờ'],
      ['CN', 'Sửa lỗi và ôn tập', '1,5 giờ'],
    ],
    timeTitle: 'Thời gian dành cho',
    hourUnit: 'giờ',
    perWeek: 'mỗi tuần',
    time: ['Viết code', 'Lý thuyết, đọc code', 'Review và ôn tập'],
    milestonesTitle: 'Cột mốc',
    milestones: [
      ['Người đọc', 'Đọc được TypeScript của framework'],
      ['Người viết test', 'Viết và debug UI test'],
      ['Người thiết kế', 'Tổ chức được một bộ test'],
      ['Người bảo trì', 'Mở rộng bộ test đang chạy'],
      ['Người làm chủ', 'Xây và bảo vệ framework'],
    ],
    proofTitle: 'Bằng chứng bạn đã sẵn sàng',
    proof: [
      'Tự động hoá luồng lạ 8 bước trong 90 phút',
      'Tìm nguyên nhân 3 lỗi từ trace',
      'Thêm môi trường mới mà không sửa test',
      'Đưa thay đổi từ nhánh tới pipeline xanh',
      'Đạt từ 80/100 điểm capstone',
    ],

    docsTitle: 'Tài liệu chính thống',
    docsIntro: 'Đọc kèm khi học. Nếu bài học và tài liệu khác nhau, hãy tin tài liệu chính thống.',
    docs: [
      'Cài đặt, locator, assertion, fixture, API testing',
      'Cú pháp, hàm, mảng, object, Promise',
      'Kiểu dữ liệu, interface, generic, narrowing',
      'Lệnh Git và sách Pro Git miễn phí',
      'Control, OData, tài liệu SDK',
      'Pipeline, job, artifact',
    ],
  },

  en: {
    code: 'EN',
    weeks: 'Weeks',
    weekShort: 'W',
    hours: 'hours',
    items: 'items',
    youBuild: 'You build',
    lessonList: 'Lesson list',
    exam: 'test',
    phaseExam: 'End-of-phase test',
    previous: 'Previous',
    next: 'Next lesson',
    markFinished: 'Mark as finished',
    finished: 'Finished',
    start: 'Start learning',
    resume: 'Continue',
    review: 'Review from the start',
    progress: 'Progress',
    toLight: 'Switch to light theme',
    toDark: 'Switch to dark theme',
    chooseLanguage: 'Choose language',
    copied: 'Copied',
    loadError: 'The content could not be loaded. Please reload the page.',
    headline: 'From QA to independent automation engineer',
    intro:
      'Learn Playwright, TypeScript and POM one phase at a time. Every phase has a project and a test that is graded automatically. At the end you write your own framework.',
    facts: ['28 weeks', '45 lessons', '9 hours a week'],

    phasesTitle: 'Six phases and a capstone',
    phases: [
      {
        title: 'Programming foundation',
        topics: ['Tools and Git', 'TypeScript', 'Async / await', 'Reading real code'],
        output: 'Result Analyzer and polling library',
      },
      {
        title: 'Playwright core',
        topics: ['Choosing, designing cases', 'Locators, auto-wait', 'Assertions', 'Debugging, bug reports'],
        output: '12-test shop UI suite',
      },
      {
        title: 'POM and test design',
        topics: ['Classes and POM', 'Fixtures, hooks', 'Login and roles', 'Test data'],
        output: 'Portable test suite',
      },
      {
        title: 'API automation',
        topics: ['HTTP, typed client', 'Schema, auth', 'SQL for QA', 'API + UI tests'],
        output: 'Booking API suite',
      },
      {
        title: 'SAP UI5 and a real framework',
        topics: ['UI5 controls', 'page.evaluate', 'Failure triage', 'Verdicts'],
        output: 'One fix and one new case',
      },
      {
        title: 'Architecture and CI',
        topics: ['Layers, reuse', 'Code review', 'Merge requests', 'GitLab CI, GitHub Actions'],
        output: 'Complete pipeline',
      },
      {
        title: 'Your own framework',
        topics: ['From an empty folder', '12–15 cases', 'You write it all', 'Live defence'],
        output: 'Regression suite for a real app',
      },
    ],

    weekTitle: 'Weekly rhythm',
    week: [
      ['Mon', 'New lesson', '1 h'],
      ['Tue', 'Basic exercise', '1 h'],
      ['Wed', 'Intermediate exercise', '1 h'],
      ['Thu', 'Read real project code', '1 h'],
      ['Fri', 'Code review', '30 min'],
      ['Sat', 'Mini-project', '3 h'],
      ['Sun', 'Fixes and recall', '1.5 h'],
    ],
    timeTitle: 'Where the time goes',
    hourUnit: 'h',
    perWeek: 'a week',
    time: ['Hands-on coding', 'Theory, code reading', 'Review and recall'],
    milestonesTitle: 'Milestones',
    milestones: [
      ['Reader', 'Reads framework TypeScript'],
      ['Test writer', 'Writes and debugs UI tests'],
      ['Designer', 'Structures a suite'],
      ['Maintainer', 'Extends a live suite'],
      ['Owner', 'Builds and defends a framework'],
    ],
    proofTitle: 'Proof you are ready',
    proof: [
      'Automate an unseen 8-step flow in 90 minutes',
      'Find the cause of 3 failures from traces',
      'Add a new environment without changing tests',
      'Take a change from branch to passing pipeline',
      'Score 80/100 or more on the capstone',
    ],

    docsTitle: 'Official documentation',
    docsIntro:
      'Read it alongside the lessons. If a lesson and the documentation disagree, trust the documentation.',
    docs: [
      'Setup, locators, assertions, fixtures, API testing',
      'Syntax, functions, arrays, objects, promises',
      'Types, interfaces, generics, narrowing',
      'Git commands and the free Pro Git book',
      'Controls, OData, SDK reference',
      'Pipelines, jobs, artifacts',
    ],
  },
};

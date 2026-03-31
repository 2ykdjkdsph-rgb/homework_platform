window.teacherAssignmentStore = (() => {
  const STORAGE_KEY = "teacher_assignments_v2";
  const DEFAULT_DETAIL_PAGE = "./金融创新与衍生品专题_作业批改结果_2026-03-26.html";

  function getDefaultStandardPreview() {
    return {
      title: "主链条",
      items: [
        "定义研究对象与库存口径",
        "画出产业链与库存分布",
        "建立供需平衡表",
        "分析供给端与需求端驱动",
        "用现货指标验证结论"
      ],
      paragraphs: [
        "本次作业优先考察库存分析主链条是否闭合，再判断扩展变量和自主框架是否真正增强了结论。"
      ],
      sourceType: "seed"
    };
  }

  function seedAssignments() {
    return [
      {
        id: "default_inventory_assignment",
        name: "大宗商品库存分析作业",
        levelId: "graduate",
        levelName: "硕士生",
        courseId: "grad_derivatives",
        courseName: "金融创新与衍生品专题",
        submittedCount: 2,
        gradedCount: 2,
        createdAt: "2026-03-26",
        standardFileName: "大宗商品库存分析标准.md",
        standardPreview: getDefaultStandardPreview(),
        collectionOpen: true,
        detailPage: DEFAULT_DETAIL_PAGE,
        usesCurrentReviewData: true
      },
      {
        id: "assignment_meeting",
        name: "见面课",
        levelId: "doctor",
        levelName: "博士生",
        courseId: "phd_research_method",
        courseName: "金融工程研究方法",
        submittedCount: 1,
        gradedCount: 0,
        createdAt: "2026-03-30",
        standardFileName: "见面课评价标准.md",
        standardPreview: {
          title: "主链条",
          items: ["明确研究问题", "界定分析口径", "给出证据链条", "输出判断与风险提示"],
          paragraphs: ["见面课作业更强调问题意识、研究框架与证据组织能力。"],
          sourceType: "seed"
        },
        collectionOpen: true,
        detailPage: DEFAULT_DETAIL_PAGE,
        usesCurrentReviewData: false
      },
      {
        id: "assignment_first",
        name: "首次作业",
        levelId: "doctor",
        levelName: "博士生",
        courseId: "phd_research_method",
        courseName: "金融工程研究方法",
        submittedCount: 1,
        gradedCount: 0,
        createdAt: "2026-03-31",
        standardFileName: "首次作业标准.md",
        standardPreview: {
          title: "主链条",
          items: ["界定问题", "构建主线", "补足验证", "形成结论"],
          paragraphs: ["首次作业强调研究框架的清晰度与表达规范性。"],
          sourceType: "seed"
        },
        collectionOpen: true,
        detailPage: DEFAULT_DETAIL_PAGE,
        usesCurrentReviewData: false
      }
    ];
  }

  function ensureStorage() {
    const existing = localStorage.getItem(STORAGE_KEY);
    if (existing) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedAssignments()));
  }

  function normalizeAssignment(item) {
    return {
      id: item.id,
      name: item.name || "",
      levelId: item.levelId || "",
      levelName: item.levelName || "",
      courseId: item.courseId || "",
      courseName: item.courseName || "",
      submittedCount: Number(item.submittedCount || 0),
      gradedCount: Number(item.gradedCount || 0),
      createdAt: item.createdAt || "",
      standardFileName: item.standardFileName || "",
      standardPreview: item.standardPreview || getDefaultStandardPreview(),
      collectionOpen: typeof item.collectionOpen === "boolean" ? item.collectionOpen : true,
      detailPage: item.detailPage || DEFAULT_DETAIL_PAGE,
      usesCurrentReviewData: !!item.usesCurrentReviewData
    };
  }

  function loadAssignments() {
    ensureStorage();
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(parsed)) return seedAssignments();
      return parsed.map(normalizeAssignment);
    } catch {
      return seedAssignments();
    }
  }

  function saveAssignments(assignments) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments.map(normalizeAssignment)));
  }

  function listAssignments() {
    return loadAssignments();
  }

  function getAssignment(id) {
    return loadAssignments().find(item => item.id === id) || null;
  }

  function createAssignment(payload) {
    const assignments = loadAssignments();
    const assignment = normalizeAssignment({
      id: `assignment_${Date.now()}`,
      name: payload.name,
      levelId: payload.levelId,
      levelName: payload.levelName,
      courseId: payload.courseId,
      courseName: payload.courseName,
      submittedCount: payload.submittedCount,
      gradedCount: payload.gradedCount,
      createdAt: payload.createdAt,
      standardFileName: payload.standardFileName,
      standardPreview: payload.standardPreview,
      collectionOpen: payload.collectionOpen,
      detailPage: payload.detailPage,
      usesCurrentReviewData: payload.usesCurrentReviewData
    });
    assignments.unshift(assignment);
    saveAssignments(assignments);
    return assignment;
  }

  function updateAssignment(id, payload) {
    const assignments = loadAssignments();
    let updated = null;
    const nextAssignments = assignments.map(item => {
      if (item.id !== id) return item;
      updated = normalizeAssignment({
        ...item,
        name: payload.name ?? item.name,
        levelId: payload.levelId ?? item.levelId,
        levelName: payload.levelName ?? item.levelName,
        courseId: payload.courseId ?? item.courseId,
        courseName: payload.courseName ?? item.courseName,
        submittedCount: payload.submittedCount ?? item.submittedCount,
        gradedCount: payload.gradedCount ?? item.gradedCount,
        createdAt: payload.createdAt ?? item.createdAt,
        standardFileName: payload.standardFileName ?? item.standardFileName,
        standardPreview: payload.standardPreview ?? item.standardPreview,
        collectionOpen: typeof payload.collectionOpen === "boolean" ? payload.collectionOpen : item.collectionOpen,
        detailPage: payload.detailPage ?? item.detailPage,
        usesCurrentReviewData: typeof payload.usesCurrentReviewData === "boolean" ? payload.usesCurrentReviewData : item.usesCurrentReviewData
      });
      return updated;
    });
    saveAssignments(nextAssignments);
    return updated;
  }

  function toggleCollection(id) {
    const assignments = loadAssignments().map(item =>
      item.id === id ? { ...item, collectionOpen: !item.collectionOpen } : item
    );
    saveAssignments(assignments);
    return assignments.find(item => item.id === id) || null;
  }

  function deleteAssignment(id) {
    saveAssignments(loadAssignments().filter(item => item.id !== id));
  }

  function syncCurrentReviewCounts(reviewData) {
    if (!reviewData || !Array.isArray(reviewData.students)) {
      return loadAssignments();
    }
    const assignments = loadAssignments().map(item => {
      if (!item.usesCurrentReviewData) return item;
      return {
        ...item,
        submittedCount: reviewData.students.length,
        gradedCount: reviewData.students.length
      };
    });
    saveAssignments(assignments);
    return assignments;
  }

  function syncProgressFromRuntime(reviewData) {
    const assignments = loadAssignments();
    const runtime = window.ShowRuntime;
    if (!runtime) return assignments;
    const nextAssignments = assignments.map(item => {
      const baseSubmitted = item.usesCurrentReviewData && reviewData && Array.isArray(reviewData.students)
        ? reviewData.students.length
        : item.submittedCount;
      const baseGraded = item.usesCurrentReviewData && reviewData && Array.isArray(reviewData.students)
        ? reviewData.students.length
        : item.gradedCount;
      const runtimeSubmitted = runtime.getAssignmentSubmissions(item.id).length;
      const runtimeReviewed = runtime.getAssignmentReviews(item.id).length;
      return {
        ...item,
        submittedCount: Math.max(baseSubmitted, runtimeSubmitted),
        gradedCount: Math.max(baseGraded, runtimeReviewed)
      };
    });
    saveAssignments(nextAssignments);
    return nextAssignments;
  }

  return {
    listAssignments,
    getAssignment,
    createAssignment,
    updateAssignment,
    toggleCollection,
    deleteAssignment,
    syncCurrentReviewCounts,
    syncProgressFromRuntime,
    getDefaultStandardPreview
  };
})();

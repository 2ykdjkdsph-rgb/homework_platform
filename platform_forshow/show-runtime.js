window.ShowRuntime = (() => {
  const SUBMISSION_KEY = "homework_submissions";
  const REVIEW_KEY = "mock_review_results_v1";
  const JOB_DELAY = 18000;

  function normalize(value) {
    return String(value || "").replace(/\s+/g, "").trim();
  }

  function read(key, fallback) {
    try {
      const data = JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
      return Array.isArray(fallback) ? (Array.isArray(data) ? data : fallback) : (data && typeof data === "object" ? data : fallback);
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function listSubmissions() {
    return read(SUBMISSION_KEY, []);
  }

  function saveSubmissions(records) {
    write(SUBMISSION_KEY, records);
  }

  function listMockReviews() {
    return read(REVIEW_KEY, []);
  }

  function saveMockReviews(records) {
    write(REVIEW_KEY, records);
  }

  function nowString() {
    return new Date().toLocaleString("zh-CN", { hour12: false });
  }

  function dateString() {
    return new Date().toLocaleDateString("zh-CN");
  }

  function hashCode(value) {
    return Array.from(String(value || "")).reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 9973, 19);
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function getAssignment(assignmentId) {
    return window.teacherAssignmentStore?.getAssignment(assignmentId) || null;
  }

  function getCourse(courseId) {
    return window.TeacherSystemStore?.getCourse(courseId) || null;
  }

  function getStudent(courseId, studentId) {
    return window.TeacherSystemStore?.getStudent(courseId, studentId) || null;
  }

  function reviewStudents() {
    return Array.isArray(window.reviewData?.students) ? window.reviewData.students : [];
  }

  function standardSteps() {
    return Array.isArray(window.reviewData?.standardSteps) && window.reviewData.standardSteps.length
      ? window.reviewData.standardSteps
      : ["界定研究对象", "构建主链条", "补足验证指标", "形成结论"];
  }

  function statusMap() {
    return window.reviewData?.statusMap || {
      completed: "完成",
      partial: "部分完成",
      missing: "缺失或明显不足"
    };
  }

  function buildMatrix(scores) {
    return standardSteps().map((step, index) => {
      let status = "partial";
      if (scores.standard >= 72 && index <= 2) status = "completed";
      else if (scores.standard <= 58 && index >= 2) status = "missing";
      const notes = {
        completed: "该步骤已较好覆盖，论证完整度较高。",
        partial: "该步骤已有基础，但证据仍可继续压实。",
        missing: "该步骤当前仍需补足，建议后续集中完善。"
      };
      return { step, status, note: notes[status] };
    });
  }

  function buildMarkdown(review) {
    return [
      `# ${review.studentName}_${review.assignmentName}_作业评语`,
      "",
      `- 学生姓名：${review.studentName}`,
      `- 学号：${review.studentId}`,
      `- 课程：${review.courseTitle}`,
      `- 作业：${review.assignmentName}`,
      `- 批改日期：${review.reviewDate}`,
      "",
      "## 总体评价",
      review.overallComment,
      "",
      "## 学术表达",
      review.academicComment,
      "",
      "## 前后支撑一致性",
      review.consistencyComment,
      "",
      "## 标准执行",
      review.standardComment,
      "",
      "## 后续提升方向",
      ...review.suggestions.map((item, index) => `${index + 1}. ${item}`)
    ].join("\n");
  }

  function buildMockReview(submission) {
    const assignment = getAssignment(submission.assignmentId);
    const course = getCourse(submission.courseId);
    const student = getStudent(submission.courseId, submission.studentId);
    const seed = hashCode(`${submission.studentId}-${submission.assignmentId}-${submission.fileName || ""}`);
    const logic = clamp(62 + (seed % 11), 60, 82);
    const academic = clamp(70 + (seed % 9), 68, 86);
    const consistency = clamp(64 + (seed % 10), 62, 83);
    const standard = clamp(60 + (seed % 12), 58, 80);
    const review = {
      id: `mock_review_${submission.id}`,
      recordId: `mock_record_${submission.id}`,
      studentKey: submission.studentId,
      studentId: submission.studentId,
      studentName: submission.name,
      name: submission.name,
      courseId: submission.courseId,
      courseTitle: submission.courseName || course?.name || "",
      assignmentId: submission.assignmentId,
      assignmentName: submission.assignmentName || assignment?.name || "",
      topic: `${submission.assignmentName || assignment?.name || "作业"}批改结果`,
      reviewDate: dateString(),
      submissionDate: submission.submittedAt,
      tag: "静态演示版自动生成：已完成在线批改模拟",
      summary: "本次结果由静态演示版自动生成，用于模拟学生提交作业后系统进入批改并产出评语结果的流程。",
      scores: { logic, academic, consistency, standard },
      overallComment: "本次作业已经形成较为明确的研究问题与分析路径，整体结构清晰，但仍需继续增强论证链条的压实程度，避免结论先行。",
      academicComment: "文字表述总体规范，具备研究型写作基础，但仍建议继续压缩口语化表达，使学术表达与证据强度更加匹配。",
      consistencyComment: "前文分析与结论方向基本一致，但中间论证支撑仍可进一步增强，以提高结论的稳健性与可复核性。",
      standardComment: "主链条已经建立基础框架，但验证指标、风险提示与现货层面的支撑仍建议继续补充。",
      suggestions: ["继续压实主链条。", "补足验证指标。", "提高结论与证据的对应性。"],
      matrix: buildMatrix({ logic, academic, consistency, standard }),
      markdownFilename: `${submission.name}_${submission.assignmentName}_作业评语.md`,
      markdownContent: "",
      fileName: submission.fileName || ""
    };
    review.markdownContent = buildMarkdown(review);
    if (student && Array.isArray(student.submissions)) {
      const exists = student.submissions.some(item => normalize(item.assignmentName) === normalize(review.assignmentName));
      if (!exists) {
        student.submissions.push({
          assignmentName: review.assignmentName,
          date: review.reviewDate,
          tag: "静态演示版自动生成批改结果",
          scores: { logic, academic, consistency, standard }
        });
      }
    }
    return review;
  }

  function finalizePendingReviews() {
    const now = Date.now();
    const submissions = listSubmissions();
    const reviews = listMockReviews();
    let changed = false;
    submissions.forEach(record => {
      if (record.status !== "submitted") return;
      if ((record.reviewReadyAt || 0) > now) return;
      const existing = reviews.find(item => item.studentId === record.studentId && item.assignmentId === record.assignmentId);
      if (!existing) {
        reviews.push(buildMockReview(record));
      }
      record.status = "graded";
      record.gradedAt = nowString();
      changed = true;
    });
    if (changed) {
      saveSubmissions(submissions);
      saveMockReviews(reviews);
      window.teacherAssignmentStore?.syncProgressFromRuntime(window.reviewData);
    }
    return { submissions, reviews };
  }

  function recordSubmission(payload) {
    finalizePendingReviews();
    const submissions = listSubmissions();
    const reviews = listMockReviews().filter(
      item => !(item.studentId === payload.studentId && item.assignmentId === payload.assignmentId)
    );
    saveMockReviews(reviews);
    const existingIndex = submissions.findIndex(
      item => item.studentId === payload.studentId && item.assignmentId === payload.assignmentId
    );
    const submission = {
      id: existingIndex >= 0 ? submissions[existingIndex].id : `submission_${Date.now()}`,
      assignmentId: payload.assignmentId,
      assignmentName: payload.assignmentName,
      courseId: payload.courseId,
      courseName: payload.courseName,
      name: payload.name,
      studentId: payload.studentId,
      remark: payload.remark || "",
      files: payload.files || [],
      fileName: payload.fileName || (payload.files && payload.files[0] ? payload.files[0].name : ""),
      submittedAt: nowString(),
      status: "submitted",
      reviewReadyAt: Date.now() + JOB_DELAY
    };
    if (existingIndex >= 0) {
      submissions[existingIndex] = submission;
    } else {
      submissions.push(submission);
    }
    saveSubmissions(submissions);
    window.teacherAssignmentStore?.syncProgressFromRuntime(window.reviewData);
    return submission;
  }

  function getAssignmentSubmissions(assignmentId) {
    finalizePendingReviews();
    return listSubmissions().filter(item => item.assignmentId === assignmentId);
  }

  function getAssignmentReviews(assignmentId) {
    finalizePendingReviews();
    return listMockReviews().filter(item => item.assignmentId === assignmentId);
  }

  function getSubmission(studentId, assignmentId) {
    finalizePendingReviews();
    return listSubmissions()
      .filter(item => item.studentId === studentId && item.assignmentId === assignmentId)
      .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))[0] || null;
  }

  function getReview(studentId, assignmentId) {
    finalizePendingReviews();
    return listMockReviews()
      .filter(item => item.studentId === studentId && item.assignmentId === assignmentId)
      .sort((a, b) => new Date(b.reviewDate) - new Date(a.reviewDate))[0] || null;
  }

  function getMergedAssignmentReviews(assignment) {
    finalizePendingReviews();
    const runtimeReviews = getAssignmentReviews(assignment.id);
    if (!assignment.usesCurrentReviewData) return runtimeReviews;
    const seed = reviewStudents().filter(item => !runtimeReviews.some(review => review.studentId === item.studentId || normalize(review.name) === normalize(item.name)));
    return [...seed, ...runtimeReviews];
  }

  function getStudentAssignmentState(studentId, studentName, assignment) {
    finalizePendingReviews();
    const review = assignment.usesCurrentReviewData
      ? reviewStudents().find(item => item.assignmentId === assignment.id && (item.studentId === studentId || normalize(item.name) === normalize(studentName)))
        || getReview(studentId, assignment.id)
      : getReview(studentId, assignment.id);
    const submission = getSubmission(studentId, assignment.id);
    return { review, submission };
  }

  function getAssignmentStats(assignment, courseStudents) {
    finalizePendingReviews();
    const students = Array.isArray(courseStudents) ? courseStudents : [];
    const reviewCount = getMergedAssignmentReviews(assignment).length;
    const submissionRecords = getAssignmentSubmissions(assignment.id);
    const submittedNames = new Set(submissionRecords.map(item => normalize(item.name)));
    const submittedIds = new Set(submissionRecords.map(item => normalize(item.studentId)));
    if (assignment.usesCurrentReviewData) {
      reviewStudents().forEach(item => {
        submittedNames.add(normalize(item.name));
        if (item.studentId) submittedIds.add(normalize(item.studentId));
      });
    }
    const submittedStudents = students.filter(student =>
      submittedIds.has(normalize(student.id)) || submittedNames.has(normalize(student.name))
    );
    const missingStudents = students.filter(student =>
      !submittedIds.has(normalize(student.id)) && !submittedNames.has(normalize(student.name))
    );
    return {
      expectedCount: students.length,
      submittedCount: submittedStudents.length,
      gradedCount: reviewCount,
      missingCount: missingStudents.length,
      missingStudents
    };
  }

  return {
    listSubmissions,
    listMockReviews,
    finalizePendingReviews,
    recordSubmission,
    getSubmission,
    getReview,
    getAssignmentSubmissions,
    getAssignmentReviews,
    getMergedAssignmentReviews,
    getStudentAssignmentState,
    getAssignmentStats,
    statusMap
  };
})();

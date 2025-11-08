export const translations = {
  en: {
    appName: "AI Quiz Generator",
    tagline: "Generate quiz questions from your text using AI",

    // Navigation
    home: "Home",
    signIn: "Sign In",
    signOut: "Sign Out",

    // Input Section
    inputTitle: "Input Your Text",
    inputPlaceholder: "Paste your text here or upload a PDF file...",
    uploadPDF: "Upload PDF",
    maxChars: "characters",

    // AI Model Selection
    selectModel: "Select AI Model",
    provider: "Provider",
    model: "Model",

    // Question Types
    questionTypes: "Question Types",
    multipleChoice: "Multiple Choice",
    trueFalse: "True/False",
    shortAnswer: "Short Answer",
    numQuestions: "Number of Questions",

    // Search Enhancement
    searchOnline: "Search Similar Exams Online",
    searchOnlineDesc: "Find related exam questions to improve context",
    searching: "Searching...",
    searchResults: "Search Results",
    addToContext: "Add to Context",

    // Generation
    generate: "Generate Questions",
    generating: "Generating Questions...",

    // Quiz Display
    question: "Question",
    yourAnswer: "Your Answer",
    correctAnswer: "Correct Answer",
    explanation: "Explanation",
    submit: "Submit Quiz",
    score: "Score",

    // Export
    exportPDF: "Export PDFs",
    exportQuestions: "Export Questions Only",
    exportAnswers: "Export with Answers",
    exporting: "Exporting...",

    // Rate Limiting
    rateLimitReached: "Rate limit reached",
    rateLimitAnonymous: "Anonymous users: 20 generations per day",
    rateLimitAuth: "Authenticated users: 100 generations per day",
    rateLimitRemaining: "Remaining generations today",

    // Errors
    error: "Error",
    errorOccurred: "An error occurred",
    tryAgain: "Try Again",
    noText: "Please enter some text",
    noModel: "Please select an AI model",
    uploadError: "Failed to upload file",
    generationError: "Failed to generate questions",

    // Settings
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    language: "Language",

    // Quiz Taking
    startQuiz: "Start Quiz",
    nextQuestion: "Next Question",
    previousQuestion: "Previous Question",
    finishQuiz: "Finish Quiz",
    results: "Results",
    correct: "Correct",
    incorrect: "Incorrect",
  },
  vi: {
    appName: "Sinh Câu Hỏi AI",
    tagline: "Tạo câu hỏi trắc nghiệm từ văn bản bằng AI",

    // Navigation
    home: "Trang chủ",
    signIn: "Đăng nhập",
    signOut: "Đăng xuất",

    // Input Section
    inputTitle: "Nhập Văn Bản",
    inputPlaceholder: "Dán văn bản hoặc tải file PDF...",
    uploadPDF: "Tải PDF",
    maxChars: "ký tự",

    // AI Model Selection
    selectModel: "Chọn Mô Hình AI",
    provider: "Nhà cung cấp",
    model: "Mô hình",

    // Question Types
    questionTypes: "Loại Câu Hỏi",
    multipleChoice: "Trắc nghiệm",
    trueFalse: "Đúng/Sai",
    shortAnswer: "Tự luận ngắn",
    numQuestions: "Số câu hỏi",

    // Search Enhancement
    searchOnline: "Tìm Đề Thi Tương Tự",
    searchOnlineDesc: "Tìm câu hỏi liên quan để cải thiện ngữ cảnh",
    searching: "Đang tìm kiếm...",
    searchResults: "Kết quả tìm kiếm",
    addToContext: "Thêm vào ngữ cảnh",

    // Generation
    generate: "Sinh Câu Hỏi",
    generating: "Đang sinh câu hỏi...",

    // Quiz Display
    question: "Câu hỏi",
    yourAnswer: "Câu trả lời của bạn",
    correctAnswer: "Đáp án đúng",
    explanation: "Giải thích",
    submit: "Nộp bài",
    score: "Điểm số",

    // Export
    exportPDF: "Xuất PDF",
    exportQuestions: "Xuất Đề Bài",
    exportAnswers: "Xuất Đáp Án",
    exporting: "Đang xuất...",

    // Rate Limiting
    rateLimitReached: "Đã đạt giới hạn",
    rateLimitAnonymous: "Người dùng ẩn danh: 20 lần/ngày",
    rateLimitAuth: "Người dùng đã đăng nhập: 100 lần/ngày",
    rateLimitRemaining: "Số lần còn lại hôm nay",

    // Errors
    error: "Lỗi",
    errorOccurred: "Đã xảy ra lỗi",
    tryAgain: "Thử lại",
    noText: "Vui lòng nhập văn bản",
    noModel: "Vui lòng chọn mô hình AI",
    uploadError: "Không thể tải file",
    generationError: "Không thể sinh câu hỏi",

    // Settings
    theme: "Giao diện",
    light: "Sáng",
    dark: "Tối",
    language: "Ngôn ngữ",

    // Quiz Taking
    startQuiz: "Bắt đầu làm bài",
    nextQuestion: "Câu tiếp theo",
    previousQuestion: "Câu trước",
    finishQuiz: "Hoàn thành",
    results: "Kết quả",
    correct: "Đúng",
    incorrect: "Sai",
  }
} as const;

export type Language = keyof typeof translations;
export type TranslationKey = keyof typeof translations.en;

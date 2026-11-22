import type { CategoryFilter, PriorityFilter, TaskCategory, TaskPriority, TaskViewFilter } from '../types/task';

export type AppLanguage = 'en' | 'ar';

export interface Translations {
  loadingWorkspace: string;
  brandName: string;
  theme: {
    light: string;
    dark: string;
    switchToLight: string;
    switchToDark: string;
  };
  language: {
    toggleAria: string;
    switchToArabic: string;
    switchToEnglish: string;
  };
  header: {
    openMenuAria: string;
    accountSettingsAria: string;
    signOut: string;
    exitGuest: string;
    guestBadge: string;
    guestName: string;
    accountFallback: string;
    summaryCounts: (active: number, completed: number) => string;
  };
  views: Record<TaskViewFilter, string>;
  mobileTabs: Record<TaskViewFilter, string>;
  priorities: Record<TaskPriority, string>;
  priorityFilters: Record<PriorityFilter, string>;
  categories: Record<TaskCategory, string>;
  categoryFilters: Record<CategoryFilter, string>;
  sidebar: {
    closeNavAria: string;
    categoryHeading: string;
    priorityHeading: string;
    privacyAndAccount: string;
  };
  signIn: {
    signIn: string;
    signingIn: string;
    kicker: string;
    headlineWords: string[];
    subtitle: string;
    isolationTitle: string;
    isolationBody: string;
    syncTitle: string;
    syncBody: string;
    cardTitle: string;
    cardSubtitle: string;
    bullets: string[];
    dismiss: string;
    connectingGoogle: string;
    continueGoogle: string;
    orDivider: string;
    tryGuest: string;
    guestHint: string;
    footerNote: string;
    privacyPolicy: string;
  };
  composer: {
    titleLabel: string;
    placeholder: string;
    voiceLangGroupAria: string;
    voiceLabel: string;
    stopLabel: string;
    startVoiceAria: (langLabel: string) => string;
    stopVoiceAria: string;
    voiceUnavailableAria: string;
    dictateTooltip: (langLabel: string) => string;
    smartParse: string;
    brainDump: string;
    closeBrainDump: string;
    addTask: string;
    addingTask: string;
    dueDateAria: string;
    dueTimeAria: string;
    priorityAria: string;
    categoryAria: string;
    listeningSpeech: (langLabel: string) => string;
    recordingFallback: (langLabel: string) => string;
    listeningHintEn: string;
    listeningHintAr: string;
    doneAndParse: string;
    transcribing: string;
    parsing: string;
    brainDumpHeader: string;
    closeBrainDumpAria: string;
    brainDumpPlaceholder: string;
    parseIntoTasks: string;
    parsingBtn: string;
    parsedCount: (count: number) => string;
    discardAll: string;
    parsedTitleAria: (index: number) => string;
    removeDraftAria: (title: string) => string;
    cycleCategoryTitle: string;
    addBatchBtn: (count: number) => string;
    emptyParseError: string;
    parseFallbackError: string;
  };
  taskRow: {
    editTitleAria: string;
    editPriorityAria: string;
    editCategoryAria: string;
    editDueDateAria: string;
    editDueTimeAria: string;
    cancel: string;
    saveChanges: string;
    saving: string;
    markActiveAria: (title: string) => string;
    markCompletedAria: (title: string) => string;
    editAria: (title: string) => string;
    deleteAria: (title: string) => string;
    overdueLabel: (date: string) => string;
    completedLabel: string;
  };
  workspace: {
    dismiss: string;
    deletedPrefix: string;
    undo: string;
    restoring: string;
    dismissUndoAria: string;
    searchPlaceholder: string;
    searchAria: string;
    clearSearchAria: string;
    showingTasks: (count: number) => string;
    clearFilters: string;
    loadingTasksAria: string;
    noMatchingTitle: string;
    noMatchingBody: string;
    resetFilters: string;
    createTask: string;
    remainingFooter: (count: number) => string;
    completedFooter: (count: number) => string;
    emptyCopy: Record<TaskViewFilter, { title: string; body: string }>;
  };
  privacyModal: {
    titleSignedIn: string;
    titleSignedOut: string;
    closeAria: string;
    privacyTab: string;
    deleteAccountTab: string;
    dataTitle: string;
    dataBody: string;
    isolationTitle: string;
    isolationBody: string;
    retentionTitle: string;
    retentionBody: string;
    dangerTitle: string;
    dangerBody: (email: string) => string;
    signedInUserFallback: string;
    deleteBtn: string;
    confirmDeleteBtn: string;
    deletingBtn: string;
    cancel: string;
    guestNoteTitle: string;
    guestNoteBody: string;
    clearGuestDataBtn: string;
    clearedGuestDataMsg: string;
  };
  validation: {
    titleRequired: string;
    titleTooLong: (max: number) => string;
    invalidPriority: string;
    invalidCategory: string;
    invalidDate: string;
    invalidTime: string;
  };
  voiceErrors: {
    permissionDenied: string;
    noMicrophone: string;
    noSpeech: string;
    micInUse: string;
    unsupported: string;
    startFailed: string;
    recorderStopped: string;
    generic: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  en: {
    loadingWorkspace: 'Loading workspace...',
    brandName: 'Daab',
    theme: {
      light: 'Light',
      dark: 'Dark',
      switchToLight: 'Switch to light mode',
      switchToDark: 'Switch to dark mode',
    },
    language: {
      toggleAria: 'Switch interface language',
      switchToArabic: 'Switch to Arabic (العربية)',
      switchToEnglish: 'Switch to English',
    },
    header: {
      openMenuAria: 'Open filters and account menu',
      accountSettingsAria: 'Account and privacy settings',
      signOut: 'Sign out',
      exitGuest: 'Exit Guest',
      guestBadge: 'Guest Mode',
      guestName: 'Guest Tester',
      accountFallback: 'Account',
      summaryCounts: (active, completed) => `${active} active · ${completed} completed`,
    },
    views: {
      all: 'All Tasks',
      today: 'Today',
      upcoming: 'Upcoming',
      completed: 'Completed',
    },
    mobileTabs: {
      all: 'All',
      today: 'Today',
      upcoming: 'Upcoming',
      completed: 'Done',
    },
    priorities: {
      high: 'High priority',
      medium: 'Medium priority',
      low: 'Low priority',
    },
    priorityFilters: {
      all: 'All Priorities',
      high: 'High Priority',
      medium: 'Medium Priority',
      low: 'Low Priority',
    },
    categories: {
      work: 'Work',
      finance: 'Finance',
      health: 'Health',
      personal: 'Personal',
    },
    categoryFilters: {
      all: 'All Categories',
      work: 'Work',
      finance: 'Finance',
      health: 'Health',
      personal: 'Personal',
    },
    sidebar: {
      closeNavAria: 'Close navigation',
      categoryHeading: 'Category',
      priorityHeading: 'Priority Filter',
      privacyAndAccount: 'Privacy & Account',
    },
    signIn: {
      signIn: 'Sign in',
      signingIn: 'Signing in...',
      kicker: 'Personal Task Studio',
      headlineWords: [
        'Keep',
        'your',
        'daily',
        'tasks',
        'clear,',
        'prioritized,',
        'and',
        'strictly',
        'private.',
      ],
      subtitle:
        'Capture action items with voice dictation or smart AI parsing, switch effortlessly between today and upcoming views, and sync changes across devices in real time.',
      isolationTitle: 'Owner-only isolation',
      isolationBody:
        'Firestore security rules enforce that only your authenticated Google account can read or modify your records.',
      syncTitle: 'Real-time cloud sync',
      syncBody:
        'Task additions, priority edits, and completion toggles persist immediately across sessions.',
      cardTitle: 'Access your workspace',
      cardSubtitle:
        'Sign in with your Google account to view your personal task list and manage daily priorities.',
      bullets: [
        'Bilingual voice dictation & smart AI task parsing',
        'Priority levels, categories, and due-date triage',
        'Private records tied to your Google ID',
      ],
      dismiss: 'Dismiss',
      connectingGoogle: 'Connecting to Google...',
      continueGoogle: 'Continue with Google',
      orDivider: 'or',
      tryGuest: 'Try as Guest',
      guestHint: 'Test voice dictation, AI parsing, and tasks locally without signing in.',
      footerNote: 'Daab personal task workspace · Authenticated via Google Sign-In',
      privacyPolicy: 'Privacy Policy',
    },
    composer: {
      titleLabel: 'New task title',
      placeholder: 'Add a task, dictate by voice, or paste a messy paragraph...',
      voiceLangGroupAria: 'Voice recognition language',
      voiceLabel: 'Voice',
      stopLabel: 'Stop',
      startVoiceAria: (langLabel) => `Start ${langLabel} voice dictation`,
      stopVoiceAria: 'Stop voice recording and parse tasks',
      voiceUnavailableAria: 'Voice dictation unavailable in this browser',
      dictateTooltip: (langLabel) => `Dictate tasks (${langLabel})`,
      smartParse: 'Smart Parse',
      brainDump: 'Brain Dump',
      closeBrainDump: 'Close Brain Dump',
      addTask: 'Add task',
      addingTask: 'Adding...',
      dueDateAria: 'Due date',
      dueTimeAria: 'Due time',
      priorityAria: 'Priority',
      categoryAria: 'Category',
      listeningSpeech: (langLabel) => `Listening (${langLabel})`,
      recordingFallback: (langLabel) => `Recording (${langLabel}) — tap Done & Parse when finished`,
      listeningHintEn:
        'Speak naturally... e.g. "Tomorrow at 10 AM send report to Fahad and pay electricity bill"',
      listeningHintAr:
        'تحدث الآن... مثلاً: بكره الصباح لازم أرسل التقرير لفهد وأدفع فاتورة الكهرباء',
      doneAndParse: 'Done & Parse',
      transcribing: 'Transcribing voice recording...',
      parsing: 'Extracting task titles, priorities, due dates, times, and categories...',
      brainDumpHeader: 'Brain Dump — Paste an email, meeting notes, or messy thoughts',
      closeBrainDumpAria: 'Close Brain Dump',
      brainDumpPlaceholder:
        'Paste an email or write messy thoughts in Arabic or English (e.g. "Tomorrow at 10 AM send the report to Fahad, pay the electricity bill, and pick up vitamins")...',
      parseIntoTasks: 'Parse into tasks',
      parsingBtn: 'Parsing...',
      parsedCount: (count) => `Parsed ${count} ${count === 1 ? 'task' : 'tasks'}`,
      discardAll: 'Discard all',
      parsedTitleAria: (index) => `Parsed task ${index} title`,
      removeDraftAria: (title) => `Remove parsed task ${title}`,
      cycleCategoryTitle: 'Click to cycle category',
      addBatchBtn: (count) => `Add ${count} ${count === 1 ? 'task' : 'tasks'}`,
      emptyParseError: 'Speak or paste some text to parse into tasks.',
      parseFallbackError: 'Could not parse tasks.',
    },
    taskRow: {
      editTitleAria: 'Edit task title',
      editPriorityAria: 'Edit task priority',
      editCategoryAria: 'Edit task category',
      editDueDateAria: 'Edit due date',
      editDueTimeAria: 'Edit due time',
      cancel: 'Cancel',
      saveChanges: 'Save changes',
      saving: 'Saving...',
      markActiveAria: (title) => `Mark "${title}" as active`,
      markCompletedAria: (title) => `Mark "${title}" as completed`,
      editAria: (title) => `Edit "${title}"`,
      deleteAria: (title) => `Delete "${title}"`,
      overdueLabel: (date) => `Overdue (${date})`,
      completedLabel: 'Completed',
    },
    workspace: {
      dismiss: 'Dismiss',
      deletedPrefix: 'Deleted',
      undo: 'Undo',
      restoring: 'Restoring...',
      dismissUndoAria: 'Dismiss delete notification',
      searchPlaceholder: 'Search tasks...',
      searchAria: 'Search tasks',
      clearSearchAria: 'Clear search',
      showingTasks: (count) => `Showing ${count} ${count === 1 ? 'task' : 'tasks'}`,
      clearFilters: 'Clear filters',
      loadingTasksAria: 'Loading tasks',
      noMatchingTitle: 'No matching tasks found',
      noMatchingBody: 'Try adjusting your search query or filters.',
      resetFilters: 'Reset filters',
      createTask: 'Create a task',
      remainingFooter: (count) =>
        `${count} ${count === 1 ? 'incomplete task' : 'incomplete tasks'} remaining`,
      completedFooter: (count) => `${count} completed`,
      emptyCopy: {
        all: {
          title: 'Your task list is empty',
          body: 'Add your first task above with a priority and optional due date, or dictate by voice.',
        },
        today: {
          title: 'Nothing scheduled for today',
          body: 'Tasks due today or overdue will appear here automatically.',
        },
        upcoming: {
          title: 'No upcoming scheduled tasks',
          body: 'Assign a future due date to any task to plan ahead.',
        },
        completed: {
          title: 'No completed tasks yet',
          body: 'Check off active tasks as you finish them to build your completion log.',
        },
      },
    },
    privacyModal: {
      titleSignedIn: 'Privacy & Account',
      titleSignedOut: 'Privacy Policy',
      closeAria: 'Close dialog',
      privacyTab: 'Privacy Policy',
      deleteAccountTab: 'Delete Account',
      dataTitle: 'Data We Collect',
      dataBody:
        'When you sign in with Google, Daab receives your Google user identifier, email address, display name, and profile photo solely to authenticate your session. Your task titles, priority levels, due dates, categories, and completion states are stored in Cloud Firestore under your user identifier.',
      isolationTitle: 'Isolation & Third Parties',
      isolationBody:
        'Firestore security rules restrict every read, query, update, and deletion to the authenticated owner. Daab does not sell your data, share tasks with other users, or run third-party advertising trackers.',
      retentionTitle: 'Retention & Account Deletion',
      retentionBody:
        'Your tasks remain stored until you delete them or permanently delete your account. Signed-in users can permanently erase all tasks and remove their authentication record at any time from the Delete Account tab.',
      dangerTitle: 'Permanent account deletion',
      dangerBody: (email) =>
        `This permanently deletes your account (${email}) and all personal tasks stored in Firestore. This action cannot be undone.`,
      signedInUserFallback: 'signed-in user',
      deleteBtn: 'Delete my account and data',
      confirmDeleteBtn: 'Confirm permanent deletion',
      deletingBtn: 'Deleting account...',
      cancel: 'Cancel',
      guestNoteTitle: 'Guest test mode active',
      guestNoteBody:
        'You are currently testing Daab in Guest Mode. Tasks are saved locally in this browser only and are not synced to Cloud Firestore.',
      clearGuestDataBtn: 'Clear local guest tasks',
      clearedGuestDataMsg: 'Local guest tasks cleared.',
    },
    validation: {
      titleRequired: 'Please enter a task title.',
      titleTooLong: (max) => `Task title must be ${max} characters or fewer.`,
      invalidPriority: 'Please select a valid priority level.',
      invalidCategory: 'Please select a valid category.',
      invalidDate: 'Due date must use YYYY-MM-DD format.',
      invalidTime: 'Due time must use HH:MM 24-hour format.',
    },
    voiceErrors: {
      permissionDenied:
        'Microphone permission was denied. Allow microphone access in your browser settings to dictate tasks.',
      noMicrophone: 'No microphone was detected. Connect a microphone and try again.',
      noSpeech: 'No speech was detected. Try speaking closer to your microphone.',
      micInUse: 'Your microphone is currently in use by another app. Close it and try again.',
      unsupported: 'Voice input is not supported in this browser. Try Chrome, Edge, or Safari.',
      startFailed: 'Could not start microphone dictation. Please try again.',
      recorderStopped: 'Audio recording stopped unexpectedly. Please try again.',
      generic: 'Voice dictation stopped unexpectedly. Please try again.',
    },
  },
  ar: {
    loadingWorkspace: 'جاري تحميل مساحة العمل...',
    brandName: 'دأب',
    theme: {
      light: 'فاتح',
      dark: 'داكن',
      switchToLight: 'التبديل إلى الوضع الفاتح',
      switchToDark: 'التبديل إلى الوضع الداكن',
    },
    language: {
      toggleAria: 'تبديل لغة الواجهة',
      switchToArabic: 'التبديل إلى العربية',
      switchToEnglish: 'التبديل إلى الإنجليزية (English)',
    },
    header: {
      openMenuAria: 'فتح قائمة التصفية والحساب',
      accountSettingsAria: 'إعدادات الحساب والخصوصية',
      signOut: 'تسجيل الخروج',
      exitGuest: 'الخروج من وضع الضيف',
      guestBadge: 'وضع الضيف',
      guestName: 'مستخدم تجريبي',
      accountFallback: 'الحساب',
      summaryCounts: (active, completed) => `${active} نشطة · ${completed} مكتملة`,
    },
    views: {
      all: 'جميع المهام',
      today: 'اليوم',
      upcoming: 'القادمة',
      completed: 'المكتملة',
    },
    mobileTabs: {
      all: 'الكل',
      today: 'اليوم',
      upcoming: 'القادمة',
      completed: 'المكتملة',
    },
    priorities: {
      high: 'أولوية عالية',
      medium: 'أولوية متوسطة',
      low: 'أولوية منخفضة',
    },
    priorityFilters: {
      all: 'جميع الأولويات',
      high: 'أولوية عالية',
      medium: 'أولوية متوسطة',
      low: 'أولوية منخفضة',
    },
    categories: {
      work: 'العمل',
      finance: 'المالية',
      health: 'الصحة',
      personal: 'شخصي',
    },
    categoryFilters: {
      all: 'جميع التصنيفات',
      work: 'العمل',
      finance: 'المالية',
      health: 'الصحة',
      personal: 'شخصي',
    },
    sidebar: {
      closeNavAria: 'إغلاق القائمة الجانبية',
      categoryHeading: 'التصنيفات',
      priorityHeading: 'تصفية الأولوية',
      privacyAndAccount: 'الخصوصية والحساب',
    },
    signIn: {
      signIn: 'تسجيل الدخول',
      signingIn: 'جاري الدخول...',
      kicker: 'مساحة عمل تنفيذية ذكية',
      headlineWords: [
        'أدر',
        'مهامك',
        'اليومية',
        'بوضوح',
        'وأولوية',
        'ذكية',
        'وبخصوصية',
        'تامة.',
      ],
      subtitle:
        'سجّل مهامك بالصوت أو عبر التحليل الذكي بالذكاء الاصطناعي، وتنقّل بسلاسة بين مهام اليوم والقادمة مع مزامنة فورية وآمنة عبر جميع أجهزتك.',
      isolationTitle: 'عزل تام لحسابك فقط',
      isolationBody:
        'قواعد أمان Firestore تضمن أن حسابك الموثق عبر Google فقط يمكنه قراءة مهامك أو تعديلها.',
      syncTitle: 'مزامنة سحابية فورية',
      syncBody:
        'إضافة المهام وتعديل الأولويات وإتمامها تُحفظ فوراً وتبقى متزامنة في كل جلسة.',
      cardTitle: 'الدخول إلى مساحة العمل',
      cardSubtitle:
        'سجّل الدخول بحساب Google للوصول إلى قائمة مهامك الشخصية وإدارة أولوياتك اليومية.',
      bullets: [
        'إملاء صوتي ثنائي اللغة وتحليل ذكي للمهام',
        'مستويات الأولوية والتصنيفات ومواعيد الاستحقاق',
        'سجلات خاصة مرتبطة بمعرّف Google الخاص بك',
      ],
      dismiss: 'إغلاق',
      connectingGoogle: 'جاري الاتصال بـ Google...',
      continueGoogle: 'المتابعة عبر Google',
      orDivider: 'أو',
      tryGuest: 'تجربة كضيف',
      guestHint: 'اختبر الإملاء الصوتي والتحليل الذكي وإدارة المهام محلياً دون تسجيل دخول.',
      footerNote: 'مساحة مهام دأب الشخصية · موثقة عبر تسجيل الدخول من Google',
      privacyPolicy: 'سياسة الخصوصية',
    },
    composer: {
      titleLabel: 'عنوان المهمة الجديدة',
      placeholder: 'أضف مهمة، أو أملِ بصوتك، أو الصق رسالة أو ملاحظات...',
      voiceLangGroupAria: 'لغة الإملاء الصوتي',
      voiceLabel: 'صوت',
      stopLabel: 'إيقاف',
      startVoiceAria: (langLabel) => `بدء الإملاء الصوتي (${langLabel})`,
      stopVoiceAria: 'إيقاف التسجيل الصوتي وتحليل المهام',
      voiceUnavailableAria: 'الإملاء الصوتي غير متاح في هذا المتصفح',
      dictateTooltip: (langLabel) => `إملاء المهام بالصوت (${langLabel})`,
      smartParse: 'تحليل ذكي',
      brainDump: 'تفريغ الأفكار',
      closeBrainDump: 'إغلاق تفريغ الأفكار',
      addTask: 'إضافة مهمة',
      addingTask: 'جاري الإضافة...',
      dueDateAria: 'تاريخ الاستحقاق',
      dueTimeAria: 'وقت الاستحقاق',
      priorityAria: 'الأولوية',
      categoryAria: 'التصنيف',
      listeningSpeech: (langLabel) => `جاري الاستماع (${langLabel})`,
      recordingFallback: (langLabel) => `جاري التسجيل (${langLabel}) — اضغط إنهاء وتحليل عند الانتهاء`,
      listeningHintEn:
        'Speak naturally... e.g. "Tomorrow at 10 AM send report to Fahad and pay electricity bill"',
      listeningHintAr:
        'تحدث الآن... مثلاً: بكره الصباح لازم أرسل التقرير لفهد وأدفع فاتورة الكهرباء',
      doneAndParse: 'إنهاء وتحليل',
      transcribing: 'جاري تحويل الصوت إلى نص...',
      parsing: 'جاري استخراج المهام والأولويات والمواعيد والتصنيفات...',
      brainDumpHeader: 'تفريغ الأفكار — الصق رسالة بريد إلكتروني أو ملاحظات غير مرتبة',
      closeBrainDumpAria: 'إغلاق نافذة تفريغ الأفكار',
      brainDumpPlaceholder:
        'الصق نصاً أو اكتب أفكارك بالعربية أو الإنجليزية (مثلاً: بكره الصباح لازم أرسل التقرير لفهد وأدفع فاتورة الكهرباء، وأشتري فيتامينات من الصيدلية)...',
      parseIntoTasks: 'تحويل إلى مهام',
      parsingBtn: 'جاري التحليل...',
      parsedCount: (count) =>
        count === 1 ? 'تم استخراج مهمة واحدة' : `تم استخراج ${count} مهام`,
      discardAll: 'تجاهل الكل',
      parsedTitleAria: (index) => `عنوان المهمة المستخرجة رقم ${index}`,
      removeDraftAria: (title) => `إزالة المهمة ${title}`,
      cycleCategoryTitle: 'اضغط لتغيير التصنيف',
      addBatchBtn: (count) =>
        count === 1 ? 'إضافة مهمة واحدة' : `إضافة ${count} مهام`,
      emptyParseError: 'تحدث أو الصق نصاً لتحليله إلى مهام.',
      parseFallbackError: 'تعذّر تحليل النص إلى مهام.',
    },
    taskRow: {
      editTitleAria: 'تعديل عنوان المهمة',
      editPriorityAria: 'تعديل أولوية المهمة',
      editCategoryAria: 'تعديل تصنيف المهمة',
      editDueDateAria: 'تعديل تاريخ الاستحقاق',
      editDueTimeAria: 'تعديل وقت الاستحقاق',
      cancel: 'إلغاء',
      saveChanges: 'حفظ التغييرات',
      saving: 'جاري الحفظ...',
      markActiveAria: (title) => `تعيين "${title}" كمهمة نشطة`,
      markCompletedAria: (title) => `تعيين "${title}" كمكتملة`,
      editAria: (title) => `تعديل "${title}"`,
      deleteAria: (title) => `حذف "${title}"`,
      overdueLabel: (date) => `متأخرة (${date})`,
      completedLabel: 'مكتملة',
    },
    workspace: {
      dismiss: 'إغلاق',
      deletedPrefix: 'تم حذف',
      undo: 'تراجع',
      restoring: 'جاري الاستعادة...',
      dismissUndoAria: 'إغلاق إشعار الحذف',
      searchPlaceholder: 'ابحث في المهام...',
      searchAria: 'البحث في المهام',
      clearSearchAria: 'مسح البحث',
      showingTasks: (count) => `عرض ${count} ${count === 1 ? 'مهمة' : 'مهام'}`,
      clearFilters: 'مسح التصفية',
      loadingTasksAria: 'جاري تحميل المهام',
      noMatchingTitle: 'لا توجد مهام مطابقة',
      noMatchingBody: 'جرّب تعديل عبارة البحث أو خيارات التصفية.',
      resetFilters: 'إعادة ضبط التصفية',
      createTask: 'إنشاء مهمة',
      remainingFooter: (count) =>
        count === 1 ? 'تتبقى مهمة واحدة غير مكتملة' : `تتبقى ${count} مهام غير مكتملة`,
      completedFooter: (count) => `${count} مكتملة`,
      emptyCopy: {
        all: {
          title: 'قائمة مهامك فارغة',
          body: 'أضف مهمتك الأولى بالأعلى مع الأولوية والتاريخ، أو استخدم الإملاء الصوتي الذكي.',
        },
        today: {
          title: 'لا توجد مهام مجدولة لليوم',
          body: 'ستظهر هنا تلقائياً المهام المستحقة اليوم أو المتأخرة.',
        },
        upcoming: {
          title: 'لا توجد مهام قادمة مجدولة',
          body: 'حدّد تاريخ استحقاق مستقبلي لأي مهمة للتخطيط المسبق.',
        },
        completed: {
          title: 'لا توجد مهام مكتملة بعد',
          body: 'ضع علامة على المهام عند إنجازها لبناء سجل إتمامك.',
        },
      },
    },
    privacyModal: {
      titleSignedIn: 'الخصوصية والحساب',
      titleSignedOut: 'سياسة الخصوصية',
      closeAria: 'إغلاق النافذة',
      privacyTab: 'سياسة الخصوصية',
      deleteAccountTab: 'حذف الحساب',
      dataTitle: 'البيانات التي نجمعها',
      dataBody:
        'عند تسجيل الدخول عبر Google، يتلقى دأب معرّف Google الخاص بك وبريدك الإلكتروني واسم العرض وصورة الملف الشخصي فقط لتوثيق جلستك. تُحفظ عناوين مهامك وأولوياتها ومواعيدها وتصنيفاتها وحالة إتمامها في Cloud Firestore تحت معرّفك الخاص.',
      isolationTitle: 'العزل والأطراف الثالثة',
      isolationBody:
        'تقيّد قواعد أمان Firestore كل عملية قراءة أو استعلام أو تعديل أو حذف بالمالك الموثّق فقط. لا يبيع دأب بياناتك ولا يشاركها مع مستخدمين آخرين ولا يشغّل أي أدوات تتبّع إعلانية.',
      retentionTitle: 'الاحتفاظ بالبيانات وحذف الحساب',
      retentionBody:
        'تبقى مهامك محفوظة حتى تقوم بحذفها أو حذف حسابك نهائياً. يمكن للمستخدمين المسجّلين مسح جميع المهام وإزالة سجل التوثيق نهائياً في أي وقت من تبويب حذف الحساب.',
      dangerTitle: 'حذف نهائي للحساب',
      dangerBody: (email) =>
        `سيؤدي هذا الإجراء إلى حذف حسابك (${email}) وجميع مهامك الشخصية المخزنة في Firestore بشكل نهائي لا يمكن التراجع عنه.`,
      signedInUserFallback: 'المستخدم المسجّل',
      deleteBtn: 'حذف حسابي وبياناتي',
      confirmDeleteBtn: 'تأكيد الحذف النهائي',
      deletingBtn: 'جاري حذف الحساب...',
      cancel: 'إلغاء',
      guestNoteTitle: 'وضع التجربة كضيف نشط',
      guestNoteBody:
        'أنت تستخدم دأب الآن في وضع الضيف. تُحفظ المهام محلياً في هذا المتصفح فقط ولا تتم مزامنتها مع Cloud Firestore.',
      clearGuestDataBtn: 'مسح مهام الضيف المحلية',
      clearedGuestDataMsg: 'تم مسح مهام الضيف المحلية.',
    },
    validation: {
      titleRequired: 'يرجى إدخال عنوان المهمة.',
      titleTooLong: (max) => `يجب ألا يتجاوز عنوان المهمة ${max} حرفاً.`,
      invalidPriority: 'يرجى اختيار مستوى أولوية صالح.',
      invalidCategory: 'يرجى اختيار تصنيف صالح.',
      invalidDate: 'يجب أن يكون التاريخ بصيغة YYYY-MM-DD.',
      invalidTime: 'يجب أن يكون الوقت بصيغة HH:MM (24 ساعة).',
    },
    voiceErrors: {
      permissionDenied:
        'تم رفض إذن الميكروفون. اسمح بالوصول إلى الميكروفون في إعدادات المتصفح للإملاء الصوتي.',
      noMicrophone: 'لم يتم العثور على ميكروفون. وصّل ميكروفوناً وحاول مرة أخرى.',
      noSpeech: 'لم يتم التقاط أي حديث. تحدّث بالقرب من الميكروفون وحاول مجدداً.',
      micInUse: 'الميكروفون مستخدم حالياً بواسطة تطبيق آخر. أغلقه وحاول مجدداً.',
      unsupported: 'الإدخال الصوتي غير مدعوم في هذا المتصفح. جرّب Chrome أو Edge أو Safari.',
      startFailed: 'تعذّر بدء الإملاء الصوتي. يرجى المحاولة مرة أخرى.',
      recorderStopped: 'توقف تسجيل الصوت بشكل غير متوقع. يرجى المحاولة مرة أخرى.',
      generic: 'توقف الإملاء الصوتي بشكل غير متوقع. يرجى المحاولة مرة أخرى.',
    },
  },
};

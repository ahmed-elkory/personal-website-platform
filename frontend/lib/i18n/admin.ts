export const adminTranslations = {
  en: {
    adminArea: "Admin Area",
    navigation: "Navigation",
    dashboard: "Dashboard",
    profile: "Profile",
    experience: "Experience",
    projects: "Projects",
    contact: "Contact",
    viewPortfolio: "View Portfolio",
    logout: "Logout",
    environment: "NODE_ENV",
    production: "production",
    toggleTheme: "Toggle theme",
    switchLanguage: "Switch language",
    openNavigation: "Open navigation menu",
    closeNavigation: "Close navigation menu",
    account: "Account",


    unreadReminder: {
      title: "Unread Messages",
      message: "You have {count} unread messages in your inbox.",
      singular: "You have 1 unread message in your inbox.",
      viewInbox: "View Inbox",
      dismiss: "Dismiss",
    },


    login: {
      title: "Admin Sign In",
      description:
        "Authenticate to manage portfolio content and system architecture.",
      email: "Email",

      password: "Password",

      showPassword: "Show password",
      hidePassword: "Hide password",
      persistSession: "PERSIST_SESSION (24H)",

      signIn: "Sign In",
      signingIn: "Signing in...",
      invalidCredentials: "Invalid email or password.",
      loginFailed: "Unable to sign in. Please try again.",
      authorized: "Authorized portfolio management only.",
      backToWebsite: "Back to public website",

      architecture: "ARCH // SYS",

    },
    dashboardPage: {
      eyebrow: "ADMIN // DASHBOARD",
      welcome: "Welcome back,",
      description:
        "Manage your portfolio content, projects, experience, and profile details.",
      newProject: "New Project",
      newExperience: "New Experience",
      updateProfile: "Update Profile",
      viewPublicSite: "View Public Site",

      moduleLabels: ["MODULE // 01", "MODULE // 02", "MODULE // 03", "MODULE // 04"],
      projectsSection: "PROJECTS",
      experienceSection: "EXPERIENCE",
      contactSection: "CONTACT",
      noFeaturedProject: "No featured project",
      noExperience: "No experience records",
      contactDescription: "Manage visitor messages and portfolio contact requests.",
      loading: "Loading dashboard data...",
      loadError: "Some dashboard data could not be loaded.",
      retry: "Retry",

      projects: {
        title: "Projects Showcase",
        countLabel: "published projects",
        featured: "FEATURED PROJECT",
        manage: "Manage Projects",
        status: "ACTIVE",
      },

      experience: {
        title: "Career Timeline",
        countLabel: "experience entries",
        latest: "LATEST EXPERIENCE",
        manage: "Manage Experience",
        status: "UP TO DATE",
      },

      profile: {
        title: "Profile & Identity",
        description: "Professional profile and engineering background.",
        manage: "Edit Profile",
        status: "CONFIGURED",
      },

      contact: {
        title: "Contact Channels",
        description: "Manage messages and contact information.",
        manage: "Manage Contact",
        status: "READY",
      },

      architecture: {
        label: "ARCHITECTURE NOTE",
        text:
          "Portfolio content is managed through the Admin interface and will be persisted through the Spring Boot REST API.",
      },
    },

    profilePage: {
      eyebrow: "PERSONAL PROFILE",
      title: "Profile Management",
      description:
        "Manage the information displayed across your public portfolio.",

      sections: {
        identity: "Personal Identity",
        homepage: "Homepage Introduction",
        about: "About Me",
        projects: "Projects Button",
        resume: "Resume Button",
      },

      schemaLabel: "SCHEMA:",
      schemaVersion: "v1.0",

      tabs: {
        profile: "PROFILE & BIO",
        contact: "CONTACT & SOCIAL CHANNELS",
      },

      identity: {
        title: "Personal Identity",
        pointer: "PERSONAL INFORMATION",
        metadata: [
          {
            label: "PROFILE",
            value: "SOFTWARE ENGINEERING",
          },
          {
            label: "MAIN TECHNOLOGIES",
            value: "JAVA / SPRING BOOT",
          },
          {
            label: "SPECIALIZATION",
            value: "BACKEND & ARCHITECTURE",
          },
        ],
      },

      fields: {
        fullName: {
          label: "Full Name",
          help: "Your name as it appears on your public portfolio.",
          defaultValue: "Your Name",
        },
        eyebrow: {
          label: "Professional Title",
          help: "Your professional role displayed beneath your name.",
          defaultValue: "SOFTWARE ENGINEER & SOFTWARE ARCHITECT",
        },
        headline: {
          label: "Profile Headline",
          defaultValue:
            "Crafting High-Performance Backend Systems & Scalable Architecture.",
        },
        bio: {
          label: "Homepage Description",
          help: "A short introduction displayed below your main headline. Aim for 2–3 sentences.",
          defaultValue:
            "Software engineer focused on backend systems, scalable architecture, and building reliable applications with Java, Spring Boot, and modern web technologies.",
        },
        editorialHeadline: {
          label: "About Section Heading",
          help: "The heading visitors see when they reach your About section.",
          defaultValue: "Building scalable systems with a pragmatic mindset.",
        },
        philosophy: {
          label: "About Section Description",
          help: "Describe your background, engineering focus, experience, and approach to software development.",
          defaultValue:
            "I focus on simplicity, reliability, and maintainable architecture. My approach is to build systems that are understandable, resilient, and practical while continuously improving my engineering depth.",
        },
        profileImage: {
          label: "Profile Image Path",
          help: "Enter the path to an image stored in your public/images directory.",
          placeholder: "/images/profile/default-avatar.svg",
        },
      },

      editorial: {
        title: "Portfolio Content",

        primaryCta: {
          title: "Homepage Primary Button (CTA)",
          label: "View Projects",
          labelHelp: "The text visitors see on your main Projects button.",
          targetLabel: "Destination",
          targetHelp: "The section or page visitors are taken to when they click the button.",
          targetPlaceholder: "#projects",
          previewLabel: "Button Preview",
        },

        resume: {
          title: "Resume Button",
          label: "Download CV",
          labelHelp: "The text displayed on the button visitors use to download your CV.",
          fileLabel: "Configured CV File",
          fileConfigured: "A CV file is configured.",
          fileMissing: "No CV file is currently configured.",
          previewLabel: "Button Preview",
        },
      },

      preview: {
        title: "LIVE PREVIEW SNIPPET",
        name: "Your Name",
        role: "Software Engineer & Software Architect",
        statusLabel: "PROFILE STATUS",
        status: "READY",
        publicRouteLabel: "PUBLIC ROUTE",
        publicRoute: "/en",
        publicHeroLabel: "PUBLIC PROFILE",
        activeLabel: "ACTIVE",
      },

      renderTarget: {
        title: "PUBLIC RENDER TARGET",
        description:
          "Profile changes made here are intended to update the information displayed across the public portfolio.",
      },

      contactTab: {
        title: "Contact & Social Channels",
        description:
          "Contact information and social channels are managed from the dedicated Contact administration page.",
        action: "Manage Contact",
      },

      saveBar: {
        saved: "All changes are saved.",
        unsaved: "You have unsaved changes.",
        savedDescription: "Your profile is up to date.",
        unsavedDescription: "Remember to save your changes.",
        loading: "Loading...",
        saving: "Saving...",
        revert: "Discard Changes",
        save: "Save Changes",
      },

      notifications: {
        loadFailed: "Failed to load profile. Please refresh the page and try again.",
        saved: "Profile updated successfully.",
        saveFailed: "Failed to save profile. Please try again.",
      },

      unreadReminder: {
        title: "Unread Messages",
        message: "You have {count} unread messages in your inbox.",
        singular: "You have 1 unread message in your inbox.",
        viewInbox: "View Inbox",
        dismiss: "Dismiss",
      },
    },


    experiencePage: {
      eyebrow: "CAREER_REGISTRY",
      title: "Experience",
      description:
        "Manage your career history, roles, and engineering milestones shown on the About page.",

      actions: {
        add: "Add Experience",
        edit: "Edit",
        delete: "Delete",
        save: "Save Experience",
        cancel: "Cancel",
        confirmDelete: "Confirm Delete",
        close: "Close",
      },

      list: {
        title: "CHRONOLOGICAL_MILESTONES",
        recordsLive: "RECORDS_LIVE",
        entries: "ENTRIES",
        publicSyncReady: "PUBLIC_SYNC_READY",
        current: "CURRENT",
        present: "Present",
        order: "ORDER",
        empty: "No experience records yet.",
      },

      timeline: {
        title: "Timeline Auto-Ordering Enabled",
        description:
          "Current roles and lower display-order values appear higher on the public resume timeline.",
      },

      editor: {
        newEyebrow: "NEW_ENTRY // STAGING",
        editEyebrow: "EDITING_RECORD",
        newTitle: "New Experience",
        editTitle: "Experience Details",
      },

      fields: {
        positionTitle: "Position Title",
        company: "Company / Organization",
        companyUrl: "Company Website URL",
        startDate: "Start Date",
        endDate: "End Date",
        isCurrent: "Currently working in this role",
        achievements: "Key Achievements / Impact",
        achievementsHint: "Markdown bullet points",
        order: "Display Order Priority",
      },

      placeholders: {
        positionTitle: "e.g. Principal Systems Architect",
        company: "e.g. Example Company",
        companyUrl: "https://...",
        startDate: "e.g. 2023",
        endDate: "Present",
        achievements: "- Describe your key achievements",
      },

      notifications: {
        created: "Experience created successfully.",
        updated: "Experience updated successfully.",
        deleted: "Experience deleted successfully.",
        deleteCancelled: "Experience deletion cancelled.",
      },

      deleteDialog: {
        title: "Delete Experience",
        description:
          "Are you sure you want to delete this experience? This action cannot be undone.",
        confirm: "Delete Experience",
        cancel: "Keep Experience",
      },

      validation: {
        titleRequired: "Position title is required.",
        companyRequired: "Company or organization is required.",
        startDateRequired: "Start date is required.",
        endDateRequired: "End date is required for completed experiences.",
        orderInvalid: "Display order must be a non-negative integer.",
      },

      errors: {
        load: "Unable to load experiences. Please try again.",
        save: "Unable to save experience. Please try again.",
        delete: "Unable to delete experience. Please try again.",
      },
    },


    projectsPage: {
      eyebrow: "CONTENT MANAGEMENT // PROJECTS",
      title: "Projects Management",
      description:
        "Manage your portfolio projects, technical details, publication status, and featured content.",

      stats: {
        total: "Total Projects",
        published: "Published",
        featured: "Featured",
        completed: "Completed",
      },

      actions: {
        newProject: "New Project",
        edit: "Edit Project",
        delete: "Delete Project",
        save: "Save Project",
        cancel: "Cancel",
        reset: "Reset filters",
        close: "Close",
        confirmDelete: "Confirm Delete",
        addTechnology: "Add Technology",
        removeTechnology: "Remove technology",
      },

      search: {
        label: "Search projects",
        placeholder: "Search by title, slug, category, or technology...",
        noResults: "No projects found matching your search.",
      },

      filters: {
        label: "Filter by status",
        all: "All Projects",
        published: "Published",
        unpublished: "Unpublished",
        featured: "Featured",
        notFeatured: "Not Featured",
        reset: "Reset filters",
        publication: "Publication",
      },

      sorting: {
        label: "Sort projects",
        newest: "Newest First",
        oldest: "Oldest First",
        titleAsc: "Title A–Z",
        titleDesc: "Title Z–A",
        displayOrder: "Display Order",

      },

      status: {
        completed: "Completed",
        inProgress: "In Progress",
        planned: "Planned",
        published: "Published",
        unpublished: "Unpublished",
        featured: "Featured",
        notFeatured: "Not Featured",
      },

      table: {
        project: "Project",
        category: "Category",
        status: "Status",
        visibility: "Visibility",
        featured: "Featured",
        order: "Order",
        actions: "Actions",
      },

      empty: {
        title: "No projects yet",
        description:
          "Create your first project to start building your portfolio showcase.",
        action: "Create Your First Project",
      },

      modal: {
        editEyebrow: "EDIT SCHEMATIC",
        createEyebrow: "NEW SCHEMATIC",
        editTitle: "Modify Project",
        createTitle: "Create New Project",
        idLabel: "ID",
        newId: "NEW",
        closeLabel: "Close project editor",
        additionalSettings: "Additional settings",
        removeTechnology: "Remove technology",
        addTechnologyLabel: "Add a technology",

        technologyHint: "Press Enter or comma to add a technology.",
        featuredDescription:
          "Promote this technical case study to the primary portfolio showcase grid.",
        publishedDescription: "Display this project on the public portfolio.",

      },

      fields: {
        title: "Project Title",
        slug: "Slug Identifier",
        category: "Eyebrow / Technical Domain",
        order: "Display Priority (Order)",
        description: "Short Summary / Meta Description",
        problemSolved: "Problem Solved",
        architectureStrategy: "Architectural Challenge & Strategy",
        technologies: "Technologies & Systems Used",
        repositoryUrl: "GitHub Repository URL",
        demoUrl: "Live Demo / Specification URL",
        imageUrl: "Project Image URL",
        status: "Project Status",
        featured: "Featured Project",
        published: "Publish Project",
      },

      placeholders: {
        title: "e.g. User Authentication Service",
        slug: "project-slug",
        category: "e.g. BACKEND ENGINEERING",
        description: "Summarize the project and its purpose.",
        problemSolved: "What problem does this project solve?",
        architectureStrategy:
          "Describe the architecture decisions and technical challenges.",
        technology: "Add technology...",
        repositoryUrl: "https://github.com/...",
        demoUrl: "https://...",
        imageUrl: "https://...",
      },

      hints: {
        slug: "Used in the public project URL.",
        order: "Lower numbers appear first.",
        technology:
          "Press Enter or comma to add a technology.",
        featured:
          "Highlight this project in the public portfolio.",
        published:
          "Only published projects should appear on the public website.",
      },

      validation: {
        titleRequired: "Project title is required.",
        descriptionRequired: "Project description is required.",
        repositoryUrlInvalid:
          "Repository URL must start with http:// or https://.",
        demoUrlInvalid:
          "Demo URL must start with http:// or https://.",
        imageUrlInvalid:
          "Image URL must start with http:// or https://.",
      },

      notifications: {
        created: "Project created successfully.",
        updated: "Project updated successfully.",
        deleted: "Project deleted successfully.",
        deleteCancelled: "Project deletion cancelled.",
      },

      deleteDialog: {
        title: "Delete Project",
        description:
          "Are you sure you want to delete this project? This action cannot be undone.",
        confirm: "Delete Project",
        cancel: "Keep Project",
      },

      messages: {
        unsavedChanges: "You have unsaved changes.",
        noChanges: "No changes to save.",
        localStorageNotice:
          "Project changes are saved to the backend when you save them.",
        repositoryLinked: "Repository linked",
        noRepository: "No repository link",
        noTechnologies: "No technologies added.",
        synchronizationTitle: "Portfolio synchronization",
        projectCount: "projects",
        uncategorized: "UNCATEGORIZED",
        projectFallback: "PROJECT",
        closeNotification: "Dismiss notification",
        moveUp: "Move project up",
        moveDown: "Move project down",
      },

      errors: {
        load: "Unable to load projects. Please try again.",
        save: "Unable to save project. Please try again.",
        delete: "Unable to delete project. Please try again.",
        reorder: "Unable to reorder projects. Please try again.",
      },
    },


    contactPage: {
      eyebrow: "CONTACT MANAGEMENT // COMMUNICATION",
      title: "Contact & Social Channels",
      description:
        "Manage your public contact information, social profiles, and contact form content.",

      schemaLabel: "SCHEMA:",
      schemaVersion: "v1.0",

      inbox: {
        title: "Message Inbox",
        description: "Messages submitted through your public portfolio contact form.",
        all: "All",
        unread: "Unread",
        read: "Read",
        archived: "Archived",
        empty: "No messages found.",
        loading: "Loading messages...",
        retry: "Retry",
        from: "From",
        subject: "Subject",
        received: "Received",
        markRead: "Mark as read",
        archive: "Archive",
        restore: "Restore",
        back: "Back to messages",
        loadError: "Unable to load messages. Please try again.",
        updateError: "Unable to update message status. Please try again.",
        messageDetails: "Message Details",
        noSubject: "No subject",

        trash: "Trash",
        moveToTrash: "Move to Trash",
        deletePermanently: "Delete Permanently",
        confirmPermanentDelete:
          "Are you sure you want to permanently delete this message? This action cannot be undone.",
        trashEmpty: "Trash is empty.",
        trashSuccess: "Message moved to Trash.",
        deleteSuccess: "Message permanently deleted.",
      },

      sections: {
        direct: {
          title: "Direct Communication & Location",
          pointer: "JSON_POINTER: /contact/direct",
        },
        socials: {
          title: "Social & Professional Networks",
          pointer: "JSON_POINTER: /contact/socials",
        },
        form: {
          title: "Public Contact Form",
          pointer: "JSON_POINTER: /contact/form",
        },
      },

      fields: {
        email: "Primary Contact Email",
        location: "Location",
        github: "GitHub Profile URL",
        linkedin: "LinkedIn Profile URL",
        x: "X / Twitter URL",
        formHeadline: "Form Headline",
        formDescription: "Form Description",
        formHeadlineAccent: "Highlighted Headline Text",
      },

      placeholders: {
        email: "hello@example.com",
        location: "Nouakchott, Mauritania",
        github: "https://github.com/username",
        linkedin: "https://linkedin.com/in/username",
        x: "https://x.com/username",
        formHeadline: "Let's Connect.",
        formDescription: "Describe how visitors can get in touch.",
        formHeadlineAccent: "e.g. Connect.",
      },

      sidebar: {
        title: "Contact Configuration",
        description:
          "Manage the information displayed on your public portfolio contact section.",
        emailLabel: "CONTACT EMAIL",
        locationLabel: "LOCATION",
        channelsLabel: "SOCIAL CHANNELS",
        configured: "CONFIGURED",
        pending: "NOT CONFIGURED",
      },

      saveBar: {
        saved: "No unsaved modifications",
        unsaved: "Unsaved modifications pending",
        revert: "Revert Changes",
        save: "Save Changes",
      },

      notifications: {
        saved: "Contact changes saved successfully.",
        reverted: "Changes have been reverted.",
      },

      validation: {
        emailRequired: "Contact email is required.",
        emailInvalid: "Enter a valid email address.",
        urlInvalid: "Enter a valid URL starting with http:// or https://.",
        locationTooLong: "Location must not exceed 200 characters.",
        urlTooLong: "Social profile URLs must not exceed 2048 characters.",
        headlineTooLong: "Headlines must not exceed 200 characters.",
        emailTooLong: "Email must not exceed 254 characters.",
      },
      errors: {
        load: "Unable to load contact configuration. Please try again.",
        save: "Unable to save contact configuration. Your changes have been preserved. Please try again.",
      },

      messages: {
        noChanges: "No changes to save.",
        localStorageNotice:
          "Contact changes are saved to the backend when you save them.",
      },

      loading: "Loading contact configuration...",
      retry: "Retry",
      saving: "Saving...",
      languageSelectorLabel: "Contact form content language",

      preview: {
        location: "LOCATION PREVIEW",
        illustrative: "VISUAL PREVIEW — NOT A LIVE MAP",
      },

      protection: {
        title: "INBOUND FORM PROTECTION",
        status: "PROTECTION STATUS",
        notConnected: "NOT CONNECTED",
        dailyQuota: "DAILY QUOTA",
        notConfigured: "NOT CONFIGURED",
        webhook: "WEBHOOK",
        illustrative:
          "Illustrative status only — protection and notification services are not integrated yet.",
      },
      unreadReminder: {
        title: "Unread Messages",
        message: "You have {count} unread messages in your inbox.",
        singular: "You have 1 unread message in your inbox.",
        viewInbox: "View Inbox",
        dismiss: "Dismiss",
      },

    },

    errors: {
      title: "Something went wrong",
      description:
        "An unexpected error occurred while loading the admin interface.",
      retry: "Try again",
      home: "Back to admin login",
      notFoundTitle: "Page not found",
      notFoundDescription:
        "The requested admin page could not be found.",
    },


  },

  ar: {
    adminArea: "لوحة الإدارة",
    navigation: "التنقل",
    dashboard: "لوحة التحكم",
    profile: "الملف الشخصي",
    experience: "الخبرات",
    projects: "المشاريع",
    contact: "التواصل",
    viewPortfolio: "عرض الموقع",
    logout: "تسجيل الخروج",
    environment: "البيئة",
    production: "إنتاج",
    toggleTheme: "تغيير المظهر",
    switchLanguage: "تغيير اللغة",
    openNavigation: "فتح قائمة التنقل",
    closeNavigation: "إغلاق قائمة التنقل",
    account: "الحساب",

    unreadReminder: {
      title: "رسائل غير مقروءة",
      message: "لديك {count} رسائل غير مقروءة في صندوق الوارد.",
      singular: "لديك رسالة واحدة غير مقروءة في صندوق الوارد.",
      viewInbox: "عرض صندوق الوارد",
      dismiss: "إغلاق",
    },


    login: {
      title: "تسجيل دخول المسؤول",
      description:
        "قم بالمصادقة لإدارة محتوى الموقع وبنية النظام.",
      email: "البريد الإلكتروني",

      password: "كلمة المرور",

      showPassword: "إظهار كلمة المرور",
      hidePassword: "إخفاء كلمة المرور",
      persistSession: "PERSIST_SESSION (24H)",

      signIn: "تسجيل الدخول",
      signingIn: "جارٍ تسجيل الدخول...",
      invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      loginFailed: "تعذر تسجيل الدخول. يرجى المحاولة مرة أخرى.",
      authorized: "إدارة الموقع مصرح بها فقط.",
      backToWebsite: "العودة إلى الموقع",

      architecture: "ARCH // SYS",

    },

    dashboardPage: {
      eyebrow: "الإدارة // لوحة التحكم",
      welcome: "مرحباً بعودتك،",
      description:
        "إدارة محتوى موقعك ومشاريعك وخبراتك وبيانات ملفك الشخصي.",
      newProject: "مشروع جديد",
      newExperience: "خبرة جديدة",
      updateProfile: "تحديث الملف الشخصي",
      viewPublicSite: "عرض الموقع",

      moduleLabels: ["الوحدة // 01", "الوحدة // 02", "الوحدة // 03", "الوحدة // 04"],
      projectsSection: "المشاريع",
      experienceSection: "الخبرات",
      contactSection: "التواصل",
      noFeaturedProject: "لا يوجد مشروع مميز",
      noExperience: "لا توجد خبرات",
      contactDescription: "إدارة رسائل الزوار وطلبات التواصل عبر الموقع.",
      loading: "جارٍ تحميل بيانات لوحة التحكم...",
      loadError: "تعذر تحميل بعض بيانات لوحة التحكم.",
      retry: "إعادة المحاولة",

      projects: {
        title: "معرض المشاريع",
        countLabel: "مشاريع منشورة",
        featured: "المشروع المميز",
        manage: "إدارة المشاريع",
        status: "نشط",
      },

      experience: {
        title: "المسار المهني",
        countLabel: "خبرات مهنية",
        latest: "أحدث خبرة",
        manage: "إدارة الخبرات",
        status: "محدث",
      },

      profile: {
        title: "الملف والهوية",
        description: "الملف المهني والخلفية الهندسية.",
        manage: "تعديل الملف",
        status: "مُعدّ",
      },

      contact: {
        title: "قنوات التواصل",
        description: "إدارة الرسائل ومعلومات التواصل.",
        manage: "إدارة التواصل",
        status: "جاهز",
      },

      architecture: {
        label: "ملاحظة معمارية",
        text:
          "يتم إدارة محتوى الموقع من خلال واجهة الإدارة، وسيتم حفظه عبر REST API باستخدام Spring Boot.",
      },
    },

    profilePage: {
      eyebrow: "الملف الشخصي",
      title: "إدارة الملف الشخصي",
      description:
        "إدارة المعلومات المعروضة في موقعك الشخصي.",

      sections: {
        identity: "الهوية الشخصية",
        homepage: "مقدمة الصفحة الرئيسية",
        about: "نبذة عني",
        projects: "زر المشاريع",
        resume: "زر السيرة الذاتية",
      },

      schemaLabel: "المخطط:",
      schemaVersion: "v1.0",

      tabs: {
        profile: "الملف والسيرة",
        contact: "التواصل والقنوات الاجتماعية",
      },

      identity: {
        title: "الهوية الشخصية",
        pointer: "المعلومات الشخصية",
        metadata: [
          {
            label: "المجال المهني",
            value: "هندسة البرمجيات",
          },
          {
            label: "التقنيات الأساسية",
            value: "JAVA / SPRING BOOT",
          },
          {
            label: "التخصص",
            value: "الأنظمة الخلفية والبنية المعمارية",
          },
        ],
      },

      fields: {
        fullName: {
          label: "الاسم الكامل",
          help: "الاسم الذي سيظهر في موقعك الشخصي.",
          defaultValue: "اسمك",
        },
        eyebrow: {
          label: "المسمى المهني",
          help: "المسمى المهني الذي يظهر أسفل اسمك.",
          defaultValue: "مهندس برمجيات ومهندس معماري للأنظمة",
        },
        headline: {
          label: "العنوان الرئيسي",
          defaultValue:
            "Crafting High-Performance Backend Systems & Scalable Architecture.",
        },
        bio: {
          label: "وصف الصفحة الرئيسية",
          help: "مقدمة قصيرة تظهر أسفل العنوان الرئيسي. يُفضل أن تتكون من جملتين إلى ثلاث جمل.",
          defaultValue:
            "Software engineer focused on backend systems, scalable architecture, and building reliable applications with Java, Spring Boot, and modern web technologies.",
        },
        editorialHeadline: {
          label: "عنوان قسم نبذة عني",
          help: "العنوان الذي يظهر للزوار عند الوصول إلى قسم نبذة عني.",
          defaultValue: "Building scalable systems with a pragmatic mindset.",
        },
        philosophy: {
          label: "وصف قسم نبذة عني",
          help: "اشرح خلفيتك المهنية وتخصصك الهندسي وخبرتك ونهجك في تطوير البرمجيات.",
          defaultValue:
            "I focus on simplicity, reliability, and maintainable architecture. My approach is to build systems that are understandable, resilient, and practical while continuously improving my engineering depth.",
        },
        profileImage: {
          label: "مسار الصورة الشخصية",
          help: "أدخل مسار صورة محفوظة داخل مجلد public/images.",
          placeholder: "/images/profile/default-avatar.svg",
        },
      },

      editorial: {
        title: "محتوى الموقع",

        primaryCta: {
          title: "الزر الرئيسي للصفحة الرئيسية",
          label: "عرض المشاريع",
          labelHelp: "النص الذي يظهر للزوار على زر المشاريع الرئيسي.",
          targetLabel: "وجهة الزر",
          targetHelp: "القسم أو الصفحة التي ينتقل إليها الزائر عند الضغط على الزر.",
          targetPlaceholder: "#projects",
          previewLabel: "معاينة الزر",
        },

        resume: {
          title: "زر السيرة الذاتية",
          label: "تحميل السيرة الذاتية",
          labelHelp: "النص الذي يظهر على زر تحميل سيرتك الذاتية.",
          fileLabel: "ملف السيرة الذاتية المهيأ",
          fileConfigured: "تم إعداد ملف السيرة الذاتية.",
          fileMissing: "لم يتم إعداد ملف للسيرة الذاتية حاليًا.",
          previewLabel: "معاينة الزر",
        },
      },

      preview: {
        title: "معاينة مباشرة",
        name: "Your Name",
        role: "Software Engineer & Software Architect",
        statusLabel: "حالة الملف",
        status: "جاهز",
        publicRouteLabel: "المسار العام",
        publicRoute: "/ar",
        publicHeroLabel: "الملف الشخصي العام",
        activeLabel: "نشط",
      },

      renderTarget: {
        title: "هدف العرض العام",
        description:
          "التغييرات التي يتم إجراؤها هنا مخصصة لتحديث المعلومات الظاهرة في الموقع العام.",
      },

      contactTab: {
        title: "التواصل والقنوات الاجتماعية",
        description:
          "تتم إدارة معلومات التواصل والقنوات الاجتماعية من صفحة إدارة التواصل المخصصة.",
        action: "إدارة التواصل",
      },

      saveBar: {
        saved: "تم حفظ جميع التغييرات.",
        unsaved: "لديك تغييرات غير محفوظة.",
        savedDescription: "ملفك الشخصي محدث.",
        unsavedDescription: "تذكر حفظ التغييرات.",
        loading: "جارٍ التحميل...",
        saving: "جارٍ الحفظ...",
        revert: "التراجع عن التغييرات",
        save: "حفظ التغييرات",
      },

      notifications: {
        loadFailed: "تعذر تحميل الملف الشخصي. يرجى تحديث الصفحة والمحاولة مرة أخرى.",
        saved: "تم تحديث الملف الشخصي بنجاح.",
        saveFailed: "تعذر حفظ الملف الشخصي. يرجى المحاولة مرة أخرى.",
      },

      unreadReminder: {
        title: "رسائل غير مقروءة",
        message: "لديك {count} رسائل غير مقروءة في صندوق الوارد.",
        singular: "لديك رسالة واحدة غير مقروءة في صندوق الوارد.",
        viewInbox: "عرض صندوق الوارد",
        dismiss: "إغلاق",
      },
    },

    experiencePage: {
      eyebrow: "السجل المهني",
      title: "الخبرات المهنية",
      description:
        "إدارة تاريخك المهني ومناصبك وإنجازاتك الهندسية المعروضة في صفحة نبذة عني.",

      actions: {
        add: "إضافة خبرة",
        edit: "تعديل",
        delete: "حذف",
        save: "حفظ الخبرة",
        cancel: "إلغاء",
        confirmDelete: "تأكيد الحذف",
        close: "إغلاق",
      },

      list: {
        title: "المسار المهني",
        recordsLive: "السجلات الحالية",
        entries: "خبرات",
        publicSyncReady: "جاهز للعرض في الموقع",
        current: "حاليًا",
        present: "حتى الآن",
        order: "الترتيب",
        empty: "لا توجد خبرات مهنية بعد.",
      },

      timeline: {
        title: "الترتيب التلقائي للخبرات",
        description:
          "تظهر الوظائف الحالية والخبرات ذات أرقام الترتيب الأصغر في مواضع أعلى ضمن المسار المهني في الموقع العام.",
      },

      editor: {
        newEyebrow: "إضافة سجل جديد",
        editEyebrow: "تعديل السجل",
        newTitle: "خبرة جديدة",
        editTitle: "تفاصيل الخبرة",
      },

      fields: {
        positionTitle: "المسمى الوظيفي",
        company: "الشركة / المؤسسة",
        companyUrl: "رابط موقع الشركة",
        startDate: "تاريخ البداية",
        endDate: "تاريخ النهاية",
        isCurrent: "أعمل في هذا المنصب حاليًا",
        achievements: "أبرز الإنجازات",
        achievementsHint: "نقاط مختصرة",
        order: "ترتيب العرض",
      },

      placeholders: {
        positionTitle: "مثال: مهندس برمجيات",
        company: "مثال: اسم الشركة",
        companyUrl: "https://...",
        startDate: "مثال: 2023",
        endDate: "حتى الآن",
        achievements: "- اكتب أبرز إنجازاتك",
      },

      notifications: {
        created: "تمت إضافة الخبرة بنجاح.",
        updated: "تم تحديث الخبرة بنجاح.",
        deleted: "تم حذف الخبرة بنجاح.",
        deleteCancelled: "تم إلغاء عملية الحذف.",
      },

      deleteDialog: {
        title: "حذف الخبرة",
        description:
          "هل أنت متأكد من حذف هذه الخبرة؟ لا يمكن التراجع عن هذا الإجراء.",
        confirm: "حذف الخبرة",
        cancel: "الاحتفاظ بالخبرة",
      },

      validation: {
        titleRequired: "يرجى إدخال المسمى الوظيفي.",
        companyRequired: "يرجى إدخال اسم الشركة أو المؤسسة.",
        startDateRequired: "يرجى إدخال تاريخ البداية.",
        endDateRequired: "تاريخ النهاية مطلوب للخبرات المكتملة.",
        orderInvalid: "يجب أن يكون ترتيب العرض عددًا صحيحًا غير سالب.",
      },

      errors: {
        load: "تعذر تحميل الخبرات المهنية. يرجى المحاولة مرة أخرى.",
        save: "تعذر حفظ الخبرة المهنية. يرجى المحاولة مرة أخرى.",
        delete: "تعذر حذف الخبرة المهنية. يرجى المحاولة مرة أخرى.",
      },
    },


    projectsPage: {
      eyebrow: "إدارة المحتوى // المشاريع",
      title: "إدارة المشاريع",
      description:
        "إدارة مشاريع معرض أعمالك وتفاصيلها التقنية وحالة نشرها والمحتوى المميز.",

      stats: {
        total: "إجمالي المشاريع",
        published: "منشورة",
        featured: "مميزة",
        completed: "مكتملة",
      },

      actions: {
        newProject: "مشروع جديد",
        edit: "تعديل المشروع",
        delete: "حذف المشروع",
        save: "حفظ المشروع",
        cancel: "إلغاء",
        reset: "إعادة ضبط عوامل التصفية",
        close: "إغلاق",
        confirmDelete: "تأكيد الحذف",
        addTechnology: "إضافة تقنية",
        removeTechnology: "إزالة التقنية",
      },

      search: {
        label: "البحث عن المشاريع",
        placeholder: "ابحث بالعنوان أو المعرّف أو التصنيف أو التقنية...",
        noResults: "لم يتم العثور على مشاريع تطابق البحث.",
      },

      filters: {
        label: "تصفية حسب الحالة",
        all: "جميع المشاريع",
        published: "المنشورة",
        unpublished: "غير المنشورة",
        featured: "المميزة",
        notFeatured: "غير المميزة",
        reset: "إعادة ضبط عوامل التصفية",
        publication: "النشر",
      },

      sorting: {
        label: "ترتيب المشاريع",
        newest: "الأحدث أولاً",
        oldest: "الأقدم أولاً",
        titleAsc: "العنوان: أ إلى ي",
        titleDesc: "العنوان: ي إلى أ",
        displayOrder: "ترتيب العرض",
      },

      status: {
        completed: "مكتمل",
        inProgress: "قيد التنفيذ",
        planned: "مخطط له",
        published: "منشور",
        unpublished: "غير منشور",
        featured: "مميز",
        notFeatured: "غير مميز",
      },

      table: {
        project: "المشروع",
        category: "التصنيف",
        status: "الحالة",
        visibility: "النشر",
        featured: "مميز",
        order: "الترتيب",
        actions: "الإجراءات",
      },

      empty: {
        title: "لا توجد مشاريع بعد",
        description:
          "أنشئ مشروعك الأول لبدء عرض أعمالك في معرض مشاريعك.",
        action: "إنشاء أول مشروع",
      },

      modal: {
        editEyebrow: "تعديل المشروع",
        createEyebrow: "مشروع جديد",
        editTitle: "تعديل المشروع",
        createTitle: "إنشاء مشروع جديد",
        idLabel: "المعرّف",
        newId: "جديد",
        closeLabel: "إغلاق محرر المشروع",
        additionalSettings: "إعدادات إضافية",

        technologyHint: "اضغط على Enter أو الفاصلة لإضافة تقنية.",
        featuredDescription:
          "إبراز هذه الدراسة التقنية ضمن المشاريع الرئيسية في معرض الأعمال.",
        publishedDescription: "عرض هذا المشروع في الموقع العام.",
        removeTechnology: "إزالة التقنية",
        addTechnologyLabel: "إضافة تقنية",

      },

      fields: {
        title: "عنوان المشروع",
        slug: "المعرّف في الرابط",
        category: "التصنيف / المجال التقني",
        order: "أولوية العرض (الترتيب)",
        description: "الملخص / الوصف المختصر",
        problemSolved: "المشكلة التي يحلها المشروع",
        architectureStrategy: "التحديات والاستراتيجية المعمارية",
        technologies: "التقنيات والأنظمة المستخدمة",
        repositoryUrl: "رابط مستودع GitHub",
        demoUrl: "رابط العرض المباشر / المواصفات",
        imageUrl: "رابط صورة المشروع",
        status: "حالة المشروع",
        featured: "مشروع مميز",
        published: "نشر المشروع",
      },

      placeholders: {
        title: "مثال: خدمة المصادقة على المستخدمين",
        slug: "معرّف-المشروع",
        category: "مثال: هندسة الأنظمة الخلفية",
        description: "لخّص المشروع والهدف منه.",
        problemSolved: "ما المشكلة التي يحلها هذا المشروع؟",
        architectureStrategy:
          "اشرح القرارات المعمارية والتحديات التقنية.",
        technology: "أضف تقنية...",
        repositoryUrl: "https://github.com/...",
        demoUrl: "https://...",
        imageUrl: "https://...",
      },

      hints: {
        slug: "يُستخدم في رابط المشروع على الموقع العام.",
        order: "تظهر المشاريع ذات الأرقام الأصغر أولاً.",
        technology: "اضغط Enter أو الفاصلة لإضافة تقنية.",
        featured: "إبراز هذا المشروع في معرض الأعمال العام.",
        published:
          "تظهر المشاريع المنشورة فقط على الموقع العام.",
      },

      validation: {
        titleRequired: "عنوان المشروع مطلوب.",
        descriptionRequired: "وصف المشروع مطلوب.",
        repositoryUrlInvalid:
          "يجب أن يبدأ رابط المستودع بـ http:// أو https://.",
        demoUrlInvalid:
          "يجب أن يبدأ رابط العرض بـ http:// أو https://.",
        imageUrlInvalid:
          "يجب أن يبدأ رابط الصورة بـ http:// أو https://.",
      },

      notifications: {
        created: "تم إنشاء المشروع بنجاح.",
        updated: "تم تحديث المشروع بنجاح.",
        deleted: "تم حذف المشروع بنجاح.",
        deleteCancelled: "تم إلغاء حذف المشروع.",
      },



      deleteDialog: {
        title: "حذف المشروع",
        description:
          "هل أنت متأكد من أنك تريد حذف هذا المشروع؟ لا يمكن التراجع عن هذا الإجراء.",
        confirm: "حذف المشروع",
        cancel: "الاحتفاظ بالمشروع",
      },

      messages: {
        unsavedChanges: "لديك تغييرات غير محفوظة.",
        noChanges: "لا توجد تغييرات لحفظها.",
        localStorageNotice:
          "يتم حفظ تغييرات المشاريع في قاعدة البيانات عند تأكيد الحفظ.",

        repositoryLinked: "تم ربط المستودع",
        noRepository: "لا يوجد رابط للمستودع",
        noTechnologies: "لم تتم إضافة تقنيات.",
        synchronizationTitle: "مزامنة معرض الأعمال",

        projectCount: "مشاريع",
        uncategorized: "غير مصنف",
        projectFallback: "مشروع",
        closeNotification: "إغلاق الإشعار",

        moveUp: "نقل المشروع إلى الأعلى",
        moveDown: "نقل المشروع إلى الأسفل",
      },

      errors: {
        load: "تعذر تحميل المشاريع. يرجى المحاولة مرة أخرى.",
        save: "تعذر حفظ المشروع. يرجى المحاولة مرة أخرى.",
        delete: "تعذر حذف المشروع. يرجى المحاولة مرة أخرى.",
        reorder: "تعذر تغيير ترتيب المشاريع. يرجى المحاولة مرة أخرى.",
      },
    },


    contactPage: {
      eyebrow: "إدارة التواصل // قنوات الاتصال",
      title: "التواصل والقنوات الاجتماعية",
      description:
        "إدارة معلومات التواصل العامة والملفات الاجتماعية ومحتوى نموذج التواصل.",

      schemaLabel: "المخطط:",
      schemaVersion: "v1.0",

      inbox: {
        title: "صندوق الرسائل",
        description: "الرسائل المرسلة من خلال نموذج التواصل في موقعك.",
        all: "الكل",
        unread: "غير مقروءة",
        read: "مقروءة",
        archived: "مؤرشفة",
        empty: "لا توجد رسائل.",
        loading: "جارٍ تحميل الرسائل...",
        retry: "إعادة المحاولة",
        from: "من",
        subject: "الموضوع",
        received: "تاريخ الاستلام",
        markRead: "تحديد كمقروءة",
        archive: "أرشفة",
        restore: "استعادة",
        back: "العودة إلى الرسائل",
        loadError: "تعذر تحميل الرسائل. يرجى المحاولة مرة أخرى.",
        updateError: "تعذر تحديث حالة الرسالة. يرجى المحاولة مرة أخرى.",
        messageDetails: "تفاصيل الرسالة",
        noSubject: "بدون موضوع",

        trash: "سلة المهملات",
        moveToTrash: "نقل إلى سلة المهملات",
        deletePermanently: "حذف نهائي",
        confirmPermanentDelete:
          "هل أنت متأكد من حذف هذه الرسالة نهائياً؟ لا يمكن التراجع عن هذا الإجراء.",
        trashEmpty: "سلة المهملات فارغة.",
        trashSuccess: "تم نقل الرسالة إلى سلة المهملات.",
        deleteSuccess: "تم حذف الرسالة نهائياً.",
      },

      sections: {
        direct: {
          title: "التواصل المباشر والموقع",
          pointer: "JSON_POINTER: /contact/direct",
        },
        socials: {
          title: "الشبكات الاجتماعية والمهنية",
          pointer: "JSON_POINTER: /contact/socials",
        },
        form: {
          title: "نموذج التواصل العام",
          pointer: "JSON_POINTER: /contact/form",
        },
      },

      fields: {
        email: "البريد الإلكتروني للتواصل",
        location: "الموقع",
        github: "رابط حساب GitHub",
        linkedin: "رابط LinkedIn",
        x: "رابط X / Twitter",
        formHeadline: "عنوان النموذج",
        formDescription: "وصف النموذج",
        formHeadlineAccent: "النص المميز في العنوان",
      },

      placeholders: {
        email: "hello@example.com",
        location: "نواكشوط، موريتانيا",
        github: "https://github.com/username",
        linkedin: "https://linkedin.com/in/username",
        x: "https://x.com/username",
        formHeadline: "لنتواصل معًا.",
        formDescription: "وضّح للزوار كيفية التواصل معك.",
        formHeadlineAccent: "مثال: معًا.",
      },

      sidebar: {
        title: "إعدادات التواصل",
        description:
          "إدارة المعلومات المعروضة في قسم التواصل في الموقع العام.",
        emailLabel: "البريد الإلكتروني",
        locationLabel: "الموقع",
        channelsLabel: "القنوات الاجتماعية",
        configured: "مُعدّ",
        pending: "غير مُعدّ",
      },

      saveBar: {
        saved: "لا توجد تعديلات غير محفوظة",
        unsaved: "توجد تعديلات غير محفوظة",
        revert: "التراجع عن التغييرات",
        save: "حفظ التغييرات",
      },

      notifications: {
        saved: "تم حفظ تغييرات التواصل بنجاح.",
        reverted: "تم التراجع عن التغييرات.",
      },

      validation: {
        emailRequired: "البريد الإلكتروني للتواصل مطلوب.",
        emailInvalid: "يرجى إدخال بريد إلكتروني صحيح.",
        urlInvalid:
          "يرجى إدخال رابط صحيح يبدأ بـ http:// أو https://.",
        locationTooLong: "يجب ألا يتجاوز الموقع 200 حرف.",
        urlTooLong: "يجب ألا يتجاوز طول روابط الحسابات الاجتماعية 2048 حرفًا.",
        headlineTooLong: "يجب ألا يتجاوز طول العناوين 200 حرف.",
        emailTooLong: "يجب ألا يتجاوز البريد الإلكتروني 254 حرفًا.",
      },
      errors: {
        load: "تعذر تحميل إعدادات التواصل. يرجى المحاولة مرة أخرى.",
        save: "تعذر حفظ إعدادات التواصل. تم الاحتفاظ بتغييراتك. يرجى المحاولة مرة أخرى.",
      },

      messages: {
        noChanges: "لا توجد تغييرات لحفظها.",
        localStorageNotice:
          "يتم حفظ تغييرات التواصل في قاعدة البيانات عند الضغط على حفظ.",
      },

      loading: "جارٍ تحميل إعدادات التواصل...",
      retry: "إعادة المحاولة",
      saving: "جارٍ الحفظ...",
      languageSelectorLabel: "لغة محتوى نموذج التواصل",

      preview: {
        location: "معاينة الموقع",
        illustrative: "معاينة توضيحية — ليست خريطة مباشرة",
      },

      protection: {
        title: "حماية نموذج التواصل",
        status: "حالة الحماية",
        notConnected: "غير متصل",
        dailyQuota: "الحصة اليومية",
        notConfigured: "غير مُعدّ",
        webhook: "الإشعارات الخارجية",
        illustrative:
          "حالة توضيحية فقط — لم يتم ربط خدمات الحماية أو الإشعارات بعد.",
      },

      unreadReminder: {
        title: "رسائل غير مقروءة",
        message: "لديك {count} رسائل غير مقروءة في صندوق الوارد.",
        singular: "لديك رسالة واحدة غير مقروءة في صندوق الوارد.",
        viewInbox: "عرض صندوق الوارد",
        dismiss: "إغلاق",
      },

    },

    errors: {
      title: "حدث خطأ ما",
      description:
        "حدث خطأ غير متوقع أثناء تحميل واجهة الإدارة.",
      retry: "حاول مرة أخرى",
      home: "العودة إلى تسجيل دخول الإدارة",
      notFoundTitle: "الصفحة غير موجودة",
      notFoundDescription:
        "تعذر العثور على صفحة الإدارة المطلوبة.",
    },

  },
} as const;




export type AdminLocale = keyof typeof adminTranslations;
export type AdminTranslations =
  (typeof adminTranslations)[AdminLocale];
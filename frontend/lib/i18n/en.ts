import type { Locale } from "./config";

export const en = {
  locale: "en" as Locale,

  navigation: {
    home: "Home",
    about: "About",
    experience: "Experience",
    projects: "Projects",
    contact: "Contact",
  },
  // home
  home: {
    hero: {
      eyebrow: "Software Engineer & Software Architect",
      title: "Crafting High-Performance",
      titleAccent: "Backend Systems",
      titleSuffix: "& Scalable Architecture.",
      description:
        "I am a backend-focused software engineer building web and mobile applications with Java and Spring Boot. I focus on clean architecture, secure systems, maintainability, and practical engineering decisions.",
      viewProjects: "View Projects",
      downloadCv: "Download CV",
      engineeringFocus: "Engineering Focus",
      backend: "Backend",
      javaSpring: "JAVA · SPRING",
    },

    technology: {
      label: "Technology & Engineering",
    },

    skills: {
      eyebrow: "Competencies",
      title: "Core Engineering Skills",
      description:
        "A practical overview of the technologies and engineering capabilities I use to design, build, and maintain software systems.",

      backend: {
        title: "Backend & API Development",
        items: [
          "RESTful APIs with Java & Spring Boot",
          "Layered backend architecture",
          "Validation & exception handling",
          "Maintainable service boundaries",
        ],
      },

      database: {
        title: "Database Engineering",
        items: [
          "MySQL & PostgreSQL",
          "Relational data modeling",
          "JPA / Hibernate integration",
          "Structured persistence layers",
        ],
      },

      architecture: {
        title: "System Architecture",
        items: [
          "Practical scalable architecture",
          "Maintainability & performance",
          "Clear system boundaries",
          "Reliability-focused decisions",
        ],
      },

      devops: {
        title: "DevOps & Delivery",
        items: [
          "Docker & Docker Compose",
          "Git & GitHub workflows",
          "GitHub Actions CI/CD",
          "Testing & deployment practices",
        ],
      },

      security: {
        title: "Security & Reliability",
        items: [
          "Spring Security & JWT authentication",
          "Role-based access control",
          "Testing, debugging & validation",
          "Performance optimization",
        ],
      },
    },
  },

  // about 

  about: {
    introduction: {
      eyebrow: "About Me",
      title: "Building software with a pragmatic engineering mindset.",
      description:
        "I’m a Software Engineer focused on backend development, system design, and building reliable software systems. I enjoy turning complex problems into maintainable solutions through thoughtful architecture, clean code, and practical engineering decisions.",
    },

    engineering: {
      eyebrow: "Engineering Approach",
      title: "How I think about engineering.",
      description:
        "I focus on solving the problem before optimizing the system. Good engineering means choosing the simplest architecture that can reliably support the product today while leaving room for tomorrow's growth.",
      principles: [
        {
          title: "Simplicity Before Complexity",
          description:
            "Good engineering starts by understanding the problem before introducing complexity. I prefer straightforward solutions that are easy to understand, test, maintain, and evolve.",
        },
        {
          title: "Design for Maintainability",
          description:
            "Software is not finished when it works. Code should remain understandable as the system grows, making future changes safer and reducing unnecessary technical debt.",
        },
        {
          title: "Reliability Is a Feature",
          description:
            "A system should remain dependable when real-world conditions become difficult. Performance, failure handling, data quality, security, and observability are part of engineering—not afterthoughts.",
        },
      ],
    },

    learning: {
      eyebrow: "Continuous Improvement",
      title: "Learning Path & Current Focus",
      description:
        "I continuously deepen the areas that help me build better software, from backend engineering and system design to modern web development and reliable delivery.",
      areas: [
        {
          title: "Backend Engineering",
          status: "ACTIVE",
          technologies: "Java · Spring Boot · REST APIs · PostgreSQL/MySQL",
        },
        {
          title: "System Design",
          status: "DEEPENING",
          technologies: "Architecture · scalability · reliability · trade-offs",
        },
        {
          title: "Modern Web Development",
          status: "BUILDING",
          technologies: "Next.js · TypeScript · React",
        },
        {
          title: "Engineering & Delivery",
          status: "BUILDING",
          technologies: "Docker · CI/CD · GitHub Actions",
        },
      ],
    },

    cta: {
      title: "Let's build something useful.",
      description:
        "Have a project, technical challenge, or opportunity worth discussing?",
      button: "Get in Touch",
    },
  },

  // experience


  experience: {
    eyebrow: "Technical Experience",
    title: "Experience",
    description:
      "The work, systems, and engineering experience behind my development journey.",

    current: "Present",
  },

  // project

  projects: {
    eyebrow: "Case Studies",
    title: "Featured Projects",
    description:
      "Technical work presented through the engineering decisions, architecture, and problems behind the implementation.",
    selectedWork: "Selected Work",
    labels: {
      overview: "TECHNICAL OVERVIEW",
      status: "STATUS",
      technologies: "TECHNOLOGIES",
      featured: "FEATURED",
      yes: "YES",
      noProjects: "No published projects available.",
      liveDemo: "LIVE DEMO",
      statuses: {
        completed: "DONE",
        inProgress: "ACTIVE",
        planned: "PLANNED",
      },
    },

    visual: {
      badge: "SECURE BACKEND",
      flowLabel: "AUTHENTICATION FLOW",
      status: "PROTECTED",
      flow: [
        "User Registration",
        "Email Verification",
        "JWT Authentication",
        "Refresh Token",
        "Role-Based Access",
      ],
      metrics: {
        authentication: "AUTH",
        access: "ACCESS",
        database: "DATABASE",
      },
    },

    project: {
      category: "Backend / Security Engineering",
      title: "User Authentication Service",
      description:
        "A production-oriented authentication and authorization backend built with Spring Boot, implementing secure authentication flows, token management, role-based access control, and protection against common account and request-level threats.",
      problemLabel: "PROBLEM SOLVED",
      problem:
        "Provides a centralized foundation for secure authentication, authorization, token lifecycle management, and account protection.",
      architectureLabel: "ARCHITECTURAL APPROACH",
      architecture:
        "Spring Boot layered architecture with Spring Security, JWT, MySQL persistence, validation, testing, Docker, and CI/CD practices.",
      github: "GITHUB REPO",
      discuss: "DISCUSS PROJECT",
    },
  },

  // contact

  contacts: {
    eyebrow: "Get In Touch",
    title: {
      prefix: "Let's",
      accent: "Connect.",
    },
    description:
      "I'm open to discussing software engineering opportunities, backend development, system architecture, and technical projects.",
    emailPrompt: "Say hello at",

    form: {
      name: {
        label: "Name",
        placeholder: "Your name",
      },
      email: {
        label: "Email",
        placeholder: "you@example.com",
      },
      subject: {
        label: "Subject",
        placeholder: "What would you like to discuss?",
      },
      message: {
        label: "Message",
        placeholder: "Tell me about your project or opportunity...",
      },
      submit: "Send Message",

      submitting: "Sending...",
      success: "Your message has been sent successfully. I'll get back to you soon.",
      error: "Unable to send your message. Please try again later.",
    },
  },

  //  footer

  footer: {
    description:
      "Software Engineer & Software Architect focused on backend engineering, system design, and reliable software systems.",
    navigationLabel: "Footer navigation",
    profilesLabel: "Professional profiles",
  },

  // errors

  errors: {
    title: "Something went wrong",
    description:
      "An unexpected error occurred. Please try again.",
    retry: "Try again",
    home: "Back to home",
    notFoundTitle: "Page not found",
    notFoundDescription:
      "The page you're looking for doesn't exist or may have moved.",
  },

  // accessibility

  accessibility: {
    homeLink: "Portfolio home",
    primaryNavigation: "Primary navigation",
    mobileNavigation: "Mobile navigation",
    openNavigation: "Open navigation menu",
    closeNavigation: "Close navigation menu",
    switchLanguage: "Switch to Arabic",
  },



} as const;






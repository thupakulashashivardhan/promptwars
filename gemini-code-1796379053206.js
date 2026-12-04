/**
 * PathFinder AI — Domain Knowledge Base
 * Structured career tracks, India (INR LPA) & Global (USD) compensation benchmarks,
 * ATS skill dictionaries, and STAR behavioral/technical interview prompts.
 */
'use strict';

window.PathFinderData = (() => {
  const TRACKS = {
    'ai-ml-engineer': {
      id: 'ai-ml-engineer',
      title: 'AI / Machine Learning Engineer',
      category: 'ai',
      demand: 'High Growth (+34%)',
      salaryINR: '₹10 – 28 LPA',
      salaryUSD: '$125k – $185k',
      baseWeeks: 24,
      coreSkills: ['python', 'pytorch', 'transformers', 'rag', 'sql', 'docker', 'fastapi', 'evaluation'],
      phases: [
        {
          id: 'p1',
          title: 'Phase 1: Python, Linear Algebra & Data Foundations',
          weight: 0.25,
          milestones: [
            'Master NumPy, Pandas, and vectorized data pipelines',
            'Implement gradient descent & logistic regression from scratch',
            'Write clean SQL queries for feature extraction'
          ],
          capstone: 'End-to-end exploratory data & predictive churn pipeline'
        },
        {
          id: 'p2',
          title: 'Phase 2: Deep Learning & PyTorch Modeling',
          weight: 0.25,
          milestones: [
            'Build and train neural networks in PyTorch with proper validation splits',
            'Fine-tune pretrained Transformer encoders on domain text',
            'Track experiments and prevent overfitting with regularization'
          ],
          capstone: 'Domain-specific text classifier with F1 evaluation report'
        },
        {
          id: 'p3',
          title: 'Phase 3: LLM Systems, RAG & Evaluation',
          weight: 0.25,
          milestones: [
            'Build a Retrieval-Augmented Generation (RAG) pipeline with vector search',
            'Implement groundedness and hallucination evaluation metrics',
            'Optimize latency and token usage with semantic caching'
          ],
          capstone: 'Cited technical documentation Q&A assistant'
        },
        {
          id: 'p4',
          title: 'Phase 4: MLOps & Production Deployment',
          weight: 0.25,
          milestones: [
            'Serve inference endpoints using FastAPI and Pydantic',
            'Containerize model services with Docker',
            'Set up CI/CD automated model regression tests'
          ],
          capstone: 'Containerized AI microservice deployed with live monitoring'
        }
      ],
      questions: [
        {
          category: 'Technical + STAR',
          prompt: 'Tell me about a time you improved a machine learning or data pipeline’s accuracy or latency. How did you measure the impact?',
          sampleAnswer: 'Situation: Our document search prototype had 38% irrelevant retrievals. Task: Improve top-3 retrieval precision without increasing latency above 400ms. Action: Implemented hybrid BM25 + dense embeddings with chunk overlap tuning and evaluated against 100 labeled queries. Result: Increased recall@3 from 62% to 89% while keeping p95 latency at 310ms.'
        },
        {
          category: 'System Design',
          prompt: 'How do you prevent data leakage and evaluate a model when dealing with imbalanced classes?',
          sampleAnswer: 'Situation: When training a fraud detection classifier with 2% positive cases, raw accuracy looked like 98% despite missing most fraud. Task: Build a leak-free evaluation pipeline. Action: Fitted scalers strictly inside cross-validation folds and switched optimization to Precision-Recall AUC and F2 score. Result: Improved minority class recall by 41% with zero validation leakage.'
        }
      ]
    },
    'fullstack-engineer': {
      id: 'fullstack-engineer',
      title: 'Full-Stack Software Engineer',
      category: 'engineering',
      demand: 'Consistent High Demand',
      salaryINR: '₹8 – 24 LPA',
      salaryUSD: '$110k – $165k',
      baseWeeks: 20,
      coreSkills: ['javascript', 'typescript', 'react', 'node.js', 'postgresql', 'rest api', 'git', 'docker'],
      phases: [
        {
          id: 'p1',
          title: 'Phase 1: Modern JavaScript, TypeScript & Accessible UI',
          weight: 0.25,
          milestones: [
            'Build semantic, WCAG 2.1 AA compliant interfaces with HTML5 & CSS Grid',
            'Master ES6+ async patterns, closures, and TypeScript strict typing',
            'Write unit tests for pure UI state functions'
          ],
          capstone: 'Keyboard-accessible task & analytics dashboard'
        },
        {
          id: 'p2',
          title: 'Phase 2: Backend APIs & Relational Databases',
          weight: 0.25,
          milestones: [
            'Design normalized PostgreSQL schemas with proper indexing',
            'Build RESTful APIs in Node.js with input validation and rate limiting',
            'Implement JWT/session authentication with role-based access control'
          ],
          capstone: 'Multi-tenant REST API with automated integration tests'
        },
        {
          id: 'p3',
          title: 'Phase 3: Performance, Caching & Security Hardening',
          weight: 0.25,
          milestones: [
            'Eliminate N+1 database queries and add Redis caching',
            'Configure Content Security Policy (CSP) and XSS/CSRF protections',
            'Profile Core Web Vitals and reduce bundle size'
          ],
          capstone: 'Security-audited, sub-100ms API response web platform'
        },
        {
          id: 'p4',
          title: 'Phase 4: Cloud Deployment & CI/CD',
          weight: 0.25,
          milestones: [
            'Containerize frontend and backend services with Docker',
            'Automate linting, testing, and deployment via GitHub Actions',
            'Configure structured logging and health-check alerts'
          ],
          capstone: 'Production-deployed full-stack application with CI/CD pipeline'
        }
      ],
      questions: [
        {
          category: 'Behavioral / STAR',
          prompt: 'Describe a critical bug or performance bottleneck you diagnosed in a web application and how you resolved it.',
          sampleAnswer: 'Situation: Our student portal page took 4.2 seconds to load during peak hours. Task: Reduce initial load time under 1.5 seconds. Action: Profiled network requests, eliminated redundant API calls, added database indexes, and deferred non-critical scripts. Result: Cut page load time by 68% to 1.3 seconds and reduced server CPU load by 40%.'
        },
        {
          category: 'Security & Architecture',
          prompt: 'How do you protect a full-stack web application against XSS and broken access control?',
          sampleAnswer: 'Situation: Building a multi-role campus issue tracker. Task: Ensure students cannot access admin routes or inject scripts. Action: Enforced server-side RBAC middleware on every endpoint, avoided raw HTML injection in favor of safe DOM text nodes, and added strict CSP headers. Result: Passed security review with zero high-severity vulnerabilities.'
        }
      ]
    },
    'data-analyst': {
      id: 'data-analyst',
      title: 'Data & Business Intelligence Analyst',
      category: 'ai',
      demand: 'Strong Entry-Level Pathway',
      salaryINR: '₹6 – 16 LPA',
      salaryUSD: '$85k – $125k',
      baseWeeks: 16,
      coreSkills: ['sql', 'python', 'excel', 'power bi', 'tableau', 'statistics', 'a/b testing', 'etl'],
      phases: [
        {
          id: 'p1',
          title: 'Phase 1: Advanced SQL & Data Modeling',
          weight: 0.25,
          milestones: [
            'Master window functions, CTEs, and complex multi-table joins',
            'Design star-schema data marts for reporting',
            'Clean messy real-world datasets and document anomalies'
          ],
          capstone: 'E-commerce cohort retention SQL analysis'
        },
        {
          id: 'p2',
          title: 'Phase 2: Python Analytics & Statistical Hypothesis Testing',
          weight: 0.25,
          milestones: [
            'Automate data cleaning and aggregation with Pandas',
            'Design and evaluate A/B tests with confidence intervals',
            'Build time-series forecasting baselines'
          ],
          capstone: 'Pricing experiment & revenue sensitivity notebook'
        },
        {
          id: 'p3',
          title: 'Phase 3: Executive Dashboards (Power BI / Tableau)',
          weight: 0.25,
          milestones: [
            'Create interactive KPI scorecards with drill-down filters',
            'Apply accessible color palettes and clear data storytelling',
            'Automate scheduled dataset refreshes'
          ],
          capstone: 'Interactive supply-chain & margin executive dashboard'
        },
        {
          id: 'p4',
          title: 'Phase 4: Business Case Communication',
          weight: 0.25,
          milestones: [
            'Translate technical metrics into actionable ROI recommendations',
            'Present 5-minute executive summaries with clear assumptions',
            'Publish a 3-project GitHub & dashboard portfolio'
          ],
          capstone: 'End-to-end business growth recommendation deck'
        }
      ],
      questions: [
        {
          category: 'Analytical / STAR',
          prompt: 'Tell me about a time your data analysis changed a team decision or uncovered an unexpected insight.',
          sampleAnswer: 'Situation: Marketing assumed weekend campaigns drove highest conversions. Task: Validate channel ROI across 6 months of funnel data. Action: Wrote SQL cohort queries segmented by acquisition day and 30-day retention. Result: Showed Tuesday users had 27% higher LTV, shifting budget allocation and lifting net conversions by 14%.'
        }
      ]
    },
    'cloud-devops-engineer': {
      id: 'cloud-devops-engineer',
      title: 'Cloud & DevOps Engineer',
      category: 'product',
      demand: 'High Infrastructure Demand',
      salaryINR: '₹9 – 25 LPA',
      salaryUSD: '$120k – $175k',
      baseWeeks: 22,
      coreSkills: ['linux', 'docker', 'kubernetes', 'aws', 'terraform', 'ci/cd', 'github actions', 'monitoring'],
      phases: [
        {
          id: 'p1',
          title: 'Phase 1: Linux, Networking & Bash Automation',
          weight: 0.25,
          milestones: [
            'Master Linux permissions, systemd services, and process debugging',
            'Configure DNS, TLS/HTTPS, reverse proxies (Nginx), and firewalls',
            'Write idempotent Bash/Python automation scripts'
          ],
          capstone: 'Hardened Linux web server with automated TLS & backups'
        },
        {
          id: 'p2',
          title: 'Phase 2: Containers & Kubernetes Orchestration',
          weight: 0.25,
          milestones: [
            'Build multi-stage, minimal non-root Docker images',
            'Deploy services on Kubernetes with health probes and autoscaling',
            'Manage secrets and config maps securely'
          ],
          capstone: 'Zero-downtime rolling deployment on Kubernetes'
        },
        {
          id: 'p3',
          title: 'Phase 3: Infrastructure as Code (Terraform & AWS)',
          weight: 0.25,
          milestones: [
            'Provision VPCs, IAM least-privilege roles, and managed DBs in Terraform',
            'Implement remote state locking and modular environments',
            'Optimize cloud compute and storage costs'
          ],
          capstone: 'Reproducible multi-environment cloud stack via Terraform'
        },
        {
          id: 'p4',
          title: 'Phase 4: CI/CD Pipelines & Observability',
          weight: 0.25,
          milestones: [
            'Build GitHub Actions pipelines with automated security scanning',
            'Configure Prometheus metrics, Grafana dashboards, and SLO alerts',
            'Document incident runbooks and post-mortem procedures'
          ],
          capstone: 'Full CI/CD + observability pipeline with automated rollback'
        }
      ],
      questions: [
        {
          category: 'Incident Response / STAR',
          prompt: 'Describe how you automated a manual deployment or recovered from a production outage.',
          sampleAnswer: 'Situation: Manual deployments took 45 minutes and frequently caused config drift. Task: Automate releases with zero downtime. Action: Built a GitHub Actions CI/CD pipeline with Docker image scanning and blue-green deployment health checks. Result: Reduced deployment time to 4 minutes and eliminated config-related rollbacks.'
        }
      ]
    }
  };

  const SAMPLE_RESUME = {
    resumeText:
      '1st Year B.Tech Computer Science student with hands-on experience in Python, C programming, HTML5, CSS3, JavaScript, Git, and SQL. Built a Hospital Patient Management System in C and an interactive campus issue tracking web app. Strong problem-solving and data structures foundation.',
    jdText:
      'Looking for an AI / Machine Learning Engineer intern skilled in Python, PyTorch, Transformers, RAG pipelines, SQL, FastAPI, Docker, and model evaluation metrics. Experience building REST APIs and reproducible experiments is a plus.'
  };

  return Object.freeze({
    TRACKS,
    SAMPLE_RESUME
  });
})();
window.CBOACR_DATA = (function () {
  const CATEGORIES = {
    behavior: {
      id: "behavior",
      name: "Behavior Patterns",
      short: "Behavior",
      shape: "oval",
      color: "#16a34a",
      fill: "#dcfce7",
      stroke: "#15803d",
      ink: "#14532d",
      discipline: "Human-Computer Interaction (HCI)",
      description:
        "Patterns that directly shape and guide customer behavior during self-service tasks, enabling usable interfaces that scale and support quick learning."
    },
    aid: {
      id: "aid",
      name: "Aid Patterns",
      short: "Aid",
      shape: "rect",
      color: "#dc2626",
      fill: "#fee2e2",
      stroke: "#b91c1c",
      ink: "#7f1d1d",
      discipline: "Analytical & Decision Support",
      description:
        "Contextual clues, personalized analytical helpers, interventions, and cognitive aids provided by the system to help customers complete behavioral objectives—rather than pushing incentives."
    },
    customer: {
      id: "customer",
      name: "Customer Patterns",
      short: "Customer",
      shape: "pentagon",
      color: "#2563eb",
      fill: "#dbeafe",
      stroke: "#1d4ed8",
      ink: "#1e3a8a",
      discipline: "Psychology, Sociology & Cognitive Science",
      description:
        "The second most important group—focused on personalizing identity and establishing a two-way conversation so the customer feels known by an intelligent system."
    },
    channel: {
      id: "channel",
      name: "Channel Patterns",
      short: "Channel",
      shape: "triangle",
      color: "#ca8a04",
      fill: "#fef9c3",
      stroke: "#a16207",
      ink: "#713f12",
      discipline: "Information & Communication Disciplines",
      description:
        "Patterns addressing the technical capabilities, constraints, latency, availability, and multi-device realities of the online medium ('the medium is the message')."
    },
    relationship: {
      id: "relationship",
      name: "Relationship Patterns",
      short: "Relationship",
      shape: "star",
      color: "#92400e",
      fill: "#fef3c7",
      stroke: "#92400e",
      ink: "#451a03",
      discipline: "Marketing & Long-Term CRM Strategy",
      description:
        "The most important group: long-term strategic patterns that elevate a provider from a utility automation tool into a trusted brand customers preferentially choose."
    }
  };

  const FORCES = [
    {
      id: "TIME",
      name: "Lack of Time",
      description: "Customers often lack time to fill in data for a complex self-service task.",
      example: "Purchasing a multi-stop ticket and booking hotels within a tight window."
    },
    {
      id: "KNOW",
      name: "Lack of Knowledge",
      description: "Customers may lack domain knowledge needed to complete the task effectively.",
      example: "Paying a bill without knowing whether direct debit or credit card is better."
    },
    {
      id: "COMP",
      name: "Computing Constraints",
      description: "Customers often use non-standard, constrained, or older hardware/devices.",
      example: "Accessing a complex task from a low-speed connection or mobile handset."
    },
    {
      id: "CPLX",
      name: "Complexity of Steps or Interactions",
      description: "Multiple interrelated steps or cross-provider dependencies must be executed.",
      example: "Moving premises for gas/electricity across old address, new address, and meter forms."
    },
    {
      id: "COGN",
      name: "Cognitive Constraints / Complexity",
      description: "Customers may have to remember multiple details or process heavy mental load.",
      example: "Recalling card numbers, PIN codes, account IDs, or comparing multi-attribute plans."
    },
    {
      id: "OBJ",
      name: "Complexity of Self-Service Objectives",
      description: "Customers must track overarching multi-channel objectives across steps.",
      example: "Keeping track of an authentication or verification task spanning email and mobile."
    },
    {
      id: "ASYNC",
      name: "Timing of Self-Service Objectives",
      description: "Tasks executed online may not complete immediately and span days.",
      example: "Moving premise address takes 3–4 days per step (verification, credit vetting)."
    },
    {
      id: "AIDS",
      name: "Cognition, Perception & Deciphering of Aids",
      description: "Customer aids must first be perceived, thought about, and accurately deciphered.",
      example: "A graph comparing ticket booking outcomes must be intuitive enough to interpret."
    },
    {
      id: "LEARN",
      name: "Learning Effects",
      description: "Customers learn a consistent self-service interface quickly over repeat uses.",
      example: "A customer submitting meter reads for the 10th time moves far faster if UI stays stable."
    },
    {
      id: "CAP",
      name: "Channel Capacity",
      description: "Network bandwidth may constrain how effectively customers can use the channel.",
      example: "Connecting over low-bandwidth GPRS vs. high-bandwidth fiber optics."
    },
    {
      id: "HETER",
      name: "Channel Heterogeneity",
      description: "Customers have to interact across multiple different channel types.",
      example: "Switching between website, email, and SMS during a single task lifecycle."
    },
    {
      id: "COST",
      name: "Service Cost",
      description: "Online self-service costs an order of magnitude less than human-assisted channels.",
      example: "A call center call (~$15) can be up to 15x costlier than an online transaction (<$1)."
    },
    {
      id: "TERM",
      name: "Short Term vs. Long Term",
      description: "Providers seek long-term loyalty while customers may visit for a brief task.",
      example: "A ticket site wanting repeat retention rather than one-off 'use and throw' visits."
    },
    {
      id: "ONLN",
      name: "Offline Attitude vs. Online Experience",
      description: "Customers form broader offline brand perceptions from their online experience.",
      example: "A frustrating website leads customers to view the entire brand's service poorly."
    },
    {
      id: "TRUST",
      name: "Trust",
      description: "Customers may distrust providers regarding privacy, surveillance, or fair treatment.",
      example: "Wary of leaking personal/card data, hidden fees, or unequal treatment."
    }
  ];

  const PATTERNS = [
    {
      id: "bulk-offline-template-service",
      number: "7.1",
      name: "Bulk Offline Template Service",
      shortLabel: "Bulk Offline\nTemplate Service",
      category: "behavior",
      confidence: "**",
      x: 955,
      y: 105,
      context: "Environments where multiple repetitive self-serve tasks range beyond 5–10 tasks.",
      problem: "The customer has to complete a lot of self-serve tasks, and the volume of tasks is too high to perform one-by-one online.",
      example: "A user may need to submit 100 meter reads to an energy utility for all the businesses they own.",
      forces: ["TIME", "COMP"],
      solution: "Create a structured template for multiple self-serve tasks and allow the template to be filled in offline and submitted in a single shot.",
      solutionExample: "Provide a CSV header template that the customer fills offline with meter IDs and meter reads, then uploads in one batch.",
      resultingContext: "User is able to automate multiple repetitive self-serve tasks using provided templates.",
      relatedPatterns: ["power-users", "always-up-service"],
      knownUses: "Money management software lets power users upload bulk bills; social/CRM software allows CSV contact import and export.",
      negativeConsequences: "Introduces complexity in maintaining compatible file interchange formats and requires strict validation of user-filled data. Mitigation: use simple, standard formats like CSV with clear row-level validation.",
      demoTitle: "Offline CSV Batch Meter-Read Uploader"
    },
    {
      id: "staged-journey",
      number: "7.2",
      name: "Staged Journey",
      shortLabel: "Staged\nJourney",
      category: "behavior",
      confidence: "*",
      x: 665,
      y: 105,
      context: "Multi-step, complex, memory-based behavior needed to satisfy objectives sequentially, where the customer may be interrupted and resume later.",
      problem: "How to ensure a complex multi-step self-serve task can be executed reliably without losing progress or overwhelming the user?",
      example: "Registering a user or moving premises requires a multitude of details that the customer may not have handy all at once, involving considerable think time.",
      forces: ["COGN", "CPLX"],
      solution: "Model the problem as a journey with distinct stops in between. Provide intermediate feedback, store state at every stop, allow interrupted journeys to resume, and use journey-like visual imagery.",
      solutionExample: "A stage-wise journey form with collapsible sections or sequential pages and saved checkpoints.",
      resultingContext: "A progressive, resumable solution to complex self-serve tasks.",
      relatedPatterns: ["wizard", "seamless-long-selfservice", "decision-helper"],
      knownUses: "Many ATM machines and multi-page onboarding flows use a structured journey pattern.",
      negativeConsequences: "For very complex problems, journeys tend to grow too long and cause user frustration. Mitigation: keep journeys small and chain modular journeys together.",
      demoTitle: "Resumable Move-Premises Journey"
    },
    {
      id: "wizard",
      number: "7.3",
      name: "Wizard",
      shortLabel: "Wizard",
      category: "behavior",
      confidence: "**",
      x: 515,
      y: 105,
      context: "Multi-step complex memory-based and domain-aware behavior where the user must make informed decisions across options.",
      problem: "How to ensure adequate domain information is provided so the user makes the right decisions across varied self-serve tasks?",
      example: "A user needs to select a specific energy plan (green energy, insulation needs, usage profile) on an energy website.",
      forces: ["TIME", "KNOW", "COGN"],
      solution: "Create an intelligent wizard that embodies domain decision models and guides the user step-by-step based on their answers.",
      solutionExample: "An energy plan wizard guiding the user along an optimal path using cost, home environment, and past energy bills.",
      resultingContext: "Fast, guided selection among complex domain decision options.",
      relatedPatterns: ["staged-journey", "decision-helper", "power-users", "live-aid"],
      knownUses: "Amazon cloud server provisioning wizards; sales configuration tools like BigMachines detecting conflicting hardware/software.",
      negativeConsequences: "Users often click rapidly through wizard steps unaware of consequences and pick ill-suited configurations. Mitigation: include explicit warnings, auto-detection, and smart defaults for normal users.",
      demoTitle: "Domain-Aware Energy Plan Wizard"
    },
    {
      id: "power-users",
      number: "7.4",
      name: "Power Users",
      shortLabel: "Power Users",
      category: "behavior",
      confidence: "*",
      x: 345,
      y: 105,
      context: "Experienced users want faster, streamlined self-service as they grow familiar with the channel and existing interfaces.",
      problem: "How to enable repeat customers to choose faster methods of self-service given the same set of underlying service options?",
      example: "Repeat utility or e-commerce users want to pay their bills or reorder with a single click.",
      forces: ["TIME", "CPLX", "LEARN", "TRUST"],
      solution: "Create an explicit interface option that allows experienced users to bypass repetitive self-serve steps and choices.",
      solutionExample: "A 'Power User / 1-Click' option that reuses stored payment details and defaults to skip multi-step checkout.",
      resultingContext: "A significantly faster self-service experience tailored to experienced users.",
      relatedPatterns: ["wizard", "tiered-service", "bulk-offline-template-service"],
      knownUses: "Amazon 1-Click ordering; GoDaddy storing credit card info for one-click domain/hosting renewals.",
      negativeConsequences: "Increases accidental mistakes by unaware users on irreversible actions (e.g., unwanted auto-renewals or accidental clicks). Mitigation: guard irreversible actions with clear confirmation safeguards.",
      demoTitle: "Standard Flow vs. 1-Click Power Bypass"
    },
    {
      id: "decision-helper",
      number: "8.1",
      name: "Decision Helper",
      shortLabel: "Decision\nHelper",
      category: "aid",
      confidence: "**",
      x: 645,
      y: 245,
      context: "Choice among competing self-service options where weights or trade-offs apply to each attribute.",
      problem: "Customer has to make informed choices among various self-serve options without getting overwhelmed.",
      example: "Choosing between monthly vs. yearly payment plans, insurance policies, train tickets, or bus/cinema seats (Figures 4 & 5).",
      forces: ["TIME", "KNOW", "COGN", "CPLX", "AIDS"],
      solution: "Create tabular comparison sheets, visual charts, or spatial pickers (like interactive seat maps) highlighting overall cost and key trade-offs.",
      solutionExample: "A side-by-side plan comparison table with highlighted total cost, a score chart, or an interactive seat-selection map.",
      resultingContext: "Reduced decision time and more optimal customer choices.",
      relatedPatterns: ["staged-journey", "wizard"],
      knownUses: "Intuit Money Manager split graphs; RedBus travel seat picker and BookMyShow cinema seat selector (cited in Section 13).",
      negativeConsequences: "A single decision aid may not work across diverse cultural or cognitive styles. Mitigation: provide multiple complementary decision aids (e.g., table + chart).",
      demoTitle: "Plan Trade-Off Table & Seat Picker"
    },
    {
      id: "single-window-service",
      number: "8.2",
      name: "Single Window Service",
      shortLabel: "Single Window\nService",
      category: "aid",
      confidence: "unrated",
      x: 855,
      y: 470,
      context: "Customer needs to view and access many distinct self-serve options in one place.",
      problem: "How can a large number of self-serve options (100+) be displayed efficiently without disorienting the user?",
      example: "A utility customer has 100 self-serve options—pay bill, view consumption, move premises, update tariff—and needs quick access.",
      forces: ["TIME", "KNOW", "COGN"],
      solution: "Create a compact, book-markable single-page or faceted navigational hub that lets users switch between options without losing context or loading separate pages.",
      solutionExample: "A faceted navigation / springboard / mega-menu dashboard uniting all self-service actions in one view.",
      resultingContext: "A one-stop, easily book-markable self-service hub.",
      relatedPatterns: ["wizard", "staged-journey", "smart-pagination"],
      knownUses: "MegaMenu, Springboard grids (iOS-style launchers), and Faceted Navigation patterns.",
      negativeConsequences: "Showing everything on one page can hurt discoverability when infinite scroll, swipe pagination, or voice-only shortcuts hide options. Mitigation: pair compact faceted categories with instant filtering.",
      demoTitle: "Faceted One-Stop Service Launcher"
    },
    {
      id: "smart-pagination",
      number: "8.3",
      name: "Smart Pagination",
      shortLabel: "Smart\nPagination",
      category: "aid",
      confidence: "**",
      x: 615,
      y: 485,
      context: "Customer has to inspect large volumes of self-service data across multiple slices or renderings.",
      problem: "There is too much historical self-serve data for the customer; how should it be displayed for quick comprehension?",
      example: "Customer wants to see their top 10 bills, sometimes all bills, and sometimes only paid or recent 3-month bills.",
      forces: ["TIME", "COGN", "COMP"],
      solution: "Create multiple purposeful pagination views (e.g., Top 10, Last 3 Months, By Payment Status) with sorting, defaulting to the most-used view and adapting to persistent user preference.",
      solutionExample: "A bill viewer offering instant view presets (Top 10, Last 3 Months, Unpaid) and promoting the user's frequent choice to default.",
      resultingContext: "Multiple digestible views of large datasets enabling efficient selection.",
      relatedPatterns: ["wizard", "single-window-service", "decision-helper", "fast-access-to-data"],
      knownUses: "HDFC Bank quick account summary and statement summary by date period.",
      negativeConsequences: "Too many pagination views increase confusion when the user only needs a few rows. Mitigation: limit presets and pair with a Decision Helper.",
      demoTitle: "Adaptive Bill Views & Smart Presets"
    },
    {
      id: "live-aid",
      number: "8.4",
      name: "Live Aid",
      shortLabel: "Live Aid",
      category: "aid",
      confidence: "*",
      x: 385,
      y: 235,
      context: "Current automated UI cannot resolve an immediate edge-case need or the customer gets stuck mid-flow.",
      problem: "A customer needs immediate human help during self-service—how do you prevent costly channel switching (calling a call center) or total abandonment?",
      example: "A customer encounters a confusing billing rule or language barrier midway through an online form.",
      forces: ["TIME", "COGN", "COST"],
      solution: "Introduce context-aware human digital assistance (live chat / co-browse mirror) directly inside the online self-service flow.",
      solutionExample: "A smart context-aware chat widget that surfaces at complex steps, shares user context, and shows expected wait time.",
      resultingContext: "Targeted human assistance right when and where needed, preserving online completion.",
      relatedPatterns: ["wizard", "360-degree-view"],
      knownUses: "Samsung and utility customer service portals embedding contextual live chat lines.",
      negativeConsequences: "Users may abuse chat to bypass self-service; agents may lack screen context; wait queues frustrate users. Mitigation: trigger Live Aid only at complex steps, mirror user state, show wait-time countdown, and offer callback when free.",
      demoTitle: "Context-Triggered Chat & Screen Mirror"
    },
    {
      id: "seamless-long-selfservice",
      number: "8.5",
      name: "Seamless Long Selfservice",
      shortLabel: "Seamless Long\nSelfservice",
      category: "aid",
      confidence: "**",
      x: 810,
      y: 120,
      context: "Customers execute long-running transactions spanning hours, days, or weeks (asynchronous verification, approvals).",
      problem: "How do you maintain continuity and stored state across long-running, multi-day transactions?",
      example: "Moving premises for a gas connection takes a week; submitting a multi-week appraisal or investment order.",
      forces: ["COGN", "HETER", "ASYNC", "OBJ"],
      solution: "Persist intermediate states and send asynchronous notifications (email/SMS) containing a deep-link token and status context so the customer can resume seamlessly across channels.",
      solutionExample: "After step 1, email the customer a resume link after 15 minutes or 3 days with exact task status so they pick up immediately.",
      resultingContext: "Seamless, asynchronous, long-running self-service access.",
      relatedPatterns: ["staged-journey", "always-up-service"],
      knownUses: "Stock trading platforms notifying via SMS a week later when limit orders execute; weekly digest resume emails.",
      negativeConsequences: "Customers may change their mind mid-process or forget what the task was about. Mitigation: include a clear cancellation mechanism and full task status context in every reminder.",
      demoTitle: "Multi-Day Async Resume & Cancel Flow"
    },
    {
      id: "seamless-multitasking",
      number: "8.6",
      name: "Seamless Multitasking",
      shortLabel: "Seamless\nMultitasking",
      category: "aid",
      confidence: "**",
      x: 495,
      y: 300,
      context: "Customers execute multiple self-serve tasks in parallel with varying processing delays.",
      problem: "When a customer triggers several concurrent self-service tasks, how do you keep them informed without losing track?",
      example: "Customer submits a bill payment (takes 15 minutes to acknowledge) while also changing their password and requesting a statement.",
      forces: ["COGN", "OBJ"],
      solution: "Provide an asynchronous Message Center / Notification Queue displaying live task outputs and delayed feedback across parallel jobs.",
      solutionExample: "A persistent notification tray queuing payment confirmations, security alerts, and pending actions.",
      resultingContext: "Seamless parallel multi-task execution without blocking the user.",
      relatedPatterns: ["live-aid", "wizard"],
      knownUses: "Mobile OS notification trays and Facebook pending-message badge cues.",
      negativeConsequences: "Notification queues easily get overloaded, burying urgent alerts under low-priority noise. Mitigation: segregate urgent vs. informational messages and let users delete/clear resolved alerts.",
      demoTitle: "Priority-Segregated Task Notification Queue"
    },
    {
      id: "two-way-non-anonymous",
      number: "9.1",
      name: "2 Way Non-Anonymous Channel",
      shortLabel: "2-Way Non-Anon\nChannel",
      category: "customer",
      confidence: "**",
      x: 330,
      y: 440,
      context: "The service provider needs two-way communication and personalization, but the visitor is currently anonymous.",
      problem: "Anonymous customers cannot receive optimized, personalized self-service or follow-up feedback. How do you establish non-anonymous identity?",
      example: "A utility site wants to send bill feedback or tailored energy-saving plans, but the user only pays anonymously.",
      forces: ["COST", "TRUST"],
      solution: "Create account management and login functionality capturing verified contact info (email, phone) so the channel becomes an identified two-way dialogue.",
      solutionExample: "Login/registration capturing email and mobile number while showing usage insights unavailable to anonymous payers.",
      resultingContext: "An identified two-way non-anonymous self-service channel.",
      relatedPatterns: ["360-degree-view", "trusted-online-brand", "remember-me"],
      knownUses: "Tata Photon offering anonymous quick-pay alongside logged-in accounts with usage analytics and better tariff recommendations.",
      negativeConsequences: "Increases backend security surface (requiring password policies, CAPTCHAs, password resets), raises service expectations, and alienates privacy-sensitive users. Mitigation: harden security and keep an anonymous mode for critical tasks.",
      demoTitle: "Anonymous Quick-Pay vs. Identified 2-Way Mode"
    },
    {
      id: "remember-me",
      number: "9.2",
      name: "Remember Me",
      shortLabel: "Remember\nMe",
      category: "customer",
      confidence: "**",
      x: 315,
      y: 550,
      context: "Customer preferences, payment methods, and cognitive choices are lost between repetitive self-service visits.",
      problem: "If a returning customer is always treated like a stranger, the system loses valuable decision preferences and forces repetitive entry.",
      example: "A customer always prefers paying with the same credit card or viewing bills in a specific summary format.",
      forces: ["COST", "TIME", "LEARN"],
      solution: "Securely store customer preferences, likes/dislikes, and frequently used payment/task profiles and surface them automatically on future visits.",
      solutionExample: "Securely store tokenized card/billing preferences and pre-select them when the user returns.",
      resultingContext: "Customer feels recognized as a known entity; meaningful personalization occurs.",
      relatedPatterns: ["two-way-non-anonymous", "360-degree-view", "trusted-online-brand"],
      knownUses: "GoDaddy storing payment profiles for frictionless renewals; banking portals remembering preferred bill types.",
      negativeConsequences: "Stored preferences go stale (card expires, customer moves premises, tastes change). Mitigation: continuously allow easy editing and updating of stored preferences.",
      demoTitle: "Preference Memory & Stale-Data Updater"
    },
    {
      id: "fast-access-to-data",
      number: "11",
      name: "Fast Access to Data",
      shortLabel: "Fast Access\nto Data",
      category: "channel",
      confidence: "*",
      x: 735,
      y: 345,
      context: "Customer performs repetitive self-serve tasks across large volumes of backend data (e.g., hundreds of bills).",
      problem: "Repeated self-serve navigation triggers costly backend calls in latency and bandwidth. How do you keep data-heavy tasks snappy?",
      example: "A customer views 100 bills, switches to browse energy plans, then returns to view the bills again.",
      forces: ["COMP", "CAP", "COST"],
      solution: "Cache frequently accessed customer data right in the frontend (browser/app cache) so repeat views avoid unnecessary backend round-trips.",
      solutionExample: "Store fetched bill summaries in browser storage during the session so returning to the bills view is instantaneous.",
      resultingContext: "Faster, low-latency data access and reduced backend load.",
      relatedPatterns: ["wizard", "staged-journey", "smart-pagination"],
      knownUses: "Google Docs caching customer documents locally for fast/offline access; browser local storage caching.",
      negativeConsequences: "Local caches can bloat device storage on constrained hardware and pose security risks on shared machines. Mitigation: size-cap caches per device and encrypt/clear sensitive cached data.",
      demoTitle: "Frontend Cache vs. Backend Round-Trip Simulator"
    },
    {
      id: "multi-device-access",
      number: "11.1",
      name: "Multidevice Access",
      shortLabel: "Multi-Device\nAccess",
      category: "channel",
      confidence: "*",
      x: 165,
      y: 495,
      context: "Customer accesses the same self-service ecosystem across smartphones, tablets, and desktop browsers.",
      problem: "How do you deliver a consistent, unique self-service experience across heterogeneous devices on the online channel?",
      example: "Customer checks a bill on a smartphone, compares plans on a tablet, and downloads tax statements on a PC.",
      forces: ["COMP", "COST"],
      solution: "Build a hybrid or responsive multi-device architecture offering an adapted experience per device while mixing web portability with native device capabilities.",
      solutionExample: "A shrink-wrapped hybrid app (HTML5 + native shell) distributed via app stores alongside responsive web.",
      resultingContext: "Seamless multi-device self-service access.",
      relatedPatterns: ["360-degree-view", "two-way-non-anonymous"],
      knownUses: "HDFC Bank mobile payment apps; Paytm utility payment apps across mobile and web.",
      negativeConsequences: "Hybrid apps can feel slower or less idiomatic than pure native apps, hurting UX. Mitigation: rigorously monitor speed and native look-and-feel fidelity.",
      demoTitle: "Desktop / Tablet / Hybrid Mobile Previewer"
    },
    {
      id: "always-up-service",
      number: "11.2",
      name: "Always Up Service",
      shortLabel: "Always Up\nService",
      category: "channel",
      confidence: "*",
      x: 995,
      y: 295,
      context: "Digital channels and backend systems are not 100% available (99.9% still entails downtime or maintenance windows).",
      problem: "Backend operations (like payment gateways) may be temporarily down. How can customers still complete self-service uninterrupted?",
      example: "A customer tries to pay a utility bill during a nightly core-billing maintenance window.",
      forces: ["COST", "CAP"],
      solution: "Support disconnected/queued operation where the self-serve task is accepted locally and queued in an outbox until backend operations resume.",
      solutionExample: "Accept the payment instruction immediately, queue it in an outbox, and commit automatically when backend services recover.",
      resultingContext: "Simulation of an always-available, resilient self-service channel.",
      relatedPatterns: ["seamless-long-selfservice", "bulk-offline-template-service"],
      knownUses: "Email clients queuing messages in an Outbox while offline and flushing automatically upon reconnection.",
      negativeConsequences: "Multiple offline edits to shared data can produce conflicting state upon reconnection. Mitigation: implement conflict detection and synchronization logic.",
      demoTitle: "Backend Outage Outbox Queue & Sync"
    },
    {
      id: "multichannel-conversational",
      number: "12.1",
      name: "Multichannel Conversational Interactions",
      shortLabel: "Multichannel\nConversational",
      category: "relationship",
      confidence: "**",
      x: 110,
      y: 645,
      context: "Customer completes a self-serve task and quickly forgets the provider.",
      problem: "Once the customer leaves the portal, how does the provider stay top-of-mind and cultivate an ongoing relationship?",
      example: "A customer books a ticket or pays a bill online and has no further touchpoints until next year.",
      forces: ["COGN", "TRUST", "COST", "ONLN", "HETER"],
      solution: "Create personalized, dialogic multichannel follow-ups (Email, SMS, Survey, Social, Ratings) tailored to the customer's context.",
      solutionExample: "Opt-in email/SMS notifications offering relevant rail packages, bill insights, or feedback surveys.",
      resultingContext: "Customer feels part of a personalized, individualized two-way conversation.",
      relatedPatterns: ["360-degree-view", "trusted-online-brand"],
      knownUses: "IRCTC sending customized rail tour packages and alerts to known passengers.",
      negativeConsequences: "Unsolicited messages feel like spam and irritate customers across channels. Mitigation: make communication strictly opt-in by topic/channel and provide a clear opt-out link in every message.",
      demoTitle: "Opt-In Channel & Topic Preference Studio"
    },
    {
      id: "360-degree-view",
      number: "12.2",
      name: "360 Degree View",
      shortLabel: "360 Degree\nView",
      category: "relationship",
      confidence: "*",
      x: 500,
      y: 485,
      context: "Customers interact across transactional web, call centers, mobile apps, and social forums.",
      problem: "Interaction data sits in isolated departmental silos, preventing the provider from seeing the full customer journey or resolving disputes.",
      example: "A customer calls support, tries the website, calls back, and posts on a user forum—agents see none of the prior context.",
      forces: ["COST", "TERM"],
      solution: "Build an integrated backend CRM uniting transactional, relationship, and social interactions into a unified 360-degree customer view.",
      solutionExample: "An integrated CRM timeline showing bill views, web payments, SMS alerts, and call center logs in one place.",
      resultingContext: "Seamless cross-channel context, dispute accountability, and complete customer insight.",
      relatedPatterns: ["trusted-online-brand", "two-way-non-anonymous", "live-aid"],
      knownUses: "HDFC Bank sending unified SMS alerts for card swipes, salary deposits, month-end balances, and bill pays.",
      negativeConsequences: "Raises serious privacy concerns, social data is unstructured, and infrastructure is heavy. Mitigation: build the view incrementally from incoming cloud/service events under strict privacy rules.",
      demoTitle: "Cross-Channel Silo Merger Timeline"
    },
    {
      id: "trusted-online-brand",
      number: "12.3",
      name: "Trusted Online Brand",
      shortLabel: "Trusted\nOnline Brand",
      category: "relationship",
      confidence: "*",
      x: 315,
      y: 685,
      context: "Customer trust in online channels is low regarding privacy, tracking, and payment security.",
      problem: "Customers fear revealing personal or payment data online will compromise their privacy or lead to targeting/fraud.",
      example: "A customer hesitates to enter credit card details or personal preferences out of fear of surveillance or data resale.",
      forces: ["TERM", "TRUST"],
      solution: "Craft and strictly adhere to a transparent, working privacy and data-use policy (covering cookies, tracking, and zero unauthorized third-party sales).",
      solutionExample: "A clear, interactive Data Use Policy & cookie transparency dashboard embedded prominently across the self-service portal.",
      resultingContext: "Higher customer trust, willingness to share data, and long-term brand cooperation.",
      relatedPatterns: ["360-degree-view", "two-way-non-anonymous", "tiered-service"],
      knownUses: "Major web platforms and banks publishing clear Data Use & Privacy Policies in footers and account hubs.",
      negativeConsequences: "Forgoes short-term monetization from selling clickstream/referral data to third parties. Mitigation: treat user privacy as a long-term brand moat rather than short-term ad revenue.",
      demoTitle: "Interactive Data Use Policy & Trust Meter"
    },
    {
      id: "tiered-service",
      number: "12.4",
      name: "Tiered Service",
      shortLabel: "Tiered\nService",
      category: "relationship",
      confidence: "*",
      x: 225,
      y: 285,
      context: "Customer segments differ in demand, historical channel usage, and willingness to pay while provider resources are finite.",
      problem: "How does a self-service system fairly differentiate service levels across high-value/loyal users vs. casual/free-tier users?",
      example: "High-paying or loyal online-only customers expect priority speed, whereas free download users can wait slightly longer.",
      forces: ["COST", "TERM", "TRUST"],
      solution: "Offer differentiated service tiers based on time, quality, or cost—rewarding loyal online users with instant access or discounts while throttling low-priority tiers.",
      solutionExample: "Introduce a short queue countdown for free-tier users or grant discounts/instant lane to frequent self-service customers.",
      resultingContext: "Customers are served sustainably in alignment with relationship value.",
      relatedPatterns: ["trusted-online-brand", "power-users", "360-degree-view"],
      knownUses: "Cloud file hosts (e.g., DepositFiles 20s wait timer for free users) and loyalty-tiered banking/airline portals.",
      negativeConsequences: "Lower-tier users may resent perceived discrimination and churn to competitors. Mitigation: pair with Trusted Online Brand transparency and reward self-service loyalty fairly.",
      demoTitle: "Loyalty Tier Queue & Priority Simulator"
    }
  ];

  // Faithful Figure 2 edges + force annotations + optional template-only links
  const MAP_EDGES = [
    { from: "power-users", to: "wizard", forces: "", kind: "fig2" },
    { from: "power-users", to: "bulk-offline-template-service", forces: "", kind: "fig2", curve: "topArc" },
    { from: "power-users", to: "tiered-service", forces: "", kind: "fig2" },
    { from: "wizard", to: "staged-journey", forces: "", kind: "fig2", bidir: true },
    { from: "decision-helper", to: "wizard", forces: "", kind: "fig2" },
    { from: "decision-helper", to: "staged-journey", forces: "TIME, KNOW, COGN, CPLX", kind: "fig2" },
    { from: "seamless-multitasking", to: "wizard", forces: "COGN", kind: "fig2" },
    { from: "wizard", to: "smart-pagination", forces: "", kind: "fig2" },
    { from: "live-aid", to: "360-degree-view", forces: "TIME, COGN, COST", kind: "fig2" },
    { from: "tiered-service", to: "360-degree-view", forces: "", kind: "fig2" },
    { from: "fast-access-to-data", to: "staged-journey", forces: "", kind: "fig2" },
    { from: "fast-access-to-data", to: "smart-pagination", forces: "", kind: "fig2" },
    { from: "smart-pagination", to: "single-window-service", forces: "COMP", kind: "fig2" },
    { from: "single-window-service", to: "smart-pagination", forces: "TIME, COGN", kind: "fig2", curve: "bottomArc" },
    { from: "always-up-service", to: "bulk-offline-template-service", forces: "", kind: "fig2", bidir: true },
    { from: "always-up-service", to: "staged-journey", forces: "", kind: "fig2" },
    { from: "multi-device-access", to: "two-way-non-anonymous", forces: "", kind: "fig2" },
    { from: "two-way-non-anonymous", to: "remember-me", forces: "COST, TRUST", kind: "fig2" },
    { from: "two-way-non-anonymous", to: "trusted-online-brand", forces: "", kind: "fig2" },
    { from: "remember-me", to: "360-degree-view", forces: "", kind: "fig2" },
    { from: "remember-me", to: "trusted-online-brand", forces: "COST, TIME", kind: "fig2" },
    { from: "360-degree-view", to: "trusted-online-brand", forces: "COST, TERM", kind: "fig2", labelDx: 28, labelDy: 16 },
    { from: "multichannel-conversational", to: "trusted-online-brand", forces: "", kind: "fig2" },

    // Additional "Related Patterns" documented in Sections 7-12 tables (toggled by user)
    { from: "seamless-long-selfservice", to: "staged-journey", forces: "COGN, HETER", kind: "template" },
    { from: "always-up-service", to: "seamless-long-selfservice", forces: "ASYNC", kind: "template" },
    { from: "live-aid", to: "wizard", forces: "KNOW", kind: "template" },
    { from: "seamless-multitasking", to: "live-aid", forces: "COGN", kind: "template" },
    { from: "single-window-service", to: "wizard", forces: "KNOW", kind: "template" },
    { from: "smart-pagination", to: "decision-helper", forces: "AIDS", kind: "template" },
    { from: "multi-device-access", to: "360-degree-view", forces: "HETER", kind: "template" },
    { from: "multichannel-conversational", to: "360-degree-view", forces: "ONLN", kind: "template" },
    { from: "tiered-service", to: "trusted-online-brand", forces: "TRUST", kind: "template" }
  ];

  // External Force callout badges shown around peripheral nodes in Figure 2
  const EXTERNAL_FORCE_TAGS = [
    { target: "power-users", label: "TIME, CPLX, TRUST, LEARN", dx: -125, dy: -22 },
    { target: "wizard", label: "TIME, KNOW, COGN", dx: -75, dy: -66 },
    { target: "staged-journey", label: "COGN, CPLX", dx: 82, dy: -62 },
    { target: "bulk-offline-template-service", label: "TIME, COMP", dx: 112, dy: -32 },
    { target: "seamless-long-selfservice", label: "COGN, HETER", dx: 66, dy: -52 },
    { target: "always-up-service", label: "COST", dx: 12, dy: 68 },
    { target: "single-window-service", label: "TIME, KNOW, COGN", dx: 108, dy: 6 },
    { target: "tiered-service", label: "TERM, TRUST", dx: -8, dy: -62 },
    { target: "multi-device-access", label: "COST, COMP", dx: -52, dy: -60 },
    { target: "multichannel-conversational", label: "HETER, TRUST, COGN, COST, ONLN", dx: 62, dy: 66 },
    { target: "trusted-online-brand", label: "TERM, TRUST", dx: 0, dy: 64 }
  ];

  const TOURS = [
    {
      id: "ebill",
      title: "Paperless E-Billing System (Section 13)",
      summary: "How Ramkumar Iyer composes a dispute-proof paperless billing workflow from the pattern catalog.",
      steps: [
        { patternId: "smart-pagination", note: "Display bills cleanly via preset views (Top 10, Last 3 Months, Unpaid)." },
        { patternId: "remember-me", note: "Remember the customer's frequently selected bill types and card preferences." },
        { patternId: "360-degree-view", note: "Record in the backend CRM that the customer viewed the bill for dispute accountability." },
        { patternId: "trusted-online-brand", note: "Back the whole flow with a transparent privacy & data-use commitment." }
      ]
    },
    {
      id: "joe-meter",
      title: "Joe's Meter Read (Section 3 CBOACR)",
      summary: "Joe submits a meter read with a meter-read widget so his bill is accurate using a wizard on the online channel.",
      steps: [
        { patternId: "two-way-non-anonymous", note: "Identify Joe so his meter read ties to his exact utility account." },
        { patternId: "wizard", note: "Guide Joe step-by-step through validating his meter reading without guesswork." },
        { patternId: "always-up-service", note: "Queue Joe's read in an outbox even if the core billing backend is down." },
        { patternId: "bulk-offline-template-service", note: "Scale up if Joe owns multiple commercial meters needing batch CSV submission." }
      ]
    },
    {
      id: "jill-debit",
      title: "Jill's Direct Debit Setup (Section 3 CBOACR)",
      summary: "Jill sets up a direct debit using a cost estimation aid to build a trusted relationship with the brand.",
      steps: [
        { patternId: "single-window-service", note: "Jill finds 'Direct Debit' effortlessly inside the one-stop self-service hub." },
        { patternId: "decision-helper", note: "Compare Direct Debit vs. Credit Card savings with a cost estimation table & chart." },
        { patternId: "staged-journey", note: "Complete bank verification across resumable stages without losing progress." },
        { patternId: "trusted-online-brand", note: "Clear data-protection assurances give Jill confidence to save bank details." }
      ]
    },
    {
      id: "omnichannel-rescue",
      title: "Complex Move-Premises & Live Rescue",
      summary: "End-to-end journey when a multi-day task hits friction and needs seamless multitasking + human aid.",
      steps: [
        { patternId: "multi-device-access", note: "Start on mobile, continue on desktop seamlessly." },
        { patternId: "staged-journey", note: "Step through Old Address → New Address → Meter setup." },
        { patternId: "live-aid", note: "Trigger context-aware chat with screen mirror on a tricky tariff step." },
        { patternId: "seamless-long-selfservice", note: "Wait 3 days for credit vetting and resume via email deep-link." },
        { patternId: "seamless-multitasking", note: "Track vetting, deposit, and confirmation in one Notification Queue." },
        { patternId: "multichannel-conversational", note: "Receive an opt-in welcome SMS and satisfaction check after move-in." }
      ]
    }
  ];

  const CBOACR_SCENARIOS = {
    joe: {
      customer: "Joe (utility account holder)",
      behavior: "submits a meter read",
      objective: "so that his bill is accurate",
      aid: "using a meter read wizard & validation widget",
      channel: "in the always-up online channel",
      relationship: "to build a reliable relationship with the brand"
    },
    jill: {
      customer: "Jill (returning energy customer)",
      behavior: "sets up a recurring direct debit",
      objective: "to lower monthly billing fees",
      aid: "with a cost estimation decision helper",
      channel: "on her mobile & web self-service hub",
      relationship: "to build a trusted relationship with the brand"
    },
    ebill: {
      customer: "A known account holder",
      behavior: "reviews & pays paperless e-bills",
      objective: "to settle balances and keep audit records",
      aid: "via Smart Pagination & Remember Me presets",
      channel: "backed by Fast Access local caching",
      relationship: "creating 360° dispute accountability & brand trust"
    }
  };

  return {
    CATEGORIES,
    FORCES,
    PATTERNS,
    MAP_EDGES,
    EXTERNAL_FORCE_TAGS,
    TOURS,
    CBOACR_SCENARIOS
  };
})();

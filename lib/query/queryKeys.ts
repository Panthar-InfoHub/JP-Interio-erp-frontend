/** Every TanStack Query key in one place, so screens refresh the right data. */
export const queryKeys = {
  auth: {
    sessions: ["auth", "sessions"] as const,
  },
  zones: {
    all: ["zones"] as const,
    /** Active zones for pickers and filters. */
    options: ["zones", "options"] as const,
    list: (query: Record<string, string | number>) => ["zones", "list", query] as const,
    detail: (id: string) => ["zones", "detail", id] as const,
  },
  users: {
    all: ["users"] as const,
    /** Active Zonal Heads with no zone: the ones who can be put in charge of a zone. */
    spareZonalHeads: ["users", "spare-zonal-heads"] as const,
    list: (query: Record<string, string | number>) => ["users", "list", query] as const,
    detail: (id: string) => ["users", "detail", id] as const,
    orgTree: ["users", "org-tree"] as const,
    /** Active ASMs for pickers and filters (optionally one zone). */
    asmOptions: (zoneId: string | null) => ["users", "asm-options", zoneId] as const,
    /** Admins, Sub-Admins and Zonal Heads: the staff who make ledger lines. */
    lineMakerOptions: ["users", "line-maker-options"] as const,
  },
  dashboard: {
    all: ["dashboard"] as const,
    view: (period: string, rankAsmsBy: string) => ["dashboard", period, rankAsmsBy] as const,
    /** Under the `dashboard` root, so the page's Refresh reloads the chart too. */
    scanTrend: (days: number) => ["dashboard", "scan-trend", days] as const,
  },
  kyc: {
    all: ["kyc"] as const,
    queue: (query: Record<string, string | number>) => ["kyc", "queue", query] as const,
    detail: (id: string) => ["kyc", "detail", id] as const,
  },
  partners: {
    all: ["partners"] as const,
    list: (query: Record<string, string | number>) => ["partners", "list", query] as const,
    detail: (id: string) => ["partners", "detail", id] as const,
  },
  /** Sales leads (F15). One root: an upload or a change refreshes lists, leads and uploads. */
  leads: {
    all: ["leads"] as const,
    list: (query: Record<string, string | number>) => ["leads", "list", query] as const,
    detail: (id: string) => ["leads", "detail", id] as const,
    salespeople: ["leads", "salespeople"] as const,
    imports: (query: Record<string, string | number>) => ["leads", "imports", query] as const,
    importDetail: (id: string) => ["leads", "import", id] as const,
  },
  /** Quotations (F17). */
  quotations: {
    all: ["quotations"] as const,
    list: (query: Record<string, string | number>) => ["quotations", "list", query] as const,
    detail: (id: string) => ["quotations", "detail", id] as const,
    company: ["quotations", "company-details"] as const,
    /** The partner picker on the form (verified, active partners). */
    partners: (search: string) => ["quotations", "partners", search] as const,
    products: (search: string) => ["quotations", "products", search] as const,
  },
  /** Adding a partner from the panel (F14). */
  adminOnboarding: {
    all: ["admin-onboarding"] as const,
    drafts: ["admin-onboarding", "drafts"] as const,
    detail: (id: string) => ["admin-onboarding", "detail", id] as const,
    staffOptions: (zoneId: string | null) => ["admin-onboarding", "staff-options", zoneId] as const,
  },
  ledger: {
    all: ["ledger"] as const,
    list: (query: Record<string, string | number>) => ["ledger", "list", query] as const,
    partnerWallet: (id: string) => ["ledger", "wallet", id] as const,
    partnerLines: (id: string, query: Record<string, string | number>) =>
      ["ledger", "partner-lines", id, query] as const,
    partnerScans: (id: string, query: Record<string, string | number>) =>
      ["ledger", "partner-scans", id, query] as const,
    liability: (asOf: string | null) => ["ledger", "liability", asOf] as const,
  },
  payouts: {
    all: ["payouts"] as const,
    list: (query: Record<string, string | number>) => ["payouts", "list", query] as const,
    detail: (id: string) => ["payouts", "detail", id] as const,
  },
  /** Brands, categories and products share one root: a change to one can change the others' counts. */
  catalog: {
    all: ["catalog"] as const,
    brands: (query: Record<string, string | number>) => ["catalog", "brands", query] as const,
    categoryTree: ["catalog", "category-tree"] as const,
    /** Every brand (on and off) for filters and pickers. */
    brandOptions: ["catalog", "brand-options"] as const,
    products: (query: Record<string, string | number>) => ["catalog", "products", query] as const,
    /** The app catalog preview (what partners see). */
    app: {
      products: (query: Record<string, string | number>) =>
        ["catalog", "app", "products", query] as const,
      categories: ["catalog", "app", "categories"] as const,
      brands: ["catalog", "app", "brands"] as const,
    },
  },
  requests: {
    all: ["requests"] as const,
    list: (query: Record<string, string | number>) => ["requests", "list", query] as const,
    detail: (id: string) => ["requests", "detail", id] as const,
    partner: (partnerId: string, query: Record<string, string | number>) =>
      ["requests", "partner", partnerId, query] as const,
  },
  tasks: {
    all: ["tasks"] as const,
    list: (query: Record<string, string | number>) => ["tasks", "list", query] as const,
    detail: (id: string) => ["tasks", "detail", id] as const,
    mine: (query: { view: string; page: number; limit: number }) =>
      ["tasks", "mine", query] as const,
    categories: ["tasks", "categories"] as const,
  },
  tickets: {
    all: ["tickets"] as const,
    queue: (query: Record<string, string | number>) => ["tickets", "queue", query] as const,
    detail: (id: string) => ["tickets", "detail", id] as const,
    categories: ["tickets", "categories"] as const,
  },
  settings: {
    all: ["settings"] as const,
  },
  subAdmins: {
    all: ["sub-admins"] as const,
    list: ["sub-admins", "list"] as const,
    areas: (id: string) => ["sub-admins", "areas", id] as const,
  },
  /** Searchable staff pickers (ASM / handler / staff filters). */
  people: {
    search: (kind: string, zoneId: string | null, search: string) =>
      ["people", kind, zoneId, search] as const,
  },
  qr: {
    all: ["qr"] as const,
    batches: (query: Record<string, string | number>) => ["qr", "batches", query] as const,
    batch: (id: string) => ["qr", "batch", id] as const,
    codes: (id: string, query: Record<string, string | number>) =>
      ["qr", "codes", id, query] as const,
    /** The product picker / filter for QR batches (switched-on products only). */
    products: (search: string) => ["qr", "products", search] as const,
  },
};

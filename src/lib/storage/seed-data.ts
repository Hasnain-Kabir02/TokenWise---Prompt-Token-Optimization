import { PromptTemplateItem } from '../../types/index.ts';

export const PROMPT_CATEGORIES = [
  'All',
  'Coding',
  'Marketing',
  'Business',
  'Research',
  'Writing',
  'Education',
  'Data Analysis',
  'Product Management',
  'Career',
  'SEO',
  'Customer Support',
  'Summarization',
  'Translation',
];

export const SEED_TEMPLATES: PromptTemplateItem[] = [
  // --- CODING (5) ---
  {
    id: 'code-1',
    title: 'TypeScript Refactor & Clean Code',
    description: 'Refactors dirty JavaScript/TypeScript into modular, type-safe, performant code without conversational padding.',
    category: 'Coding',
    supportedModels: ['claude', 'chatgpt', 'gemini', 'deepseek'],
    tokenCount: 165,
    optimizedTokens: 78,
    efficiencyScore: 96,
    tags: ['typescript', 'refactor', 'clean-code'],
    content: `You are an expert full stack software developer with more than ten years of experience writing clean code. Please kindly examine the following TypeScript code snippet very carefully. Identify any bugs, anti-patterns, performance bottlenecks, or type insecurities. Then please rewrite the code in a much cleaner way using modern ESNext features. Please do not provide any unnecessary explanations or pleasantries, just give me the refactored code with brief inline comments.`,
    optimizedContent: `Act as a senior software engineer.

Refactor the following TypeScript code:
- Fix bugs and type issues
- Remove anti-patterns and performance bottlenecks
- Use modern ESNext syntax

Return only the refactored code with brief inline comments where non-obvious.`,
  },
  {
    id: 'code-2',
    title: 'SQL Schema & Query Optimizer',
    description: 'Analyzes slow queries and creates optimized indexed schemas.',
    category: 'Coding',
    supportedModels: ['claude', 'chatgpt', 'deepseek'],
    tokenCount: 142,
    optimizedTokens: 64,
    efficiencyScore: 94,
    tags: ['sql', 'postgres', 'database'],
    content: `I would like you to act as a principal database administrator. I have a PostgreSQL database and some queries that are running very slowly in production. Please analyze the provided query execution plan, tell me what indices I should add to make it faster, and provide the updated SQL query with proper JOINs and WHERE clauses. Keep your answer brief.`,
    optimizedContent: `Act as a principal DBA.

Analyze the PostgreSQL query and execution plan:
1. Identify missing indexes (provide CREATE INDEX DDL)
2. Rewrite the query for optimal JOIN and filter order
3. Output the final optimized SQL query`,
  },
  {
    id: 'code-3',
    title: 'Unit Test Generator (Vitest/Jest)',
    description: 'Generates edge-case testing suites with high branch coverage.',
    category: 'Coding',
    supportedModels: ['claude', 'chatgpt', 'gemini'],
    tokenCount: 154,
    optimizedTokens: 72,
    efficiencyScore: 92,
    tags: ['testing', 'vitest', 'jest'],
    content: `Could you please be so helpful as to generate a full comprehensive suite of unit tests for this function? I want you to make sure that you test the happy path as well as edge cases such as null, undefined, empty arrays, and unexpected error types. Use Vitest and describe/it syntax.`,
    optimizedContent: `Act as a QA engineer.

Generate Vitest unit tests for the function:
- Happy paths
- Edge cases: null, undefined, empty inputs, throw errors
- Target 100% branch coverage

Return only valid test code with describe/it blocks.`,
  },
  {
    id: 'code-4',
    title: 'Regex Generator with Test Cases',
    description: 'Constructs optimized regular expressions with matching test assertions.',
    category: 'Coding',
    supportedModels: ['claude', 'chatgpt', 'deepseek'],
    tokenCount: 130,
    optimizedTokens: 58,
    efficiencyScore: 95,
    tags: ['regex', 'utilities'],
    content: `Please help me construct a regular expression that matches valid international telephone numbers with optional country codes. Make sure it does not cause catastrophic backtracking and provide test cases demonstrating matching and non-matching inputs.`,
    optimizedContent: `Construct a regular expression for international telephone numbers (optional country code).

Requirements:
- Prevent catastrophic backtracking (no nested quantifiers)
- Provide regex with flags
- List 3 valid match examples and 3 invalid rejection examples`,
  },
  {
    id: 'code-5',
    title: 'API Endpoint Security Auditor',
    description: 'Audits REST/GraphQL endpoints against OWASP Top 10 vulnerabilities.',
    category: 'Coding',
    supportedModels: ['claude', 'chatgpt', 'gemini', 'deepseek'],
    tokenCount: 160,
    optimizedTokens: 74,
    efficiencyScore: 93,
    tags: ['security', 'owasp', 'api'],
    content: `You are an expert cybersecurity penetration tester. I want you to perform a security review of the following API endpoint code. Look for OWASP vulnerabilities like SQL injection, broken authentication, IDOR, and rate limiting issues. Return your findings in a structured table.`,
    optimizedContent: `Act as a security auditor.

Audit the API endpoint against OWASP Top 10:
- SQLi, broken auth, IDOR, rate-limiting risks

Output format (Markdown table):
| Vulnerability | Severity (Low/Med/High) | Remediation Code |`,
  },

  // --- MARKETING (5) ---
  {
    id: 'mkt-1',
    title: 'Comprehensive Product Strategy (Benchmark)',
    description: 'The canonical TokenWise benchmark prompt: multi-channel marketing plan with value props and weaknesses.',
    category: 'Marketing',
    supportedModels: ['claude', 'chatgpt', 'gemini', 'deepseek'],
    tokenCount: 114,
    optimizedTokens: 52,
    efficiencyScore: 98,
    tags: ['strategy', 'gtm', 'product'],
    content: `You are a highly experienced professional marketing strategist with many years of experience helping businesses develop effective marketing strategies. I would like you to carefully analyze the following product and help me create a comprehensive but concise marketing strategy. Please make sure that your response is well structured, easy to understand, and does not contain unnecessary information. Please provide the target audience, value proposition, three marketing channels, three potential weaknesses, and three recommendations.`,
    optimizedContent: `Act as a marketing strategist.

Analyze the product and provide:
- Target audience
- Value proposition
- 3 marketing channels
- 3 weaknesses
- 3 recommendations

Keep the response concise and structured.`,
  },
  {
    id: 'mkt-2',
    title: 'High-Converting Landing Page Copy',
    description: 'Creates hero, social proof, features, and CTA copy based on problem-agitate-solution framework.',
    category: 'Marketing',
    supportedModels: ['claude', 'chatgpt'],
    tokenCount: 148,
    optimizedTokens: 68,
    efficiencyScore: 94,
    tags: ['copywriting', 'landing-page', 'cro'],
    content: `I would like you to write compelling website copy for our new SaaS platform. Please use the Problem-Agitate-Solution formula. Make sure to include a catchy headline, a subheadline under twenty words, three key value props, and an action-oriented call to action button label.`,
    optimizedContent: `Act as a SaaS copywriter.

Write landing page copy using Problem-Agitate-Solution (PAS):
- Headline: benefit-driven, punchy
- Subheadline: under 20 words
- 3 value propositions (1 sentence each)
- Primary CTA button text`,
  },
  {
    id: 'mkt-3',
    title: 'Cold Outreach Email Sequence',
    description: 'Generates high-response 3-step B2B sales sequence.',
    category: 'Marketing',
    supportedModels: ['claude', 'chatgpt', 'gemini'],
    tokenCount: 170,
    optimizedTokens: 75,
    efficiencyScore: 95,
    tags: ['email', 'sales', 'b2b'],
    content: `Please act as a sales development representative. I want you to write a 3-touch cold email sequence to pitch our software to Chief Technology Officers. Make sure each email is under 125 words, personalized, highlights pain points, and ends with a low-friction call to action. Avoid sounding salesy.`,
    optimizedContent: `Act as a B2B sales strategist.

Write a 3-email cold outreach sequence for CTOs:
- Max 120 words per email
- Step 1: Pain point + proof
- Step 2: Value proposition + metric
- Step 3: Low-friction breakup / check-in
- Soft CTA (no hard calendar asks)`,
  },
  {
    id: 'mkt-4',
    title: 'Viral Social Media Repurposing Engine',
    description: 'Transforms long-form essays into 1 LinkedIn post and 1 Twitter/X thread.',
    category: 'Marketing',
    supportedModels: ['chatgpt', 'gemini'],
    tokenCount: 138,
    optimizedTokens: 62,
    efficiencyScore: 92,
    tags: ['social', 'linkedin', 'twitter'],
    content: `Can you please take this blog post and repurpose it for social media? I need one LinkedIn post that has a strong hook and line breaks, and one five-tweet thread for X with engagement questions. Keep it punchy and remove corporate jargon.`,
    optimizedContent: `Repurpose the text for social media:
1. LinkedIn Post: Strong hook, single-sentence line breaks, 3 key takeaways, engagement question.
2. 5-Tweet Thread: Hook tweet, 3 insight tweets, 1 conclusion + CTA.
Avoid corporate buzzwords.`,
  },
  {
    id: 'mkt-5',
    title: 'Competitor Positioning & Battlecard',
    description: 'Identifies competitor weaknesses and crafts objection-handling battlecards.',
    category: 'Marketing',
    supportedModels: ['claude', 'gemini'],
    tokenCount: 155,
    optimizedTokens: 70,
    efficiencyScore: 94,
    tags: ['competitive-intelligence', 'battlecard'],
    content: `I would like you to analyze our product compared to our main competitor. Create a competitive battlecard for our sales team. Include where we win, where they win, pricing comparison, and how to handle customer objections about price. Format as a table.`,
    optimizedContent: `Create a sales battlecard against the named competitor:
- Where we win (key differentiators)
- Where they win (concession points)
- Objection responses for: Price, Feature gaps, Implementation time

Format as structured markdown bullet points.`,
  },

  // --- RESEARCH (5) ---
  {
    id: 'res-1',
    title: 'Academic Paper Executive Synthesis',
    description: 'Condenses scientific research into methodology, findings, and limitations.',
    category: 'Research',
    supportedModels: ['claude', 'gemini', 'deepseek'],
    tokenCount: 168,
    optimizedTokens: 74,
    efficiencyScore: 95,
    tags: ['synthesis', 'academic', 'papers'],
    content: `You are an academic researcher. I want you to read through the following scientific research paper text and synthesize it. Tell me the research question, what methodology they used, what the statistical findings were, and what the major limitations mentioned by the authors are. Keep it factual and concise.`,
    optimizedContent: `Act as a research scientist.

Synthesize the paper:
- Research hypothesis
- Methodology & sample size
- Key statistical findings (include p-values / effect sizes if present)
- Stated limitations

Format with markdown headings. Factual only.`,
  },
  {
    id: 'res-2',
    title: 'Industry Trend & Market Sizing Analysis',
    description: 'Calculates TAM/SAM/SOM and identifies macro trends.',
    category: 'Research',
    supportedModels: ['claude', 'chatgpt', 'gemini'],
    tokenCount: 145,
    optimizedTokens: 66,
    efficiencyScore: 93,
    tags: ['tam', 'market-research', 'trends'],
    content: `Please analyze the market opportunity for the given industry vertical. I need you to break down the Total Addressable Market (TAM), Serviceable Addressable Market (SAM), and three major macroeconomic tailwinds supporting growth. Cite standard assumptions.`,
    optimizedContent: `Analyze the market opportunity:
- TAM, SAM, and SOM estimations with methodology formulas
- 3 macroeconomic tailwinds
- 2 key regulatory risks

Provide concise calculation assumptions.`,
  },
  {
    id: 'res-3',
    title: 'User Interview Qualitative Synthesis',
    description: 'Clusters user interview transcripts into jobs-to-be-done and pain point themes.',
    category: 'Research',
    supportedModels: ['claude', 'gemini'],
    tokenCount: 150,
    optimizedTokens: 68,
    efficiencyScore: 94,
    tags: ['ux-research', 'jtbd', 'interviews'],
    content: `Please carefully read through the customer interview notes provided below. I want you to group the feedback into key recurring themes, extract three direct quotes that highlight their biggest frustrations, and identify their primary Job To Be Done.`,
    optimizedContent: `Act as a UX researcher.

Synthesize the customer interview notes:
- Primary Job To Be Done (JTBD)
- 3 thematic friction points
- 3 verbatim supporting quotes
- Recommended product priorities`,
  },
  {
    id: 'res-4',
    title: 'Patent Prior-Art Search Query Builder',
    description: 'Generates Boolean search strings and IPC classifications for patent searching.',
    category: 'Research',
    supportedModels: ['claude', 'deepseek'],
    tokenCount: 140,
    optimizedTokens: 60,
    efficiencyScore: 92,
    tags: ['patents', 'legal', 'boolean'],
    content: `I would like you to help me formulate patent prior art search queries for the following technology invention. Please provide Boolean search strings with AND, OR, NOT operators, wildcard symbols, and relevant International Patent Classification (IPC) codes.`,
    optimizedContent: `Construct patent prior-art search queries:
- 3 Boolean strings (using AND, OR, wildcards *)
- Relevant IPC/CPC classification codes
- Alternative synonym keywords matrix`,
  },
  {
    id: 'res-5',
    title: 'Clinical Trial Evidence Matrix',
    description: 'Extracts primary endpoints, adverse events, and efficacy data.',
    category: 'Research',
    supportedModels: ['claude', 'gemini'],
    tokenCount: 156,
    optimizedTokens: 70,
    efficiencyScore: 94,
    tags: ['medical', 'clinical', 'pharma'],
    content: `You are a clinical trials specialist. Please review the following medical trial abstract. Extract the primary endpoint result, secondary endpoints, incidence of adverse events, and conclusion. Provide output in a clear comparative table.`,
    optimizedContent: `Act as a medical researcher.

Extract clinical trial data into a table:
| Metric | Result | Statistical Significance |
- Primary endpoint
- Secondary endpoints
- Adverse event rates
- Stated conclusion`,
  },

  // --- WRITING (5) ---
  {
    id: 'wri-1',
    title: 'Prose Tightener & Fluff Remover',
    description: 'Removes zombie nouns, passive voice, and wordiness while maintaining author tone.',
    category: 'Writing',
    supportedModels: ['claude', 'chatgpt'],
    tokenCount: 135,
    optimizedTokens: 54,
    efficiencyScore: 96,
    tags: ['editing', 'prose', 'style'],
    content: `Please act as a professional copy editor. I want you to edit the following draft paragraph to remove all fluff, passive voice, unnecessary adverbs, and filler words. Keep the author's original voice but make it flow much better and cut the word count by at least 30 percent.`,
    optimizedContent: `Act as a copy editor.

Edit the prose:
- Cut word count by 30%+
- Eliminate passive voice, filler words, and nominalizations
- Preserve the author's authentic tone
- Return only the revised text`,
  },
  {
    id: 'wri-2',
    title: 'Executive Ghostwriter (Opinion Piece)',
    description: 'Drafts thought-leadership op-eds with compelling narrative arc.',
    category: 'Writing',
    supportedModels: ['claude', 'chatgpt'],
    tokenCount: 160,
    optimizedTokens: 72,
    efficiencyScore: 93,
    tags: ['thought-leadership', 'op-ed', 'ghostwriting'],
    content: `I would like you to ghostwrite a 600-word thought leadership article for a CEO. The topic is why AI won't replace engineers but will replace those who don't use AI. Make it provocative, use concrete analogies, and end with a memorable takeaway.`,
    optimizedContent: `Ghostwrite a 600-word executive op-ed:
- Topic: AI-augmented engineering leverage
- Structure: Provocative premise -> 2 industry analogies -> Counter-argument -> Memorable closing takeaway
- Tone: Direct, authoritative, zero corporate cliché`,
  },
  {
    id: 'wri-3',
    title: 'Technical Documentation & OpenAPI Spec',
    description: 'Generates developer docs with curl examples and response status codes.',
    category: 'Writing',
    supportedModels: ['claude', 'chatgpt', 'deepseek'],
    tokenCount: 145,
    optimizedTokens: 65,
    efficiencyScore: 94,
    tags: ['tech-docs', 'api', 'markdown'],
    content: `Please write developer documentation for the following backend endpoint. Include the HTTP method, URL path, required headers, query parameters, request body schema in JSON, example curl command, and 200/400/500 response examples.`,
    optimizedContent: `Write API reference documentation:
- Endpoint method & path
- Auth headers & query parameters table
- Request body JSON schema
- Production curl snippet
- 200 OK & 400 Error response payloads`,
  },
  {
    id: 'wri-4',
    title: 'Newsletter Issue Creator',
    description: 'Structures a 5-minute weekly curated email newsletter.',
    category: 'Writing',
    supportedModels: ['claude', 'chatgpt'],
    tokenCount: 142,
    optimizedTokens: 62,
    efficiencyScore: 92,
    tags: ['newsletter', 'curation', 'email'],
    content: `Help me write an issue of my weekly tech newsletter. I want an opening personal hook, three curated stories with a one-sentence summary and my take, one tool of the week, and a thought-provoking closing question for readers.`,
    optimizedContent: `Draft a 5-minute tech newsletter issue:
- Hook (under 50 words)
- 3 stories (1-line summary + 2-sentence perspective each)
- Tool of the week
- 1 closing reader question`,
  },
  {
    id: 'wri-5',
    title: 'Press Release (AP Style)',
    description: 'Formats new product launches according to Associated Press guidelines.',
    category: 'Writing',
    supportedModels: ['claude', 'chatgpt'],
    tokenCount: 150,
    optimizedTokens: 68,
    efficiencyScore: 93,
    tags: ['pr', 'ap-style', 'launch'],
    content: `Write a formal press release announcing our Series A funding round. Follow standard AP Style guidelines, include dateline, compelling quote from the founder, quote from the lead venture capitalist, and boilerplate company about section.`,
    optimizedContent: `Write a funding announcement press release (AP Style):
- Headline & Subheadline
- Dateline (City, State — Date)
- Lead paragraph with amount & lead investor
- Founder quote & VC quote
- Boilerplate "About" section`,
  },

  // --- BUSINESS (5) ---
  {
    id: 'biz-1',
    title: 'SaaS Unit Economics & LTV/CAC Breakdown',
    description: 'Calculates payback periods, CAC, LTV, and churn sensitivity.',
    category: 'Business',
    supportedModels: ['claude', 'chatgpt', 'deepseek'],
    tokenCount: 158,
    optimizedTokens: 70,
    efficiencyScore: 95,
    tags: ['finance', 'unit-economics', 'saas'],
    content: `Please act as a CFO. I want you to calculate the unit economics for our SaaS business given the numbers I provide. Calculate Customer Acquisition Cost (CAC), Lifetime Value (LTV), LTV to CAC ratio, and CAC payback period in months. Explain what the numbers indicate about capital efficiency.`,
    optimizedContent: `Act as a SaaS CFO.

Given financial inputs, calculate and display in a table:
- CAC & Blended CAC
- LTV (formula: ARPU * Gross Margin / Churn)
- LTV:CAC Ratio & Payback Period (Months)
- 3-bullet assessment of capital efficiency`,
  },
  {
    id: 'biz-2',
    title: 'Board Meeting Executive Summary',
    description: 'Summarizes quarterly financials, OKR performance, and strategic blockers.',
    category: 'Business',
    supportedModels: ['claude', 'chatgpt'],
    tokenCount: 145,
    optimizedTokens: 65,
    efficiencyScore: 94,
    tags: ['board-deck', 'executive', 'governance'],
    content: `I would like you to write a one-page board update memo for our quarterly board of directors meeting. Break down our revenue vs plan, top 3 OKR achievements, top 2 red flags or blockers, and key decisions required from the board today.`,
    optimizedContent: `Write a 1-page Board of Directors memo:
1. Executive Snapshot (ARR, Runway, Cash burn)
2. Highlights (Top 3 OKR milestones)
3. Lowlights (Top 2 blockers / misses)
4. Required Board Decisions (Clear voting items)`,
  },
  {
    id: 'biz-3',
    title: 'Pricing Tier & Packaging Restructure',
    description: 'Designs Good-Better-Best tier limits, value metrics, and feature gates.',
    category: 'Business',
    supportedModels: ['claude', 'chatgpt', 'gemini'],
    tokenCount: 152,
    optimizedTokens: 68,
    efficiencyScore: 93,
    tags: ['pricing', 'packaging', 'monetization'],
    content: `Please help me restructure our B2B SaaS pricing. I want a 3-tier Good/Better/Best model with Free/Starter, Pro, and Enterprise tiers. Define the value metric, which features belong in each tier, and recommended price points based on market norms.`,
    optimizedContent: `Design a 3-tier B2B pricing model (Starter, Pro, Enterprise):
- Primary value metric (e.g. seats, tokens, API calls)
- Feature gate matrix table
- Expansion revenue levers (add-ons)
- Recommended pricing anchors`,
  },
  {
    id: 'biz-4',
    title: 'Vendor Contract Risk Analysis',
    description: 'Identifies unfavorable indemnification, auto-renewal, and SLA clauses.',
    category: 'Business',
    supportedModels: ['claude', 'deepseek'],
    tokenCount: 160,
    optimizedTokens: 72,
    efficiencyScore: 94,
    tags: ['legal', 'contracts', 'procurement'],
    content: `You are a corporate legal counsel. Please review the following Master Services Agreement text. Identify any unfavorable terms regarding liability caps, indemnification, automatic renewal clauses, and data privacy warranties. Highlight risks clearly.`,
    optimizedContent: `Act as commercial legal counsel.

Review the MSA text for commercial risks:
- Liability caps & carve-outs
- Auto-renewal & termination notice windows
- Indemnification obligations
- Data ownership & privacy commitments

List actionable redline suggestions.`,
  },
  {
    id: 'biz-5',
    title: 'Hiring Scorecard & Behavioral Interview Kit',
    description: 'Builds role competencies, rubric questions, and red flags for candidates.',
    category: 'Business',
    supportedModels: ['claude', 'chatgpt'],
    tokenCount: 140,
    optimizedTokens: 64,
    efficiencyScore: 92,
    tags: ['recruiting', 'interviewing', 'hr'],
    content: `Please create an interview scorecard for a Senior Product Manager role. List the four core competencies we should evaluate, two behavioral STAR interview questions for each competency, and what green and red flags to watch for in candidate answers.`,
    optimizedContent: `Create an interview scorecard for Senior PM:
- 4 core competencies
- 2 STAR behavioral questions per competency
- Clear rubric: What "Strong Yes" vs "No" answers look like
- Specific red-flag behaviors`,
  },
];

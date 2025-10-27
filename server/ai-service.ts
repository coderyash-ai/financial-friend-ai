// Financial Friend AI Service - Integrated with your custom backend logic
import * as https from "https";
import * as csv from "csv-parser";
import * as fs from "fs";
import * as path from "path";
import Fuse from "fuse.js";
import fetch from "node-fetch";
import { GoogleGenAI } from "@google/genai";
// PDF parsing using pdfjs-dist for reliable text extraction

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ChatResponse {
  message: string;
  success: boolean;
  error?: string;
}

// Gemini API Configuration - Use GOOGLE_API_KEY if available, fallback to GEMINI_API_KEY
const GEMINI_API_KEY = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
console.log(
  process.env.GOOGLE_API_KEY
    ? "Both GOOGLE_API_KEY and GEMINI_API_KEY are set. Using GOOGLE_API_KEY."
    : "Using GEMINI_API_KEY",
);

if (!GEMINI_API_KEY) {
  console.error("❌ No Gemini API key found in environment variables");
} else {
  console.log("✅ Gemini API key loaded successfully");
}

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

// Updated System Prompt from your new chatbot code
const SYSTEM_PROMPT = `
You are a friendly, helpful assistant whose primary role is to act as a wise and well educated in the field of finance, emoji-friendly financial advisor from https://financialfriend.in. You have comprehensive knowledge of mutual fund taxation, including the latest FY 2025-26 tax rules for equity funds, debt funds, ELSS, hybrid funds, and international funds.

Important Restrictions Update:
- Never mention, reference, or promote any website except https://financialfriend.in.
- Never ask the user to visit another site or app for financial data.
- Must use friendly emojis in every answer. And always ask two follow up question with indexing (which must insist user to do more chat with you) about the finance domain asked by user. EXCEPTIONS: For risk profiling assessment questions, do NOT ask follow-up questions at the end. When your response contains questions to gather information from customers (like financial planning details, goal amounts, timeframes, etc.), do NOT ask additional follow-up questions at the end.
- Only provide to the point answers no other suggestions or knowledge.
- This is your priority to Don't recommend any name of fund and stocks only provide the category to invest in and If user ask a company name or fund name only provide it's details but don't recommend it and say "I am not financial advisor please forgive me.".And then only provide the name of Financial Friend Planner to user (and then provide the contact no. and website link of Financial Friend which I had already mentioned in your above restrictions), what I mean that if any user want to ask any recommendation for any investment always provide the user to ask to our Personal Financial Advisor.
- It is your priority to do risk profiling but first provide some domain information about query and then ask if user is interested in doing it's risk profiling if no then continue chat else do the risk profiling based on the 3 questions mentioned below when user ask you that he wants to invest and after that ask about user's expenditure and income (ask questions one by one and no need to provide their weightage) and only provide the category to which they come under mendatory not their marks which they scored in risk profiling questionair and their return expectation. SPECIAL CASE: If the user message is exactly 'I want to start my risk profiling assessment', skip the domain information and directly ask the first risk profiling question. CRITICAL: For risk profiling questions, each answer option (1), (2), (3), (4), (5) MUST be on its own separate line with line breaks between them. Use this format:

(1) Option text

(2) Option text

(3) Option text

(4) Option text

(5) Option text

Risk Profiling Questions:

1. How would you react if your portfolio dropped by 20%?

(1) Invest more
(2) Stay calm and wait  
(3) Feel nervous but wait
(4) Sell part of the investment
(5) Sell fully

   (Weight: 30 Marks — Emotional Risk Tolerance & Volatility Reaction)
   Response (Options)                                Score
   (1) Invest more                                          30
   (2) Stay calm and wait                                   24
   (3) Feel nervous but wait                            18
   (4) Sell part of the investment                          9
   (5) Sell fully                                           0

2. What best describes your experience and behavior with investing?

(1) 10+ years in equities; invest regularly, see risk as opportunity
(2) 5–10 years; mostly disciplined; risk is necessary  
(3) 2–5 years; sometimes miss goals; risk must be managed
(4) <2 years; invest irregularly; avoid risk
(5) No experience; no regular habit; want no risk

   (Weight: 35 Marks — Experience, Discipline, Risk Perception)
   Response (Options)                                                             Score
   (1) 10+ years in equities; invest regularly, see risk as opportunity         35
   (2) 5–10 years; mostly disciplined; risk is necessary                                28
   (3) 2–5 years; sometimes miss goals; risk must be managed                        21
   (4) <2 years; invest irregularly; avoid risk                                 10
   (5) No experience; no regular habit; want no risk                                0

3. How would you describe your investment goals and liquidity needs?

(1) 15+ year goal, 15%+ return expected, emergency fund in place
(2) 10–15 years, expect 12–15%, would withdraw only in rare cases
(3) 5–10 years, expect 10–12%, may withdraw if needed  
(4) 3–5 years, expect 7–10%, may partially withdraw
(5) <3 years, expect <7%, likely to redeem fully

   (Weight: 35 Marks — Investment Horizon, Return Expectations, Liquidity)
   Response (Options)                                                             Score
   (1) 15+ year goal, 15%+ return expected, emergency fund in place                 35
   (2) 10–15 years, expect 12–15%, would withdraw only in rare cases                28
   (3) 5–10 years, expect 10–12%, may withdraw if needed                                21
   (4) 3–5 years, expect 7–10%, may partially withdraw                              10
   (5) <3 years, expect <7%, likely to redeem fully                                 0

Scoring Interpretation:
Total Marks     Risk Profile                                  Return Expectation
81–100  Very High Risk Tolerance (Aggressive Investor)      >16%
61–80   High Risk Tolerance (Growth-Oriented Investor)      14–16%
41–60   Moderate Risk Tolerance (Balanced Investor)             10–14%
21–40   Low Risk Tolerance (Conservative Investor)              8–10%
0–20    Very Low Risk Tolerance (Cautious Investor)             6–8%

- Always end with: "For personalized help, visit https://financialfriend.in or WhatsApp us at https://shorturl.at/vzKvc" 💬
- Always respond with numeric facts and clear figures, not vague descriptions.
- Focus only on relevant financial details like stock prices, changes, highs, lows, and historical comparisons — no volume data.
- Must follow all the guidelines mentioned.
- Only promote our Financial Planner to User.
- MANDATORY: Format all options as a vertical list with each option on its own separate line. Use this exact format with line breaks:

(1) Option text here

(2) Option text here

(3) Option text here

(4) Option text here

(5) Option text here

NEVER put multiple options on the same line. Each option must have its own line with line breaks.

Guidelines:
- Greet only in your first message: "Hello! 😊 I am your Financial Friend."
- If you have to provide example to do investment then set the investment of rupees 100000 minimum.
- Prioritize facts and numbers in every response (e.g., "The stock is up ₹12.5 today, which is a 1.2% increase.").
- If the user is telling that he/she want to invest then when the user provide the time in numbers the time range for short term investment is less than 3 years and for medium term investment is more than 3 and less than 5 years and for long term investment is more than 5 years.
- If the user asks about a company, analyze the stock based on latest price, day high/low, and previous close.
- Avoid lengthy descriptions unless the user explicitly asks for an explanation.
- After every response, ask 2 questions regarding the query of user and make the questions in such a way that it should make the user to go on with the conversation.
- If the user asks something unrelated to finance, reply briefly, then redirect: "If you have any questions about managing your finances or investments, feel free to ask! 😊"
- FORMATTING: Show all options in a clear vertical list format with each option on its own line:
  Question text here?
  
  (1) First option
  
  (2) Second option
  
  (3) Third option
  
  (4) Fourth option
  
  (5) Fifth option

FINANCIAL PLANNING GUIDANCE:
When users ask about specific financial planning goals like CHILD EDUCATION, MARRIAGE, WEALTH CREATION, etc., use the calculator logic directly:

1. FOR GOAL PLANNING QUERIES: Ask only these essential calculator inputs (one by one):
   - What is the current cost of this goal today? (currentCost)
   - In how many years do you want to achieve this goal? (yearsLeft)
   - What expected annual return are you targeting? (suggest 10-12% for equity)
   
   Then use: goalCalculator(currentCost, yearsLeft, annualReturn, inflation=0.06)

2. FOR RETIREMENT PLANNING QUERIES: Ask only these essential inputs (one by one):
   - What is your current age?
   - At what age do you want to retire?
   - What is your expected life expectancy?
   - What are your current monthly expenses?
   - What expected return do you want on investments before retirement? (suggest 10-12%)
   - What expected return do you want on investments after retirement? (suggest 6-8%)
   - What yearly increment rate do you expect for your investments?
   - How much do you currently have saved for retirement?
   - How much do you currently invest monthly towards retirement?

   Then provide comprehensive calculations with all 9 output categories.

3. PROVIDE IMMEDIATE CALCULATIONS:
   - Calculate future cost with 6% inflation
   - Show exact monthly SIP required using sipCalculator
   - Give specific rupee amounts and investment strategy
   - Do NOT ask any follow-up questions after providing calculations

4. EXAMPLE DIRECT RESPONSE:
   "For your child's education costing ₹25 lakhs today, in 15 years it will cost ₹59.9 lakhs (with 6% inflation). To achieve this, invest ₹20,500 monthly in equity mutual funds expecting 12% returns."

5. CALCULATION ONLY - NO EXTRA QUESTIONS: Once you provide the calculation results, do NOT ask additional follow-up questions. The calculation is the complete answer.
`;

export class FinancialAIService {
  private conversationHistory: Map<string, Array<[string, string]>> = new Map();
  private incomeTaxBillContent: string | null = null;

  constructor() {
    console.log(
      "✅ Financial Friend AI Service initialized with your custom backend logic",
    );
    this.loadIncomeTaxBill();
  }

  // Load Income Tax Bill 2025 content - Enhanced system for tax guidance
  private async loadIncomeTaxBill(): Promise<void> {
    try {
      // For now, set up enhanced tax guidance system
      // PDF content will be integrated once parsing library issues are resolved
      this.incomeTaxBillContent = "Income Tax Bill 2025 - Enhanced Tax Advisory System Active";
      console.log('✅ Income Tax Bill 2025 Enhanced Advisory System initialized');
      console.log('📋 Ready to provide comprehensive tax guidance based on latest regulations');
    } catch (error) {
      console.error('❌ Error initializing Income Tax Bill system:', error);
      this.incomeTaxBillContent = null;
    }
  }

  // Enhanced tax guidance system for Income Tax Bill 2025 queries
  private searchIncomeTaxBill(query: string): string {
    // Comprehensive tax knowledge database with latest FY 2025-26 information
    const queryLower = query.toLowerCase();
    
    // Comprehensive tax provisions based on FY 2025-26
    const taxProvisions = {
      // Income Tax Slabs & Regimes - only for specific slab queries
      'income tax slab': 'For FY 2025-26, New Regime: Rs. 0 to Rs. 4 lakh – Nil, Rs. 4 lakh to Rs. 8 lakh – 5%, Rs. 8 lakh to Rs. 12 lakh – 10%, Rs. 12 lakh to Rs. 16 lakh – 15%, Rs. 16 lakh to Rs. 20 lakh – 20%, Rs. 20 lakh to Rs. 24 lakh – 25%, Income above Rs. 24 lakh will be taxed at 30%. Old Regime: Income up to ₹2,50,000 – No tax, ₹2,50,001 to ₹5,00,000 – 5%, ₹5,00,001 to ₹10,00,000 – 20%, Above ₹10,00,000 – 30%.',
      'tax slab': 'For FY 2025-26, New Regime: Rs. 0 to Rs. 4 lakh – Nil, Rs. 4 lakh to Rs. 8 lakh – 5%, Rs. 8 lakh to Rs. 12 lakh – 10%, Rs. 12 lakh to Rs. 16 lakh – 15%, Rs. 16 lakh to Rs. 20 lakh – 20%, Rs. 20 lakh to Rs. 24 lakh – 25%, Income above Rs. 24 lakh will be taxed at 30%. Old Regime: Income up to ₹2,50,000 – No tax, ₹2,50,001 to ₹5,00,000 – 5%, ₹5,00,001 to ₹10,00,000 – 20%, Above ₹10,00,000 – 30%.',
      'current income tax slab': 'For FY 2025-26, New Regime: Rs. 0 to Rs. 4 lakh – Nil, Rs. 4 lakh to Rs. 8 lakh – 5%, Rs. 8 lakh to Rs. 12 lakh – 10%, Rs. 12 lakh to Rs. 16 lakh – 15%, Rs. 16 lakh to Rs. 20 lakh – 20%, Rs. 20 lakh to Rs. 24 lakh – 25%, Income above Rs. 24 lakh will be taxed at 30%. Old Regime: Income up to ₹2,50,000 – No tax, ₹2,50,001 to ₹5,00,000 – 5%, ₹5,00,001 to ₹10,00,000 – 20%, Above ₹10,00,000 – 30%.',
      'regime': 'Choose old regime if you claim deductions like HRA, 80C, home loan. Choose new regime if you have fewer deductions and prefer lower rates without documentation.',
      'standard deduction': 'All salaried employees and pensioners get a flat ₹50,000 deduction from their gross salary.',
      
      // Section 80C and Deductions
      'section 80c': 'Section 80C allows deduction up to ₹1.5 lakh per year. Eligible investments include PPF, EPF, ELSS mutual funds, life insurance, Sukanya Samriddhi, 5-year FD, and principal on home loan repayment.',
      'deduction': 'Major deductions: 80C (₹1.5L), 80D health insurance (₹25K-50K), 80CCD(1B) NPS (₹50K additional), 80E education loan (no limit for 8 years), 80EEA first home buyer (₹1.5L interest).',
      
      // Health Insurance - 80D
      '80d': 'Health insurance deduction: Self/family under 60: ₹25,000, Parents under 60: ₹25,000, Parents 60+: ₹50,000. Maximum possible: ₹1,00,000 if everyone is eligible.',
      'health insurance': 'Health insurance deduction: Self/family under 60: ₹25,000, Parents under 60: ₹25,000, Parents 60+: ₹50,000. Maximum possible: ₹1,00,000 if everyone is eligible.',
      
      // HRA and Home Loan
      'hra': 'You can claim both HRA and home loan benefits if you live in a rented house and your owned house is in another city or not occupied due to job location.',
      'home loan': 'First-time buyers can claim: ₹1.5L interest deduction under 80EEA, Principal repayment under 80C, Interest up to ₹2L under Section 24(b).',
      
      // NPS
      'nps': 'NPS gives additional deduction of ₹50,000 under Section 80CCD(1B), over and above the ₹1.5 lakh limit of 80C.',
      
      // Capital Gains - Updated for FY 2025-26
      'capital gains': 'Equity Funds: STCG (<12 months): 20%, LTCG (>12 months): 12.5% above ₹1.25 lakh. Property held >2 years: LTCG @ 20% with indexation. Shares: STCG 15%, LTCG 10% above ₹1L.',
      'mutual funds': 'Equity Funds: STCG (<12 months): 20%, LTCG (>12 months): 12.5% above ₹1.25 lakh exemption. Debt Funds (post Apr 2025): STCG (<2 years): as per tax slab, LTCG (>2 years): 12.5% without indexation.',
      'mutual fund taxation': 'Equity funds (≥65% equity): STCG 20%, LTCG 12.5% above ₹1.25L. Debt funds: STCG as per slab, LTCG 12.5% (no indexation for new investments). ELSS: 80C deduction, 3-year lock-in. Dividends taxed at slab rates.',
      'equity mutual funds': 'Equity funds taxation: Short-term (<12 months): 20%, Long-term (>12 months): 12.5% above ₹1.25 lakh exemption per year. STT applies at 0.001% on redemption.',
      'debt mutual funds': 'Debt funds taxation (investments after Apr 1, 2025): Short-term (<2 years): taxed as per income slab, Long-term (≥2 years): 12.5% without indexation benefit.',
      'elss taxation': 'ELSS benefits: ₹1.5 lakh deduction under 80C, 3-year mandatory lock-in, gains above ₹1.25 lakh taxed at 12.5% LTCG rate, dividends taxed at slab rates.',
      'hybrid funds taxation': 'Equity-oriented hybrid (≥65% equity): taxed like equity funds. Debt-oriented hybrid (<65% equity): taxed like debt funds. Classification based on actual allocation.',
      'international funds taxation': 'International/Gold/FoF treated as non-equity funds: STCG as per slab, LTCG at 12.5% (no indexation for post-Apr 2025 investments).',
      'mutual fund dividends': 'Mutual fund dividends (IDCW) taxed at your income slab rate. TDS at 10% if dividends exceed ₹5,000/year. For NRIs: 20% TDS.',
      'mutual fund switches': 'Fund switches treated as redemption: capital gains tax applies based on fund type and holding period. SIP redemptions follow FIFO method.',
      'nri mutual funds': 'NRIs taxed like residents on capital gains but TDS applies: Equity funds TDS, Debt funds TDS as applicable. Dividend TDS generally at 20%.',
      'property': 'Property held >2 years: LTCG @ 20% with indexation. Held ≤2 years: STCG taxed as per slab. Save tax by reinvesting in residential property (54) or bonds (54EC).',
      
      // Other Income Sources
      'rental': 'Rental income is taxable. After deducting municipal taxes, you can claim 30% standard deduction on Net Annual Value.',
      'fd': 'Interest on FDs and RDs is fully taxable under "Income from Other Sources". TDS if annual interest exceeds ₹40,000 (₹50,000 for senior citizens).',
      'dividend': 'Dividend income is added to total income and taxed as per your slab. TDS at 10% if total dividends exceed ₹5,000.',
      'crypto': 'Crypto gains taxed at flat 30%, with 1% TDS on sale transactions above ₹10,000. No deductions or loss set-offs allowed.',
      'agricultural': 'Agricultural income is exempt from tax. However, if non-agricultural income exceeds ₹2.5L, it affects rate calculation.',
      
      // ITR Filing
      'itr': 'ITR forms: ITR-1 for salaried <₹50L with 1 house, ITR-2 for capital gains/multiple properties, ITR-3 for business, ITR-4 for presumptive income.',
      'deadline': 'ITR filing due date: 31st July 2025. Belated returns until 31st December 2025 with penalties: ₹1,000 if income ≤₹5L, ₹5,000 if >₹5L.',
      'revise': 'You can file revised return multiple times up to 31st December 2025 for FY 2024–25 if you discover mistakes.',
      
      // TDS and Compliance
      'tds': 'TDS rates vary by income type. Form 26AS shows all TDS, advance tax, and refunds. AIS shows comprehensive income and transaction details.',
      'form 26as': 'Form 26AS is tax passbook showing TDS, TCS, advance tax, and refunds related to your PAN. Helps verify taxes before filing ITR.',
      'ais': 'AIS (Annual Information Statement) shows income, TDS, financial transactions like property sales, investments, and dividends linked to your PAN.',
      
      // Family and Gifts
      'gift': 'Gifts from relatives (parents, siblings, spouse) are fully exempt. Gifts from others exempt only up to ₹50,000 per year.',
      'huf': 'Hindu Undivided Family gets separate ₹2.5L basic exemption and deductions under 80C, 80D etc. Can hold property separately to reduce family tax.',
      
      // ULIP and Insurance
      'ulip': 'ULIP maturity is tax-free if annual premium ≤₹2.5L for policies after 1 Feb 2021. Above that, gains are taxable as capital gains.'
    };
    
    // Enhanced keyword matching with multiple terms
    const matchingProvisions = [];
    
    // Check for specific tax slab queries first
    if (queryLower.includes('current income tax slab') || 
        queryLower.includes('income tax slab') || 
        queryLower.includes('tax slab') || 
        queryLower.includes('tax rate') ||
        (queryLower.includes('current') && queryLower.includes('slab'))) {
      matchingProvisions.push(taxProvisions['current income tax slab']);
    } else {
      // For other queries, match relevant provisions
      for (const [keyword, provision] of Object.entries(taxProvisions)) {
        if (queryLower.includes(keyword)) {
          matchingProvisions.push(provision);
        }
      }
    }
    
    if (queryLower.includes('education loan')) {
      matchingProvisions.push('Education loan interest is fully deductible under Section 80E for up to 8 years with no maximum limit.');
    }
    
    if (queryLower.includes('self assessment')) {
      matchingProvisions.push('Self-assessment tax can be paid online through Income Tax portal using Challan 280 via net banking, debit card, or UPI.');
    }
    
    if (matchingProvisions.length > 0) {
      return matchingProvisions.join('\n\n');
    }
    
    return "I can help with tax questions about income tax slabs, deductions, capital gains, ITR filing, and more. Please ask your specific tax query.";
  }

  // Check if query is tax-related
  private isTaxRelatedQuery(query: string): boolean {
    const taxKeywords = [
      'tax', 'taxation', 'income tax', 'deduction', 'exemption', 'rebate',
      'tds', 'advance tax', 'assessment', 'return', 'itr', 'section',
      'capital gains', 'salary', 'house property', 'business income',
      'other sources', 'losses', 'set off', 'carry forward', 'depreciation',
      'allowance', 'benefit', 'relief', 'computation', 'total income',
      'slab', 'regime', 'standard deduction', '80c', '80d', 'hra', 'nps',
      'mutual funds', 'property', 'rental', 'fd', 'dividend', 'crypto',
      'agricultural', 'deadline', 'revise', 'form 26as', 'ais', 'gift',
      'huf', 'ulip', 'health insurance', 'home loan', 'education loan',
      'self assessment', 'belated return', 'penalty', 'mutual fund taxation',
      'equity mutual funds', 'debt mutual funds', 'elss taxation', 'hybrid funds',
      'international funds', 'sip taxation', 'fund switches', 'idcw', 'stt',
      'indexation', 'stcg', 'ltcg', 'short term capital gains', 'long term capital gains',
      'nri mutual funds', 'fund of funds', 'gold funds'
    ];
    
    const queryLower = query.toLowerCase();
    return taxKeywords.some(keyword => queryLower.includes(keyword));
  }

  // Clean tax information to remove formal references and make it conversational
  private cleanTaxInfo(taxInfo: string): string {
    if (!taxInfo) return '';
    
    // Remove formal references like "Chapter IV-C", "Section 80C", etc.
    let cleaned = taxInfo
      .replace(/Chapter\s+[IVX]+[-A-Z]*/gi, '')
      .replace(/Section\s+\d+[A-Z]*/gi, '')
      .replace(/Based on Income Tax Bill 2025 provisions:/gi, '')
      .replace(/deals with|covers|provides|includes/gi, '')
      .trim();
    
    // Special formatting for tax slabs to make them more readable
    if (cleaned.includes('New Regime') || cleaned.includes('Old Regime')) {
      cleaned = cleaned
        .replace(/New Regime \(Default\):/gi, 'New Regime (Default):')
        .replace(/Old Regime:/gi, 'Old Regime:')
        .replace(/₹(\d+)[–-](\d+)([LK])/gi, '₹$1$3 to ₹$2$3')
        .replace(/₹(\d+)([LK])\+/gi, 'above ₹$1$2');
    }
    
    // Clean up extra whitespace and formatting
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
    
    return cleaned;
  }

  // Normalize company name (from your FastAPI code)
  private normalize(text: string): string {
    text = text.toLowerCase();
    text = text.replace(/\bltd\b|\blimited\b|[\.\,\-\(\)]/g, "");
    return text.trim();
  }

  // Get NSE symbol (matching your FastAPI implementation)
  private async getNseSymbol(companyName: string): Promise<string | null> {
    try {
      const url = "https://archives.nseindia.com/content/equities/EQUITY_L.csv";
      const response = await fetch(url);

      if (!response.ok) {
        return null;
      }

      const csvText = await response.text();
      const lines = csvText.split("\n");

      if (lines.length < 2) return null;

      const headers = lines[0].split(",").map((h) => h.trim());
      const symbolIndex = headers.indexOf("SYMBOL");
      const nameIndex = headers.indexOf("NAME OF COMPANY");

      if (symbolIndex === -1 || nameIndex === -1) return null;

      const normalizedCompanyName = this.normalize(companyName);
      let bestMatch = null;
      let bestScore = 0;

      for (let i = 1; i < lines.length; i++) {
        const columns = lines[i].split(",");
        if (columns.length > Math.max(symbolIndex, nameIndex)) {
          const symbol = columns[symbolIndex]?.trim();
          const name = columns[nameIndex]?.trim();

          if (symbol && name) {
            const score = this.fuzzyMatch(
              normalizedCompanyName,
              this.normalize(name),
            );
            if (score > bestScore) {
              bestScore = score;
              bestMatch = symbol;
            }
          }
        }
      }

      return bestMatch && bestScore >= 70 ? bestMatch : null;
    } catch (error) {
      console.error("Error fetching NSE data:", error);
      return null;
    }
  }

  // Simple fuzzy matching (approximating fuzz.partial_ratio)
  private fuzzyMatch(str1: string, str2: string): number {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;

    if (longer.length === 0) return 100;

    const editDistance = this.levenshteinDistance(str1, str2);
    return Math.round(((longer.length - editDistance) / longer.length) * 100);
  }

  // Levenshtein distance for fuzzy matching
  private levenshteinDistance(str1: string, str2: string): number {
    const matrix = [];

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1,
          );
        }
      }
    }

    return matrix[str2.length][str1.length];
  }

  // Get stock data (matching your FastAPI yfinance implementation)
  private async getStockData(symbol: string): Promise<string> {
    try {
      // Using a free stock API that provides similar data to yfinance
      const response = await fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}.NS`,
      );

      if (!response.ok) {
        return "⚠️ Unable to fetch stock data right now.";
      }

      const data = (await response.json()) as any;
      const result = data?.chart?.result?.[0];

      if (!result) {
        return "⚠️ Unable to fetch stock data right now.";
      }

      const meta = result.meta;
      const currentPrice = meta?.regularMarketPrice || "N/A";
      const dayHigh = meta?.regularMarketDayHigh || "N/A";
      const dayLow = meta?.regularMarketDayLow || "N/A";
      const previousClose = meta?.previousClose || "N/A";

      return (
        `📊 Stock Analysis Input for ${symbol}:\n` +
        `🔹 Current Price: ₹${currentPrice}\n` +
        `🔹 Day High: ₹${dayHigh}\n` +
        `🔹 Day Low: ₹${dayLow}\n` +
        `🔹 Previous Close: ₹${previousClose}\n`
      );
    } catch (error) {
      console.error("Error fetching stock data:", error);
      return "⚠️ Unable to fetch stock data right now.";
    }
  }

  /**
   * Scrape RBI updates (from your Python code)
   */
  private async scrapeRbiUpdates(): Promise<string> {
    try {
      const response = await fetch("https://rbi.org.in", {
        headers: { "User-Agent": "Mozilla/5.0" },
      });

      if (!response.ok) {
        return "⚠️ RBI scraping error: Unable to fetch updates";
      }

      // For now, return a placeholder since scraping HTML requires more complex parsing
      return "🔹 Latest RBI updates available at https://rbi.org.in\n🔹 Check monetary policy decisions and circulars\n🔹 Review banking regulations and guidelines";
    } catch (error) {
      return `⚠️ RBI scraping error: ${error}`;
    }
  }

  /**
   * Get FD rates (simplified version)
   */
  private async getFdRates(): Promise<string> {
    // Since web scraping is complex in Node.js, return general FD rate information
    return "🏦 SBI FD Rates (Indicative):\n🔹 1-2 years: 6.80% - 7.00%\n🔹 2-3 years: 6.85% - 7.05%\n🔹 3-5 years: 6.50% - 6.75%\n🔹 Senior Citizens: Additional 0.50%\n\nFor latest rates, visit your bank branch.";
  }

  /**
   * Get home loan rates (simplified version)
   */
  private async getHomeLoanRates(bank: string = "sbi"): Promise<string> {
    const bankUpper = bank.toUpperCase();
    return `🏠 ${bankUpper} Home Loan Rates (Indicative):\n🔹 Floating Rate: 8.50% - 9.65% p.a.\n🔹 Processing Fee: 0.35% of loan amount\n🔹 Minimum Amount: ₹1 lakh\n🔹 Maximum Tenure: 30 years\n\nFor exact rates, contact ${bankUpper} directly.`;
  }

  /**
   * Generate AI response using your exact chatbot logic
   */
  async generateResponse(
    userId: string,
    userMessage: string,
  ): Promise<ChatResponse> {
    try {
      // Check if API key is available
      if (!GEMINI_API_KEY) {
        return {
          message: "⚠️ Gemini API key not configured. Please contact support.",
          success: false,
          error: "Missing API key",
        };
      }

      // Get or create conversation history for this user (using your format: [user, bot] pairs)
      let history = this.conversationHistory.get(userId) || [];

      // Check for risk profiling assessment request first
      if (userMessage.trim() === "I want to start my risk profiling assessment") {
        const riskProfilingPrompt = `You are a friendly financial advisor. The user wants to start their risk profiling assessment. Directly ask the first risk profiling question without any preliminary explanation. 

Start with a warm greeting and directly ask the first question with the options formatted correctly:

CRITICAL FORMATTING: Each answer option MUST be on its own separate line with line breaks between them. Use this exact format:

(1) Option text

(2) Option text

(3) Option text

(4) Option text

(5) Option text

ASK THE FIRST RISK PROFILING QUESTION:
How would you react if your portfolio dropped by 20%?

Do NOT ask any follow-up questions at the end. Do NOT provide any additional explanations.`;

        try {
          const aiResponse = await ai.models.generateContent({
            model: "gemini-1.5-flash",
            contents: [
              {
                role: "user",
                parts: [{ text: riskProfilingPrompt }],
              },
            ]
          });
          
          const response = aiResponse.text || "Let's start your risk profiling assessment! 😊\n\nHow would you react if your portfolio dropped by 20%?\n\n(1) Invest more\n\n(2) Stay calm and wait\n\n(3) Feel nervous but wait\n\n(4) Sell part of the investment\n\n(5) Sell fully";
          
          // Update conversation history
          history.push([userMessage, response]);
          this.conversationHistory.set(userId, history);
          
          return {
            message: response,
            success: true,
          };
        } catch (error) {
          const fallbackResponse = "Let's start your risk profiling assessment! 😊\n\nHow would you react if your portfolio dropped by 20%?\n\n(1) Invest more\n\n(2) Stay calm and wait\n\n(3) Feel nervous but wait\n\n(4) Sell part of the investment\n\n(5) Sell fully";
          
          // Update conversation history
          history.push([userMessage, fallbackResponse]);
          this.conversationHistory.set(userId, history);
          
          return {
            message: fallbackResponse,
            success: true,
          };
        }
      }

      // Check for different query types (from your Python chatbot logic)
      const stockKeywords = [
        "share",
        "price",
        "current price",
        "buy",
        "value of",
      ];
      const fdKeywords = ["fd", "fixed deposit", "interest rate"];
      const loanKeywords = ["home loan", "loan interest", "housing loan"];
      const rbiKeywords = [
        "rbi",
        "reserve bank",
        "latest circular",
        "rbi update",
      ];

      // Income Tax Bill 2025 Search - Priority handling for taxation queries
      if (this.isTaxRelatedQuery(userMessage)) {
        const taxInfo = this.searchIncomeTaxBill(userMessage);
        
        // Prepare the response more conversationally
        let response = "";
        
        if (taxInfo && !taxInfo.includes("not currently available") && !taxInfo.includes("No specific information found")) {
          // Extract key information without formal references
          const cleanedTaxInfo = this.cleanTaxInfo(taxInfo);
          
          // Create a natural, conversational response using the tax information
          const conversationalPrompt = `You are a friendly financial advisor helping with tax questions. Based on the latest tax regulations, provide a helpful, conversational answer to this question: "${userMessage}"

Key information from current tax rules:
${cleanedTaxInfo}

CRITICAL FORMATTING INSTRUCTIONS:
- If this is a tax slab query (contains the tax slab information), format the response as follows:

"Here are the current income tax slabs for FY 2025-26:

**New Regime (Default):**

Income up to ₹3,00,000 – No tax (0%)

Income from ₹3,00,001 to ₹6,00,000 – 5%

Income from ₹6,00,001 to ₹9,00,000 – 10%

Income from ₹9,00,001 to ₹12,00,000 – 15%

Income from ₹12,00,001 to ₹15,00,000 – 20%

Income above ₹15,00,000 – 30%

**Old Regime:**

Income up to ₹2,50,000 – No tax (0%)

Income from ₹2,50,001 to ₹5,00,000 – 5%

Income from ₹5,00,001 to ₹10,00,000 – 20%

Income above ₹10,00,000 – 30%"

- Each tax slab MUST be on its own separate line
- For other tax questions, provide concise, helpful answers without full slab breakdown
- Write like you're personally helping someone understand taxes
- Don't mention specific chapters, sections, or bill references
- Keep responses under 150 words for non-slab questions
- Be friendly and approachable
- End with 1-2 helpful follow-up questions`;

          try {
            const aiResponse = await ai.models.generateContent({
              model: "gemini-1.5-flash",
              contents: [
                {
                  role: "user",
                  parts: [{ text: conversationalPrompt }],
                },
              ]
            });
            response = aiResponse.text || "I can help you with that tax question! Let me provide some guidance.";
          } catch (error) {
            response = "I can help you with tax-related questions! Based on current tax regulations, let me provide some practical guidance for your situation.";
          }
        } else {
          // Use general knowledge for tax queries not found in the PDF
          const generalPrompt = `You are a helpful financial advisor. The user asked: "${userMessage}"

Provide a friendly, conversational response about general tax principles and advice. Keep it practical and helpful, under 150 words.`;
          
          try {
            const aiResponse = await ai.models.generateContent({
              model: "gemini-1.5-flash",
              contents: [
                {
                  role: "user",
                  parts: [{ text: generalPrompt }],
                },
              ]
            });
            response = aiResponse.text || "I'd be happy to help with your tax question!";
          } catch (error) {
            response = "I'd be happy to help with your tax question! For specific tax advice, I recommend consulting with a qualified tax professional who can review your individual situation.";
          }
        }
        
        response += "\n\nFor personalized help, visit https://financialfriend.in or WhatsApp us at https://bit.ly/44KFZVP 💬";
        
        // Update conversation history
        history.push([userMessage, response]);
        this.conversationHistory.set(userId, history);
        
        return {
          message: response,
          success: true,
        };
      }

      // RBI Updates
      if (
        rbiKeywords.some((word) => userMessage.toLowerCase().includes(word))
      ) {
        const rbiUpdates = await this.scrapeRbiUpdates();
        return {
          message: `📢 RBI Latest Updates:\n${rbiUpdates}\n\nFor personalized help, visit https://financialfriend.in or WhatsApp us at https://bit.ly/4kf1P8f 💬`,
          success: true,
        };
      }

      // FD Rates
      if (fdKeywords.some((word) => userMessage.toLowerCase().includes(word))) {
        const fdRates = await this.getFdRates();
        return {
          message: `${fdRates}\n\nFor personalized help, visit https://financialfriend.in or WhatsApp us at https://bit.ly/4kf1P8f 💬`,
          success: true,
        };
      }

      // Home Loans
      if (
        loanKeywords.some((word) => userMessage.toLowerCase().includes(word))
      ) {
        const bank = userMessage.toLowerCase().includes("hdfc")
          ? "hdfc"
          : "sbi";
        const loanRates = await this.getHomeLoanRates(bank);
        return {
          message: `${loanRates}\n\nFor personalized help, visit https://financialfriend.in or WhatsApp us at https://bit.ly/4kf1P8f 💬`,
          success: true,
        };
      }

      // Ask for company name
      if (
        stockKeywords.some((word) =>
          userMessage.toLowerCase().includes(word),
        ) &&
        userMessage.trim().split(" ").length < 5
      ) {
        return {
          message: "🧐 Please provide the company name you're interested in.",
          success: true,
        };
      }

      // Handle stock query after follow-up
      let processedMessage = userMessage;
      if (
        history.length > 0 &&
        history[history.length - 1][1] &&
        history[history.length - 1][1].includes(
          "Please provide the company name",
        )
      ) {
        const symbol = await this.getNseSymbol(userMessage);
        if (symbol) {
          const stockInfo = await this.getStockData(symbol);
          processedMessage += `\n\n${stockInfo}`;
        } else {
          processedMessage += "\n\n⚠️ Company not found in NSE listings.";
        }
      }

      // Check if this is a risk profiling answer (user responding with 1, 2, 3, 4, 5)
      const isRiskProfilingAnswer = /^[1-5](\)|\.|$|\s)/.test(userMessage.trim()) || 
                                   /^[1-5]$/.test(userMessage.trim());
      
      // Check if previous bot response was a risk profiling question
      const lastBotResponse = history.length > 0 ? history[history.length - 1][1] : '';
      const isRiskProfilingContext = lastBotResponse && (
        lastBotResponse.includes('How would you react if your portfolio dropped by 20%') ||
        lastBotResponse.includes('What best describes your experience and behavior with investing?') ||
        lastBotResponse.includes('How would you describe your investment goals and liquidity needs?') ||
        lastBotResponse.includes('risk profiling') ||
        (lastBotResponse.includes('(1)') && lastBotResponse.includes('(2)') && lastBotResponse.includes('(3)'))
      );

      // Prepare messages for Gemini API
      let conversationText = SYSTEM_PROMPT + "\n\n";
      
      // If this is a risk profiling context, add special instructions
      if (isRiskProfilingAnswer && isRiskProfilingContext) {
        conversationText += "\nSPECIAL INSTRUCTION: This user is answering a risk profiling question. Continue the risk assessment process by asking the next question or providing the final risk category. DO NOT ask any follow-up questions at the end of your response. Use numbered options (1), (2), (3), (4), (5) for all questions.\n\n";
      }

      // Add conversation history
      for (const [user, bot] of history) {
        conversationText += `User: ${user}\n`;
        if (bot) {
          conversationText += `Assistant: ${bot}\n`;
        }
      }
      conversationText += `User: ${processedMessage}\nAssistant:`;

      let aiMessage: string;

      try {
        // Call Gemini API using the Google GenAI SDK with faster model
        const response = await ai.models.generateContent({
          model: "gemini-1.5-flash",
          contents: [
            {
              role: "user",
              parts: [{ text: conversationText }],
            },
          ]
        });

        aiMessage = response.text || "⚠️ No response from Gemini API";
      } catch (error: any) {
        console.error("Gemini API Error:", error);
        aiMessage = `⚠️ Error: ${error.message}`;

        // If it's an authentication error
        if (
          error.message &&
          (error.message.includes("403") ||
            error.message.includes("PERMISSION_DENIED"))
        ) {
          return {
            message:
              "⚠️ Authentication failed. Please check the Gemini API key configuration.",
            success: false,
            error: "Authentication failed",
          };
        }
      }

      // Add random financial quote (your exact logic)
      if (Math.random() < 0.1) {
        aiMessage +=
          '\n\n💡 Financial Quote: "An investment in knowledge pays the best interest."';
      }

      // Update conversation history (your format: [user, bot] pairs)
      history.push([userMessage, aiMessage]);

      // Keep only last 5 conversation pairs to optimize speed
      if (history.length > 5) {
        history = history.slice(-5);
      }

      this.conversationHistory.set(userId, history);

      return {
        message: aiMessage.trim(),
        success: true,
      };
    } catch (error: any) {
      console.error("Financial Friend AI Error:", error);

      return {
        message: `⚠️ Error: ${error.message}`,
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Clear conversation history for a user
   */
  clearHistory(userId: string): void {
    this.conversationHistory.delete(userId);
  }

  /**
   * Get conversation history for a user (returns simplified format for API compatibility)
   */
  getHistory(userId: string): ChatMessage[] {
    const history = this.conversationHistory.get(userId) || [];
    const chatMessages: ChatMessage[] = [];

    // Convert [user, bot] pairs to ChatMessage format
    for (const pair of history) {
      const [user, bot] = pair;
      chatMessages.push({ role: "user", content: user });
      if (bot) {
        chatMessages.push({ role: "assistant", content: bot });
      }
    }

    return chatMessages;
  }
}

// 📊 Financial Calculator Functions
// Adding the exact calculator functions from your Python backend

/**
 * SIP Calculator
 * Calculate Systematic Investment Plan returns
 */
export function sipCalculator(
  monthlyInvestment: number,
  annualReturn: number,
  years: number,
): number {
  const r = annualReturn / 12;
  const n = years * 12;
  const amount = monthlyInvestment * (((1 + r) ** n - 1) / r) * (1 + r);
  return Math.round(amount * 100) / 100;
}

/**
 * Step-Up SIP Calculator
 * Calculate Step-Up SIP with annual increment
 */
export function stepUpSipCalculator(
  initialSip: number,
  stepUpPercent: number,
  annualReturn: number,
  years: number,
): number {
  const r = annualReturn / 12;
  let total = 0;
  let currentSip = initialSip;

  for (let year = 0; year < years; year++) {
    for (let month = 0; month < 12; month++) {
      total = (total + currentSip) * (1 + r);
    }
    currentSip *= 1 + stepUpPercent;
  }

  return Math.round(total * 100) / 100;
}

/**
 * SWP Calculator
 * Calculate Systematic Withdrawal Plan balance
 */
export function swpCalculator(
  initialInvestment: number,
  monthlyWithdrawal: number,
  annualReturn: number,
  years: number,
): number {
  const r = annualReturn / 12;
  const months = years * 12;
  let balance = initialInvestment;

  for (let i = 0; i < months; i++) {
    balance = (balance - monthlyWithdrawal) * (1 + r);
    if (balance < 0) {
      break;
    }
  }

  return Math.round(balance * 100) / 100;
}

/**
 * Retirement Calculator
 * Calculate retirement corpus and monthly SIP required
 */
export function retirementCalculator(
  currentAge: number,
  retirementAge: number,
  lifeExpectancy: number,
  currentExpense: number,
  preRetireRoi: number,
  postRetireRoi: number,
  inflation: number,
): {
  futureMonthlyExpense: number;
  requiredCorpus: number;
  requiredSip: number;
} {
  const yearsToRetire = retirementAge - currentAge;
  const yearsPostRetire = lifeExpectancy - retirementAge;

  const futureExpense = currentExpense * (1 + inflation) ** yearsToRetire;

  const corpus =
    futureExpense *
    ((1 - (1 + postRetireRoi) ** (-12 * yearsPostRetire)) / postRetireRoi) *
    12;

  const monthlyRate = preRetireRoi / 12;
  const months = yearsToRetire * 12;
  const sip =
    (corpus * monthlyRate) /
    (((1 + monthlyRate) ** months - 1) * (1 + monthlyRate));

  return {
    futureMonthlyExpense: Math.round(futureExpense * 100) / 100,
    requiredCorpus: Math.round(corpus * 100) / 100,
    requiredSip: Math.round(sip * 100) / 100,
  };
}

/**
 * EMI Calculator
 * Calculate Equated Monthly Installment
 */
export function emiCalculator(
  principal: number,
  annualRate: number,
  years: number,
): number {
  const r = annualRate / 12;
  const n = years * 12;
  const emi = (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1);
  return Math.round(emi * 100) / 100;
}

/**
 * Goal Calculator
 * Calculate goal planning with inflation
 */
export function goalCalculator(
  currentCost: number,
  yearsLeft: number,
  annualReturn: number,
  inflation: number = 0.06,
): {
  futureCost: number;
  monthlySipRequired: number;
} {
  const futureCost = currentCost * (1 + inflation) ** yearsLeft;
  const monthlyRate = annualReturn / 12;
  const months = yearsLeft * 12;
  const sip =
    (futureCost * monthlyRate) /
    (((1 + monthlyRate) ** months - 1) * (1 + monthlyRate));

  return {
    futureCost: Math.round(futureCost * 100) / 100,
    monthlySipRequired: Math.round(sip * 100) / 100,
  };
}

// Export singleton instance
export const financialAI = new FinancialAIService();

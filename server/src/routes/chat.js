const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const Category = require('../models/Category');
const ChatSession = require('../models/ChatSession');

// Intent patterns
const INTENT_PATTERNS = {
    EXPENSE_SUM: [/how much.*spen[td]/i, /total.*spen/i, /what.*spen[td]/i, /spen[td].*on/i, /expense.*for/i],
    BUDGET_CHECK: [/can i afford/i, /budget.*left/i, /remaining.*budget/i, /do i have.*budget/i, /afford/i],
    COMPARISON: [/compare/i, /vs/i, /versus/i, /last month/i, /previous/i, /difference/i],
    SUGGESTION: [/reduce/i, /save/i, /suggest/i, /recommend/i, /cut/i, /tip/i, /advice/i],
    ANALYSIS: [/why.*high/i, /why.*more/i, /spending.*pattern/i, /insight/i, /trend/i, /analyze/i],
    RECURRING: [/recurring/i, /often/i, /frequent/i, /repeated/i, /regularly/i],
    NIGHT_SPEND: [/night/i, /late/i, /midnight/i, /evening/i, /after dark/i],
    ADD_EXPENSE: [/add/i, /spent/i, /bought/i, /record/i, /purchase/i, /paid/i],
    DELETE_EXPENSE: [/delete/i, /remove/i, /cancel/i, /wrong/i, /erase/i],
};

// Extract entities
function extractEntities(text) {
    const entities = {};

    // Extract amount
    const amountMatch = text.match(/₹?\s?(\d+[\d,]*)/);
    if (amountMatch) entities.amount = parseFloat(amountMatch[1].replace(/,/g, ''));

    // Extract category
    const categories = ['food', 'travel', 'shopping', 'entertainment', 'bills', 'education', 'health', 'groceries', 'transport'];
    for (const cat of categories) {
        if (text.toLowerCase().includes(cat)) {
            entities.category = cat.charAt(0).toUpperCase() + cat.slice(1);
            break;
        }
    }

    // Extract time period
    if (/today/i.test(text)) {
        entities.period = 'today';
        entities.startDate = new Date(new Date().setHours(0, 0, 0, 0));
        entities.endDate = new Date(new Date().setHours(23, 59, 59, 999));
    } else if (/yesterday/i.test(text)) {
        const y = new Date();
        y.setDate(y.getDate() - 1);
        entities.period = 'yesterday';
        entities.startDate = new Date(y.setHours(0, 0, 0, 0));
        entities.endDate = new Date(y.setHours(23, 59, 59, 999));
    } else if (/this week/i.test(text)) {
        const now = new Date();
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        entities.period = 'this week';
        entities.startDate = new Date(startOfWeek.setHours(0, 0, 0, 0));
        entities.endDate = now;
    } else if (/last week/i.test(text)) {
        const now = new Date();
        const startOfLastWeek = new Date(now);
        startOfLastWeek.setDate(now.getDate() - now.getDay() - 7);
        const endOfLastWeek = new Date(startOfLastWeek);
        endOfLastWeek.setDate(startOfLastWeek.getDate() + 6);
        entities.period = 'last week';
        entities.startDate = new Date(startOfLastWeek.setHours(0, 0, 0, 0));
        entities.endDate = new Date(endOfLastWeek.setHours(23, 59, 59, 999));
    } else if (/this month/i.test(text)) {
        const now = new Date();
        entities.period = 'this month';
        entities.startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        entities.endDate = now;
    } else if (/last month/i.test(text)) {
        const now = new Date();
        entities.period = 'last month';
        entities.startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        entities.endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
    } else {
        // Default: this month
        const now = new Date();
        entities.period = 'this month';
        entities.startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        entities.endDate = now;
    }

    return entities;
}

// Classify intent
function classifyIntent(text) {
    for (const [intent, patterns] of Object.entries(INTENT_PATTERNS)) {
        for (const pattern of patterns) {
            if (pattern.test(text)) return intent;
        }
    }
    return 'GENERAL';
}

// Process query
async function processQuery(userId, question) {
    const intent = classifyIntent(question);
    const entities = extractEntities(question);

    switch (intent) {
        case 'EXPENSE_SUM': {
            const filter = { user_id: userId, date: { $gte: entities.startDate, $lte: entities.endDate } };
            if (entities.category) filter.category = entities.category;

            const result = await Expense.aggregate([
                { $match: filter },
                { $group: { _id: entities.category ? '$category' : null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
            ]);

            const total = result.reduce((sum, r) => sum + r.total, 0);
            const count = result.reduce((sum, r) => sum + r.count, 0);

            if (entities.category) {
                return `You spent **₹${total.toLocaleString('en-IN')}** on **${entities.category}** ${entities.period} across ${count} transaction(s).`;
            }
            return `Your total spending ${entities.period} is **₹${total.toLocaleString('en-IN')}** across ${count} transaction(s).`;
        }

        case 'BUDGET_CHECK': {
            const now = new Date();
            const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
            const budgets = await Budget.find({ user_id: userId, month });

            if (budgets.length === 0) {
                return "You haven't set any budgets yet. Go to the Budget section to set monthly limits!";
            }

            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const spending = await Expense.aggregate([
                { $match: { user_id: userId, date: { $gte: startOfMonth } } },
                { $group: { _id: '$category', total: { $sum: '$amount' } } },
            ]);
            const spendMap = {};
            spending.forEach((s) => (spendMap[s._id] = s.total));

            if (entities.amount) {
                const totalBudget = budgets.reduce((s, b) => s + b.monthly_limit, 0);
                const totalSpent = Object.values(spendMap).reduce((s, v) => s + v, 0);
                const remaining = totalBudget - totalSpent;
                if (entities.amount <= remaining) {
                    return `Yes! You can afford ₹${entities.amount}. You have **₹${remaining.toLocaleString('en-IN')}** remaining in your budget.`;
                } else {
                    return `That might stretch your budget. You only have **₹${remaining.toLocaleString('en-IN')}** remaining this month.`;
                }
            }

            let response = "Here's your budget status:\n\n";
            budgets.forEach((b) => {
                const used = spendMap[b.category] || 0;
                const percent = Math.round((used / b.monthly_limit) * 100);
                const status = percent >= 100 ? '🔴' : percent >= 80 ? '🟡' : '🟢';
                response += `${status} **${b.category}**: ₹${used.toLocaleString('en-IN')} / ₹${b.monthly_limit.toLocaleString('en-IN')} (${percent}%)\n`;
            });
            return response;
        }

        case 'COMPARISON': {
            const now = new Date();
            const thisStart = new Date(now.getFullYear(), now.getMonth(), 1);
            const lastStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            const lastEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

            const [thisMonth, lastMonth] = await Promise.all([
                Expense.aggregate([
                    { $match: { user_id: userId, date: { $gte: thisStart } } },
                    { $group: { _id: null, total: { $sum: '$amount' } } },
                ]),
                Expense.aggregate([
                    { $match: { user_id: userId, date: { $gte: lastStart, $lte: lastEnd } } },
                    { $group: { _id: null, total: { $sum: '$amount' } } },
                ]),
            ]);

            const thisTotal = thisMonth[0]?.total || 0;
            const lastTotal = lastMonth[0]?.total || 0;
            const change = lastTotal ? Math.round(((thisTotal - lastTotal) / lastTotal) * 100) : 0;
            const direction = change > 0 ? '📈 increased' : change < 0 ? '📉 decreased' : 'stayed the same';

            return `This month: **₹${thisTotal.toLocaleString('en-IN')}** | Last month: **₹${lastTotal.toLocaleString('en-IN')}**\n\nYour spending has ${direction} by **${Math.abs(change)}%**.`;
        }

        case 'SUGGESTION': {
            const now = new Date();
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const spending = await Expense.aggregate([
                { $match: { user_id: userId, date: { $gte: startOfMonth } } },
                { $group: { _id: '$category', total: { $sum: '$amount' } } },
                { $sort: { total: -1 } },
            ]);

            if (spending.length === 0) return "Not enough data yet. Keep tracking your expenses!";

            const top = spending[0];
            let response = `💡 Your highest spending category is **${top._id}** at **₹${top.total.toLocaleString('en-IN')}**.\n\n`;
            response += `Here are some suggestions:\n`;
            response += `• Consider setting a budget limit for ${top._id}\n`;
            response += `• Look for alternatives to reduce ${top._id} spending\n`;
            if (spending.length > 1) {
                response += `• Your second highest category is ${spending[1]._id} at ₹${spending[1].total.toLocaleString('en-IN')}\n`;
            }
            return response;
        }

        case 'ANALYSIS': {
            const now = new Date();
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const expenses = await Expense.find({ user_id: userId, date: { $gte: startOfMonth } }).sort({ amount: -1 }).limit(5);

            if (expenses.length === 0) return "No expenses recorded this month yet.";

            let response = "📊 **Quick Analysis:**\n\n";
            response += `Top expenses this month:\n`;
            expenses.forEach((e, i) => {
                response += `${i + 1}. ₹${e.amount.toLocaleString('en-IN')} on ${e.category}${e.merchant ? ` (${e.merchant})` : ''}\n`;
            });
            return response;
        }

        case 'RECURRING': {
            const lastMonth = new Date(new Date().setMonth(new Date().getMonth() - 1));
            const recurring = await Expense.aggregate([
                { $match: { user_id: userId, date: { $gte: lastMonth } } },
                { $group: { _id: '$merchant', count: { $sum: 1 }, total: { $sum: '$amount' } } },
                { $match: { count: { $gt: 2 }, _id: { $ne: '' } } },
                { $sort: { count: -1 } },
                { $limit: 5 },
            ]);

            if (recurring.length === 0) return "I don't see any frequent spending patterns yet. Keep tracking!";

            let response = "🔄 **Recurring Spending Patterns:**\n\n";
            recurring.forEach((r) => {
                response += `• **${r._id}**: ${r.count} times (Total: ₹${r.total.toLocaleString('en-IN')})\n`;
            });
            return response;
        }

        case 'NIGHT_SPEND': {
            const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
            const lateNight = await Expense.aggregate([
                {
                    $match: {
                        user_id: userId,
                        date: { $gte: startOfMonth },
                        $expr: {
                            $or: [{ $gte: [{ $hour: '$date' }, 22] }, { $lte: [{ $hour: '$date' }, 5] }],
                        },
                    },
                },
                { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
            ]);

            const data = lateNight[0] || { total: 0, count: 0 };
            return `🌙 You've spent **₹${data.total.toLocaleString('en-IN')}** across **${data.count}** transactions during late-night hours (10 PM - 5 AM) this month.`;
        }

        default:
            return { text: "I can help you with:\n• **Spending summary** – \"How much did I spend on food?\"\n• **Budget check** – \"Can I afford ₹500?\"\n• **Comparison** – \"Compare this month to last month\"\n• **Add expense** – \"Add ₹500 for lunch at KFC\"\n• **Delete expense** – \"Delete the ₹500 food expense\"\n• **Analysis** – \"Analyze my spending\"\n\n💡 You can also use the 🎙️ voice button!" };
    }
}

// --- Gemini-powered entity extraction for actions ---
async function extractExpenseDetailsWithGemini(question, userCategories) {
    if (!process.env.GEMINI_API_KEY) return null;

    try {
        const { GoogleGenerativeAI } = require('@google/generative-ai');
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const categoryNames = userCategories.map(c => c.name).join(', ');

        const prompt = `You are a financial data extraction assistant. Extract expense details from the user's message.

Available categories: ${categoryNames || 'Food, Shopping, Transport, Entertainment, Bills, Education, Health, Groceries, Travel, Other'}

Categorization Guidelines (Use these to pick the BEST category):
- "Transport": petrol, fuel, gas, uber, taxi, cab, bus, train, flight, rickshaw, auto.
- "Food": kfc, mcdonalds, burger, pizza, restaurant, cafe, coffee, lunch, dinner, breakfast, snacks.
- "Groceries": dmart, supermarket, market, bigbasket, blinkit, milk, vegetables.
- "Entertainment": movie, cinema, book, game, netflix, ticket, concert.
- "Health": medicine, medplus, apollo, hospital, doctor, pharmacy.
- "Bills": electricity, water, rent, wifi, mobile, recharge.

User message: "${question}"

Respond ONLY with valid JSON (no markdown, no backticks):
{"amount": <number or null>, "category": "<best matching category from the list>", "merchant": "<merchant/store name or empty string>", "date": "<YYYY-MM-DD or 'today' or 'yesterday'>", "notes": "<any extra context>"}

Rules:
- amount must be a number. Resolve quantities (e.g., "two 100" -> 200).
- category MUST be one of the ${categoryNames || 'available categories'}. Pick the closest match based on the context rules.
- If no date is mentioned, use "today".
- merchant is the store/brand name if mentioned, otherwise empty string.`;

        const result = await model.generateContent(prompt);
        const text = result.response.text().trim();
        console.log('Gemini Raw Response:', text);
        // Parse JSON - handle potential markdown wrapping
        const jsonStr = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const details = JSON.parse(jsonStr);
        console.log('Gemini Parsed Details:', details);
        return details;
    } catch (err) {
        console.error('Gemini extraction error:', err.message);
        return null;
    }
}

// --- Handle ADD_EXPENSE action ---
async function handleAddExpense(userId, question) {
    // Fetch user's categories for smart matching
    const userCategories = await Category.find({
        $or: [{ user_id: userId }, { user_id: null, is_system: true }],
    });

    // Try Gemini extraction first
    let details = await extractExpenseDetailsWithGemini(question, userCategories);

    // Fallback to basic extraction if Gemini unavailable
    if (!details) {
        const entities = extractEntities(question);
        if (!entities.amount) {
            return { text: "I couldn't determine the amount. Please say something like **\"Add ₹500 for food at KFC\"**." };
        }
        details = {
            amount: entities.amount,
            category: entities.category || 'Other',
            merchant: '',
            date: 'today',
            notes: '',
        };
    }

    if (!details.amount || details.amount <= 0) {
        return { text: "I couldn't determine the amount. Please say something like **\"Add ₹500 for food\"**." };
    }

    // Resolve date
    let expenseDate = new Date();
    if (details.date === 'yesterday') {
        expenseDate.setDate(expenseDate.getDate() - 1);
    } else if (details.date && details.date !== 'today') {
        const parsed = new Date(details.date);
        if (!isNaN(parsed.getTime())) expenseDate = parsed;
    }

    // Validate category exists with fuzzy matching
    let finalCategory = 'Other';
    const detailCat = (details.category || '').toLowerCase();
    const questionLower = question.toLowerCase();

    // 4. SMART OVERRIDE: If it's "Other" or blank but we see strong keywords, map it
    let resolvedCat = detailCat;
    if (detailCat === 'other' || detailCat === '' || detailCat === 'unknown') {
        if (/kfc|food|lunch|dinner|breakfast|mcdonald|burger|pizza/i.test(questionLower)) resolvedCat = 'food';
        else if (/petrol|fuel|gas|uber|taxi|transport|cab|auto|rickshaw/i.test(questionLower)) resolvedCat = 'transport';
        else if (/movie|cinema|netflix|entertainment|ticket/i.test(questionLower)) resolvedCat = 'entertainment';
        else if (/dmart|grocery|supermarket|market|bigbasket|blinkit/i.test(questionLower)) resolvedCat = 'groceries';
        else if (/medicine|health|doctor|hospital/i.test(questionLower)) resolvedCat = 'health';
    }

    // 1. Try exact match (case insensitive)
    const exactMatch = userCategories.find(c => c.name.toLowerCase() === resolvedCat);
    if (exactMatch) {
        finalCategory = exactMatch.name;
    } else {
        // 2. Try partial match (e.g., "Food" matches "Food & Dining")
        const partialMatch = userCategories.find(c =>
            c.name.toLowerCase().includes(resolvedCat) ||
            resolvedCat.includes(c.name.toLowerCase())
        );
        if (partialMatch) {
            finalCategory = partialMatch.name;
        } else if (userCategories.length > 0) {
            // 3. Last resort: pick the system "Other" or the first category
            const otherCat = userCategories.find(c => c.name.toLowerCase() === 'other');
            finalCategory = otherCat ? otherCat.name : userCategories[0].name;
        }
    }

    // Create expense
    const expense = new Expense({
        user_id: userId,
        amount: details.amount,
        category: finalCategory,
        merchant: details.merchant || '',
        payment_mode: 'Cash',
        date: expenseDate,
        notes: details.notes || 'Added via AI Assistant',
        source: 'manual',
    });
    await expense.save();

    const dateStr = expenseDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    let response = `✅ **Expense Added!**\n\n`;
    response += `• **Amount:** ₹${details.amount.toLocaleString('en-IN')}\n`;
    response += `• **Category:** ${finalCategory}\n`;
    if (details.merchant) response += `• **Merchant:** ${details.merchant}\n`;
    response += `• **Date:** ${dateStr}\n`;
    if (details.notes && details.notes !== 'Added via AI Assistant') response += `• **Notes:** ${details.notes}\n`;

    return { text: response, action: 'EXPENSE_ADDED', expense };
}

// --- Handle DELETE_EXPENSE action ---
async function handleDeleteExpense(userId, question) {
    const entities = extractEntities(question);

    // Build search filter
    const filter = { user_id: userId };
    if (entities.amount) filter.amount = entities.amount;
    if (entities.category) filter.category = entities.category;
    if (entities.startDate && entities.endDate) {
        filter.date = { $gte: entities.startDate, $lte: entities.endDate };
    }

    // Try to find matching expenses
    const candidates = await Expense.find(filter).sort({ date: -1 }).limit(5);

    if (candidates.length === 0) {
        // Broader search if nothing found
        const broadFilter = { user_id: userId };
        if (entities.amount) broadFilter.amount = entities.amount;
        const broadCandidates = await Expense.find(broadFilter).sort({ date: -1 }).limit(1);

        if (broadCandidates.length === 0) {
            return { text: "I couldn't find any matching expense to delete. Try being more specific, like **\"Delete the ₹500 food expense from today\"**." };
        }

        const expense = broadCandidates[0];
        await expense.deleteOne();
        const dateStr = expense.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
        return {
            text: `🗑️ **Expense Deleted!**\n\n• **Amount:** ₹${expense.amount.toLocaleString('en-IN')}\n• **Category:** ${expense.category}\n• **Date:** ${dateStr}${expense.merchant ? `\n• **Merchant:** ${expense.merchant}` : ''}`,
            action: 'EXPENSE_DELETED',
        };
    }

    // Delete the most recent match
    const expense = candidates[0];
    await expense.deleteOne();
    const dateStr = expense.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    return {
        text: `🗑️ **Expense Deleted!**\n\n• **Amount:** ₹${expense.amount.toLocaleString('en-IN')}\n• **Category:** ${expense.category}\n• **Date:** ${dateStr}${expense.merchant ? `\n• **Merchant:** ${expense.merchant}` : ''}`,
        action: 'EXPENSE_DELETED',
    };
}

// Chat endpoint
router.post('/', auth, async (req, res) => {
    try {
        const { question } = req.body;
        if (!question) return res.status(400).json({ error: 'Question is required' });

        const intent = classifyIntent(question);
        let finalResponse;
        let action = null;

        // Handle action intents directly (no Gemini enhancement needed)
        if (intent === 'ADD_EXPENSE') {
            const result = await handleAddExpense(req.userId, question);
            finalResponse = result.text;
            action = result.action || null;
        } else if (intent === 'DELETE_EXPENSE') {
            const result = await handleDeleteExpense(req.userId, question);
            finalResponse = result.text;
            action = result.action || null;
        } else {
            // Existing query flow
            const queryResult = await processQuery(req.userId, question);
            const dataResponse = typeof queryResult === 'object' ? queryResult.text : queryResult;
            finalResponse = dataResponse;

            // Enhance with Gemini for non-action queries
            if (process.env.GEMINI_API_KEY && intent !== 'ADD_EXPENSE' && intent !== 'DELETE_EXPENSE') {
                try {
                    const { GoogleGenerativeAI } = require('@google/generative-ai');
                    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
                    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

                    const prompt = `You are a helpful personal finance assistant for the "ExpenseBuddy" app. 
                    The user asked: "${question}"
                    I have retrieved the following data for you: "${dataResponse}"
                    
                    Please provide a friendly, concise, and helpful response based on this data. 
                    Use markdown (bolding, lists) for readability. Keep it under 3-4 sentences.
                    Don't mention "retrieved data", just talk directly to the user.`;

                    const result = await model.generateContent(prompt);
                    const geminiText = result.response.text();
                    if (geminiText) finalResponse = geminiText;
                } catch (geminiError) {
                    console.error('Gemini Error:', geminiError.message);
                }
            }
        }

        // Save chat session
        await ChatSession.create({
            user_id: req.userId,
            intent,
            question,
            response: finalResponse,
        });

        res.json({ response: finalResponse, intent, action });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get chat history
router.get('/history', auth, async (req, res) => {
    try {
        const sessions = await ChatSession.find({ user_id: req.userId })
            .sort({ created_at: -1 })
            .limit(20);
        res.json(sessions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;

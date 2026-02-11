const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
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
            return "I can help you with:\n• **Spending summary** – \"How much did I spend on food?\"\n• **Budget check** – \"Can I afford ₹500?\"\n• **Comparison** – \"Compare this month to last month\"\n• **Suggestions** – \"Which category should I reduce?\"\n• **Analysis** – \"Analyze my spending\"";
    }
}

// Chat endpoint
router.post('/', auth, async (req, res) => {
    try {
        const { question } = req.body;
        if (!question) return res.status(400).json({ error: 'Question is required' });

        const dataResponse = await processQuery(req.userId, question);
        let finalResponse = dataResponse;

        // Optional: Enhance with Gemini if API key is present
        if (process.env.GEMINI_API_KEY) {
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
                // Fallback to dataResponse is already handled
            }
        }

        const intent = classifyIntent(question);

        // Save chat session
        await ChatSession.create({
            user_id: req.userId,
            intent,
            question,
            response: finalResponse,
        });

        res.json({ response: finalResponse, intent });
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

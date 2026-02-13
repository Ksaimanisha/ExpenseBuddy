import { create } from 'zustand';

interface User {
    _id: string;
    name: string;
    email: string;
    preferences: {
        currency: string;
        monthly_budget: number;
        default_categories: string[];
    };
}

interface Expense {
    _id: string;
    amount: number;
    category: string;
    merchant: string;
    payment_mode: string;
    date: string;
    notes: string;
    source: string;
    receipt_id?: string;
    ml_confidence?: number;
    created_at: string;
}

interface Category {
    _id: string;
    name: string;
    type: string;
    color: string;
    icon: string;
    is_system: boolean;
}

interface Budget {
    _id: string;
    category: string;
    monthly_limit: number;
    used_amount: number;
    month: string;
    percent: number;
}

interface Alert {
    _id: string;
    type: string;
    category: string;
    message: string;
    created_at: string;
    is_read: boolean;
}

interface ChatMessage {
    id: string;
    type: 'user' | 'assistant';
    text: string;
    timestamp: Date;
}

interface Toast {
    id: string;
    type: 'success' | 'error' | 'warning';
    message: string;
}

interface AppState {
    // Auth
    user: User | null;
    isAuthenticated: boolean;
    setUser: (user: User | null) => void;
    logout: () => void;

    // Expenses
    expenses: Expense[];
    setExpenses: (expenses: Expense[]) => void;
    addExpense: (expense: Expense) => void;
    removeExpense: (id: string) => void;
    updateExpense: (id: string, data: Partial<Expense>) => void;

    // Categories
    categories: Category[];
    setCategories: (categories: Category[]) => void;

    // Budgets
    budgets: Budget[];
    setBudgets: (budgets: Budget[]) => void;

    // Alerts
    alerts: Alert[];
    setAlerts: (alerts: Alert[]) => void;
    unreadAlertCount: number;

    // Chat
    chatMessages: ChatMessage[];
    addChatMessage: (msg: ChatMessage) => void;
    clearChat: () => void;

    // UI
    sidebarOpen: boolean;
    toggleSidebar: () => void;
    toasts: Toast[];
    addToast: (toast: Omit<Toast, 'id'>) => void;
    removeToast: (id: string) => void;

    // Demo mode
    isDemoMode: boolean;
    setDemoMode: (val: boolean) => void;

    // Theme
    theme: 'light' | 'dark';
    toggleTheme: () => void;
}

export const useStore = create<AppState>((set, get) => ({
    // Auth
    user: null,
    isAuthenticated: false,
    setUser: (user) => set({ user, isAuthenticated: !!user }),
    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        set({ user: null, isAuthenticated: false, expenses: [], budgets: [], alerts: [], chatMessages: [] });
    },

    // Expenses
    expenses: [],
    setExpenses: (expenses) => set({ expenses }),
    addExpense: (expense) => set((s) => ({ expenses: [expense, ...s.expenses] })),
    removeExpense: (id) => set((s) => ({ expenses: s.expenses.filter((e) => e._id !== id) })),
    updateExpense: (id, data) =>
        set((s) => ({ expenses: s.expenses.map((e) => (e._id === id ? { ...e, ...data } : e)) })),

    // Categories
    categories: [],
    setCategories: (categories) => set({ categories }),

    // Budgets
    budgets: [],
    setBudgets: (budgets) => set({ budgets }),

    // Alerts
    alerts: [],
    setAlerts: (alerts) => set({ alerts, unreadAlertCount: alerts.filter((a) => !a.is_read).length }),
    unreadAlertCount: 0,

    // Chat
    chatMessages: [],
    addChatMessage: (msg) => set((s) => ({ chatMessages: [...s.chatMessages, msg] })),
    clearChat: () => set({ chatMessages: [] }),

    // UI
    sidebarOpen: true,
    toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
    toasts: [],
    addToast: (toast) => {
        const id = Date.now().toString();
        set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
        setTimeout(() => get().removeToast(id), 4000);
    },
    removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

    // Demo mode
    isDemoMode: false,
    setDemoMode: (val) => set({ isDemoMode: val }),

    // Theme
    theme: (localStorage.getItem('theme') as 'light' | 'dark') || 'dark',
    toggleTheme: () => {
        const newTheme = get().theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('theme', newTheme);
        set({ theme: newTheme });
    },
}));

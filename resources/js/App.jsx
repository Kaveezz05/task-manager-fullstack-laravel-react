import { useEffect, useState } from 'react';
import api, { getStoredToken, setAuthToken } from './api';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';

const filters = [
    { label: 'All', value: '' },
    { label: 'Pending', value: 'pending' },
    { label: 'Completed', value: 'completed' },
];

const emptyAuthForm = {
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
};

function getErrorMessage(error, fallback) {
    const validationErrors = error?.response?.data?.errors;

    if (validationErrors) {
        const firstGroup = Object.values(validationErrors)[0];

        if (Array.isArray(firstGroup) && firstGroup[0]) {
            return firstGroup[0];
        }
    }

    return error?.response?.data?.message ?? fallback;
}

export default function App() {
    const [user, setUser] = useState(null);
    const [authMode, setAuthMode] = useState('login');
    const [authForm, setAuthForm] = useState(emptyAuthForm);
    const [authLoading, setAuthLoading] = useState(true);
    const [authSubmitting, setAuthSubmitting] = useState(false);
    const [authError, setAuthError] = useState('');
    const [tasks, setTasks] = useState([]);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [editingTask, setEditingTask] = useState(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deletingTaskId, setDeletingTaskId] = useState(null);
    const [error, setError] = useState('');

    const pendingCount = tasks.filter((task) => task.status === 'pending').length;
    const completedCount = tasks.filter((task) => task.status === 'completed').length;

    const loadTasks = async () => {
        if (!user) {
            setTasks([]);
            setLoading(false);
            return;
        }

        setLoading(true);

        try {
            const response = await api.get('/tasks', {
                params: {
                    search: search || undefined,
                    status: statusFilter || undefined,
                },
            });

            setTasks(response.data);
            setError('');
        } catch (requestError) {
            if (requestError?.response?.status === 401) {
                setAuthToken(null);
                setUser(null);
                setTasks([]);
                setEditingTask(null);
                setError('');
                setAuthError('Your session expired. Please sign in again.');
            } else {
                setError('Unable to load tasks right now.');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const bootstrapAuth = async () => {
            const existingToken = getStoredToken();

            if (!existingToken) {
                setAuthLoading(false);
                return;
            }

            try {
                const response = await api.get('/user');
                setUser(response.data);
            } catch {
                setAuthToken(null);
            } finally {
                setAuthLoading(false);
            }
        };

        void bootstrapAuth();
    }, []);

    useEffect(() => {
        if (!user) {
            setTasks([]);
            setLoading(false);
            return;
        }

        const timeoutId = window.setTimeout(() => {
            void loadTasks();
        }, 200);

        return () => window.clearTimeout(timeoutId);
    }, [user, search, statusFilter]);

    const handleSubmit = async (payload) => {
        setSaving(true);

        try {
            if (editingTask) {
                await api.put(`/tasks/${editingTask.id}`, payload);
            } else {
                await api.post('/tasks', payload);
            }

            setEditingTask(null);
            await loadTasks();
        } catch {
            setError('Saving failed. Check the form values and try again.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (taskId) => {
        setDeletingTaskId(taskId);

        try {
            await api.delete(`/tasks/${taskId}`);

            if (editingTask?.id === taskId) {
                setEditingTask(null);
            }

            await loadTasks();
        } catch {
            setError('Delete failed. Try again.');
        } finally {
            setDeletingTaskId(null);
        }
    };

    const handleAuthChange = (event) => {
        const { name, value } = event.target;

        setAuthForm((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const handleAuthSubmit = async (event) => {
        event.preventDefault();
        setAuthSubmitting(true);

        try {
            const endpoint = authMode === 'register' ? '/register' : '/login';
            const payload =
                authMode === 'register'
                    ? authForm
                    : {
                          email: authForm.email,
                          password: authForm.password,
                      };

            const response = await api.post(endpoint, payload);

            setAuthToken(response.data.token);
            setUser(response.data.user);
            setAuthForm(emptyAuthForm);
            setAuthError('');
            setError('');
            setSearch('');
            setStatusFilter('');
        } catch (requestError) {
            setAuthError(getErrorMessage(requestError, 'Authentication failed. Try again.'));
        } finally {
            setAuthSubmitting(false);
        }
    };

    const handleLogout = async () => {
        try {
            await api.post('/logout');
        } catch {
            // Clearing the local token is enough to end the session client-side.
        } finally {
            setAuthToken(null);
            setUser(null);
            setTasks([]);
            setEditingTask(null);
            setAuthError('');
            setError('');
        }
    };

    if (authLoading) {
        return (
            <main className="min-h-screen px-4 py-8 md:px-8 md:py-12">
                <div className="mx-auto max-w-4xl rounded-[2.5rem] border border-[--color-border] bg-[rgba(255,248,240,0.66)] p-10 text-center shadow-[0_30px_110px_rgba(101,73,48,0.12)] backdrop-blur">
                    <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[--color-accent-dark]">
                        Loading session
                    </p>
                    <h1 className="mt-4 text-3xl font-bold text-[--color-ink]">Preparing your workspace...</h1>
                </div>
            </main>
        );
    }

    if (!user) {
        return (
            <main className="min-h-screen px-4 py-8 md:px-8 md:py-12">
                <div className="mx-auto max-w-6xl">
                    <section className="grid gap-8 rounded-[2.75rem] border border-[--color-border] bg-[rgba(255,248,240,0.62)] p-6 shadow-[0_38px_120px_rgba(101,73,48,0.12)] backdrop-blur md:p-10 lg:grid-cols-[1.1fr_0.9fr]">
                        <div className="flex flex-col justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.34em] text-[--color-accent-dark]">
                                    Task Manager
                                </p>
                                <h1 className="mt-5 max-w-2xl text-4xl font-bold tracking-tight text-[--color-ink] md:text-6xl">
                                    Organize your work in one place
                                </h1>
                                <p className="mt-5 max-w-xl text-base leading-8 text-[rgba(76,60,50,0.92)] md:text-lg">
                                    Sign in to manage tasks, deadlines, and progress.
                                </p>
                            </div>

                            <div className="mt-10 grid gap-4 sm:grid-cols-3">
                                <div className="rounded-[1.8rem] border border-[rgba(122,89,61,0.12)] bg-[rgba(255,252,247,0.78)] p-5 shadow-[0_18px_50px_rgba(88,58,38,0.08)] backdrop-blur">
                                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[--color-accent-dark]">
                                        Plan
                                    </p>
                                    <p className="mt-3 text-xl font-semibold text-[--color-ink]">Track daily work clearly</p>
                                </div>
                                <div className="rounded-[1.8rem] border border-[rgba(122,89,61,0.12)] bg-[rgba(255,252,247,0.78)] p-5 shadow-[0_18px_50px_rgba(88,58,38,0.08)] backdrop-blur">
                                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[--color-accent-dark]">
                                        Focus
                                    </p>
                                    <p className="mt-3 text-xl font-semibold text-[--color-ink]">Keep priorities visible</p>
                                </div>
                                <div className="rounded-[1.8rem] border border-[rgba(122,89,61,0.12)] bg-[rgba(255,252,247,0.78)] p-5 shadow-[0_18px_50px_rgba(88,58,38,0.08)] backdrop-blur">
                                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[--color-accent-dark]">
                                        Deliver
                                    </p>
                                    <p className="mt-3 text-xl font-semibold text-[--color-ink]">Stay on top of deadlines</p>
                                </div>
                            </div>
                        </div>

                        <form
                            className="rounded-[2.25rem] border border-[rgba(122,89,61,0.14)] bg-[rgba(255,252,247,0.86)] p-6 shadow-[0_26px_70px_rgba(88,58,38,0.1)] backdrop-blur md:p-8"
                            onSubmit={handleAuthSubmit}
                        >
                            <div className="mb-6 flex items-center gap-2 rounded-full border border-[rgba(122,89,61,0.14)] bg-[rgba(245,237,226,0.88)] p-1.5">
                                {['login', 'register'].map((mode) => (
                                    <button
                                        className={`flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                                            authMode === mode
                                                ? 'bg-[--color-accent] text-white shadow-[0_12px_24px_rgba(111,59,30,0.22)]'
                                                : 'text-[--color-ink] hover:bg-white/80'
                                        }`}
                                        key={mode}
                                        onClick={() => {
                                            setAuthMode(mode);
                                            setAuthError('');
                                        }}
                                        type="button"
                                    >
                                        {mode === 'login' ? 'Login' : 'Register'}
                                    </button>
                                ))}
                            </div>

                            <div className="mb-6">
                                <h2 className="text-2xl font-bold text-[--color-ink]">
                                    {authMode === 'login' ? 'Welcome back' : 'Create your account'}
                                </h2>
                                <p className="mt-2 text-sm leading-6 text-[rgba(76,60,50,0.88)]">
                                    {authMode === 'login'
                                        ? 'Sign in to continue to your task dashboard.'
                                        : 'Register to start organizing tasks and deadlines.'}
                                </p>
                            </div>

                            <div className="space-y-4">
                                {authMode === 'register' ? (
                                    <label className="block">
                                        <span className="mb-2 block text-sm font-medium text-[--color-ink]">Name</span>
                                        <input
                                            className="w-full rounded-2xl border border-[rgba(122,89,61,0.2)] bg-white/90 px-4 py-3 text-sm text-[--color-ink] outline-none transition placeholder:text-[--color-muted] focus:border-[--color-accent] focus:ring-2 focus:ring-[rgba(143,79,43,0.14)]"
                                            name="name"
                                            onChange={handleAuthChange}
                                            placeholder="Enter your name"
                                            required
                                            value={authForm.name}
                                        />
                                    </label>
                                ) : null}

                                <label className="block">
                                    <span className="mb-2 block text-sm font-medium text-[--color-ink]">Email</span>
                                    <input
                                        className="w-full rounded-2xl border border-[rgba(122,89,61,0.2)] bg-white/90 px-4 py-3 text-sm text-[--color-ink] outline-none transition placeholder:text-[--color-muted] focus:border-[--color-accent] focus:ring-2 focus:ring-[rgba(143,79,43,0.14)]"
                                        name="email"
                                        onChange={handleAuthChange}
                                        placeholder="Enter your email"
                                        required
                                        type="email"
                                        value={authForm.email}
                                    />
                                </label>

                                <label className="block">
                                    <span className="mb-2 block text-sm font-medium text-[--color-ink]">Password</span>
                                    <input
                                        className="w-full rounded-2xl border border-[rgba(122,89,61,0.2)] bg-white/90 px-4 py-3 text-sm text-[--color-ink] outline-none transition placeholder:text-[--color-muted] focus:border-[--color-accent] focus:ring-2 focus:ring-[rgba(143,79,43,0.14)]"
                                        name="password"
                                        onChange={handleAuthChange}
                                        placeholder={authMode === 'login' ? 'Enter your password' : 'Create a password'}
                                        required
                                        type="password"
                                        value={authForm.password}
                                    />
                                </label>

                                {authMode === 'register' ? (
                                    <label className="block">
                                        <span className="mb-2 block text-sm font-medium text-[--color-ink]">Confirm password</span>
                                        <input
                                            className="w-full rounded-2xl border border-[rgba(122,89,61,0.2)] bg-white/90 px-4 py-3 text-sm text-[--color-ink] outline-none transition placeholder:text-[--color-muted] focus:border-[--color-accent] focus:ring-2 focus:ring-[rgba(143,79,43,0.14)]"
                                            name="password_confirmation"
                                            onChange={handleAuthChange}
                                            placeholder="Confirm your password"
                                            required
                                            type="password"
                                            value={authForm.password_confirmation}
                                        />
                                    </label>
                                ) : null}
                            </div>

                            {authError ? (
                                <div className="mt-4 rounded-2xl border border-[rgba(180,71,63,0.18)] bg-[rgba(180,71,63,0.08)] px-4 py-3 text-sm text-[--color-danger]">
                                    {authError}
                                </div>
                            ) : null}

                            <button
                                className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-[--color-accent] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[--color-accent-dark] disabled:cursor-not-allowed disabled:opacity-70"
                                disabled={authSubmitting}
                                type="submit"
                            >
                                {authSubmitting
                                    ? 'Please wait...'
                                    : authMode === 'login'
                                      ? 'Sign in'
                                      : 'Create account'}
                            </button>
                        </form>
                    </section>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen px-4 py-8 md:px-8 md:py-10">
            <div className="mx-auto max-w-7xl space-y-8">
                <header className="rounded-[2.5rem] border border-[--color-border] bg-[rgba(255,248,240,0.62)] px-6 py-6 shadow-[0_30px_100px_rgba(101,73,48,0.1)] backdrop-blur md:px-8">
                    <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.34em] text-[--color-accent-dark]">
                                Task Manager
                            </p>
                            <h1 className="mt-3 text-3xl font-bold text-[--color-ink] md:text-4xl">Your work dashboard</h1>
                            <p className="mt-2 text-sm leading-6 text-[rgba(76,60,50,0.88)] md:text-base">
                                Keep tasks, deadlines, and progress in view throughout the day.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <div className="rounded-[1.4rem] border border-[rgba(122,89,61,0.12)] bg-[rgba(255,252,247,0.8)] px-4 py-3 shadow-[0_14px_34px_rgba(88,58,38,0.08)]">
                                <p className="text-sm font-semibold text-[--color-ink]">{user.name}</p>
                                <p className="text-xs text-[rgba(110,95,85,0.92)]">{user.email}</p>
                            </div>
                            <button
                                className="rounded-full border border-[rgba(122,89,61,0.16)] bg-[rgba(255,252,247,0.88)] px-4 py-2.5 text-sm font-medium text-[--color-ink] transition hover:bg-white"
                                onClick={handleLogout}
                                type="button"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </header>

                <section className="grid gap-4 md:grid-cols-3">
                    <div className="rounded-[2rem] border border-[--color-border] bg-[rgba(255,252,247,0.78)] p-5 shadow-[0_18px_50px_rgba(88,58,38,0.08)] backdrop-blur">
                        <p className="text-sm font-medium text-[rgba(110,95,85,0.92)]">Total tasks</p>
                        <p className="mt-3 text-3xl font-bold text-[--color-ink]">{tasks.length}</p>
                    </div>
                    <div className="rounded-[2rem] border border-[--color-border] bg-[rgba(255,252,247,0.78)] p-5 shadow-[0_18px_50px_rgba(88,58,38,0.08)] backdrop-blur">
                        <p className="text-sm font-medium text-[rgba(110,95,85,0.92)]">Pending</p>
                        <p className="mt-3 text-3xl font-bold text-[--color-ink]">{pendingCount}</p>
                    </div>
                    <div className="rounded-[2rem] border border-[--color-border] bg-[rgba(255,252,247,0.78)] p-5 shadow-[0_18px_50px_rgba(88,58,38,0.08)] backdrop-blur">
                        <p className="text-sm font-medium text-[rgba(110,95,85,0.92)]">Completed</p>
                        <p className="mt-3 text-3xl font-bold text-[--color-ink]">{completedCount}</p>
                    </div>
                </section>

                <section className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
                    <div>
                        <TaskForm
                            editingTask={editingTask}
                            loading={saving}
                            onCancel={() => setEditingTask(null)}
                            onSubmit={handleSubmit}
                        />
                    </div>

                    <div className="space-y-4">
                        <div className="rounded-[2rem] border border-[--color-border] bg-[rgba(255,248,240,0.68)] p-5 shadow-[0_24px_70px_rgba(88,58,38,0.08)] backdrop-blur">
                            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                                <label className="flex-1">
                                    <span className="mb-2 block text-sm font-medium text-[--color-ink]">Search tasks</span>
                                    <input
                                        className="w-full rounded-2xl border border-[rgba(122,89,61,0.2)] bg-white/90 px-4 py-3 text-sm text-[--color-ink] outline-none transition placeholder:text-[--color-muted] focus:border-[--color-accent] focus:ring-2 focus:ring-[rgba(143,79,43,0.14)]"
                                        onChange={(event) => setSearch(event.target.value)}
                                        placeholder="Search by title or description"
                                        value={search}
                                    />
                                </label>

                                <div className="md:min-w-[280px]">
                                    <span className="mb-2 block text-sm font-medium text-[--color-ink]">Filter by status</span>
                                    <div className="flex flex-wrap gap-2">
                                        {filters.map((filter) => (
                                            <button
                                                className={`rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                                                    statusFilter === filter.value
                                                        ? 'bg-[--color-accent] text-white shadow-[0_12px_24px_rgba(111,59,30,0.18)]'
                                                        : 'border border-[rgba(122,89,61,0.16)] bg-[rgba(255,252,247,0.86)] text-[--color-ink] hover:bg-white'
                                                }`}
                                                key={filter.value || 'all'}
                                                onClick={() => setStatusFilter(filter.value)}
                                                type="button"
                                            >
                                                {filter.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {error ? (
                            <div className="rounded-2xl border border-[rgba(180,71,63,0.18)] bg-[rgba(180,71,63,0.08)] px-4 py-3 text-sm text-[--color-danger]">
                                {error}
                            </div>
                        ) : null}

                        <TaskList
                            deletingTaskId={deletingTaskId}
                            loading={loading}
                            onDelete={handleDelete}
                            onEdit={setEditingTask}
                            tasks={tasks}
                        />
                    </div>
                </section>
            </div>
        </main>
    );
}

import { useEffect, useState } from 'react';

const emptyForm = {
    title: '',
    description: '',
    status: 'pending',
    due_date: '',
};

export default function TaskForm({ editingTask, loading, onSubmit, onCancel }) {
    const [form, setForm] = useState(emptyForm);

    useEffect(() => {
        if (!editingTask) {
            setForm(emptyForm);
            return;
        }

        setForm({
            title: editingTask.title ?? '',
            description: editingTask.description ?? '',
            status: editingTask.status ?? 'pending',
            due_date: editingTask.due_date ?? '',
        });
    }, [editingTask]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        await onSubmit(form);

        if (!editingTask) {
            setForm(emptyForm);
        }
    };

    return (
        <form
            className="rounded-[2rem] border border-[--color-border] bg-[--color-surface-strong] p-6 shadow-[0_28px_70px_rgba(88,58,38,0.12)] backdrop-blur"
            onSubmit={handleSubmit}
        >
            <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[--color-accent-dark]">
                        Task editor
                    </p>
                    <h2 className="mt-2 text-2xl font-bold text-[--color-ink]">
                        {editingTask ? 'Update task' : 'Create task'}
                    </h2>
                </div>
                {editingTask ? (
                    <button
                        className="rounded-full border border-[--color-border] bg-white/80 px-4 py-2 text-sm font-medium text-[--color-ink] transition hover:bg-white"
                        onClick={onCancel}
                        type="button"
                    >
                        Cancel
                    </button>
                ) : null}
            </div>

            <div className="space-y-4">
                <label className="block">
                    <span className="mb-2 block text-sm font-medium text-[--color-ink]">Title</span>
                    <input
                        className="w-full rounded-2xl border border-[rgba(122,89,61,0.2)] bg-white/90 px-4 py-3 text-sm text-[--color-ink] outline-none transition placeholder:text-[--color-muted] focus:border-[--color-accent] focus:ring-2 focus:ring-[rgba(143,79,43,0.14)]"
                        name="title"
                        onChange={handleChange}
                        placeholder="Enter task title"
                        required
                        value={form.title}
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-sm font-medium text-[--color-ink]">Description</span>
                    <textarea
                        className="min-h-28 w-full rounded-2xl border border-[rgba(122,89,61,0.2)] bg-white/90 px-4 py-3 text-sm text-[--color-ink] outline-none transition placeholder:text-[--color-muted] focus:border-[--color-accent] focus:ring-2 focus:ring-[rgba(143,79,43,0.14)]"
                        name="description"
                        onChange={handleChange}
                        placeholder="Add notes, context, or progress details"
                        value={form.description}
                    />
                </label>

                <div className="grid gap-4 md:grid-cols-2">
                    <label className="block">
                        <span className="mb-2 block text-sm font-medium text-[--color-ink]">Status</span>
                        <select
                            className="w-full rounded-2xl border border-[rgba(122,89,61,0.2)] bg-white/90 px-4 py-3 text-sm text-[--color-ink] outline-none transition focus:border-[--color-accent] focus:ring-2 focus:ring-[rgba(143,79,43,0.14)]"
                            name="status"
                            onChange={handleChange}
                            value={form.status}
                        >
                            <option value="pending">Pending</option>
                            <option value="completed">Completed</option>
                        </select>
                    </label>

                    <label className="block">
                        <span className="mb-2 block text-sm font-medium text-[--color-ink]">Due date</span>
                        <input
                            className="w-full rounded-2xl border border-[rgba(122,89,61,0.2)] bg-white/90 px-4 py-3 text-sm text-[--color-ink] outline-none transition focus:border-[--color-accent] focus:ring-2 focus:ring-[rgba(143,79,43,0.14)]"
                            name="due_date"
                            onChange={handleChange}
                            type="date"
                            value={form.due_date}
                        />
                    </label>
                </div>
            </div>

            <button
                className="mt-6 inline-flex items-center justify-center rounded-full bg-[--color-accent] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[--color-accent-dark] disabled:cursor-not-allowed disabled:opacity-70"
                disabled={loading}
                type="submit"
            >
                {loading ? 'Saving...' : editingTask ? 'Save changes' : 'Add task'}
            </button>
        </form>
    );
}

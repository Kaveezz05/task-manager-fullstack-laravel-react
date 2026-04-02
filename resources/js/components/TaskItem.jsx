export default function TaskItem({ task, onEdit, onDelete, deleting }) {
    const statusClasses =
        task.status === 'completed'
            ? 'bg-[rgba(47,106,73,0.14)] text-[--color-success] border-[rgba(47,106,73,0.18)]'
            : 'bg-[rgba(143,79,43,0.12)] text-[--color-accent-dark] border-[rgba(143,79,43,0.18)]';

    return (
        <article className="rounded-[1.75rem] border border-[--color-border] bg-[--color-surface-strong] p-5 shadow-[0_18px_50px_rgba(88,58,38,0.08)] backdrop-blur transition hover:border-[rgba(122,89,61,0.26)]">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-semibold text-[--color-ink]">{task.title}</h3>
                        <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusClasses}`}>
                            {task.status}
                        </span>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-[--color-muted]">
                        {task.description || 'No description provided.'}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-[rgba(110,95,85,0.92)]">
                        <span>Created {new Date(task.created_at).toLocaleDateString()}</span>
                        <span>Due {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No due date'}</span>
                    </div>
                </div>

                <div className="flex shrink-0 gap-2">
                    <button
                        className="rounded-full border border-[--color-border] bg-white/80 px-4 py-2 text-sm font-medium text-[--color-ink] transition hover:bg-white"
                        onClick={() => onEdit(task)}
                        type="button"
                    >
                        Edit
                    </button>
                    <button
                        className="rounded-full border border-[rgba(180,71,63,0.22)] bg-[rgba(255,255,255,0.78)] px-4 py-2 text-sm font-medium text-[--color-danger] transition hover:bg-[rgba(180,71,63,0.08)] disabled:cursor-not-allowed disabled:opacity-60"
                        disabled={deleting}
                        onClick={() => onDelete(task.id)}
                        type="button"
                    >
                        {deleting ? 'Deleting...' : 'Delete'}
                    </button>
                </div>
            </div>
        </article>
    );
}

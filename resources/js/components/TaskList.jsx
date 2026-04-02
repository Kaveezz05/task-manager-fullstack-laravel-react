import TaskItem from './TaskItem';

export default function TaskList({ tasks, loading, deletingTaskId, onEdit, onDelete }) {
    if (loading) {
        return (
            <div className="rounded-[2rem] border border-[--color-border] bg-[rgba(255,252,247,0.78)] p-10 text-center shadow-[0_24px_70px_rgba(88,58,38,0.08)] backdrop-blur">
                <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[--color-accent-dark]">
                    Loading
                </p>
                <p className="mt-3 text-lg font-semibold text-[--color-ink]">Fetching your tasks...</p>
            </div>
        );
    }

    if (!tasks.length) {
        return (
            <div className="rounded-[2rem] border border-dashed border-[rgba(122,89,61,0.22)] bg-[rgba(255,252,247,0.78)] p-10 text-center shadow-[0_24px_70px_rgba(88,58,38,0.08)] backdrop-blur">
                <p className="text-lg font-semibold text-[--color-ink]">No tasks found</p>
                <p className="mt-2 text-sm leading-6 text-[rgba(110,95,85,0.92)]">
                    Try a different search, adjust the filter, or create a new task.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {tasks.map((task) => (
                <TaskItem
                    deleting={deletingTaskId === task.id}
                    key={task.id}
                    onDelete={onDelete}
                    onEdit={onEdit}
                    task={task}
                />
            ))}
        </div>
    );
}

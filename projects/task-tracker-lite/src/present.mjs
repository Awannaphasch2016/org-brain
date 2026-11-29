// Shapes a stored task for API responses: title, description, creator,
// assignee (if any) and status, with team members as id and display name.

function memberRef(store, id) {
  if (id == null) return null;
  const m = store.getMember(id);
  return { id, displayName: m ? m.displayName : id };
}

export function presentTask(store, task) {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    creator: memberRef(store, task.creator_id),
    assignee: memberRef(store, task.assignee_id),
    status: task.status,
    created_at: task.created_at,
    updated_at: task.updated_at,
  };
}

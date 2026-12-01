'use server';
// C-006: task server actions. Each: getActor() first, the service with the Postgres repository,
// then the result as the architecture's table says. Reachable by direct POST, so the service
// checks permission itself (NFR-002).
import { redirect } from 'next/navigation';
import { getActor, services } from '../../lib/server/actor.js';
import { formStateFrom, taskValues, formText } from '../../lib/ui/presenter.js';

const TASK_GONE = '/tasks?notice=task-gone';

function settle(result, entered, okPath) {
  if (result.ok) redirect(okPath(result.value));
  if (result.code === 'NOT_FOUND') redirect(TASK_GONE);
  return formStateFrom(result, entered, { currentToValues: taskValues });
}

export async function createTaskAction(_prev, formData) {
  const actor = await getActor();
  const { tasks } = await services();
  const entered = {
    title: formText(formData, 'title'),
    description: formText(formData, 'description'),
    assigneeId: formText(formData, 'assigneeId'),
  };
  const result = await tasks.createTask(actor, entered);
  return settle(result, entered, (t) => `/tasks/${t.id}`);
}

export async function editTaskAction(_prev, formData) {
  const actor = await getActor();
  const { tasks } = await services();
  const id = formText(formData, 'id');
  const entered = { title: formText(formData, 'title'), description: formText(formData, 'description') };
  const result = await tasks.editTask(actor, id, formText(formData, 'version'), entered);
  return settle(result, entered, (t) => `/tasks/${t.id}`);
}

export async function assignTaskAction(_prev, formData) {
  const actor = await getActor();
  const { tasks } = await services();
  const id = formText(formData, 'id');
  const entered = { assigneeId: formText(formData, 'assigneeId') };
  const result = await tasks.assignTask(actor, id, formText(formData, 'version'), entered.assigneeId);
  return settle(result, entered, (t) => `/tasks/${t.id}`);
}

export async function changeStatusAction(_prev, formData) {
  const actor = await getActor();
  const { tasks } = await services();
  const id = formText(formData, 'id');
  const entered = { status: formText(formData, 'status') };
  const result = await tasks.changeStatus(actor, id, formText(formData, 'version'), entered.status);
  return settle(result, entered, (t) => `/tasks/${t.id}`);
}

// Called from the confirmation page only (FR-022).
export async function deleteTaskAction(_prev, formData) {
  const actor = await getActor();
  const { tasks } = await services();
  const result = await tasks.deleteTask(actor, formText(formData, 'id'));
  return settle(result, {}, () => '/tasks?notice=task-deleted');
}

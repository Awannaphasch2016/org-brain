// Composes the services for one data-access module and clock.
import { createAuthService } from './auth/auth-service.js';
import { createTaskService } from './tasks/task-service.js';
import { createTaskHandlers } from './handlers.js';

export function createApp({ data, clock = () => new Date() }) {
  const auth = createAuthService({ data, clock });
  const tasks = createTaskService(data);
  return { auth, tasks, handlers: { ...createTaskHandlers({ auth, tasks }) } };
}

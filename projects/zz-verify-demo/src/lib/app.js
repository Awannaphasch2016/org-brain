// Composes the services for one data-access module and clock.
import { createAuthService } from './auth/auth-service.js';
import { createTaskService } from './tasks/task-service.js';
import { createAuthHandlers, createTaskHandlers } from './handlers.js';

export function createApp({ data, clock = () => new Date() }) {
  const auth = createAuthService({ data, clock });
  const tasks = createTaskService(data);
  return { auth, tasks, handlers: { ...createAuthHandlers({ auth }), ...createTaskHandlers({ auth, tasks }) } };
}

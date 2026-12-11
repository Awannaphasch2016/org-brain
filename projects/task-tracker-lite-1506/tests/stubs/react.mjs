// Test stub of the parts of React the application uses.
export function createElement(type, props, ...children) {
  const all = { ...(props ?? {}) };
  if (children.length === 1) all.children = children[0];
  else if (children.length > 1) all.children = children;
  return { type, props: all };
}

export const Fragment = function Fragment(props) {
  return props.children ?? null;
};

// useActionState stub: returns the initial state and the action itself, not pending.
export function useActionState(action, initialState) {
  return [initialState, action, false];
}

export default { createElement, Fragment, useActionState };

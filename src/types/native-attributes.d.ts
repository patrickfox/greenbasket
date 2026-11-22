// Native HTML attributes that @types/react 18 doesn't know about yet.
// Used by the Popover-based mega menu.
import 'react';

declare module 'react' {
  // T is required for declaration merging with React's own HTMLAttributes<T>.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface HTMLAttributes<T> {
    popover?: 'auto' | 'manual' | 'hint' | '';
    popovertarget?: string;
    popovertargetaction?: 'show' | 'hide' | 'toggle';
    command?: string;
    commandfor?: string;
    interestfor?: string;
  }
}

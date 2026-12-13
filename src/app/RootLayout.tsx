import { Outlet } from 'react-router';
import { ModeProvider } from '../mode/ModeProvider';
import { Dock } from '../shell/Dock';

export function RootLayout() {
  return (
    <ModeProvider>
      <Outlet />
      <Dock />
    </ModeProvider>
  );
}

import { Outlet } from 'react-router';
import { ModeProvider } from '../mode/ModeProvider';
import { ShellBar } from '../shell/ShellBar';

export function RootLayout() {
  return (
    <ModeProvider>
      <ShellBar />
      <Outlet />
    </ModeProvider>
  );
}

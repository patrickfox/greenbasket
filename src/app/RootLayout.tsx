import { Outlet } from 'react-router';
import { GuidePanel } from '../guide/GuidePanel';
import { ModeProvider } from '../mode/ModeProvider';
import { Dock } from '../shell/Dock';
import { ShellProvider } from '../shell/ShellProvider';

export function RootLayout() {
  return (
    <ModeProvider>
      <ShellProvider>
        <Outlet />
        <Dock />
        <GuidePanel />
      </ShellProvider>
    </ModeProvider>
  );
}

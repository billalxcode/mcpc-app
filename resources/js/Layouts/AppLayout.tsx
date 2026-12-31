import type { PropsWithChildren } from 'react';
import AppShellTemplate from '@/Components/templates/AppShellTemplate';

export default function AppLayout({ children }: PropsWithChildren) {
    return <AppShellTemplate>{children}</AppShellTemplate>;
}

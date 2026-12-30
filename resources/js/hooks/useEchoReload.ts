import { router } from '@inertiajs/react';
import { useEffect } from 'react';

interface UseEchoReloadOptions {
    channel: string;
    event: string;
    only: string[];
    isPrivate?: boolean;
    enabled?: boolean;
}

export function useEchoReload({
    channel,
    event,
    only,
    isPrivate = false,
    enabled = true,
}: UseEchoReloadOptions): void {
    useEffect(() => {
        if (!enabled || !window.Echo) {
            return;
        }
        const sub = isPrivate
            ? window.Echo.private(channel)
            : window.Echo.channel(channel);
        sub.listen(event, () => router.reload({ only }));
        return () => {
            window.Echo?.leave(channel);
        };
    }, [channel, event, isPrivate, enabled, only]);
}

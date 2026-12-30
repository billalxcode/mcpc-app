import { useEffect, useState } from 'react';
import { formatCountdownLabel } from '@/utils/format';

export function useCountdown(startAt: string, endAt: string): string {
    const [label, setLabel] = useState(() =>
        formatCountdownLabel(startAt, endAt),
    );

    useEffect(() => {
        const tick = () => setLabel(formatCountdownLabel(startAt, endAt));
        tick();
        const timer = setInterval(tick, 1000);
        return () => clearInterval(timer);
    }, [startAt, endAt]);

    return label;
}

import type { PropsWithChildren } from 'react';

interface SurfaceCardProps extends PropsWithChildren {
    interactive?: boolean;
    padding?: 'none' | 'sm' | 'md';
    className?: string;
}

const PADDING_CLASSES = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
};

export default function SurfaceCard({
    interactive = false,
    padding = 'md',
    className = '',
    children,
}: SurfaceCardProps) {
    const hoverClass = interactive ? 'card-bento-interactive' : '';

    return (
        <div className={`card-bento ${hoverClass} ${PADDING_CLASSES[padding]} ${className}`}>
            {children}
        </div>
    );
}

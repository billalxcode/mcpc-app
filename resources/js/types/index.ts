export type UserRole = 'admin' | 'setter' | 'participant';

export interface AuthUser {
    id: number;
    name: string;
    username: string;
    email: string;
    role: UserRole;
    institution: string | null;
    city: string | null;
    avatar_url?: string | null;
    is_majalengka_verified: boolean;
}

export interface AppNotification {
    id: string;
    type: 'submission' | 'clarification' | 'contest';
    tone: 'emerald' | 'cobalt' | 'magenta';
    title: string;
    detail: string;
    href: string;
    time: string | null;
}

export interface SharedPageProps {
    auth: {
        user: AuthUser | null;
    };
    notifications?: AppNotification[];
    flash: {
        success: string | null;
        error: string | null;
    };
    [key: string]: unknown;
}

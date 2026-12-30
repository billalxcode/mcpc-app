export type UserRole = 'admin' | 'setter' | 'participant';

export interface AuthUser {
    id: number;
    name: string;
    username: string;
    email: string;
    role: UserRole;
    institution: string | null;
    city: string | null;
    is_majalengka_verified: boolean;
}

export interface SharedPageProps {
    auth: {
        user: AuthUser | null;
    };
    flash: {
        success: string | null;
        error: string | null;
    };
    [key: string]: unknown;
}

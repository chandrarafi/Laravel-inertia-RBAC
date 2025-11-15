export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
    roles?: Role[];
    permissions?: string[];
}

export interface Role {
    id: number;
    name: string;
    slug: string;
    description?: string;
    permissions?: Permission[];
    users_count?: number;
}

export interface Permission {
    id: number;
    name: string;
    slug: string;
    description?: string;
}

export interface Menu {
    id: number;
    name: string;
    url?: string;
    icon?: string;
    permission?: string;
    parent_id?: number;
    order: number;
    group?: string;
    is_active: boolean;
    children?: Menu[];
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
    navigationMenus?: Menu[];
    flash?: {
        success?: string;
        error?: string;
    };
    url?: string;
};

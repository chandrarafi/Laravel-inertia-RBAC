import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/data-table';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, Edit, Trash2, ArrowUpDown } from 'lucide-react';
import { User, Role, PageProps } from '@/types';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface PaginatedUsers {
    data: (User & { roles: Role[] })[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

interface UsersIndexProps {
    users: PaginatedUsers;
    filters: {
        search?: string;
    };
}

export default function UsersIndex({ users, filters }: UsersIndexProps) {
    const { auth } = usePage<PageProps>().props;
    const canCreate = auth.user.permissions?.includes('users.create');
    const canEdit = auth.user.permissions?.includes('users.edit');
    const canDelete = auth.user.permissions?.includes('users.delete');

    const handleDelete = (id: number) => {
        router.delete(`/users/${id}`);
    };

    const handleBulkDelete = (selectedIds: string[]) => {
        router.post('/users/bulk-delete', {
            ids: selectedIds
        }, {
            onSuccess: () => {
                // Refresh page
                router.reload();
            }
        });
    };

    const columns: ColumnDef<User & { roles: Role[] }>[] = [
        {
            id: "select",
            header: ({ table }) => (
                <Checkbox
                    checked={
                        table.getIsAllPageRowsSelected() ||
                        (table.getIsSomePageRowsSelected() && "indeterminate")
                    }
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Select all"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            id: "no",
            header: "No",
            cell: ({ row }) => (
                <div className="w-[40px]">{row.index + 1}</div>
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: 'name',
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                    >
                        Nama
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                );
            },
            cell: ({ row }) => <div className="font-medium">{row.getValue('name')}</div>,
        },
        {
            accessorKey: 'email',
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                    >
                        Email
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                );
            },
            cell: ({ row }) => <div>{row.getValue('email')}</div>,
        },
        {
            accessorKey: 'roles',
            header: 'Peran',
            cell: ({ row }) => {
                const roles = row.getValue('roles') as Role[];
                return (
                    <div className="flex gap-1 flex-wrap">
                        {roles?.map((role) => (
                            <Badge key={role.id} variant="secondary">
                                {role.name}
                            </Badge>
                        ))}
                    </div>
                );
            },
        },
        {
            id: 'actions',
            header: () => <div className="text-right">Aksi</div>,
            cell: ({ row }) => {
                const user = row.original;
                return (
                    <div className="flex justify-end gap-2">
                        {canEdit && (
                            <Link href={`/users/${user.id}/edit`}>
                                <Button variant="outline" size="sm">
                                    <Edit className="h-4 w-4" />
                                </Button>
                            </Link>
                        )}
                        {canDelete && (
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="destructive" size="sm">
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Tindakan ini tidak dapat dibatalkan. User <strong>{user.name}</strong> akan dihapus secara permanen dari sistem.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                        <AlertDialogAction
                                            onClick={() => handleDelete(user.id)}
                                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                        >
                                            Hapus
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        )}
                        {!canEdit && !canDelete && (
                            <span className="text-sm text-muted-foreground">Tidak ada aksi</span>
                        )}
                    </div>
                );
            },
        },
    ];

    return (
        <AuthenticatedLayout header="Pengguna">
            <Head title="Pengguna" />

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Kelola Pengguna</CardTitle>
                        {canCreate && (
                            <Link href="/users/create">
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Tambah Pengguna
                                </Button>
                            </Link>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    <DataTable 
                        columns={columns} 
                        data={users.data}
                        searchKey="name"
                        searchPlaceholder="Cari pengguna berdasarkan nama..."
                        onBulkDelete={canDelete ? handleBulkDelete : undefined}
                        pagination={{
                            current_page: users.current_page,
                            last_page: users.last_page,
                            per_page: users.per_page,
                            total: users.total,
                        }}
                        serverSide={true}
                    />
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}
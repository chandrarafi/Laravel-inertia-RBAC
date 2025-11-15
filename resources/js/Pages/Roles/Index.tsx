import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/data-table';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, Edit, Trash2, ArrowUpDown } from 'lucide-react';
import { Role, Permission, PageProps } from '@/types';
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

interface PaginatedRoles {
    data: (Role & { permissions: Permission[]; users_count: number })[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

interface RolesIndexProps {
    roles: PaginatedRoles;
    filters: {
        search?: string;
    };
}

export default function RolesIndex({ roles, filters }: RolesIndexProps) {
    const { auth } = usePage<PageProps>().props;
    const canCreate = auth.user.permissions?.includes('roles.create');
    const canEdit = auth.user.permissions?.includes('roles.edit');
    const canDelete = auth.user.permissions?.includes('roles.delete');

    const handleDelete = (id: number) => {
        router.delete(`/roles/${id}`);
    };

    const handleBulkDelete = (selectedIds: string[]) => {
        router.post('/roles/bulk-delete', {
            ids: selectedIds
        }, {
            onSuccess: () => {
                router.reload();
            }
        });
    };

    const columns: ColumnDef<Role & { permissions: Permission[]; users_count: number }>[] = [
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
            accessorKey: 'slug',
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                    >
                        Slug
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                );
            },
            cell: ({ row }) => (
                <Badge variant="outline">{row.getValue('slug')}</Badge>
            ),
        },
        {
            accessorKey: 'permissions',
            header: 'Hak Akses',
            cell: ({ row }) => {
                const permissions = row.getValue('permissions') as Permission[];
                return (
                    <span className="text-sm text-muted-foreground">
                        {permissions?.length || 0} hak akses
                    </span>
                );
            },
        },
        {
            accessorKey: 'users_count',
            header: 'Pengguna',
            cell: ({ row }) => (
                <span className="text-sm text-muted-foreground">
                    {row.getValue('users_count') || 0} pengguna
                </span>
            ),
        },
        {
            id: 'actions',
            header: () => <div className="text-right">Aksi</div>,
            cell: ({ row }) => {
                const role = row.original;
                return (
                    <div className="flex justify-end gap-2">
                        {canEdit && (
                            <Link href={`/roles/${role.id}/edit`}>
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
                                            Tindakan ini tidak dapat dibatalkan. Peran <strong>{role.name}</strong> akan dihapus secara permanen dan akan menghapus assignment peran dari {role.users_count} pengguna.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                        <AlertDialogAction
                                            onClick={() => handleDelete(role.id)}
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
        <AuthenticatedLayout header="Peran">
            <Head title="Peran" />

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Kelola Peran</CardTitle>
                        {canCreate && (
                            <Link href="/roles/create">
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Tambah Peran
                                </Button>
                            </Link>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    <DataTable 
                        columns={columns} 
                        data={roles.data}
                        searchKey="name"
                        searchPlaceholder="Cari peran berdasarkan nama..."
                        onBulkDelete={canDelete ? handleBulkDelete : undefined}
                        pagination={{
                            current_page: roles.current_page,
                            last_page: roles.last_page,
                            per_page: roles.per_page,
                            total: roles.total,
                        }}
                        serverSide={true}
                    />
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

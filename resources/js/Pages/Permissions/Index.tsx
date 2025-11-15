import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/data-table';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, Edit, Trash2, ArrowUpDown } from 'lucide-react';
import { Permission, PageProps } from '@/types';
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

interface PaginatedPermissions {
    data: Permission[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

interface PermissionsIndexProps {
    permissions: PaginatedPermissions;
    filters: {
        search?: string;
    };
}

export default function PermissionsIndex({ permissions, filters }: PermissionsIndexProps) {
    const { auth } = usePage<PageProps>().props;
    const canCreate = auth.user.permissions?.includes('permissions.create');
    const canEdit = auth.user.permissions?.includes('permissions.edit');
    const canDelete = auth.user.permissions?.includes('permissions.delete');

    const handleDelete = (id: number) => {
        router.delete(`/permissions/${id}`);
    };

    const handleBulkDelete = (selectedIds: string[]) => {
        router.post('/permissions/bulk-delete', {
            ids: selectedIds
        }, {
            onSuccess: () => {
                router.reload();
            }
        });
    };

    const columns: ColumnDef<Permission>[] = [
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
            accessorKey: 'description',
            header: 'Deskripsi',
            cell: ({ row }) => (
                <span className="text-sm text-muted-foreground">
                    {row.getValue('description') || '-'}
                </span>
            ),
        },
        {
            id: 'actions',
            header: () => <div className="text-right">Aksi</div>,
            cell: ({ row }) => {
                const permission = row.original;
                return (
                    <div className="flex justify-end gap-2">
                        {canEdit && (
                            <Link href={`/permissions/${permission.id}/edit`}>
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
                                            Tindakan ini tidak dapat dibatalkan. Permission <strong>{permission.name}</strong> ({permission.slug}) akan dihapus secara permanen dari semua roles.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                        <AlertDialogAction
                                            onClick={() => handleDelete(permission.id)}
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
        <AuthenticatedLayout header="Hak Akses">
            <Head title="Hak Akses" />

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Kelola Hak Akses</CardTitle>
                        {canCreate && (
                            <Link href="/permissions/create">
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Tambah Hak Akses
                                </Button>
                            </Link>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    <DataTable 
                        columns={columns} 
                        data={permissions.data}
                        searchKey="name"
                        searchPlaceholder="Cari hak akses berdasarkan nama..."
                        onBulkDelete={canDelete ? handleBulkDelete : undefined}
                        pagination={{
                            current_page: permissions.current_page,
                            last_page: permissions.last_page,
                            per_page: permissions.per_page,
                            total: permissions.total,
                        }}
                        serverSide={true}
                    />
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/data-table';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, Edit, Trash2, ArrowUpDown, Eye, EyeOff } from 'lucide-react';
import { PageProps } from '@/types';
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

interface Menu {
    id: number;
    name: string;
    url: string | null;
    icon: string | null;
    permission: string | null;
    parent_id: number | null;
    order: number;
    group: string | null;
    is_active: boolean;
    parent?: {
        id: number;
        name: string;
        parent_id: number | null;
        parent?: {
            id: number;
            name: string;
            parent_id: number | null;
        };
    };
    children_count?: number;
}

interface PaginatedMenus {
    data: Menu[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

interface MenusIndexProps {
    menus: PaginatedMenus;
    filters: {
        search?: string;
    };
}

export default function MenusIndex({ menus, filters }: MenusIndexProps) {
    const { auth } = usePage<PageProps>().props;
    const canCreate = auth.user.permissions?.includes('menus.create');
    const canEdit = auth.user.permissions?.includes('menus.edit');
    const canDelete = auth.user.permissions?.includes('menus.delete');

    const getMenuLevel = (menu: Menu): number => {
        if (!menu.parent_id) return 1; // Root level (no parent)
        
        // Has parent but no grandparent = Level 2
        if (menu.parent && menu.parent.parent_id === null) return 2;
        
        // Has parent and grandparent = Level 3
        if (menu.parent && menu.parent.parent_id !== null) return 3;
        
        return 1; // Fallback
    };

    const handleDelete = (id: number) => {
        router.delete(`/menus/${id}`);
    };

    const handleBulkDelete = (selectedIds: string[]) => {
        router.post('/menus/bulk-delete', {
            ids: selectedIds
        }, {
            onSuccess: () => {
                router.reload();
            }
        });
    };

    const columns: ColumnDef<Menu>[] = [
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
                        Name
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                );
            },
            cell: ({ row }) => {
                const menu = row.original;
                const level = getMenuLevel(menu);
                const getIndentation = () => {
                    if (level === 1) return '';
                    if (level === 2) return '└─ ';
                    return '  └─ '; // Level 3 with extra indent
                };
                return (
                    <div className="font-medium flex items-center">
                        {level > 1 && (
                            <span className="text-muted-foreground mr-2">{getIndentation()}</span>
                        )}
                        <span>{row.getValue('name')}</span>
                        <Badge variant="outline" className="ml-2 text-xs">
                            L{level}
                        </Badge>
                    </div>
                );
            },
        },
        {
            id: 'parent',
            header: 'Parent Menu',
            cell: ({ row }) => {
                const menu = row.original;
                const level = getMenuLevel(menu);
                return menu.parent ? (
                    <div className="flex flex-col gap-1">
                        <Badge variant="secondary">{menu.parent.name}</Badge>
                        {level === 3 && (
                            <span className="text-xs text-muted-foreground">
                                (Level 3 Menu)
                            </span>
                        )}
                    </div>
                ) : (
                    <span className="text-xs text-muted-foreground">Root (Level 1)</span>
                );
            },
        },
        {
            accessorKey: 'url',
            header: 'URL',
            cell: ({ row }) => (
                <span className="text-sm text-muted-foreground font-mono">
                    {row.getValue('url') || '-'}
                </span>
            ),
        },
        {
            accessorKey: 'icon',
            header: 'Icon',
            cell: ({ row }) => (
                <Badge variant="outline">{row.getValue('icon') || 'None'}</Badge>
            ),
        },
        {
            accessorKey: 'permission',
            header: 'Permission',
            cell: ({ row }) => (
                <span className="text-xs text-muted-foreground">
                    {row.getValue('permission') || 'Public'}
                </span>
            ),
        },
        {
            accessorKey: 'group',
            header: 'Group',
            cell: ({ row }) => (
                <Badge variant="secondary">{row.getValue('group') || 'None'}</Badge>
            ),
        },
        {
            accessorKey: 'order',
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                    >
                        Order
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                );
            },
            cell: ({ row }) => (
                <div className="text-center">{row.getValue('order')}</div>
            ),
        },
        {
            accessorKey: 'is_active',
            header: 'Status',
            cell: ({ row }) => {
                const isActive = row.getValue('is_active');
                return (
                    <Badge 
                        variant={isActive ? "default" : "secondary"}
                        className={isActive ? "bg-green-600 hover:bg-green-700" : ""}
                    >
                        {isActive ? (
                            <>
                                <Eye className="mr-1 h-3 w-3" />
                                Active
                            </>
                        ) : (
                            <>
                                <EyeOff className="mr-1 h-3 w-3" />
                                Inactive
                            </>
                        )}
                    </Badge>
                );
            },
        },
        {
            id: 'actions',
            header: () => <div className="text-right">Actions</div>,
            cell: ({ row }) => {
                const menu = row.original;
                return (
                    <div className="flex justify-end gap-2">
                        {canEdit && (
                            <Link href={`/menus/${menu.id}/edit`}>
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
                                            Tindakan ini tidak dapat dibatalkan. Menu <strong>{menu.name}</strong> akan dihapus secara permanen
                                            {menu.children_count ? ` beserta ${menu.children_count} submenu.` : '.'}
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                        <AlertDialogAction
                                            onClick={() => handleDelete(menu.id)}
                                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                        >
                                            Hapus
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        )}
                        {!canEdit && !canDelete && (
                            <span className="text-sm text-muted-foreground">No actions</span>
                        )}
                    </div>
                );
            },
        },
    ];

    return (
        <AuthenticatedLayout header="Menus">
            <Head title="Menus" />

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Kelola Menu</CardTitle>
                        {canCreate && (
                            <Link href="/menus/create">
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Tambah Menu
                                </Button>
                            </Link>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    <DataTable 
                        columns={columns} 
                        data={menus.data}
                        searchKey="name"
                        searchPlaceholder="Cari menu berdasarkan nama..."
                        onBulkDelete={canDelete ? handleBulkDelete : undefined}
                        pagination={{
                            current_page: menus.current_page,
                            last_page: menus.last_page,
                            per_page: menus.per_page,
                            total: menus.total,
                        }}
                        serverSide={true}
                    />
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}


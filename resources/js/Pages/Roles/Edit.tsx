import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Role, Permission } from '@/types';
import { FormEvent } from 'react';

interface RoleEditProps {
    role: Role & { permissions: Permission[] };
    permissions: Permission[];
}

export default function RoleEdit({ role, permissions }: RoleEditProps) {
    const { data, setData, put, processing, errors } = useForm({
        name: role.name || '',
        slug: role.slug || '',
        description: role.description || '',
        permissions: role.permissions?.map(p => p.id) || [] as number[],
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        put(`/roles/${role.id}`);
    };

    const togglePermission = (permissionId: number) => {
        if (data.permissions.includes(permissionId)) {
            setData('permissions', data.permissions.filter(id => id !== permissionId));
        } else {
            setData('permissions', [...data.permissions, permissionId]);
        }
    };

    return (
        <AuthenticatedLayout header="Edit Peran">
            <Head title="Edit Peran" />

            <Card>
                <CardHeader>
                    <CardTitle>Edit Peran</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <Label htmlFor="name">Nama</Label>
                            <Input
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="mt-1"
                                placeholder="Masukkan nama peran"
                            />
                            {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name}</p>}
                        </div>

                        <div>
                            <Label htmlFor="slug">Slug</Label>
                            <Input
                                id="slug"
                                value={data.slug}
                                onChange={(e) => setData('slug', e.target.value)}
                                className="mt-1"
                                placeholder="contoh: admin, editor"
                            />
                            {errors.slug && <p className="text-sm text-red-600 mt-1">{errors.slug}</p>}
                        </div>

                        <div>
                            <Label htmlFor="description">Deskripsi</Label>
                            <Input
                                id="description"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                className="mt-1"
                                placeholder="Masukkan deskripsi peran"
                            />
                            {errors.description && <p className="text-sm text-red-600 mt-1">{errors.description}</p>}
                        </div>

                        <div>
                            <Label>Hak Akses</Label>
                            <div className="mt-2 space-y-3 max-h-60 overflow-y-auto border rounded-md p-4">
                                {permissions.map((permission) => (
                                    <div key={permission.id} className="flex items-center space-x-2">
                                        <Checkbox
                                            id={`permission-${permission.id}`}
                                            checked={data.permissions.includes(permission.id)}
                                            onCheckedChange={() => togglePermission(permission.id)}
                                        />
                                        <Label 
                                            htmlFor={`permission-${permission.id}`}
                                            className="text-sm font-normal cursor-pointer"
                                        >
                                            {permission.name}
                                            <span className="text-muted-foreground ml-2">({permission.slug})</span>
                                        </Label>
                                    </div>
                                ))}
                            </div>
                            {errors.permissions && <p className="text-sm text-red-600 mt-1">{errors.permissions}</p>}
                        </div>

                        <div className="flex justify-end gap-2">
                            <Link href="/roles">
                                <Button type="button" variant="outline">
                                    Batal
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                Perbarui Peran
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

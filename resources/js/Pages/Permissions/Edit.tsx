import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Permission } from '@/types';
import { FormEvent } from 'react';

interface PermissionEditProps {
    permission: Permission;
}

export default function PermissionEdit({ permission }: PermissionEditProps) {
    const { data, setData, put, processing, errors } = useForm({
        name: permission.name || '',
        slug: permission.slug || '',
        description: permission.description || '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        put(`/permissions/${permission.id}`);
    };

    return (
        <AuthenticatedLayout header="Edit Hak Akses">
            <Head title="Edit Hak Akses" />

            <Card>
                <CardHeader>
                    <CardTitle>Edit Hak Akses</CardTitle>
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
                            />
                            {errors.description && <p className="text-sm text-red-600 mt-1">{errors.description}</p>}
                        </div>

                        <div className="flex justify-end gap-2">
                            <Link href="/permissions">
                                <Button type="button" variant="outline">
                                    Batal
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                Perbarui Hak Akses
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

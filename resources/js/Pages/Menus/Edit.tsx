import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Combobox } from '@/components/ui/combobox';
import { IconPicker } from '@/components/icon-picker';
import { ArrowLeft } from 'lucide-react';
import { FormEventHandler } from 'react';

interface Menu {
    id: number;
    name: string;
    slug: string | null;
    url: string | null;
    icon: string | null;
    permission: string | null;
    parent_id: number | null;
    order: number;
    group: string | null;
    is_active: boolean;
}

interface Permission {
    id: number;
    name: string;
    slug: string;
}

interface ParentMenu {
    id: number;
    name: string;
    parent_id: number | null;
    level: number;
}

interface MenuEditProps {
    menu: Menu;
    permissions: Permission[];
    parentMenus: ParentMenu[];
}

export default function MenuEdit({ menu, permissions, parentMenus }: MenuEditProps) {
    const { data, setData, put, processing, errors } = useForm({
        name: menu.name || '',
        slug: menu.slug || '',
        url: menu.url || '',
        icon: menu.icon || '',
        permission: menu.permission || '',
        parent_id: menu.parent_id?.toString() || '',
        order: menu.order || 0,
        group: menu.group || '',
        is_active: menu.is_active ?? true,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('menus.update', menu.id));
    };

    return (
        <AuthenticatedLayout header="Edit Menu">
            <Head title="Edit Menu" />

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Edit Menu</CardTitle>
                            <CardDescription className="mt-1.5">
                                Perbarui menu: <strong>{menu.name}</strong>
                            </CardDescription>
                        </div>
                        <Link href="/menus">
                            <Button variant="outline">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali
                            </Button>
                        </Link>
                    </div>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-8">
                        {/* Informasi Dasar */}
                        <div>
                            <h3 className="text-lg font-semibold mb-4">Informasi Dasar</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Name */}
                                <div className="space-y-2">
                                    <Label htmlFor="name">
                                        Nama Menu <span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className={errors.name ? 'border-destructive' : ''}
                                        placeholder="contoh: Dashboard, Pengguna, Pengaturan"
                                    />
                                    {errors.name && (
                                        <p className="text-sm text-destructive">{errors.name}</p>
                                    )}
                                    <p className="text-xs text-muted-foreground">
                                        Nama yang ditampilkan di navigasi
                                    </p>
                                </div>

                                {/* Slug */}
                                <div className="space-y-2">
                                    <Label htmlFor="slug">Slug</Label>
                                    <Input
                                        id="slug"
                                        value={data.slug}
                                        onChange={(e) => setData('slug', e.target.value)}
                                        className={errors.slug ? 'border-destructive' : ''}
                                        placeholder="identifikasi unik"
                                    />
                                    {errors.slug && (
                                        <p className="text-sm text-destructive">{errors.slug}</p>
                                    )}
                                    <p className="text-xs text-muted-foreground">
                                        Identifikasi unik untuk menu ini
                                    </p>
                                </div>

                                {/* Icon */}
                                <div className="space-y-2">
                                    <Label htmlFor="icon">Ikon</Label>
                                    <IconPicker
                                        value={data.icon}
                                        onChange={(icon) => setData('icon', icon)}
                                    />
                                    {errors.icon && (
                                        <p className="text-sm text-destructive">{errors.icon}</p>
                                    )}
                                    <p className="text-xs text-muted-foreground">
                                        Ikon visual untuk item menu
                                    </p>
                                </div>

                                {/* URL */}
                                <div className="space-y-2">
                                    <Label htmlFor="url">URL/Route</Label>
                                    <Input
                                        id="url"
                                        value={data.url}
                                        onChange={(e) => setData('url', e.target.value)}
                                        className={errors.url ? 'border-destructive' : ''}
                                        placeholder="contoh: /dashboard, /pengguna"
                                    />
                                    {errors.url && (
                                        <p className="text-sm text-destructive">{errors.url}</p>
                                    )}
                                    <p className="text-xs text-muted-foreground">
                                        Kosongkan untuk menu header tanpa link
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Organisasi */}
                        <div>
                            <h3 className="text-lg font-semibold mb-4">Organisasi</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Parent Menu */}
                                <div className="space-y-2">
                                    <Label htmlFor="parent_id">Menu Parent</Label>
                                    <Combobox
                                        options={[
                                            { value: '', label: '-- Menu Utama (Level 1) --' },
                                            ...parentMenus.map((parent) => ({
                                                value: String(parent.id),
                                                label: `${parent.level === 2 ? '  └─ ' : ''}${parent.name} ${parent.level === 1 ? '(Level 1)' : '(Level 2)'}`
                                            }))
                                        ]}
                                        value={String(data.parent_id)}
                                        onValueChange={(value) => setData('parent_id', value)}
                                        placeholder="Pilih menu parent..."
                                        searchPlaceholder="Cari menu..."
                                        emptyText="Menu tidak ditemukan."
                                        className={errors.parent_id ? 'border-destructive' : ''}
                                    />
                                    {errors.parent_id && (
                                        <p className="text-sm text-destructive">{errors.parent_id}</p>
                                    )}
                                    <p className="text-xs text-muted-foreground">
                                        Pilih parent untuk membuat submenu (Maksimal 3 level)
                                    </p>
                                </div>

                                {/* Group */}
                                <div className="space-y-2">
                                    <Label htmlFor="group">Grup/Kategori</Label>
                                    <Input
                                        id="group"
                                        value={data.group}
                                        onChange={(e) => setData('group', e.target.value)}
                                        className={errors.group ? 'border-destructive' : ''}
                                        placeholder="contoh: Utama, Manajemen, Pengaturan"
                                        list="group-suggestions"
                                    />
                                    <datalist id="group-suggestions">
                                        <option value="Utama" />
                                        <option value="Manajemen" />
                                        <option value="Pengaturan" />
                                        <option value="Sistem" />
                                    </datalist>
                                    {errors.group && (
                                        <p className="text-sm text-destructive">{errors.group}</p>
                                    )}
                                    <p className="text-xs text-muted-foreground">
                                        Digunakan untuk mengelompokkan menu di sidebar
                                    </p>
                                </div>

                                {/* Order */}
                                <div className="space-y-2">
                                    <Label htmlFor="order">
                                        Urutan Tampilan <span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        id="order"
                                        type="number"
                                        value={data.order}
                                        onChange={(e) => setData('order', parseInt(e.target.value) || 0)}
                                        className={errors.order ? 'border-destructive' : ''}
                                        min="0"
                                    />
                                    {errors.order && (
                                        <p className="text-sm text-destructive">{errors.order}</p>
                                    )}
                                    <p className="text-xs text-muted-foreground">
                                        Angka lebih kecil muncul lebih dulu
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Hak Akses & Izin */}
                        <div>
                            <h3 className="text-lg font-semibold mb-4">Hak Akses & Izin</h3>
                            <div className="space-y-4">
                                {/* Permission Selector */}
                                <div className="space-y-2">
                                    <Label htmlFor="permission">Hak Akses (Opsional)</Label>
                                    <Combobox
                                        options={[
                                            { value: '', label: '-- Tanpa Hak Akses (Akses Publik) --' },
                                            ...permissions.map((permission) => ({
                                                value: permission.slug,
                                                label: `${permission.name} (${permission.slug})`
                                            }))
                                        ]}
                                        value={data.permission}
                                        onValueChange={(value) => setData('permission', value)}
                                        placeholder="Pilih hak akses..."
                                        searchPlaceholder="Cari hak akses..."
                                        emptyText="Hak akses tidak ditemukan."
                                        className={errors.permission ? 'border-destructive' : ''}
                                    />
                                    {errors.permission && (
                                        <p className="text-sm text-destructive">{errors.permission}</p>
                                    )}
                                    <p className="text-xs text-muted-foreground">
                                        Kosongkan jika menu ini dapat diakses oleh semua pengguna yang sudah login
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Visibility */}
                        <div className="flex items-center space-x-2 p-4 border rounded-lg">
                            <Checkbox
                                id="is_active"
                                checked={data.is_active}
                                onCheckedChange={(checked) => setData('is_active', checked as boolean)}
                            />
                            <Label
                                htmlFor="is_active"
                                className="text-sm font-medium leading-none cursor-pointer"
                            >
                                Aktif - Menu akan terlihat di navigasi
                            </Label>
                        </div>

                        {/* Submit Buttons */}
                        <div className="flex gap-3 pt-4 border-t">
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Memperbarui...' : 'Perbarui Menu'}
                            </Button>
                            <Link href="/menus">
                                <Button type="button" variant="outline">
                                    Batal
                                </Button>
                            </Link>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

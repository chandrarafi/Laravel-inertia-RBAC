import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Combobox } from '@/components/ui/combobox';
import { IconPicker } from '@/components/icon-picker';
import { ArrowLeft, Info, Sparkles } from 'lucide-react';
import { FormEventHandler, useEffect, useState } from 'react';
import {
    Alert,
    AlertDescription,
} from '@/components/ui/alert';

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

interface MenuCreateProps {
    permissions: Permission[];
    parentMenus: ParentMenu[];
    nextOrder: number;
}

export default function MenuCreate({ permissions, parentMenus, nextOrder }: MenuCreateProps) {
    const [autoCreatePermission, setAutoCreatePermission] = useState(false);
    const [suggestedPermission, setSuggestedPermission] = useState('');

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        slug: '',
        url: '',
        icon: '',
        permission: '',
        parent_id: '',
        order: nextOrder || 0,
        group: '',
        is_active: true,
        create_permission: false,
        suggested_permission: '',
    });

    // Auto-generate slug from name
    useEffect(() => {
        if (data.name && !data.slug) {
            const slug = data.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '');
            setData('slug', slug);
        }
    }, [data.name]);

    // Auto-suggest permission slug
    useEffect(() => {
        if (data.name) {
            const permSlug = data.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '') + '.view';
            setSuggestedPermission(permSlug);
            setData('suggested_permission', permSlug);
        }
    }, [data.name]);

    // Auto-suggest URL from name
    const suggestURL = () => {
        if (data.name && !data.url) {
            const url = '/' + data.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '');
            setData('url', url);
        }
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        setData('create_permission', autoCreatePermission);
        post(route('menus.store'));
    };

    return (
        <AuthenticatedLayout header="Buat Menu">
            <Head title="Buat Menu" />

            <div className="space-y-6">
                {/* Help Alert */}
                <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                        <strong>Panduan Cepat:</strong> Isi nama menu dan sistem akan otomatis menghasilkan slug, URL, dan saran hak akses. 
                        Anda dapat menyesuaikannya sesuai kebutuhan.
                    </AlertDescription>
                </Alert>

                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>Tambah Menu Baru</CardTitle>
                                <CardDescription className="mt-1.5">
                                    Buat item menu baru untuk sistem navigasi Anda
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
                            {/* Basic Information */}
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
                                            autoFocus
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
                                        <Label htmlFor="slug">
                                            Slug <span className="text-muted-foreground text-xs">(otomatis)</span>
                                        </Label>
                                        <Input
                                            id="slug"
                                            value={data.slug}
                                            onChange={(e) => setData('slug', e.target.value)}
                                            className={errors.slug ? 'border-destructive' : ''}
                                            placeholder="dibuat otomatis dari nama"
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
                                        <Label htmlFor="url">
                                            URL/Route
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="ml-2 h-auto p-0 text-xs"
                                                onClick={suggestURL}
                                            >
                                                <Sparkles className="h-3 w-3 mr-1" />
                                                Isi Otomatis
                                            </Button>
                                        </Label>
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

                            {/* Organization */}
                            <div>
                                <h3 className="text-lg font-semibold mb-4">Organisasi</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Parent Menu */}
                                    <div className="space-y-2">
                                        <Label htmlFor="parent_id">Menu Parent</Label>
                                        <Combobox
                                            options={[
                                                { value: '', label: '-- Menu Utama (Level 1) --' },
                                                ...parentMenus.map((menu) => ({
                                                    value: String(menu.id),
                                                    label: `${menu.level === 2 ? '  └─ ' : ''}${menu.name} ${menu.level === 1 ? '(Level 1)' : '(Level 2)'}`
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
                                            Urutan Tampilan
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
                                            Angka lebih kecil muncul lebih dulu (saran: {nextOrder})
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Permission & Access */}
                            <div>
                                <h3 className="text-lg font-semibold mb-4">Hak Akses & Izin</h3>
                                <div className="space-y-4">
                                    {/* Auto-create Permission */}
                                    <div className="flex items-start space-x-3 p-4 border rounded-lg bg-muted/20">
                                        <Checkbox
                                            id="auto_permission"
                                            checked={autoCreatePermission}
                                            onCheckedChange={(checked) => setAutoCreatePermission(checked as boolean)}
                                        />
                                        <div className="space-y-1 flex-1">
                                            <Label htmlFor="auto_permission" className="font-medium cursor-pointer">
                                                Buat hak akses otomatis: <code className="text-sm bg-muted px-2 py-0.5 rounded">{suggestedPermission}</code>
                                            </Label>
                                            <p className="text-xs text-muted-foreground">
                                                Otomatis membuat hak akses baru untuk menu ini sehingga pengguna dengan peran tertentu dapat mengaksesnya
                                            </p>
                                        </div>
                                    </div>

                                    {/* Permission Selector */}
                                    {!autoCreatePermission && (
                                        <div className="space-y-2">
                                            <Label htmlFor="permission">Hak Akses yang Ada (Opsional)</Label>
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
                                    )}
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
                                    {processing ? 'Membuat...' : 'Buat Menu'}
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
            </div>
        </AuthenticatedLayout>
    );
}

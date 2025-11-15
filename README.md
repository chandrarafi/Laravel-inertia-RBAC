# Laravel RBAC Boilerplate

Aplikasi boilerplate Laravel dengan sistem Role-Based Access Control (RBAC) yang lengkap, menggunakan Laravel 12, Inertia.js, React, TypeScript, dan shadcn/ui.

## ✨ Fitur

- 🔐 **Authentication System** - Login/Logout yang aman
- 👥 **User Management** - CRUD lengkap untuk manajemen user
- 🛡️ **Role Management** - Kelola roles dengan mudah
- 🔑 **Permission Management** - Sistem permission yang fleksibel
- 🎨 **Modern UI** - Menggunakan komponen asli shadcn/ui dengan Tailwind CSS v4
- 🌓 **Dark/Light Mode** - Toggle theme dengan smooth transition
- ⚡ **Inertia.js** - SPA tanpa API, menggunakan React
- 📱 **Responsive Design** - Mobile-friendly
- 🎯 **TypeScript** - Type-safe frontend code

## 🛠️ Tech Stack

- **Backend**: Laravel 12
- **Frontend**: React 18 + TypeScript
- **Routing**: Inertia.js 2.0
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Icons**: Lucide React
- **Build Tool**: Vite

## 📋 Persyaratan

- PHP >= 8.2
- Composer
- Node.js >= 18
- MySQL/PostgreSQL/SQLite
- NPM atau Yarn

## 🚀 Instalasi

### 1. Clone Repository

```bash
git clone <repository-url>
cd <project-directory>
```

### 2. Install Dependencies

```bash
# Install PHP dependencies
composer install

# Install NPM dependencies
npm install
```

### 3. Setup Environment

```bash
# Copy file .env
cp .env.example .env

# Generate application key
php artisan key:generate
```

### 4. Konfigurasi Database

Edit file `.env` dan sesuaikan konfigurasi database:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=nama_database
DB_USERNAME=username
DB_PASSWORD=password
```

### 5. Run Migrations & Seeders

```bash
php artisan migrate --seed
```

Ini akan membuat:
- 3 default users (Super Admin, Admin, User)
- 3 roles (Super Admin, Admin, User)
- 12 permissions (users, roles, permissions CRUD)

### 6. Build Assets

```bash
# Development
npm run dev

# Production
npm run build
```

### 7. Jalankan Aplikasi

```bash
php artisan serve
```

Aplikasi akan berjalan di `http://localhost:8000`

## 👤 Default Users

Setelah seeding, Anda dapat login dengan:

| Role | Email | Password |
|------|-------|----------|
| Super Admin | superadmin@example.com | password |
| Admin | admin@example.com | password |
| User | user@example.com | password |

## 📁 Struktur Proyek

```
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Auth/
│   │   │   │   └── AuthController.php
│   │   │   ├── DashboardController.php
│   │   │   ├── UserController.php
│   │   │   ├── RoleController.php
│   │   │   └── PermissionController.php
│   │   └── Middleware/
│   │       ├── HandleInertiaRequests.php
│   │       ├── RoleMiddleware.php
│   │       └── PermissionMiddleware.php
│   └── Models/
│       ├── User.php
│       ├── Role.php
│       └── Permission.php
│
├── database/
│   ├── migrations/
│   │   ├── *_create_roles_table.php
│   │   ├── *_create_permissions_table.php
│   │   ├── *_create_role_user_table.php
│   │   └── *_create_permission_role_table.php
│   └── seeders/
│       └── RolePermissionSeeder.php
│
├── resources/
│   ├── css/
│   │   └── app.css
│   ├── js/
│   │   ├── components/
│   │   │   └── ui/
│   │   │       ├── button.tsx
│   │   │       ├── card.tsx
│   │   │       ├── input.tsx
│   │   │       ├── label.tsx
│   │   │       ├── table.tsx
│   │   │       └── badge.tsx
│   │   ├── Layouts/
│   │   │   └── AuthenticatedLayout.tsx
│   │   ├── Pages/
│   │   │   ├── Auth/
│   │   │   │   └── Login.tsx
│   │   │   ├── Dashboard/
│   │   │   │   └── Index.tsx
│   │   │   ├── Users/
│   │   │   │   ├── Index.tsx
│   │   │   │   ├── Create.tsx
│   │   │   │   └── Edit.tsx
│   │   │   ├── Roles/
│   │   │   │   ├── Index.tsx
│   │   │   │   ├── Create.tsx
│   │   │   │   └── Edit.tsx
│   │   │   └── Permissions/
│   │   │       ├── Index.tsx
│   │   │       ├── Create.tsx
│   │   │       └── Edit.tsx
│   │   ├── types/
│   │   │   └── index.d.ts
│   │   ├── lib/
│   │   │   └── utils.ts
│   │   └── app.tsx
│   └── views/
│       └── app.blade.php
│
└── routes/
    ├── web.php
    └── auth.php
```

## 🔒 RBAC System

### Models & Relationships

#### User Model
```php
$user->roles()              // Get user roles
$user->hasRole('admin')     // Check if user has role
$user->hasPermission('users.view')  // Check if user has permission
$user->getAllPermissions()  // Get all user permissions
$user->assignRole('admin')  // Assign role to user
$user->removeRole('admin')  // Remove role from user
```

#### Role Model
```php
$role->users()              // Get role users
$role->permissions()        // Get role permissions
$role->hasPermission('users.view')  // Check if role has permission
```

### Middleware

#### Role Middleware
```php
Route::middleware(['role:admin'])->group(function () {
    // Routes yang hanya bisa diakses oleh admin
});

// Multiple roles
Route::middleware(['role:admin,super-admin'])->group(function () {
    // Routes yang bisa diakses oleh admin atau super-admin
});
```

#### Permission Middleware
```php
Route::middleware(['permission:users.view'])->group(function () {
    // Routes yang hanya bisa diakses oleh user dengan permission users.view
});

// Multiple permissions (OR logic)
Route::middleware(['permission:users.view,users.create'])->group(function () {
    // Routes yang bisa diakses jika user memiliki salah satu permission
});
```

## 🎨 UI Components & Theme

Aplikasi ini menggunakan **[Red Theme](https://ui.shadcn.com/themes)** 🔴 dari shadcn/ui dengan **komponen asli** yang diinstall via CLI:

- **Theme** - Red theme dengan dark/light mode support
- **Button** - Berbagai variant (default, destructive, outline, ghost, link)
- **Card** - Untuk container konten
- **Table** - Untuk menampilkan data dengan @tanstack/react-table
- **Data Table** - Advanced table dengan sorting, filtering, dan pagination
- **Input** - Form input
- **Label** - Form label
- **Checkbox** - Checkbox dengan proper accessibility
- **Badge** - Untuk menampilkan status/tag
- **Dropdown Menu** - Menu dropdown untuk actions
- **Alert Dialog** - Modal konfirmasi untuk actions destructive
- **Sonner (Toast)** - Notifikasi success/error yang elegant
- **Theme Toggle** - Switch dark/light mode dengan red accent

### Data Table Features

Semua halaman index (Users, Roles, Permissions) menggunakan **Data Table pattern dari shadcn/ui** dengan fitur:

- ✅ **Nomor Urut** - Kolom nomor baris otomatis
- ✅ **Checkbox Selection** - Select all atau individual rows
- ✅ **Bulk Delete** - Hapus multiple items sekaligus dengan konfirmasi
- ✅ **Sorting** - Klik header untuk mengurutkan data (ascending/descending)
- ✅ **Searching** - Filter data secara client-side
- ✅ **Column Visibility** - Toggle kolom yang ingin ditampilkan
- ✅ **Pagination** - Navigate antar halaman dengan tombol Previous/Next
- ✅ **Selection Counter** - Menampilkan jumlah baris yang dipilih
- ✅ **Responsive** - Tampil optimal di berbagai ukuran layar

Powered by [@tanstack/react-table](https://tanstack.com/table/latest) v8.

### Alert Dialog & Toast Notifications

#### Alert Dialog
Digunakan untuk konfirmasi action yang destructive (delete):
- ✅ Modal konfirmasi dengan judul dan deskripsi
- ✅ Tombol Cancel dan Confirm
- ✅ Keyboard accessible (ESC untuk close)
- ✅ Focus trap untuk accessibility
- ✅ Smooth animations

#### Toast Notifications (Sonner)
Notifikasi yang muncul setelah action berhasil/gagal:
- ✅ **Success Toast** - Muncul saat create/update/delete berhasil
- ✅ **Error Toast** - Muncul saat ada error
- ✅ Auto-dismiss setelah beberapa detik
- ✅ Rich colors (green untuk success, red untuk error)
- ✅ Position: top-right
- ✅ Support dark mode
- ✅ Stackable (multiple toast bisa muncul bersamaan)

Flash messages dari Laravel otomatis ditampilkan sebagai toast notifications.

### Menambah Komponen Baru

Untuk menambahkan komponen shadcn/ui lainnya:

```bash
npx shadcn@latest add [component-name]

# Contoh:
npx shadcn@latest add dialog
npx shadcn@latest add select
npx shadcn@latest add checkbox
```

Lihat semua komponen yang tersedia di: https://ui.shadcn.com/docs/components

## 🌓 Dark Mode

Aplikasi ini sudah dilengkapi dengan dark mode menggunakan `next-themes`. User dapat toggle antara:
- **Light Mode** - Tema terang
- **Dark Mode** - Tema gelap
- **System** - Mengikuti preferensi sistem

Theme toggle tersedia di navbar setelah login. Theme preference akan tersimpan di localStorage.

## 📝 Cara Menambah Permission Baru

1. Tambahkan permission di seeder:
```php
Permission::create([
    'name' => 'View Posts',
    'slug' => 'posts.view',
    'description' => 'Can view posts',
]);
```

2. Assign ke role:
```php
$role->permissions()->attach($permission->id);
```

3. Proteksi route:
```php
Route::middleware(['permission:posts.view'])->group(function () {
    Route::resource('posts', PostController::class);
});
```

4. Cek di Blade/React:
```php
// PHP/Blade
@can('posts.view')
    <a href="/posts">View Posts</a>
@endcan

// React/Inertia
const { auth } = usePage<PageProps>().props;
const canViewPosts = auth.user.permissions?.includes('posts.view');
```

## 🔧 Development

### Menjalankan Development Server

```bash
# Terminal 1 - Laravel
php artisan serve

# Terminal 2 - Vite
npm run dev
```

### Build untuk Production

```bash
npm run build
```

### Code Formatting

```bash
# PHP (Laravel Pint)
./vendor/bin/pint

# TypeScript/React (jika menggunakan Prettier)
npm run format
```

## 📦 Package yang Digunakan

### Backend
- `laravel/framework` - Laravel framework
- `inertiajs/inertia-laravel` - Inertia.js Laravel adapter
- `tightenco/ziggy` - Route helper untuk JavaScript

### Frontend
- `@inertiajs/react` - Inertia.js React adapter
- `react` & `react-dom` - React library
- `@vitejs/plugin-react` - Vite React plugin
- `tailwindcss` - Utility-first CSS framework v4
- `@tanstack/react-table` - Headless table library untuk data table
- `sonner` - Toast notifications library
- `next-themes` - Theme management untuk dark mode
- `lucide-react` - Icon library
- `clsx` & `tailwind-merge` - Utility untuk className
- `class-variance-authority` - Variant management
- `@radix-ui/*` - Headless UI components (via shadcn/ui)

## 🤝 Kontribusi

Silakan buat pull request atau issue untuk improvement.

## 📚 Dokumentasi Tambahan

- `FEATURES.md` - Daftar lengkap semua fitur yang tersedia
- `CHANGELOG.md` - Catatan perubahan dan roadmap

## 🎓 Resources

- [Laravel Documentation](https://laravel.com/docs)
- [Inertia.js Documentation](https://inertiajs.com)
- [shadcn/ui Components](https://ui.shadcn.com/docs/components)
- [TanStack Table](https://tanstack.com/table/latest)
- [Tailwind CSS v4](https://tailwindcss.com/docs)

## 📄 License

MIT License

## 👨‍💻 Author

Dibuat dengan ❤️ menggunakan Laravel, Inertia.js, React, TypeScript, dan shadcn/ui

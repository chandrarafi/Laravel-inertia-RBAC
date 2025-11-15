<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Role;
use App\Models\Permission;
use App\Models\Menu;
use Illuminate\Support\Facades\Hash;

class RolePermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create Permissions
        $permissions = [
            // User permissions
            ['name' => 'View Users', 'slug' => 'users.view', 'description' => 'Can view users'],
            ['name' => 'Create Users', 'slug' => 'users.create', 'description' => 'Can create users'],
            ['name' => 'Edit Users', 'slug' => 'users.edit', 'description' => 'Can edit users'],
            ['name' => 'Delete Users', 'slug' => 'users.delete', 'description' => 'Can delete users'],
            
            // Role permissions
            ['name' => 'View Roles', 'slug' => 'roles.view', 'description' => 'Can view roles'],
            ['name' => 'Create Roles', 'slug' => 'roles.create', 'description' => 'Can create roles'],
            ['name' => 'Edit Roles', 'slug' => 'roles.edit', 'description' => 'Can edit roles'],
            ['name' => 'Delete Roles', 'slug' => 'roles.delete', 'description' => 'Can delete roles'],
            
            // Permission permissions
            ['name' => 'View Permissions', 'slug' => 'permissions.view', 'description' => 'Can view permissions'],
            ['name' => 'Create Permissions', 'slug' => 'permissions.create', 'description' => 'Can create permissions'],
            ['name' => 'Edit Permissions', 'slug' => 'permissions.edit', 'description' => 'Can edit permissions'],
            ['name' => 'Delete Permissions', 'slug' => 'permissions.delete', 'description' => 'Can delete permissions'],
            
            // Menu permissions
            ['name' => 'View Menus', 'slug' => 'menus.view', 'description' => 'Can view menus'],
            ['name' => 'Create Menus', 'slug' => 'menus.create', 'description' => 'Can create menus'],
            ['name' => 'Edit Menus', 'slug' => 'menus.edit', 'description' => 'Can edit menus'],
            ['name' => 'Delete Menus', 'slug' => 'menus.delete', 'description' => 'Can delete menus'],
            
            // Settings & Profile permissions
            ['name' => 'View Settings', 'slug' => 'settings.view', 'description' => 'Can view settings'],
            ['name' => 'View Profile', 'slug' => 'profil.view', 'description' => 'Can view profile'],
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(
                ['slug' => $permission['slug']],
                $permission
            );
        }

        // Create Roles
        $superAdminRole = Role::firstOrCreate(
            ['slug' => 'super-admin'],
            [
                'name' => 'Super Admin',
                'description' => 'Has full access to everything',
            ]
        );

        $adminRole = Role::firstOrCreate(
            ['slug' => 'admin'],
            [
                'name' => 'Admin',
                'description' => 'Has access to most features',
            ]
        );

        $userRole = Role::firstOrCreate(
            ['slug' => 'user'],
            [
                'name' => 'User',
                'description' => 'Basic user role',
            ]
        );

        // Assign all permissions to Super Admin
        $allPermissions = Permission::all();
        $superAdminRole->permissions()->sync($allPermissions->pluck('id'));

        // Assign some permissions to Admin
        $adminPermissions = Permission::whereIn('slug', [
            'users.view',
            'users.create',
            'users.edit',
            'roles.view',
            'permissions.view',
            'menus.view',
            'settings.view',
            'profil.view',
        ])->pluck('id');
        $adminRole->permissions()->sync($adminPermissions);

        // Assign only view permission to User role
        $userPermissions = Permission::whereIn('slug', [
            'users.view',
        ])->pluck('id');
        $userRole->permissions()->sync($userPermissions);

        // Create Super Admin User
        $superAdmin = User::firstOrCreate(
            ['email' => 'superadmin@example.com'],
            [
                'name' => 'Super Admin',
                'password' => Hash::make('password'),
            ]
        );
        $superAdmin->roles()->sync([$superAdminRole->id]);

        // Create Admin User
        $admin = User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin',
                'password' => Hash::make('password'),
            ]
        );
        $admin->roles()->sync([$adminRole->id]);

        // Create Regular User
        $user = User::firstOrCreate(
            ['email' => 'user@example.com'],
            [
                'name' => 'User',
                'password' => Hash::make('password'),
            ]
        );
        $user->roles()->sync([$userRole->id]);

        // Create Default Menus
        $this->createDefaultMenus();
    }

    /**
     * Create default menu structure
     */
    private function createDefaultMenus(): void
    {
        // Main group
        Menu::firstOrCreate(
            ['slug' => 'dashboard'],
            [
                'name' => 'Dashboard',
                'url' => '/dashboard',
                'icon' => 'LayoutDashboard',
                'order' => 1,
                'group' => 'Main',
                'permission' => null,
                'is_active' => true,
            ]
        );

        // Management group
        Menu::firstOrCreate(
            ['slug' => 'users'],
            [
                'name' => 'Users',
                'url' => '/users',
                'icon' => 'Users',
                'order' => 2,
                'group' => 'Management',
                'permission' => 'users.view',
                'is_active' => true,
            ]
        );

        Menu::firstOrCreate(
            ['slug' => 'roles'],
            [
                'name' => 'Roles',
                'url' => '/roles',
                'icon' => 'Shield',
                'order' => 3,
                'group' => 'Management',
                'permission' => 'roles.view',
                'is_active' => true,
            ]
        );

        Menu::firstOrCreate(
            ['slug' => 'permissions'],
            [
                'name' => 'Permissions',
                'url' => '/permissions',
                'icon' => 'Key',
                'order' => 4,
                'group' => 'Management',
                'permission' => 'permissions.view',
                'is_active' => true,
            ]
        );

        Menu::firstOrCreate(
            ['slug' => 'menus'],
            [
                'name' => 'Menus',
                'url' => '/menus',
                'icon' => 'Menu',
                'order' => 5,
                'group' => 'Management',
                'permission' => 'menus.view',
                'is_active' => true,
            ]
        );

        // Settings group
        $settingsMenu = Menu::firstOrCreate(
            ['slug' => 'settings'],
            [
                'name' => 'Settings',
                'url' => '/settings',
                'icon' => 'Settings',
                'order' => 6,
                'group' => 'Setting',
                'permission' => 'settings.view',
                'is_active' => true,
            ]
        );

        // Profile submenu under Settings
        Menu::firstOrCreate(
            ['slug' => 'profil'],
            [
                'name' => 'Profile',
                'url' => '/setting/profile',
                'icon' => 'User',
                'order' => 1,
                'group' => 'Setting',
                'permission' => 'profil.view',
                'parent_id' => $settingsMenu->id,
                'is_active' => true,
            ]
        );
    }
}
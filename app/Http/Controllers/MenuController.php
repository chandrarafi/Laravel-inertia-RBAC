<?php

namespace App\Http\Controllers;

use App\Models\Menu;
use App\Models\Permission;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class MenuController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $search = $request->input('search');

        $menus = Menu::with(['parent' => function ($query) {
                $query->select('id', 'name', 'parent_id')
                    ->with(['parent' => function ($q) {
                        $q->select('id', 'name', 'parent_id');
                    }]);
            }])
            ->withCount('children')
            ->when($search, function ($query, $search) {
                return $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', '%' . $search . '%')
                      ->orWhere('url', 'like', '%' . $search . '%')
                      ->orWhere('permission', 'like', '%' . $search . '%')
                      ->orWhere('group', 'like', '%' . $search . '%');
                });
            })
            ->orderBy('order')
            ->orderBy('parent_id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Menus/Index', [
            'menus' => $menus,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        // Get all level 1 and level 2 menus as potential parents (for 3-level support)
        $parentMenus = Menu::with('parent')
            ->where('is_active', true)
            ->where(function ($query) {
                // Level 1 menus (no parent)
                $query->whereNull('parent_id')
                    // OR Level 2 menus (has parent but parent has no parent)
                    ->orWhereHas('parent', function ($q) {
                        $q->whereNull('parent_id');
                    });
            })
            ->orderBy('order')
            ->get(['id', 'name', 'parent_id'])
            ->map(function ($menu) {
                return [
                    'id' => $menu->id,
                    'name' => $menu->name,
                    'parent_id' => $menu->parent_id,
                    'level' => $menu->parent_id === null ? 1 : 2,
                ];
            });
        
        $permissions = Permission::all(['id', 'name', 'slug']);

        // Get next order number
        $nextOrder = Menu::max('order') + 1;

        return Inertia::render('Menus/Create', [
            'parentMenus' => $parentMenus,
            'permissions' => $permissions,
            'nextOrder' => $nextOrder,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:menus,slug',
            'url' => 'nullable|string|max:255',
            'icon' => 'nullable|string|max:255',
            'permission' => 'nullable|string|max:255',
            'parent_id' => 'nullable|exists:menus,id',
            'order' => 'required|integer|min:0',
            'group' => 'nullable|string|max:255',
            'is_active' => 'boolean',
            'create_permission' => 'boolean',
        ]);

        // Validate max 3 levels: prevent creating level 4
        if (isset($validated['parent_id'])) {
            $parent = Menu::find($validated['parent_id']);
            if ($parent && $parent->parent_id !== null) {
                $grandparent = Menu::find($parent->parent_id);
                if ($grandparent && $grandparent->parent_id !== null) {
                    return back()->withErrors(['parent_id' => 'Menu hanya dapat memiliki maksimal 3 level. Silakan pilih menu level 1 atau 2 sebagai parent.']);
                }
            }
        }

        // Handle auto-create permission
        if ($request->boolean('create_permission') && $request->has('suggested_permission')) {
            $permissionSlug = $request->input('suggested_permission');
            $permissionName = 'View ' . ucfirst($validated['name']);
            
            $permission = Permission::firstOrCreate(
                ['slug' => $permissionSlug],
                [
                    'name' => $permissionName,
                    'description' => 'Can view ' . strtolower($validated['name']),
                ]
            );

            // Assign the new permission to Super Admin role
            $superAdminRole = \App\Models\Role::where('slug', 'super-admin')->first();
            if ($superAdminRole && !$superAdminRole->permissions->contains($permission->id)) {
                $superAdminRole->permissions()->attach($permission->id);
            }

            $validated['permission'] = $permissionSlug;
        }

        unset($validated['create_permission']);
        Menu::create($validated);

        return redirect()->route('menus.index')
            ->with('success', 'Menu berhasil ditambahkan.' . ($request->boolean('create_permission') ? ' Permission juga telah dibuat.' : ''));
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Menu $menu): Response
    {
        $menu->load(['parent', 'children']);
        
        // Get all level 1 and level 2 menus as potential parents (for 3-level support)
        // Exclude the current menu and its descendants to prevent circular reference
        $excludeIds = [$menu->id];
        $excludeIds = array_merge($excludeIds, $menu->children->pluck('id')->toArray());
        foreach ($menu->children as $child) {
            $excludeIds = array_merge($excludeIds, $child->children->pluck('id')->toArray());
        }
        
        $parentMenus = Menu::with('parent')
            ->where('is_active', true)
            ->whereNotIn('id', $excludeIds)
            ->where(function ($query) {
                // Level 1 menus (no parent)
                $query->whereNull('parent_id')
                    // OR Level 2 menus (has parent but parent has no parent)
                    ->orWhereHas('parent', function ($q) {
                        $q->whereNull('parent_id');
                    });
            })
            ->orderBy('order')
            ->get(['id', 'name', 'parent_id'])
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'name' => $item->name,
                    'parent_id' => $item->parent_id,
                    'level' => $item->parent_id === null ? 1 : 2,
                ];
            });
        
        $permissions = Permission::all(['id', 'name', 'slug']);

        return Inertia::render('Menus/Edit', [
            'menu' => $menu,
            'parentMenus' => $parentMenus,
            'permissions' => $permissions,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Menu $menu): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:menus,slug,' . $menu->id,
            'url' => 'nullable|string|max:255',
            'icon' => 'nullable|string|max:255',
            'permission' => 'nullable|string|max:255',
            'parent_id' => 'nullable|exists:menus,id',
            'order' => 'required|integer|min:0',
            'group' => 'nullable|string|max:255',
            'is_active' => 'boolean',
        ]);

        // Prevent self-referencing
        if (isset($validated['parent_id']) && $validated['parent_id'] == $menu->id) {
            return back()->withErrors(['parent_id' => 'Menu tidak bisa menjadi parent dari dirinya sendiri.']);
        }

        // Validate max 3 levels: prevent creating level 4
        if (isset($validated['parent_id'])) {
            $parent = Menu::find($validated['parent_id']);
            if ($parent && $parent->parent_id !== null) {
                $grandparent = Menu::find($parent->parent_id);
                if ($grandparent && $grandparent->parent_id !== null) {
                    return back()->withErrors(['parent_id' => 'Menu hanya dapat memiliki maksimal 3 level. Silakan pilih menu level 1 atau 2 sebagai parent.']);
                }
            }
        }

        $menu->update($validated);

        return redirect()->route('menus.index')
            ->with('success', 'Menu berhasil diupdate.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Menu $menu): RedirectResponse
    {
        $menu->delete();

        return redirect()->route('menus.index')
            ->with('success', 'Menu berhasil dihapus.');
    }

    /**
     * Bulk delete menus.
     */
    public function bulkDelete(Request $request): RedirectResponse
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:menus,id',
        ]);

        Menu::whereIn('id', $request->ids)->delete();

        return redirect()->route('menus.index')
            ->with('success', count($request->ids) . ' menu berhasil dihapus.');
    }
}

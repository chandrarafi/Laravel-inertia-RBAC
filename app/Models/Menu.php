<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Menu extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'url',
        'icon',
        'permission',
        'parent_id',
        'order',
        'group',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'order' => 'integer',
    ];

    /**
     * Boot the model.
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($menu) {
            if (empty($menu->slug)) {
                $menu->slug = Str::slug($menu->name);
                
                // Ensure uniqueness
                $originalSlug = $menu->slug;
                $count = 1;
                while (self::where('slug', $menu->slug)->exists()) {
                    $menu->slug = $originalSlug . '-' . $count;
                    $count++;
                }
            }
        });

        static::updating(function ($menu) {
            if ($menu->isDirty('name') && empty($menu->slug)) {
                $menu->slug = Str::slug($menu->name);
                
                // Ensure uniqueness (excluding current record)
                $originalSlug = $menu->slug;
                $count = 1;
                while (self::where('slug', $menu->slug)->where('id', '!=', $menu->id)->exists()) {
                    $menu->slug = $originalSlug . '-' . $count;
                    $count++;
                }
            }
        });
    }

    /**
     * Get the parent menu.
     */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(Menu::class, 'parent_id');
    }

    /**
     * Get the children menus.
     */
    public function children(): HasMany
    {
        return $this->hasMany(Menu::class, 'parent_id')->orderBy('order');
    }

    /**
     * Get all active menus ordered (supports 3 levels).
     */
    public static function getActiveMenus()
    {
        return self::where('is_active', true)
            ->whereNull('parent_id')
            ->with(['children' => function ($query) {
                $query->where('is_active', true)
                    ->orderBy('order')
                    ->with(['children' => function ($q) {
                        $q->where('is_active', true)->orderBy('order');
                    }]);
            }])
            ->orderBy('order')
            ->get();
    }

    /**
     * Build menu tree structure (supports 3 levels).
     */
    public static function buildMenuTree($userPermissions = [])
    {
        $menus = self::getActiveMenus();
        
        return $menus->filter(function ($menu) use ($userPermissions) {
            return self::canAccessMenu($menu, $userPermissions);
        })->map(function ($menu) use ($userPermissions) {
            $menuData = [
                'id' => $menu->id,
                'name' => $menu->name,
                'url' => $menu->url,
                'icon' => $menu->icon,
                'permission' => $menu->permission,
                'group' => $menu->group,
            ];

            if ($menu->children->isNotEmpty()) {
                $menuData['children'] = $menu->children
                    ->filter(function ($child) use ($userPermissions) {
                        return self::canAccessMenu($child, $userPermissions);
                    })
                    ->map(function ($child) use ($userPermissions) {
                        $childData = [
                            'id' => $child->id,
                            'name' => $child->name,
                            'url' => $child->url,
                            'icon' => $child->icon,
                            'permission' => $child->permission,
                        ];

                        // Level 3 (grandchildren)
                        if ($child->children->isNotEmpty()) {
                            $childData['children'] = $child->children
                                ->filter(function ($grandchild) use ($userPermissions) {
                                    return self::canAccessMenu($grandchild, $userPermissions);
                                })
                                ->map(function ($grandchild) {
                                    return [
                                        'id' => $grandchild->id,
                                        'name' => $grandchild->name,
                                        'url' => $grandchild->url,
                                        'icon' => $grandchild->icon,
                                        'permission' => $grandchild->permission,
                                    ];
                                })
                                ->values()
                                ->toArray();
                        }

                        return $childData;
                    })
                    ->values()
                    ->toArray();
            }

            return $menuData;
        })->values()->toArray();
    }

    /**
     * Check if user can access menu based on permission.
     */
    private static function canAccessMenu($menu, $userPermissions)
    {
        if (!$menu->permission) {
            return true;
        }

        return in_array($menu->permission, $userPermissions);
    }

    /**
     * Get menu level (1, 2, or 3).
     */
    public function getLevel()
    {
        if ($this->parent_id === null) {
            return 1; // Root level
        }

        $parent = $this->parent;
        if ($parent && $parent->parent_id === null) {
            return 2; // Second level
        }

        return 3; // Third level
    }
}

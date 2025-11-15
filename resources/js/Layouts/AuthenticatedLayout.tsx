import { PropsWithChildren, ReactNode, useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import * as Icons from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function AuthenticatedLayout({ 
    children,
    header 
}: PropsWithChildren<{ header?: ReactNode }>) {
    const { auth, flash, navigationMenus, url } = usePage<PageProps>().props;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({});
    
    const currentPath = url || window.location.pathname;

    // Show flash messages
    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    // Helper to get icon component
    const getIconComponent = (iconName: string) => {
        const IconComponent = (Icons as any)[iconName];
        return IconComponent || Icons.Circle;
    };

    // Toggle menu expansion
    const toggleMenu = (menuName: string) => {
        setExpandedMenus(prev => ({
            ...prev,
            [menuName]: !prev[menuName]
        }));
    };

    // Check if menu or any of its children/grandchildren is active
    const isMenuActive = (item: any): boolean => {
        if (item.href === currentPath) return true;
        
        if (item.children && item.children.length > 0) {
            return item.children.some((child: any) => {
                if (child.url === currentPath) return true;
                
                if (child.children && child.children.length > 0) {
                    return child.children.some((grandChild: any) => 
                        grandChild.url === currentPath
                    );
                }
                return false;
            });
        }
        return false;
    };

    // Group menus by group field - ensure menus is always an array
    interface NavGroup {
        title: string;
        items: Array<{
            name: string;
            href: string;
            icon: any;
            children: any[];
        }>;
    }

    const menuArray = Array.isArray(navigationMenus) ? navigationMenus : [];
    
    const navigationGroups: NavGroup[] = menuArray.reduce((groups: NavGroup[], menu: any) => {
        if (!menu || !menu.name) return groups; // Skip invalid menu items
        
        const groupName = menu.group || 'Other';
        let group = groups.find((g: NavGroup) => g.title === groupName);
        
        if (!group) {
            group = { title: groupName, items: [] };
            groups.push(group);
        }
        
        group.items.push({
            name: menu.name,
            href: menu.url || '#',
            icon: getIconComponent(menu.icon || 'Circle'),
            children: menu.children || []
        });
        
        return groups;
    }, [] as NavGroup[]);

    return (
        <div className="min-h-screen bg-background">
            {/* Mobile sidebar */}
            <div className={cn(
                "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm lg:hidden",
                sidebarOpen ? "block" : "hidden"
            )}>
                <div className="fixed inset-y-0 left-0 w-64 bg-card border-r">
                    <div className="flex items-center justify-between h-16 px-6 border-b">
                        <h2 className="text-xl font-bold">RBAC Admin</h2>
                        <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => setSidebarOpen(false)}
                        >
                            <Icons.X className="h-6 w-6" />
                        </Button>
                    </div>
                    <nav className="px-4 py-4 space-y-6">
                        {navigationGroups.map((group) => (
                            <div key={group.title}>
                                <h3 className="px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                                    {group.title}
                                </h3>
                                <div className="space-y-1">
                                    {group.items.map((item) => {
                                        const isActive = isMenuActive(item);
                                        const hasChildren = item.children && item.children.length > 0;
                                        const isExpanded = expandedMenus[item.name] ?? true;
                                        
                                        return (
                                            <div key={item.name}>
                                                {/* Menu with children = toggle only, no link */}
                                                {hasChildren ? (
                                                    <button
                                                        onClick={() => toggleMenu(item.name)}
                                                        className={cn(
                                                            "w-full flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200",
                                                            isActive
                                                                ? "bg-primary text-primary-foreground shadow-sm"
                                                                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                                                        )}
                                                    >
                                                        <div className="flex items-center">
                                                            <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                                                            {item.name}
                                                        </div>
                                                        {isExpanded ? (
                                                            <Icons.ChevronDown className="h-4 w-4" />
                                                        ) : (
                                                            <Icons.ChevronRight className="h-4 w-4" />
                                                        )}
                                                    </button>
                                                ) : (
                                                    /* Menu without children = normal link */
                                                    <Link
                                                        href={item.href}
                                                        className={cn(
                                                            "flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200",
                                                            isActive
                                                                ? "bg-primary text-primary-foreground shadow-sm"
                                                                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                                                        )}
                                                    >
                                                        <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                                                        {item.name}
                                                    </Link>
                                                )}
                                                
                                                {/* Submenu Level 2 */}
                                                {hasChildren && isExpanded && (
                                                    <div className="ml-8 mt-1 space-y-1">
                                                        {item.children.map((child: any) => {
                                                            const childActive = child.url === currentPath;
                                                            const childOrGrandchildActive = childActive || (child.children && child.children.length > 0 && child.children.some((gc: any) => gc.url === currentPath));
                                                            const hasGrandChildren = child.children && child.children.length > 0;
                                                            const isChildExpanded = expandedMenus[child.name] ?? true;
                                                            const ChildIcon = child.icon ? getIconComponent(child.icon) : Icons.Circle;
                                                            
                                                            return (
                                                                <div key={child.name}>
                                                                    {hasGrandChildren ? (
                                                                        <button
                                                                            onClick={() => toggleMenu(child.name)}
                                                                            className={cn(
                                                                                "w-full flex items-center justify-between px-4 py-2 text-sm rounded-lg transition-all duration-200",
                                                                                childOrGrandchildActive
                                                                                    ? "bg-primary/10 text-primary font-medium"
                                                                                    : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground"
                                                                            )}
                                                                        >
                                                                            <div className="flex items-center">
                                                                                <ChildIcon className="mr-2 h-4 w-4 flex-shrink-0" />
                                                                                {child.name}
                                                                            </div>
                                                                            {isChildExpanded ? (
                                                                                <Icons.ChevronDown className="h-3 w-3" />
                                                                            ) : (
                                                                                <Icons.ChevronRight className="h-3 w-3" />
                                                                            )}
                                                                        </button>
                                                                    ) : (
                                                                        <Link
                                                                            href={child.url || '#'}
                                                                            className={cn(
                                                                                "flex items-center px-4 py-2 text-sm rounded-lg transition-all duration-200",
                                                                                childActive
                                                                                    ? "bg-primary/10 text-primary font-medium"
                                                                                    : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground"
                                                                            )}
                                                                        >
                                                                            <ChildIcon className="mr-2 h-4 w-4 flex-shrink-0" />
                                                                            {child.name}
                                                                        </Link>
                                                                    )}
                                                                    
                                                                    {/* Submenu Level 3 */}
                                                                    {hasGrandChildren && isChildExpanded && (
                                                                        <div className="ml-6 mt-1 space-y-1">
                                                                            {child.children.map((grandChild: any) => {
                                                                                const grandChildActive = grandChild.url === currentPath;
                                                                                const GrandChildIcon = grandChild.icon ? getIconComponent(grandChild.icon) : Icons.Circle;
                                                                                return (
                                                                                    <Link
                                                                                        key={grandChild.name}
                                                                                        href={grandChild.url || '#'}
                                                                                        className={cn(
                                                                                            "flex items-center px-4 py-2 text-xs rounded-lg transition-all duration-200",
                                                                                            grandChildActive
                                                                                                ? "bg-primary/10 text-primary font-medium"
                                                                                                : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground"
                                                                                        )}
                                                                                    >
                                                                                        <GrandChildIcon className="mr-2 h-3 w-3 flex-shrink-0" />
                                                                                        {grandChild.name}
                                                                                    </Link>
                                                                                );
                                                                            })}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </nav>
                </div>
            </div>

            {/* Desktop sidebar */}
            <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
                <div className="flex flex-col flex-grow bg-card border-r overflow-y-auto">
                    <div className="flex items-center h-16 px-6 border-b">
                        <h2 className="text-xl font-bold">RBAC Admin</h2>
                    </div>
                    <nav className="flex-1 px-4 py-4 space-y-6">
                        {navigationGroups.map((group) => (
                            <div key={group.title}>
                                <h3 className="px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                                    {group.title}
                                </h3>
                                <div className="space-y-1">
                                    {group.items.map((item) => {
                                        const isActive = isMenuActive(item);
                                        const hasChildren = item.children && item.children.length > 0;
                                        const isExpanded = expandedMenus[item.name] ?? true;
                                        
                                        return (
                                            <div key={item.name}>
                                                {/* Menu with children = toggle only, no link */}
                                                {hasChildren ? (
                                                    <button
                                                        onClick={() => toggleMenu(item.name)}
                                                        className={cn(
                                                            "w-full flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200",
                                                            isActive
                                                                ? "bg-primary text-primary-foreground shadow-sm"
                                                                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                                                        )}
                                                    >
                                                        <div className="flex items-center">
                                                            <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                                                            {item.name}
                                                        </div>
                                                        {isExpanded ? (
                                                            <Icons.ChevronDown className="h-4 w-4" />
                                                        ) : (
                                                            <Icons.ChevronRight className="h-4 w-4" />
                                                        )}
                                                    </button>
                                                ) : (
                                                    /* Menu without children = normal link */
                                                    <Link
                                                        href={item.href}
                                                        className={cn(
                                                            "flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200",
                                                            isActive
                                                                ? "bg-primary text-primary-foreground shadow-sm"
                                                                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                                                        )}
                                                    >
                                                        <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                                                        {item.name}
                                                    </Link>
                                                )}
                                                
                                                {/* Submenu Level 2 */}
                                                {hasChildren && isExpanded && (
                                                    <div className="ml-8 mt-1 space-y-1">
                                                        {item.children.map((child: any) => {
                                                            const childActive = child.url === currentPath;
                                                            const childOrGrandchildActive = childActive || (child.children && child.children.length > 0 && child.children.some((gc: any) => gc.url === currentPath));
                                                            const hasGrandChildren = child.children && child.children.length > 0;
                                                            const isChildExpanded = expandedMenus[child.name] ?? true;
                                                            const ChildIcon = child.icon ? getIconComponent(child.icon) : Icons.Circle;
                                                            
                                                            return (
                                                                <div key={child.name}>
                                                                    {hasGrandChildren ? (
                                                                        <button
                                                                            onClick={() => toggleMenu(child.name)}
                                                                            className={cn(
                                                                                "w-full flex items-center justify-between px-4 py-2 text-sm rounded-lg transition-all duration-200",
                                                                                childOrGrandchildActive
                                                                                    ? "bg-primary/10 text-primary font-medium"
                                                                                    : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground"
                                                                            )}
                                                                        >
                                                                            <div className="flex items-center">
                                                                                <ChildIcon className="mr-2 h-4 w-4 flex-shrink-0" />
                                                                                {child.name}
                                                                            </div>
                                                                            {isChildExpanded ? (
                                                                                <Icons.ChevronDown className="h-3 w-3" />
                                                                            ) : (
                                                                                <Icons.ChevronRight className="h-3 w-3" />
                                                                            )}
                                                                        </button>
                                                                    ) : (
                                                                        <Link
                                                                            href={child.url || '#'}
                                                                            className={cn(
                                                                                "flex items-center px-4 py-2 text-sm rounded-lg transition-all duration-200",
                                                                                childActive
                                                                                    ? "bg-primary/10 text-primary font-medium"
                                                                                    : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground"
                                                                            )}
                                                                        >
                                                                            <ChildIcon className="mr-2 h-4 w-4 flex-shrink-0" />
                                                                            {child.name}
                                                                        </Link>
                                                                    )}
                                                                    
                                                                    {/* Submenu Level 3 */}
                                                                    {hasGrandChildren && isChildExpanded && (
                                                                        <div className="ml-6 mt-1 space-y-1">
                                                                            {child.children.map((grandChild: any) => {
                                                                                const grandChildActive = grandChild.url === currentPath;
                                                                                const GrandChildIcon = grandChild.icon ? getIconComponent(grandChild.icon) : Icons.Circle;
                                                                                return (
                                                                                    <Link
                                                                                        key={grandChild.name}
                                                                                        href={grandChild.url || '#'}
                                                                                        className={cn(
                                                                                            "flex items-center px-4 py-2 text-xs rounded-lg transition-all duration-200",
                                                                                            grandChildActive
                                                                                                ? "bg-primary/10 text-primary font-medium"
                                                                                                : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground"
                                                                                        )}
                                                                                    >
                                                                                        <GrandChildIcon className="mr-2 h-3 w-3 flex-shrink-0" />
                                                                                        {grandChild.name}
                                                                                    </Link>
                                                                                );
                                                                            })}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </nav>
                </div>
            </div>

            {/* Main content */}
            <div className="lg:pl-64">
                {/* Top nav */}
                <div className="sticky top-0 z-10 flex h-16 bg-card border-b">
                    <button
                        type="button"
                        className="px-4 text-muted-foreground lg:hidden"
                        onClick={() => setSidebarOpen(true)}
                    >
                        <Icons.Menu className="h-6 w-6" />
                    </button>
                    
                    <div className="flex flex-1 justify-between px-4">
                        <div className="flex flex-1 items-center">
                            {header && (
                                <h1 className="text-xl font-semibold">{header}</h1>
                            )}
                        </div>
                        <div className="ml-4 flex items-center gap-x-4">
                            <ThemeToggle />
                            <div className="flex items-center gap-x-2">
                                <Icons.User className="h-5 w-5 text-muted-foreground" />
                                <span className="text-sm font-medium">
                                    {auth.user.name}
                                </span>
                            </div>
                            <Link
                                href="/logout"
                                method="post"
                                as="button"
                                className="flex items-center gap-x-2 text-sm font-medium hover:text-primary"
                            >
                                <Icons.LogOut className="h-5 w-5" />
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Page content */}
                <main className="py-6">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}

import { useState } from 'react';
import * as Icons from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

// Popular icons for menus
const POPULAR_ICONS = [
    'LayoutDashboard', 'Users', 'Shield', 'Key', 'Menu', 'Settings',
    'User', 'Home', 'FileText', 'Database', 'Server', 'Package',
    'ShoppingCart', 'CreditCard', 'DollarSign', 'TrendingUp',
    'BarChart', 'PieChart', 'Activity', 'Bell', 'Mail', 'MessageSquare',
    'Calendar', 'Clock', 'MapPin', 'Globe', 'Image', 'File',
    'Folder', 'Upload', 'Download', 'Search', 'Filter', 'Plus',
    'Edit', 'Trash2', 'Archive', 'Star', 'Heart', 'Bookmark',
    'Tag', 'Flag', 'Lock', 'Unlock', 'Eye', 'EyeOff',
    'Check', 'X', 'AlertCircle', 'Info', 'HelpCircle', 'Zap'
];

interface IconPickerProps {
    value?: string;
    onChange: (icon: string) => void;
}

export function IconPicker({ value, onChange }: IconPickerProps) {
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);

    const filteredIcons = search
        ? POPULAR_ICONS.filter(icon =>
              icon.toLowerCase().includes(search.toLowerCase())
          )
        : POPULAR_ICONS;

    const getIconComponent = (iconName: string) => {
        const IconComponent = (Icons as any)[iconName];
        return IconComponent || Icons.Circle;
    };

    const SelectedIcon = value ? getIconComponent(value) : Icons.Circle;

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between"
                >
                    <div className="flex items-center gap-2">
                        <SelectedIcon className="h-4 w-4" />
                        <span>{value || 'Select icon...'}</span>
                    </div>
                    <Icons.ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[400px] p-0" align="start">
                <div className="p-2 border-b">
                    <Input
                        placeholder="Search icons..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="h-9"
                    />
                </div>
                <ScrollArea className="h-[300px]">
                    <div className="grid grid-cols-6 gap-2 p-2">
                        {filteredIcons.map((iconName) => {
                            const IconComponent = getIconComponent(iconName);
                            return (
                                <button
                                    key={iconName}
                                    onClick={() => {
                                        onChange(iconName);
                                        setOpen(false);
                                    }}
                                    className={cn(
                                        "flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-accent transition-colors",
                                        value === iconName && "bg-primary/10 text-primary"
                                    )}
                                    title={iconName}
                                >
                                    <IconComponent className="h-5 w-5" />
                                    <span className="text-[10px] text-center truncate w-full">
                                        {iconName}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    {filteredIcons.length === 0 && (
                        <div className="text-center text-sm text-muted-foreground py-6">
                            No icons found.
                        </div>
                    )}
                </ScrollArea>
            </PopoverContent>
        </Popover>
    );
}



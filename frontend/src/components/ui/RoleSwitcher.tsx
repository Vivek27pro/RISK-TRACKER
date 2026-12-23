import React from 'react';
import { ChevronDown, Check, UserCircle } from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';

type UserRole = 'mentor' | 'teacher' | 'student' | 'parent';

interface RoleSwitcherProps {
    currentRole: UserRole;
    availableRoles: UserRole[];
    onRoleChange: (role: UserRole) => void;
    className?: string;
}

const SWITCHABLE_ROLES: UserRole[] = ['mentor', 'teacher'];

export function RoleSwitcher({ currentRole, availableRoles, onRoleChange, className = '' }: RoleSwitcherProps) {
    // Switch Role is only available for mentor and teacher roles
    if (!SWITCHABLE_ROLES.includes(currentRole)) return null;
    if (availableRoles.length <= 1) return null;

    const getRoleLabel = (role: UserRole) => {
        return role.charAt(0).toUpperCase() + role.slice(1);
    };

    return (
        <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
                <button
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors ${className}`}
                >
                    <UserCircle className="size-4 text-slate-500" />
                    <span className="text-sm font-medium text-slate-700">
                        Switch Role
                    </span>
                    <ChevronDown className="size-4 text-slate-400" />
                </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
                <DropdownMenu.Content
                    className="min-w-[160px] bg-white rounded-lg shadow-lg border border-slate-200 p-1 z-50 animate-in fade-in zoom-in-95 duration-200"
                    sideOffset={5}
                >
                    <DropdownMenu.Label className="px-2 py-1.5 text-xs font-semibold text-slate-500">
                        Switch Role
                    </DropdownMenu.Label>

                    {availableRoles.map((role) => (
                        <DropdownMenu.Item
                            key={role}
                            onClick={() => onRoleChange(role)}
                            className="flex items-center justify-between px-2 py-2 text-sm text-slate-700 rounded-md hover:bg-slate-100 cursor-pointer outline-none"
                        >
                            <span>{getRoleLabel(role)}</span>
                            {currentRole === role && <Check className="size-4 text-slate-900" />}
                        </DropdownMenu.Item>
                    ))}
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
}

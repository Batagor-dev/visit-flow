<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class UserSeeder extends Seeder
{
    /**
     * Seed permission, role, dan akun demo awal.
     */
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'activities.view-all',
            'activities.create',
            'activities.assign-sales',
            'activities.update-own',
            'activities.update-any',
            'activities.delete',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate([
                'name' => $permission,
                'guard_name' => 'web',
            ]);
        }

        $adminRole = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
        $salesRole = Role::firstOrCreate(['name' => 'sales', 'guard_name' => 'web']);

        $adminRole->syncPermissions($permissions);
        $salesRole->syncPermissions([
            'activities.create',
            'activities.update-own',
        ]);

        $users = [
            [
                'name' => 'Admin VisitFlow',
                'email' => 'admin@visitflow.test',
                'role' => $adminRole,
            ],
            [
                'name' => 'Daniel Carter',
                'email' => 'sales1@visitflow.test',
                'role' => $salesRole,
            ],
            [
                'name' => 'Sarah Jenkins',
                'email' => 'sales2@visitflow.test',
                'role' => $salesRole,
            ],
        ];

        foreach ($users as $data) {
            $user = User::firstOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['name'],
                    'password' => Hash::make('password'),
                    'email_verified_at' => now(),
                ]
            );

            $user->syncRoles([$data['role']]);
        }
    }
}

<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class UserSeeder extends Seeder
{
    /**
     * Seed dummy roles and users.
     */
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $adminRole = Role::firstOrCreate(['name' => 'admin']);
        $salesRole = Role::firstOrCreate(['name' => 'sales']);

        $users = [
            [
                'name' => 'Admin VisitFlow',
                'email' => 'admin@visitflow.test',
                'role' => $adminRole,
            ],
            [
                'name' => 'Sales Satu',
                'email' => 'sales1@visitflow.test',
                'role' => $salesRole,
            ],
            [
                'name' => 'Sales Dua',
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

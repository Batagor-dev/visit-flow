<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class DashboardApiTest extends TestCase
{
    use DatabaseTransactions;

    public function test_dashboard_endpoint_requires_authentication(): void
    {
        $this->getJson('/api/dashboard')->assertUnauthorized();
    }

    public function test_authenticated_user_can_fetch_dashboard_summary(): void
    {
        $adminRole = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);

        $user = User::factory()->create([
            'name' => 'Admin Tester',
            'email' => 'admintester@visitflow.test',
        ]);
        $user->assignRole($adminRole);

        Sanctum::actingAs($user);

        $this->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonStructure([
                'user' => ['id', 'name', 'email', 'roles'],
                'stats' => ['total_plans', 'visited', 'not_visited'],
            ])
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonPath('user.name', 'Admin Tester')
            ->assertJsonPath('user.email', 'admintester@visitflow.test')
            ->assertJsonPath('user.roles.0', 'admin');
    }
}

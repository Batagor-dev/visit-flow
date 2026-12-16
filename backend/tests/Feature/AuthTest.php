<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use DatabaseTransactions;

    public function test_csrf_cookie_endpoint_returns_no_content_with_xsrf_cookie(): void
    {
        $response = $this->get('/sanctum/csrf-cookie');

        $response->assertNoContent()
            ->assertCookie('XSRF-TOKEN');
    }

    public function test_unauthenticated_requests_to_protected_endpoints_are_rejected(): void
    {
        $this->getJson('/api/user')->assertUnauthorized();
        $this->getJson('/api/dashboard')->assertUnauthorized();
    }

    public function test_login_requires_email_and_password(): void
    {
        $this->postJson('/login', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_user_can_login_check_auth_fetch_profile_and_logout(): void
    {
        $salesRole = Role::firstOrCreate(['name' => 'sales', 'guard_name' => 'web']);

        $user = User::factory()->create([
            'email' => 'loginuser@visitflow.test',
            'password' => Hash::make('secret123'),
        ]);
        $user->assignRole($salesRole);

        $this->getJson('/api/auth/check')
            ->assertOk()
            ->assertJson(['authenticated' => false]);

        $this->postJson('/login', [
            'email' => 'loginuser@visitflow.test',
            'password' => 'secret123',
        ])->assertOk();

        $this->assertAuthenticatedAs($user);

        $this->getJson('/api/auth/check')
            ->assertOk()
            ->assertJson(['authenticated' => true]);

        $this->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('id', $user->id)
            ->assertJsonPath('email', 'loginuser@visitflow.test')
            ->assertJsonPath('roles.0.name', 'sales');

        $this->postJson('/logout')->assertNoContent();
        $this->assertGuest();

        // Simulate a fresh request lifecycle for the resolved Sanctum guard singleton
        $this->app['auth']->forgetGuards();

        $this->getJson('/api/auth/check')
            ->assertOk()
            ->assertJson(['authenticated' => false]);
    }

    public function test_user_cannot_login_with_invalid_password(): void
    {
        User::factory()->create([
            'email' => 'wrongpass@visitflow.test',
            'password' => Hash::make('secret123'),
        ]);

        $this->postJson('/login', [
            'email' => 'wrongpass@visitflow.test',
            'password' => 'wrong-password',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);

        $this->assertGuest();
    }
}

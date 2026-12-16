<?php

namespace Tests\Feature;

use App\Models\Activity;
use App\Models\Entity;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class ActivityCrudTest extends TestCase
{
    use DatabaseTransactions;

    public function test_unauthenticated_crud_requests_return_401(): void
    {
        $this->getJson('/api/activities')->assertUnauthorized();
        $this->postJson('/api/activities', [])->assertUnauthorized();
        $this->patchJson('/api/activities/1', ['status' => 'VISITED'])->assertUnauthorized();
    }

    public function test_create_activity_validates_required_and_invalid_inputs(): void
    {
        $salesRole = Role::firstOrCreate(['name' => 'sales', 'guard_name' => 'web']);
        $sales = User::factory()->create();
        $sales->assignRole($salesRole);

        Sanctum::actingAs($sales);

        $this->postJson('/api/activities', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['entity_id', 'segment', 'visit_date']);

        $this->postJson('/api/activities', [
            'entityId' => 'ent-tidak-ada',
            'segment' => 'INVALID',
            'visitDate' => 'not-a-date',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['segment', 'visit_date']);
    }

    public function test_sales_can_create_activity_from_master_and_fallback_entity(): void
    {
        $salesRole = Role::firstOrCreate(['name' => 'sales', 'guard_name' => 'web']);
        $sales = User::factory()->create(['name' => 'Sales CRUD']);
        $sales->assignRole($salesRole);

        $entity = Entity::where('code', 'ent-001')->firstOrFail();

        Sanctum::actingAs($sales);

        // From master entity uuid
        $this->postJson('/api/activities', [
            'entityId' => $entity->uuid,
            'segment' => 'B2G',
            'visitDate' => '2026-06-10',
            'notes' => 'Initial visit plan',
        ])
            ->assertCreated()
            ->assertJsonPath('data.entity', 'Metro Public Service Office')
            ->assertJsonPath('data.entity_id', $entity->uuid)
            ->assertJsonPath('data.status', 'NOT_VISITED')
            ->assertJsonPath('data.sales', 'Sales CRUD');

        // From fallback history (without master entity_id)
        $this->postJson('/api/activities', [
            'entity_name' => 'Toko Riwayat Mandiri',
            'entity_type' => 'Perusahaan',
            'entity_region' => 'Bogor',
            'segment' => 'B2B',
            'visit_date' => '2026-06-12',
        ])
            ->assertCreated()
            ->assertJsonPath('data.entity', 'Toko Riwayat Mandiri')
            ->assertJsonPath('data.entity_id', null)
            ->assertJsonPath('data.status', 'NOT_VISITED');
    }

    public function test_update_status_toggles_visited_and_enforces_ownership(): void
    {
        $salesRole = Role::firstOrCreate(['name' => 'sales', 'guard_name' => 'web']);
        $adminRole = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);

        $owner = User::factory()->create();
        $owner->assignRole($salesRole);

        $otherSales = User::factory()->create();
        $otherSales->assignRole($salesRole);

        $admin = User::factory()->create();
        $admin->assignRole($adminRole);

        $activity = Activity::create([
            'entity_id' => null,
            'sales' => $owner->id,
            'entity_name' => 'Entitas Status Test',
            'entity_type' => 'Instansi',
            'entity_region' => 'Bandung',
            'segment' => 'B2G',
            'visit_date' => '2026-06-20',
            'status' => Activity::STATUS_NOT_VISITED,
        ]);

        // Another sales cannot update owner's activity
        Sanctum::actingAs($otherSales);
        $this->patchJson("/api/activities/{$activity->uuid}", ['status' => 'VISITED'])
            ->assertForbidden();

        // Numeric id must not resolve (only uuid)
        Sanctum::actingAs($owner);
        $this->patchJson("/api/activities/{$activity->id}", ['status' => 'VISITED'])
            ->assertNotFound();

        // Invalid status is rejected
        $this->patchJson("/api/activities/{$activity->uuid}", ['status' => 'DONE'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['status']);

        // Owner marks VISITED
        $this->patchJson("/api/activities/{$activity->uuid}", [
            'status' => 'VISITED',
            'notes' => 'Sudah dikunjungi',
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'VISITED')
            ->assertJsonPath('data.notes', 'Sudah dikunjungi');

        $this->assertNotNull($activity->fresh()->visited_at);

        // Admin can revert back to NOT_VISITED
        Sanctum::actingAs($admin);
        $this->patchJson("/api/activities/{$activity->uuid}", ['status' => 'NOT_VISITED'])
            ->assertOk()
            ->assertJsonPath('data.status', 'NOT_VISITED');

        $this->assertNull($activity->fresh()->visited_at);
    }

    public function test_admin_must_select_sales_user_when_creating_activity(): void
    {
        $salesRole = Role::firstOrCreate(['name' => 'sales', 'guard_name' => 'web']);
        $adminRole = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);

        $admin = User::factory()->create(['name' => 'Admin Pembuat']);
        $admin->assignRole($adminRole);

        $targetSales = User::factory()->create(['name' => 'Sales Pilihan']);
        $targetSales->assignRole($salesRole);

        $entity = Entity::where('code', 'ent-001')->firstOrFail();

        Sanctum::actingAs($admin);

        // Missing sales for admin -> 422
        $this->postJson('/api/activities', [
            'entityId' => $entity->uuid,
            'segment' => 'B2G',
            'visitDate' => '2026-06-18',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['sales']);

        // Selecting a non-sales user -> 422
        $this->postJson('/api/activities', [
            'entityId' => $entity->uuid,
            'segment' => 'B2G',
            'visitDate' => '2026-06-18',
            'sales' => $admin->id,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['sales']);

        // Selecting valid sales user -> 201
        $this->postJson('/api/activities', [
            'entityId' => $entity->uuid,
            'segment' => 'B2G',
            'visitDate' => '2026-06-18',
            'sales' => $targetSales->id,
        ])
            ->assertCreated()
            ->assertJsonPath('data.sales_id', $targetSales->id)
            ->assertJsonPath('data.sales', 'Sales Pilihan');
    }

    public function test_updating_missing_activity_returns_404(): void
    {
        $salesRole = Role::firstOrCreate(['name' => 'sales', 'guard_name' => 'web']);
        $sales = User::factory()->create();
        $sales->assignRole($salesRole);

        Sanctum::actingAs($sales);
        $this->patchJson('/api/activities/999999', ['status' => 'VISITED'])
            ->assertNotFound();
    }

    public function test_only_admin_can_soft_delete_activity(): void
    {
        $salesRole = Role::firstOrCreate(['name' => 'sales', 'guard_name' => 'web']);
        $adminRole = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);

        $sales = User::factory()->create();
        $sales->assignRole($salesRole);

        $admin = User::factory()->create();
        $admin->assignRole($adminRole);

        $activity = Activity::create([
            'entity_id' => null,
            'sales' => $sales->id,
            'entity_name' => 'Soft Delete Target',
            'entity_type' => 'Company',
            'entity_region' => 'Austin',
            'segment' => 'B2B',
            'visit_date' => '2026-06-25',
            'status' => Activity::STATUS_NOT_VISITED,
        ]);

        // Sales cannot delete
        Sanctum::actingAs($sales);
        $this->deleteJson("/api/activities/{$activity->uuid}")
            ->assertForbidden();

        // Admin can soft delete by uuid
        Sanctum::actingAs($admin);
        $this->deleteJson("/api/activities/{$activity->uuid}")
            ->assertOk()
            ->assertJsonPath('message', 'Visit plan deleted.');

        $this->assertSoftDeleted('activities', ['id' => $activity->id]);
    }
}

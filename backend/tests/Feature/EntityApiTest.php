<?php

namespace Tests\Feature;

use App\Models\Activity;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class EntityApiTest extends TestCase
{
    use DatabaseTransactions;

    public function test_entities_endpoint_requires_authentication(): void
    {
        $this->getJson('/api/entities')->assertUnauthorized();
    }

    public function test_entities_endpoint_returns_master_and_distinguishes_similar_names(): void
    {
        $salesRole = Role::firstOrCreate(['name' => 'sales', 'guard_name' => 'web']);
        $sales = User::factory()->create();
        $sales->assignRole($salesRole);

        Sanctum::actingAs($sales);

        $this->getJson('/api/entities?search=Oakridge')
            ->assertOk()
            ->assertJsonPath('source', 'master')
            ->assertJsonCount(2, 'data');
    }

    public function test_entities_endpoint_falls_back_to_history_without_duplicates(): void
    {
        $salesRole = Role::firstOrCreate(['name' => 'sales', 'guard_name' => 'web']);
        $sales = User::factory()->create();
        $sales->assignRole($salesRole);

        foreach (['2026-02-10', '2026-02-11'] as $date) {
            Activity::create([
                'entity_id' => null,
                'sales' => $sales->id,
                'entity_name' => 'Riwayat Unik Nusantara',
                'entity_type' => 'Perusahaan',
                'entity_region' => 'Medan',
                'segment' => 'B2B',
                'visit_date' => $date,
                'status' => Activity::STATUS_VISITED,
            ]);
        }

        Sanctum::actingAs($sales);

        $this->getJson('/api/entities?segment=B2B&search=Riwayat Unik')
            ->assertOk()
            ->assertJsonPath('source', 'history')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Riwayat Unik Nusantara')
            ->assertJsonPath('data.0.type', 'Perusahaan');
    }

    public function test_entities_endpoint_returns_empty_when_no_match_in_master_or_history(): void
    {
        $salesRole = Role::firstOrCreate(['name' => 'sales', 'guard_name' => 'web']);
        $sales = User::factory()->create();
        $sales->assignRole($salesRole);

        Sanctum::actingAs($sales);

        $this->getJson('/api/entities?search=TidakAdaSamaSekali123')
            ->assertOk()
            ->assertJsonPath('source', 'empty')
            ->assertJsonCount(0, 'data');
    }
}

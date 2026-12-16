<?php

namespace Tests\Feature;

use App\Models\Activity;
use App\Models\Entity;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class ActivityFilterTest extends TestCase
{
    use DatabaseTransactions;

    private User $sales1;

    private User $sales2;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $salesRole = Role::firstOrCreate(['name' => 'sales', 'guard_name' => 'web']);
        $adminRole = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);

        $this->sales1 = User::factory()->create(['name' => 'Sales Filter Satu']);
        $this->sales1->assignRole($salesRole);

        $this->sales2 = User::factory()->create(['name' => 'Sales Filter Dua']);
        $this->sales2->assignRole($salesRole);

        $this->admin = User::factory()->create(['name' => 'Admin Filter']);
        $this->admin->assignRole($adminRole);

        $entity = Entity::where('code', 'ent-001')->firstOrFail();

        Activity::create([
            'entity_id' => $entity->id,
            'sales' => $this->sales1->id,
            'entity_name' => 'Kantor Uji Melati',
            'entity_type' => 'Instansi',
            'entity_region' => 'Bandung',
            'segment' => 'B2G',
            'visit_date' => '2026-06-01',
            'status' => Activity::STATUS_VISITED,
        ]);

        Activity::create([
            'entity_id' => $entity->id,
            'sales' => $this->sales1->id,
            'entity_name' => 'Kantor Uji Melati',
            'entity_type' => 'Instansi',
            'entity_region' => 'Bandung',
            'segment' => 'B2G',
            'visit_date' => '2026-06-30',
            'status' => Activity::STATUS_NOT_VISITED,
        ]);

        Activity::create([
            'entity_id' => null,
            'sales' => $this->sales1->id,
            'entity_name' => 'Toko Uji Mawar',
            'entity_type' => 'Perusahaan',
            'entity_region' => 'Jakarta',
            'segment' => 'B2B',
            'visit_date' => '2026-06-15',
            'status' => Activity::STATUS_VISITED,
        ]);

        Activity::create([
            'entity_id' => null,
            'sales' => $this->sales2->id,
            'entity_name' => 'Dinas Uji Anggrek',
            'entity_type' => 'Instansi',
            'entity_region' => 'Surabaya',
            'segment' => 'B2G',
            'visit_date' => '2026-07-01',
            'status' => Activity::STATUS_NOT_VISITED,
        ]);
    }

    public function test_filter_by_segment_and_status_returns_consistent_stats(): void
    {
        Sanctum::actingAs($this->sales1);

        $this->getJson('/api/activities?segment=B2G')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('stats.total_plans', 2)
            ->assertJsonPath('stats.visited', 1)
            ->assertJsonPath('stats.not_visited', 1);

        $this->getJson('/api/activities?status=VISITED')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('stats.total_plans', 2)
            ->assertJsonPath('stats.visited', 2)
            ->assertJsonPath('stats.not_visited', 0);
    }

    public function test_date_range_filter_is_inclusive_on_both_bounds(): void
    {
        Sanctum::actingAs($this->sales1);

        $this->getJson('/api/activities?from=2026-06-01&to=2026-06-30')
            ->assertOk()
            ->assertJsonCount(3, 'data')
            ->assertJsonPath('stats.total_plans', 3);
    }

    public function test_combined_filters_and_search_work_together(): void
    {
        Sanctum::actingAs($this->sales1);

        $this->getJson('/api/activities?segment=B2G&status=VISITED&from=2026-06-01&to=2026-06-30&search=Melati')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.entity', 'Kantor Uji Melati')
            ->assertJsonPath('stats.total_plans', 1)
            ->assertJsonPath('stats.visited', 1)
            ->assertJsonPath('stats.not_visited', 0);
    }

    public function test_search_escapes_sql_like_wildcards(): void
    {
        Sanctum::actingAs($this->sales1);

        $this->getJson('/api/activities?search=%25')
            ->assertOk()
            ->assertJsonCount(0, 'data')
            ->assertJsonPath('stats.total_plans', 0);
    }

    public function test_sales_only_sees_own_activities_while_admin_sees_all(): void
    {
        Sanctum::actingAs($this->sales1);
        $this->getJson('/api/activities?search=Uji')
            ->assertOk()
            ->assertJsonCount(3, 'data');

        Sanctum::actingAs($this->admin);
        $this->getJson('/api/activities?search=Uji')
            ->assertOk()
            ->assertJsonCount(4, 'data');

        $this->getJson("/api/activities?search=Uji&sales_id={$this->sales2->id}")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.entity', 'Dinas Uji Anggrek');
    }
}

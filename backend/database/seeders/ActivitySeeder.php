<?php

namespace Database\Seeders;

use App\Models\Activity;
use App\Models\Entity;
use App\Models\User;
use Illuminate\Database\Seeder;

class ActivitySeeder extends Seeder
{
    public function run(): void
    {
        $sales1 = User::where('email', 'sales1@visitflow.test')->first();
        $sales2 = User::where('email', 'sales2@visitflow.test')->first();

        if (! $sales1 || ! $sales2) {
            return;
        }

        $entities = Entity::all()->keyBy('code');

        $records = [
            [
                'entity_code' => 'ent-001',
                'sales' => $sales1->id,
                'visit_date' => '2026-03-01',
                'status' => Activity::STATUS_VISITED,
                'visited_at' => '2026-03-01 10:30:00',
                'notes' => 'Completed initial platform presentation.',
            ],
            [
                'entity_code' => 'ent-002',
                'sales' => $sales1->id,
                'visit_date' => '2026-03-05',
                'status' => Activity::STATUS_NOT_VISITED,
                'visited_at' => null,
                'notes' => null,
            ],
            [
                'entity_code' => 'ent-003',
                'sales' => $sales2->id,
                'visit_date' => '2026-03-10',
                'status' => Activity::STATUS_VISITED,
                'visited_at' => '2026-03-10 14:15:00',
                'notes' => 'Followed up on clinic queue module requirements.',
            ],
            [
                'entity_code' => 'ent-004',
                'sales' => $sales2->id,
                'visit_date' => '2026-03-15',
                'status' => Activity::STATUS_NOT_VISITED,
                'visited_at' => null,
                'notes' => null,
            ],
            [
                'entity_code' => 'ent-005',
                'sales' => $sales1->id,
                'visit_date' => '2026-03-20',
                'status' => Activity::STATUS_NOT_VISITED,
                'visited_at' => null,
                'notes' => null,
            ],
            [
                'entity_code' => 'ent-006',
                'sales' => $sales2->id,
                'visit_date' => '2026-03-31',
                'status' => Activity::STATUS_VISITED,
                'visited_at' => '2026-03-31 09:45:00',
                'notes' => 'Completed reporting integration demo.',
            ],
            // History records without a master entity (used for entity fallback lookup)
            [
                'entity_code' => null,
                'sales' => $sales1->id,
                'entity_name' => 'Riverdale District Office',
                'entity_type' => 'Government Agency',
                'entity_region' => 'Portland',
                'segment' => 'B2G',
                'visit_date' => '2026-02-18',
                'status' => Activity::STATUS_VISITED,
                'visited_at' => '2026-02-18 11:00:00',
                'notes' => 'Previous visit prior to master catalog update.',
            ],
            [
                'entity_code' => null,
                'sales' => $sales2->id,
                'entity_name' => 'Greenleaf Pharmacy',
                'entity_type' => 'Pharmacy',
                'entity_region' => 'Boston',
                'segment' => 'B2B',
                'visit_date' => '2026-02-25',
                'status' => Activity::STATUS_VISITED,
                'visited_at' => '2026-02-25 15:20:00',
                'notes' => 'Historical visit record for account review.',
            ],
        ];

        foreach ($records as $item) {
            $entity = $item['entity_code'] ? ($entities[$item['entity_code']] ?? null) : null;

            $payload = [
                'entity_id' => $entity?->id,
                'sales' => $item['sales'],
                'entity_name' => $entity ? $entity->name : $item['entity_name'],
                'entity_type' => $entity ? $entity->type : $item['entity_type'],
                'entity_region' => $entity ? $entity->region : $item['entity_region'],
                'segment' => $entity ? $entity->segment : $item['segment'],
                'visit_date' => $item['visit_date'],
                'status' => $item['status'],
                'visited_at' => $item['visited_at'],
                'notes' => $item['notes'],
            ];

            Activity::firstOrCreate(
                [
                    'sales' => $payload['sales'],
                    'entity_name' => $payload['entity_name'],
                    'visit_date' => $payload['visit_date'],
                ],
                $payload
            );
        }
    }
}

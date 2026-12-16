<?php

namespace Database\Seeders;

use App\Models\Entity;
use Illuminate\Database\Seeder;

class EntitySeeder extends Seeder
{
    public function run(): void
    {
        $entities = [
            [
                'code' => 'ent-001',
                'name' => 'Metro Public Service Office',
                'type' => 'Government Agency',
                'segment' => 'B2G',
                'region' => 'Austin',
            ],
            [
                'code' => 'ent-002',
                'name' => 'Brightstar Retail Co.',
                'type' => 'Company',
                'segment' => 'B2B',
                'region' => 'Chicago',
            ],
            [
                'code' => 'ent-003',
                'name' => 'Oakridge Health Clinic',
                'type' => 'Clinic',
                'segment' => 'B2B',
                'region' => 'Austin',
            ],
            [
                'code' => 'ent-004',
                'name' => 'Oakridge Public Health Center',
                'type' => 'Government Agency',
                'segment' => 'B2G',
                'region' => 'Austin',
            ],
            [
                'code' => 'ent-005',
                'name' => 'Summit Technical School',
                'type' => 'School',
                'segment' => 'B2G',
                'region' => 'Seattle',
            ],
            [
                'code' => 'ent-006',
                'name' => 'Summit Logistics Corp',
                'type' => 'Company',
                'segment' => 'B2B',
                'region' => 'Seattle',
            ],
            [
                'code' => 'ent-007',
                'name' => 'Westside Transport Authority',
                'type' => 'Government Agency',
                'segment' => 'B2G',
                'region' => 'Boston',
            ],
            [
                'code' => 'ent-008',
                'name' => 'Northfield Supply Group',
                'type' => 'Company',
                'segment' => 'B2B',
                'region' => 'Denver',
            ],
        ];

        foreach ($entities as $data) {
            Entity::updateOrCreate(
                ['code' => $data['code']],
                $data
            );
        }
    }
}

<?php

namespace App\Services;

use App\Models\Activity;
use App\Models\Entity;

class EntityService
{
    /**
     * Mencari entitas dari master data; jika kosong, fallback ke riwayat kunjungan tanpa duplikat.
     */
    public function search(?string $segment = null, ?string $search = null): array
    {
        $validSegment = in_array($segment, Entity::SEGMENTS, true) ? $segment : null;
        $keyword = trim((string) $search);
        $escapedKeyword = addcslashes($keyword, '%_\\');

        // 1. Prioritaskan pencarian dari master data entities
        $master = Entity::query()
            ->when($validSegment, fn ($q) => $q->where('segment', $validSegment))
            ->when($keyword !== '', fn ($q) => $q->where('name', 'like', "%{$escapedKeyword}%"))
            ->orderBy('name')
            ->orderBy('type')
            ->get();

        if ($master->isNotEmpty()) {
            return [
                'source' => 'master',
                'data' => $master->map(fn (Entity $item) => [
                    'id' => $item->uuid,
                    'uuid' => $item->uuid,
                    'entity_id' => $item->uuid,
                    'name' => $item->name,
                    'type' => $item->type,
                    'segment' => $item->segment,
                    'region' => $item->region,
                    'source' => 'master',
                ])->values()->all(),
            ];
        }

        // 2. Fallback ke riwayat kunjungan jika master data tidak punya pilihan yang cocok
        $history = Activity::query()
            ->select(['entity_name', 'entity_type', 'segment', 'entity_region'])
            ->when($validSegment, fn ($q) => $q->where('segment', $validSegment))
            ->when($keyword !== '', fn ($q) => $q->where('entity_name', 'like', "%{$escapedKeyword}%"))
            ->distinct()
            ->orderBy('entity_name')
            ->orderBy('entity_type')
            ->get();

        if ($history->isEmpty()) {
            return [
                'source' => 'empty',
                'data' => [],
            ];
        }

        return [
            'source' => 'history',
            'data' => $history->map(fn (Activity $row) => [
                'id' => 'history-'.substr(md5("{$row->entity_name}|{$row->entity_type}|{$row->segment}|{$row->entity_region}"), 0, 10),
                'entity_id' => null,
                'name' => $row->entity_name,
                'type' => $row->entity_type,
                'segment' => $row->segment,
                'region' => $row->entity_region,
                'source' => 'history',
            ])->values()->all(),
        ];
    }
}

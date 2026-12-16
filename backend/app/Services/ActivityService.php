<?php

namespace App\Services;

use App\Models\Activity;
use App\Models\Entity;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class ActivityService
{
    /**
     * Mengambil daftar aktivitas terfilter dengan pagination dan statistik konsisten.
     */
    public function listForUser(User $user, array $filters = []): array
    {
        $search = trim((string) ($filters['search'] ?? ''));
        // Escape karakter wildcard SQL LIKE agar pencarian aman dari pola % atau _
        $escapedSearch = addcslashes($search, '%_\\');
        $perPage = max(1, min(50, (int) ($filters['per_page'] ?? 10)));
        $page = max(1, (int) ($filters['page'] ?? 1));
        $salesFilter = $filters['sales'] ?? $filters['sales_id'] ?? null;

        $canViewAll = $user->can('activities.view-all');

        // 1. Bangun query dasar sesuai hak akses permission dan parameter filter
        $query = Activity::query()
            ->when(! $canViewAll, fn ($q) => $q->where('sales', $user->id))
            ->when($canViewAll && ! empty($salesFilter), fn ($q) => $q->where('sales', (int) $salesFilter))
            ->when(in_array($filters['segment'] ?? null, Entity::SEGMENTS, true), fn ($q) => $q->where('segment', $filters['segment']))
            ->when(in_array($filters['status'] ?? null, Activity::STATUSES, true), fn ($q) => $q->where('status', $filters['status']))
            ->when(! empty($filters['from']), fn ($q) => $q->whereDate('visit_date', '>=', $filters['from']))
            ->when(! empty($filters['to']), fn ($q) => $q->whereDate('visit_date', '<=', $filters['to']))
            ->when($search !== '', fn ($q) => $q->where('entity_name', 'like', "%{$escapedSearch}%"));

        // 2. Hitung ringkasan dari seluruh data terfilter dalam 1 query agar konsisten lintas halaman
        $summary = (clone $query)
            ->selectRaw('COUNT(*) as total_plans, COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) as visited', [Activity::STATUS_VISITED])
            ->first();

        $total = (int) ($summary->total_plans ?? 0);
        $visited = (int) ($summary->visited ?? 0);

        // 3. Eager-load relasi salesUser dan entity untuk mencegah N+1 query
        $paginator = $query
            ->with(['salesUser:id,name', 'entity:id,uuid'])
            ->orderByDesc('visit_date')
            ->orderByDesc('id')
            ->paginate($perPage, ['*'], 'page', $page);

        return [
            'data' => $paginator->getCollection()->map(fn (Activity $item) => $this->formatActivity($item))->values()->all(),
            'stats' => [
                'total_plans' => $total,
                'visited' => $visited,
                'not_visited' => $total - $visited,
            ],
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem(),
                'to' => $paginator->lastItem(),
            ],
        ];
    }

    /**
     * Membuat rencana kunjungan baru dari master entitas atau data fallback riwayat.
     */
    public function create(User $user, array $data): array
    {
        $entity = $this->resolveEntity($data['entity_id'] ?? null, $data['entity_name'] ?? null);

        // User dengan permission activities.assign-sales dapat memilih sales; selain itu otomatis akun sendiri
        $salesUserId = $user->can('activities.assign-sales') && ! empty($data['sales'])
            ? (int) $data['sales']
            : (int) $user->id;

        $activity = Activity::create([
            'entity_id' => $entity?->id,
            'sales' => $salesUserId,
            'entity_name' => $entity->name ?? $data['entity_name'],
            'entity_type' => $entity->type ?? $data['entity_type'],
            'entity_region' => $entity->region ?? $data['entity_region'],
            'segment' => $data['segment'],
            'visit_date' => $data['visit_date'],
            'status' => Activity::STATUS_NOT_VISITED,
            'notes' => $data['notes'] ?? null,
        ]);

        $activity->load(['salesUser:id,name', 'entity:id,uuid']);

        return $this->formatActivity($activity);
    }

    /**
     * Mengubah status kunjungan (VISITED / NOT_VISITED) dan catatan opsional.
     */
    public function updateStatus(Activity $activity, array $data): array
    {
        $status = $data['status'];

        $activity->update([
            'status' => $status,
            'visited_at' => $status === Activity::STATUS_VISITED ? now() : null,
            'notes' => array_key_exists('notes', $data) ? $data['notes'] : $activity->notes,
        ]);

        $activity->load(['salesUser:id,name', 'entity:id,uuid']);

        return $this->formatActivity($activity);
    }

    /**
     * Menghapus data aktivitas menggunakan soft delete.
     */
    public function delete(Activity $activity): void
    {
        $activity->delete();
    }

    /**
     * Mencari entitas master hanya berdasarkan UUID (tanpa fallback ke ID numerik).
     */
    private function resolveEntity(?string $uuid, ?string $fallbackName): ?Entity
    {
        if (empty($uuid)) {
            return null;
        }

        $entity = Entity::query()->where('uuid', $uuid)->first();

        if (! $entity && empty($fallbackName)) {
            throw ValidationException::withMessages([
                'entity_id' => ['Selected entity was not found.'],
            ]);
        }

        return $entity;
    }

    /**
     * Memformat model Activity menjadi payload API yang konsisten untuk frontend.
     */
    private function formatActivity(Activity $activity): array
    {
        return [
            'id' => $activity->uuid,
            'uuid' => $activity->uuid,
            'entity_id' => $activity->entity?->uuid,
            'entity' => $activity->entity_name,
            'entity_type' => $activity->entity_type,
            'segment' => $activity->segment,
            'region' => $activity->entity_region,
            'date' => $activity->visit_date?->format('Y-m-d'),
            'status' => $activity->status,
            'sales' => $activity->salesUser?->name ?? '-',
            'sales_id' => $activity->sales,
            'visited_at' => $activity->visited_at?->toISOString(),
            'notes' => $activity->notes,
        ];
    }
}

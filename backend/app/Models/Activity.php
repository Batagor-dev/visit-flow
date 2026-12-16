<?php

namespace App\Models;

use App\Models\Traits\HasUuid;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Activity extends Model
{
    use HasFactory, HasUuid, SoftDeletes;

    public const STATUS_NOT_VISITED = 'NOT_VISITED';

    public const STATUS_VISITED = 'VISITED';

    public const STATUSES = [
        self::STATUS_NOT_VISITED,
        self::STATUS_VISITED,
    ];

    protected $fillable = [
        'uuid',
        'entity_id',
        'sales',
        'entity_name',
        'entity_type',
        'entity_region',
        'segment',
        'visit_date',
        'status',
        'visited_at',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'visit_date' => 'date:Y-m-d',
            'visited_at' => 'datetime',
        ];
    }

    /**
     * Relasi opsional ke master entitas.
     */
    public function entity(): BelongsTo
    {
        return $this->belongsTo(Entity::class);
    }

    /**
     * Relasi ke akun user (role sales) yang bertugas.
     */
    public function salesUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sales');
    }

    /**
     * Gunakan UUID sebagai kunci route model binding.
     */
    public function getRouteKeyName(): string
    {
        return 'uuid';
    }
}

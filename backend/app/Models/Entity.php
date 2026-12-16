<?php

namespace App\Models;

use App\Models\Traits\HasUuid;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Entity extends Model
{
    use HasFactory, HasUuid, SoftDeletes;

    public const SEGMENTS = ['B2G', 'B2B'];

    protected $fillable = [
        'uuid',
        'code',
        'name',
        'type',
        'segment',
        'region',
    ];

    /**
     * Daftar kunjungan milik entitas ini.
     */
    public function activities(): HasMany
    {
        return $this->hasMany(Activity::class);
    }

    /**
     * Gunakan UUID sebagai kunci route model binding.
     */
    public function getRouteKeyName(): string
    {
        return 'uuid';
    }
}

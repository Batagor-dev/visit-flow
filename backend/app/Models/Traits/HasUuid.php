<?php

namespace App\Models\Traits;

use Illuminate\Support\Str;

/**
 * Trait untuk mengisi kolom UUID secara otomatis saat model dibuat.
 */
trait HasUuid
{
    protected static function bootHasUuid(): void
    {
        static::creating(function ($model) {
            if (empty($model->uuid)) {
                $model->uuid = (string) Str::uuid();
            }
        });
    }

    public function hasUuid(): bool
    {
        return ! empty($this->uuid);
    }
}

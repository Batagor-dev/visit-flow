<?php

namespace App\Http\Requests;

use App\Models\Activity;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validasi dan otorisasi pembaruan status atau catatan kunjungan.
 */
class UpdateActivityStatusRequest extends FormRequest
{
    /**
     * Pastikan user memiliki permission update-any atau update-own atas kunjungan miliknya.
     */
    public function authorize(): bool
    {
        $user = $this->user();
        /** @var Activity|null $activity */
        $activity = $this->route('activity');

        if (! $user || ! $activity) {
            return false;
        }

        if ($user->can('activities.update-any')) {
            return true;
        }

        return $user->can('activities.update-own')
            && (int) $activity->sales === (int) $user->id;
    }

    public function rules(): array
    {
        return [
            'status' => ['required', 'string', Rule::in(Activity::STATUSES)],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'status.required' => 'Visit status is required.',
            'status.in' => 'Status must be VISITED or NOT_VISITED.',
        ];
    }
}

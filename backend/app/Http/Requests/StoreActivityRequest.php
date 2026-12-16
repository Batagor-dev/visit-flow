<?php

namespace App\Http\Requests;

use App\Models\Entity;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validasi dan persiapan payload pembuatan rencana kunjungan baru.
 */
class StoreActivityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('activities.create') ?? false;
    }

    /**
     * Normalisasi input camelCase dari kontrak API menjadi snake_case.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'entity_id' => $this->input('entity_id', $this->input('entityId')),
            'visit_date' => $this->input('visit_date', $this->input('visitDate')),
            'sales' => $this->input('sales', $this->input('sales_id', $this->input('salesId'))),
            'entity_name' => $this->input('entity_name', $this->input('entityName')),
            'entity_type' => $this->input('entity_type', $this->input('entityType')),
            'entity_region' => $this->input('entity_region', $this->input('entityRegion')),
        ]);
    }

    /**
     * Aturan validasi input rencana kunjungan (user dengan permission assign-sales wajib memilih sales).
     */
    public function rules(): array
    {
        $canAssignSales = $this->user()?->can('activities.assign-sales') ?? false;

        return [
            'entity_id' => ['required_without:entity_name', 'nullable', 'string', 'max:64'],
            'entity_name' => ['required_without:entity_id', 'nullable', 'string', 'max:255'],
            'entity_type' => ['required_with:entity_name', 'nullable', 'string', 'max:100'],
            'entity_region' => ['required_with:entity_name', 'nullable', 'string', 'max:100'],
            'segment' => ['required', 'string', Rule::in(Entity::SEGMENTS)],
            'visit_date' => ['required', 'date'],
            'sales' => [
                Rule::requiredIf($canAssignSales),
                'nullable',
                'integer',
                'exists:users,id',
                function (string $attribute, mixed $value, \Closure $fail) use ($canAssignSales) {
                    if (! $canAssignSales || empty($value)) {
                        return;
                    }

                    $target = User::find((int) $value);
                    if (! $target || ! $target->hasRole('sales')) {
                        $fail('Selected user must have the sales role.');
                    }
                },
            ],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'entity_id.required_without' => 'Please select an entity.',
            'segment.required' => 'Please select a segment.',
            'segment.in' => 'Segment must be B2G or B2B.',
            'visit_date.required' => 'Visit date is required.',
            'visit_date.date' => 'Visit date format is invalid.',
            'sales.required' => 'Please select a sales representative.',
            'sales.exists' => 'Selected sales representative was not found.',
        ];
    }
}

<?php

namespace App\Services;

use Illuminate\Validation\ValidationException;

class DesignSchemaValidator
{
    const SUPPORTED_SCHEMA_VERSION = '1.0';
    const MAX_ELEMENTS = 50;
    const MAX_PHOTO_SLOTS = 8;
    const ALLOWED_ELEMENT_TYPES = ['photo_slot', 'text', 'shape', 'decoration', 'image'];

    public function validate(array $config): array
    {
        if (!isset($config['schema_version']) || $config['schema_version'] !== self::SUPPORTED_SCHEMA_VERSION) {
            throw ValidationException::withMessages([
                'schema_version' => 'Unsupported schema version.',
            ]);
        }

        if (!isset($config['design']) || !is_array($config['design'])) {
            throw ValidationException::withMessages(['design' => 'Design configuration required.']);
        }

        $design = $config['design'];
        $this->validateElements($design['elements'] ?? []);

        return $config;
    }

    private function validateElements(array $elements): void
    {
        if (count($elements) > self::MAX_ELEMENTS) {
            throw ValidationException::withMessages(['elements' => 'Too many elements.']);
        }

        $ids = [];
        foreach ($elements as $el) {
            if (!isset($el['id']) || !in_array($el['type'] ?? '', self::ALLOWED_ELEMENT_TYPES)) {
                throw ValidationException::withMessages(['elements' => 'Invalid element.']);
            }
            if (in_array($el['id'], $ids)) {
                throw ValidationException::withMessages(['elements' => 'Duplicate element ID.']);
            }
            $ids[] = $el['id'];
        }
    }
}
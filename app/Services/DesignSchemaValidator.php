<?php

namespace App\Services;

use Illuminate\Validation\ValidationException;

/**
 * Authoritative server-side validation for a design configuration.
 *
 * The stored configuration is the schema actually used by the renderer:
 *
 *   schema_version: "1.0"
 *   design: { name, canvas: { width, height, background }, elements: [...] }
 *
 * Elements use a flat property bag (e.g. x, y, width, height, fontSize,
 * borderColor). The renderer also accepts snake_case aliases, but validation
 * normalises only the fields it must enforce.
 */
class DesignSchemaValidator
{
    public const SUPPORTED_SCHEMA_VERSION = '1.0';
    public const MAX_ELEMENTS = 100;
    public const MAX_PHOTO_SLOTS = 12;
    public const MAX_TEXT_LENGTH = 500;
    public const MAX_PAYLOAD_BYTES = 512000;
    public const MIN_CANVAS = 100;
    public const MAX_CANVAS = 6000;

    public const ALLOWED_ELEMENT_TYPES = [
        'photo_slot',
        'text',
        'shape',
        'decoration',
        'image',
        'date_label',
    ];

    public const ALLOWED_FITS = ['cover', 'contain', 'fill'];
    public const ALLOWED_ALIGNS = ['left', 'center', 'right', 'justify'];

    /**
     * Non-throwing convenience used by controllers.
     */
    public function passes(array $config): bool
    {
        try {
            $this->validate($config);

            return true;
        } catch (ValidationException) {
            return false;
        }
    }

    /**
     * @throws ValidationException
     */
    public function validate(array $config): array
    {
        $this->failIf(strlen((string) json_encode($config)) > self::MAX_PAYLOAD_BYTES, 'config', 'Design configuration is too large.');

        $version = $config['schema_version'] ?? null;
        $this->failIf($version !== self::SUPPORTED_SCHEMA_VERSION, 'schema_version', 'Unsupported schema version.');

        $design = $config['design'] ?? null;
        $this->failIf(!is_array($design), 'design', 'Design configuration required.');

        $name = $design['name'] ?? null;
        $this->failIf(!is_string($name) || trim($name) === '', 'design.name', 'Design name is required.');

        $canvas = $design['canvas'] ?? null;
        $this->failIf(!is_array($canvas), 'design.canvas', 'Canvas configuration required.');

        $width = $canvas['width'] ?? null;
        $height = $canvas['height'] ?? null;
        $this->failIf(!$this->isFiniteNumber($width) || !$this->isFiniteNumber($height), 'design.canvas', 'Canvas width and height must be numbers.');
        $this->failIf(
            (float) $width < self::MIN_CANVAS || (float) $width > self::MAX_CANVAS
            || (float) $height < self::MIN_CANVAS || (float) $height > self::MAX_CANVAS,
            'design.canvas',
            'Canvas size is out of range.'
        );

        if (array_key_exists('background', $canvas)) {
            $this->failIf(!$this->isColor($canvas['background']), 'design.canvas.background', 'Invalid background color.');
        }

        $elements = $design['elements'] ?? null;
        $this->failIf(!is_array($elements), 'design.elements', 'Elements array required.');
        $this->failIf(count($elements) < 1, 'design.elements', 'At least one element is required.');
        $this->failIf(count($elements) > self::MAX_ELEMENTS, 'design.elements', 'Too many elements.');

        $ids = [];
        $slotCount = 0;

        foreach ($elements as $index => $element) {
            $path = "design.elements.{$index}";
            $this->failIf(!is_array($element), $path, 'Invalid element.');

            $id = $element['id'] ?? null;
            $this->failIf(!is_string($id) || trim($id) === '', "{$path}.id", 'Element id is required.');
            $this->failIf(isset($ids[$id]), "{$path}.id", 'Element ids must be unique.');
            $ids[$id] = true;

            $type = $element['type'] ?? null;
            $this->failIf(!in_array($type, self::ALLOWED_ELEMENT_TYPES, true), "{$path}.type", 'Unsupported element type.');

            foreach (['x', 'y', 'width', 'height'] as $field) {
                if (!array_key_exists($field, $element)) {
                    continue;
                }
                $this->failIf(!$this->isFiniteNumber($element[$field]), "{$path}.{$field}", "{$field} must be a number.");
                $this->failIf((float) $element[$field] < 0, "{$path}.{$field}", "{$field} cannot be negative.");
            }

            if (array_key_exists('rotation', $element)) {
                $this->failIf(!$this->isFiniteNumber($element['rotation']), "{$path}.rotation", 'Rotation must be a number.');
                $this->failIf(abs((float) $element['rotation']) > 360, "{$path}.rotation", 'Rotation is out of range.');
            }

            $z = $element['zIndex'] ?? $element['z_index'] ?? null;
            if ($z !== null) {
                $this->failIf(!$this->isFiniteNumber($z), "{$path}.zIndex", 'Z index must be a number.');
                $this->failIf(abs((float) $z) > 1000, "{$path}.zIndex", 'Z index is out of range.');
            }

            $this->validateColors($element, $path);

            if (array_key_exists('fit', $element)) {
                $this->failIf(!in_array($element['fit'], self::ALLOWED_FITS, true), "{$path}.fit", 'Invalid fit mode.');
            }

            if (array_key_exists('opacity', $element)) {
                $this->failIf(!$this->isFiniteNumber($element['opacity']), "{$path}.opacity", 'Opacity must be a number.');
                $opacity = (float) $element['opacity'];
                $this->failIf($opacity < 0 || $opacity > 1, "{$path}.opacity", 'Opacity must be between 0 and 1.');
            }

            if ($type === 'photo_slot') {
                $slotCount++;
                $this->failIf(
                    !$this->isFiniteNumber($element['width'] ?? null) || !$this->isFiniteNumber($element['height'] ?? null)
                    || (float) $element['width'] <= 0 || (float) $element['height'] <= 0,
                    $path,
                    'Photo slots require positive width and height.'
                );
            }

            if (in_array($type, ['text', 'date_label'], true)) {
                $text = $element['text'] ?? '';
                $this->failIf(!is_string($text), "{$path}.text", 'Text must be a string.');
                $this->failIf(mb_strlen($text) > self::MAX_TEXT_LENGTH, "{$path}.text", 'Text is too long.');
                $this->failIf(preg_match('/<[a-zA-Z\/!]/', $text) === 1, "{$path}.text", 'Text cannot contain HTML markup.');
                $align = $element['align'] ?? $element['text_align'] ?? null;
                if ($align !== null) {
                    $this->failIf(!in_array($align, self::ALLOWED_ALIGNS, true), "{$path}.align", 'Invalid text alignment.');
                }
                $fontSize = $element['fontSize'] ?? $element['font_size'] ?? null;
                if ($fontSize !== null) {
                    $this->failIf(!$this->isFiniteNumber($fontSize), "{$path}.fontSize", 'Font size must be a number.');
                    $this->failIf((float) $fontSize < 1 || (float) $fontSize > 400, "{$path}.fontSize", 'Font size is out of range.');
                }
            }

            if ($type === 'image') {
                $assetId = $element['assetId'] ?? $element['asset_id'] ?? null;
                $this->failIf(
                    !$this->isFiniteNumber($assetId) || (int) $assetId < 1,
                    "{$path}.assetId",
                    'Image elements require a valid asset id.'
                );

                $src = $element['src'] ?? null;
                if ($src !== null) {
                    $this->failIf(
                        !is_string($src) || preg_match('#^/assets/\d+$#', $src) !== 1,
                        "{$path}.src",
                        'Image source must reference a managed asset.'
                    );
                    $this->failIf(
                        (int) substr($src, strlen('/assets/')) !== (int) $assetId,
                        "{$path}.src",
                        'Image source does not match its asset id.'
                    );
                }
            }
        }

        $this->failIf($slotCount < 1, 'design.elements', 'At least one photo slot is required.');
        $this->failIf($slotCount > self::MAX_PHOTO_SLOTS, 'design.elements', 'Too many photo slots.');

        return $config;
    }

    private function validateColors(array $element, string $path): void
    {
        foreach (['color', 'fill', 'stroke', 'borderColor', 'border_color', 'background', 'placeholderColor', 'placeholder_color'] as $field) {
            if (array_key_exists($field, $element) && !$this->isColor($element[$field])) {
                $this->failIf(true, "{$path}.{$field}", 'Invalid color value.');
            }
        }
    }

    private function isFiniteNumber(mixed $value): bool
    {
        return (is_int($value) || is_float($value) || (is_string($value) && is_numeric($value)))
            && is_finite((float) $value);
    }

    private function isColor(mixed $value): bool
    {
        return is_string($value) && preg_match('/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/', $value) === 1;
    }

    private function failIf(bool $condition, string $field, string $message): void
    {
        if ($condition) {
            throw ValidationException::withMessages([$field => $message]);
        }
    }
}

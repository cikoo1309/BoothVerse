<?php

namespace Tests\Unit;

use App\Services\DesignSchemaValidator;
use Tests\TestCase;

class DesignSchemaValidatorTest extends TestCase
{
    private function validConfig(): array
    {
        return [
            'schema_version' => '1.0',
            'design' => [
                'name' => 'Classic Strip',
                'canvas' => ['width' => 600, 'height' => 1800, 'background' => '#FFFFFF'],
                'elements' => [
                    ['id' => 'slot-1', 'type' => 'photo_slot', 'x' => 40, 'y' => 120, 'width' => 520, 'height' => 330, 'fit' => 'cover'],
                    ['id' => 'slot-2', 'type' => 'photo_slot', 'x' => 40, 'y' => 470, 'width' => 520, 'height' => 330, 'borderColor' => '#252525'],
                    ['id' => 'title', 'type' => 'text', 'x' => 40, 'y' => 40, 'width' => 520, 'height' => 50, 'text' => 'OPEN BOOTH', 'fontSize' => 30, 'align' => 'center', 'color' => '#252525'],
                    ['id' => 'bar', 'type' => 'shape', 'x' => 0, 'y' => 0, 'width' => 600, 'height' => 40, 'fill' => '#6B4F3A', 'opacity' => 1],
                ],
            ],
        ];
    }

    public function test_accepts_valid_configuration(): void
    {
        $validator = new DesignSchemaValidator();
        $this->assertTrue($validator->passes($this->validConfig()));
    }

    public function test_accepts_decoration_element(): void
    {
        $config = $this->validConfig();
        $config['design']['elements'][] = [
            'id' => 'deco-1',
            'type' => 'decoration',
            'x' => 0,
            'y' => 0,
            'width' => 600,
            'height' => 200,
            'decoration' => 'confetti',
            'color' => '#E7C6E0',
            'opacity' => 0.9,
        ];
        $this->assertTrue((new DesignSchemaValidator())->passes($config));
    }

    public function test_rejects_unsupported_schema_version(): void
    {
        $config = $this->validConfig();
        $config['schema_version'] = '2.0';
        $this->assertFalse((new DesignSchemaValidator())->passes($config));
    }

    public function test_rejects_duplicate_element_ids(): void
    {
        $config = $this->validConfig();
        $config['design']['elements'][1]['id'] = 'slot-1';
        $this->assertFalse((new DesignSchemaValidator())->passes($config));
    }

    public function test_rejects_negative_dimensions(): void
    {
        $config = $this->validConfig();
        $config['design']['elements'][0]['width'] = -10;
        $this->assertFalse((new DesignSchemaValidator())->passes($config));
    }

    public function test_rejects_invalid_color(): void
    {
        $config = $this->validConfig();
        $config['design']['elements'][2]['color'] = 'red';
        $this->assertFalse((new DesignSchemaValidator())->passes($config));
    }

    public function test_rejects_html_in_text(): void
    {
        $config = $this->validConfig();
        $config['design']['elements'][2]['text'] = '<script>alert(1)</script>';
        $this->assertFalse((new DesignSchemaValidator())->passes($config));
    }

    public function test_rejects_configuration_without_photo_slot(): void
    {
        $config = $this->validConfig();
        $config['design']['elements'] = [$config['design']['elements'][2]];
        $this->assertFalse((new DesignSchemaValidator())->passes($config));
    }

    public function test_rejects_too_many_photo_slots(): void
    {
        $config = $this->validConfig();
        $config['design']['elements'] = [];
        for ($i = 0; $i <= DesignSchemaValidator::MAX_PHOTO_SLOTS; $i++) {
            $config['design']['elements'][] = [
                'id' => "slot-{$i}",
                'type' => 'photo_slot',
                'x' => 40,
                'y' => 40 + $i * 10,
                'width' => 100,
                'height' => 100,
            ];
        }
        $this->assertFalse((new DesignSchemaValidator())->passes($config));
    }
}

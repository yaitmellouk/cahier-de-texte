<?php

namespace Database\Factories;

use App\Models\Group;
use App\Models\Field;
use App\Models\Level;
use Illuminate\Database\Eloquent\Factories\Factory;

class GroupFactory extends Factory
{
    protected $model = Group::class;

    public function definition()
    {
        $names = [
            'CS-101', 'CS-102', 'CS-201', 'CS-202',
            'MATH-101', 'MATH-201', 'MATH-301',
            'PHY-101', 'PHY-201', 'PHY-301',
            'ENG-101', 'ENG-201', 'ENG-301',
            'BIO-101', 'BIO-201', 'BIO-301',
            'CHEM-101', 'CHEM-201', 'CHEM-301',
            'STAT-101', 'STAT-201', 'STAT-301'
        ];

        return [
            'name' => $this->faker->randomElement($names),
            'field_id' => Field::inRandomOrder()->first()?->id ?? Field::factory(),
            'level_id' => Level::inRandomOrder()->first()?->id ?? Level::factory(),
        ];
    }
} 
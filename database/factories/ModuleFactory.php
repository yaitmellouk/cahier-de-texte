<?php

namespace Database\Factories;

use App\Models\Module;
use App\Models\Field;
use App\Models\Level;
use Illuminate\Database\Eloquent\Factories\Factory;

class ModuleFactory extends Factory
{
    protected $model = Module::class;

    public function definition()
    {
        $names = [
            'Introduction to Programming',
            'Linear Algebra',
            'Quantum Mechanics',
            'Data Structures',
            'Web Development',
            'Database Systems',
            'Operating Systems',
            'Computer Networks',
            'Artificial Intelligence',
            'Software Engineering',
            'Probability and Statistics',
            'Discrete Mathematics',
            'Numerical Methods',
            'Physics I',
            'Calculus II',
            'Digital Logic Design',
            'Compiler Construction',
            'Mobile App Development',
            'Cloud Computing',
            'Cybersecurity Fundamentals'
        ];
        $descriptions = [
            'Basic concepts and hands-on practice in programming.',
            'Study of vector spaces, matrices, and linear transformations.',
            'Fundamentals of quantum theory and its applications.',
            'Implementation and analysis of data structures.',
            'Building modern web applications using HTML, CSS, JS.',
            'Design and use of relational database systems.',
            'Principles of operating system design and implementation.',
            'Introduction to computer networking concepts.',
            'Overview of AI techniques and applications.',
            'Software development lifecycle and methodologies.',
            'Probability theory and statistical inference.',
            'Logic, set theory, and combinatorics.',
            'Numerical solutions to mathematical problems.',
            'Mechanics, waves, and thermodynamics.',
            'Integral and differential calculus for science/engineering.',
            'Design and analysis of digital circuits.',
            'Theory and practice of compiler design.',
            'Developing apps for mobile platforms.',
            'Principles and practices of cloud computing.',
            'Introduction to cybersecurity concepts and practices.'
        ];

        return [
            'name' => $this->faker->randomElement($names),
            'description' => $this->faker->randomElement($descriptions),
            'field_id' => Field::inRandomOrder()->first()?->id ?? Field::factory(),
            'level_id' => Level::inRandomOrder()->first()?->id ?? Level::factory(),
        ];
    }

    public function configure()
    {
        return $this->afterCreating(function ($module) {
            $professor = \App\Models\User::where('role', 'professor')->inRandomOrder()->first();
            if ($professor) {
                $module->professors()->attach($professor->id);
            }
        });
    }
} 
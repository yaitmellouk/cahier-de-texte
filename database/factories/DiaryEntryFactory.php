<?php

namespace Database\Factories;

use App\Models\DiaryEntry;
use App\Models\User;
use App\Models\Module;
use App\Models\Group;
use Illuminate\Database\Eloquent\Factories\Factory;

class DiaryEntryFactory extends Factory
{
    protected $model = DiaryEntry::class;

    public function definition()
    {
        $sessionDate = $this->faker->dateTimeBetween('-1 year', '+1 month');
        $startTime = (clone $sessionDate)->setTime($this->faker->numberBetween(8, 16), $this->faker->randomElement([0, 30]));
        $endTime = (clone $startTime)->modify('+1 hour');

        $contents = [
            'Introduction to Python: variables, data types, and basic syntax.',
            'Matrix operations and determinants in Linear Algebra.',
            'Wave-particle duality and Schrödinger equation in Quantum Mechanics.',
            'Discussion on algorithm complexity and Big O notation.',
            'Solving differential equations using separation of variables.',
            'Lab session: building a simple calculator in Java.',
            'Review of last week\'s homework and Q&A.',
            'Lecture on probability distributions and statistics.',
            'Hands-on: creating and manipulating arrays in C++.',
            'Seminar: the importance of cybersecurity in modern IT.',
            'Workshop: collaborative project planning and task assignment.',
            'Lecture: Newton\'s laws of motion and their applications.',
            'Practical: using Git and GitHub for version control.',
            'Case study: real-world applications of machine learning.',
            'Discussion: ethical issues in artificial intelligence.',
            'Tutorial: setting up a web server with Apache.',
            'Lecture: introduction to relational databases and SQL.',
            'Lab: building RESTful APIs with Laravel.',
            'Seminar: the future of quantum computing.',
            'Workshop: effective communication in team projects.'
        ];

        $professor = User::where('role', 'professor')->inRandomOrder()->first();
        $module = $professor ? $professor->modules()->inRandomOrder()->first() : null;
        $group = $module ? Group::where('field_id', $module->field_id)->where('level_id', $module->level_id)->inRandomOrder()->first() : null;

        return [
            'user_id' => $professor?->id ?? User::factory(),
            'module_id' => $module?->id ?? Module::factory(),
            'group_id' => $group?->id ?? Group::factory(),
            'session_date' => $sessionDate->format('Y-m-d'),
            'start_time' => $startTime->format('Y-m-d H:i:s'),
            'end_time' => $endTime->format('Y-m-d H:i:s'),
            'content' => $this->faker->randomElement($contents),
        ];
    }
} 
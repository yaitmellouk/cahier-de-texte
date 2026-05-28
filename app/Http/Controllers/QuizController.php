<?php

namespace App\Http\Controllers;

use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\QuizQuestion;
use App\Models\Module;
use App\Models\Group;
use App\Models\User;
use App\Notifications\NewQuizNotification;
use Illuminate\Http\Request;
use Inertia\Inertia;

class QuizController extends Controller
{
    /**
     * List quizzes — students see their group's quizzes, professors see their own.
     */
    public function index(Request $request)
    {
        $user = auth()->user();

        if ($user->isStudent()) {
            $quizzes = Quiz::where('group_id', $user->group_id)
                ->where('is_published', true)
                ->with(['module', 'professor', 'questions'])
                ->withCount('questions')
                ->orderByDesc('created_at')
                ->get()
                ->map(function ($quiz) use ($user) {
                    $attempt = $quiz->attemptBy($user);
                    $quiz->my_attempt = $attempt;
                    $quiz->total_points = $quiz->questions->sum('points');
                    return $quiz;
                });

            return Inertia::render('Student/Quizzes', [
                'quizzes' => $quizzes,
            ]);
        }

        // Professor / Admin
        $query = Quiz::with(['module', 'group', 'questions'])
            ->withCount(['questions', 'attempts']);

        if ($user->isProfessor()) {
            $query->where('user_id', $user->id);
        }

        $quizzes = $query->orderByDesc('created_at')->get();

        // Pre-load student counts per group to avoid N+1
        $groupIds = $quizzes->pluck('group_id')->unique()->filter();
        $studentCounts = User::where('role', 'student')
            ->whereIn('group_id', $groupIds)
            ->selectRaw('group_id, count(*) as count')
            ->groupBy('group_id')
            ->pluck('count', 'group_id');

        $quizzes = $quizzes->map(function ($quiz) use ($studentCounts) {
            $quiz->total_points = $quiz->questions->sum('points');
            $quiz->students_in_group = $studentCounts[$quiz->group_id] ?? 0;
            return $quiz;
        });

        $modules = $user->isProfessor()
            ? $user->modules()->get()
            : Module::orderBy('name')->get();

        return Inertia::render('Quizzes/Index', [
            'quizzes' => $quizzes,
            'modules' => $modules,
        ]);
    }

    public function create()
    {
        $user = auth()->user();
        if ($user->isStudent() || $user->isAdmin()) abort(403);

        $modules = $user->isAdmin()
            ? Module::with('field', 'level')->orderBy('name')->get()
            : $user->modules()->with('field', 'level')->get();

        if ($user->isAdmin()) {
            $groups = Group::with('field', 'level')->orderBy('name')->get();
        } else {
            $moduleFieldLevels = $modules->map(fn($m) => ['field_id' => $m->field_id, 'level_id' => $m->level_id])->unique();
            $groups = Group::with('field', 'level')
                ->where(function ($q) use ($moduleFieldLevels) {
                    foreach ($moduleFieldLevels as $fl) {
                        $q->orWhere(fn($sub) => $sub->where('field_id', $fl['field_id'])->where('level_id', $fl['level_id']));
                    }
                })
                ->orderBy('name')
                ->get();
        }

        return Inertia::render('Quizzes/Create', [
            'modules' => $modules,
            'groups'  => $groups,
        ]);
    }

    public function store(Request $request)
    {
        $user = auth()->user();
        if ($user->isStudent() || $user->isAdmin()) abort(403);

        $request->validate([
            'title'            => 'required|string|max:255',
            'description'      => 'nullable|string',
            'module_id'        => 'required|exists:modules,id',
            'group_id'         => 'required|exists:groups,id',
            'duration_minutes' => 'required|integer|min:1|max:180',
            'is_published'     => 'boolean',
            'available_from'   => 'nullable|date',
            'available_until'  => 'nullable|date|after:available_from',
            'questions'        => 'required|array|min:1',
            'questions.*.question'       => 'required|string',
            'questions.*.options'        => 'required|array|min:2|max:6',
            'questions.*.options.*'      => 'required|string',
            'questions.*.correct_option' => 'required|integer|min:0',
            'questions.*.points'         => 'required|integer|min:1',
        ]);

        // Validate correct_option is within bounds of options array
        foreach ($request->questions as $idx => $q) {
            if ($q['correct_option'] >= count($q['options'])) {
                return back()->withErrors(["questions.{$idx}.correct_option" => "La réponse correcte dépasse le nombre d'options."]);
            }
        }

        // Professors can only create quizzes for assigned modules and matching groups
        if ($user->isProfessor()) {
            $moduleIds = $user->modules()->pluck('modules.id')->toArray();
            if (!in_array($request->module_id, $moduleIds)) {
                return back()->withErrors(['module_id' => 'Vous n\'êtes pas assigné à ce module.']);
            }
            $module = Module::find($request->module_id);
            $group = Group::find($request->group_id);
            if ($module && $group && ($module->field_id !== $group->field_id || $module->level_id !== $group->level_id)) {
                return back()->withErrors(['group_id' => 'Ce groupe ne correspond pas à la filière/niveau du module.']);
            }
        }

        $quiz = Quiz::create([
            'user_id'          => $user->id,
            'module_id'        => $request->module_id,
            'group_id'         => $request->group_id,
            'title'            => $request->title,
            'description'      => $request->description,
            'duration_minutes' => $request->duration_minutes,
            'is_published'     => $request->is_published ?? false,
            'available_from'   => $request->available_from,
            'available_until'  => $request->available_until,
        ]);

        foreach ($request->questions as $i => $q) {
            $quiz->questions()->create([
                'question'       => $q['question'],
                'options'        => $q['options'],
                'correct_option' => $q['correct_option'],
                'points'         => $q['points'],
                'order'          => $i,
            ]);
        }

        // Notify students in the group when quiz is published
        if ($quiz->is_published) {
            $students = User::where('group_id', $quiz->group_id)->where('role', 'student')->get();
            foreach ($students as $student) {
                $student->notify(new NewQuizNotification($quiz));
            }
        }

        return redirect()->route('quizzes.index')->with('success', 'Quiz créé avec succès.');
    }

    public function show(Quiz $quiz)
    {
        $user = auth()->user();

        if ($user->isStudent() && $quiz->group_id !== $user->group_id) abort(403);
        if ($user->isProfessor() && $quiz->user_id !== $user->id) abort(403);

        $quiz->load('module', 'group', 'professor', 'questions', 'attempts.student');

        if ($user->isStudent()) {
            $attempt = $quiz->attemptBy($user);
            $quiz->my_attempt = $attempt;
            $quiz->total_points = $quiz->questions->sum('points');

            // Only show correct answers if the student has completed the quiz
            if (!$attempt || !$attempt->completed_at) {
                $quiz->questions->each(function ($q) {
                    unset($q->correct_option);
                });
            }

            return Inertia::render('Student/QuizShow', [
                'quiz' => $quiz,
            ]);
        }

        // Professor view with all attempts
        $quiz->total_points = $quiz->questions->sum('points');
        $quiz->students_in_group = User::where('group_id', $quiz->group_id)->where('role', 'student')->count();

        return Inertia::render('Quizzes/Show', [
            'quiz' => $quiz,
        ]);
    }

    public function edit(Quiz $quiz)
    {
        $user = auth()->user();
        if ($user->isStudent() || $user->isAdmin()) abort(403);
        if ($user->isProfessor() && $quiz->user_id !== $user->id) abort(403);

        $quiz->load('questions');

        $modules = $user->isAdmin()
            ? Module::with('field', 'level')->orderBy('name')->get()
            : $user->modules()->with('field', 'level')->get();

        if ($user->isAdmin()) {
            $groups = Group::with('field', 'level')->orderBy('name')->get();
        } else {
            $moduleFieldLevels = $modules->map(fn($m) => ['field_id' => $m->field_id, 'level_id' => $m->level_id])->unique();
            $groups = Group::with('field', 'level')
                ->where(function ($q) use ($moduleFieldLevels) {
                    foreach ($moduleFieldLevels as $fl) {
                        $q->orWhere(fn($sub) => $sub->where('field_id', $fl['field_id'])->where('level_id', $fl['level_id']));
                    }
                })
                ->orderBy('name')
                ->get();
        }

        return Inertia::render('Quizzes/Edit', [
            'quiz'    => $quiz,
            'modules' => $modules,
            'groups'  => $groups,
        ]);
    }

    public function update(Request $request, Quiz $quiz)
    {
        $user = auth()->user();
        if ($user->isStudent() || $user->isAdmin()) abort(403);
        if ($user->isProfessor() && $quiz->user_id !== $user->id) abort(403);

        $request->validate([
            'title'            => 'required|string|max:255',
            'description'      => 'nullable|string',
            'module_id'        => 'required|exists:modules,id',
            'group_id'         => 'required|exists:groups,id',
            'duration_minutes' => 'required|integer|min:1|max:180',
            'is_published'     => 'boolean',
            'available_from'   => 'nullable|date',
            'available_until'  => 'nullable|date|after:available_from',
            'questions'        => 'required|array|min:1',
            'questions.*.question'       => 'required|string',
            'questions.*.options'        => 'required|array|min:2|max:6',
            'questions.*.options.*'      => 'required|string',
            'questions.*.correct_option' => 'required|integer|min:0',
            'questions.*.points'         => 'required|integer|min:1',
        ]);

        // Validate correct_option is within bounds of options array
        foreach ($request->questions as $idx => $q) {
            if ($q['correct_option'] >= count($q['options'])) {
                return back()->withErrors(["questions.{$idx}.correct_option" => "La réponse correcte dépasse le nombre d'options."]);
            }
        }

        // Prevent editing questions if students have already attempted this quiz
        if ($quiz->attempts()->exists()) {
            return back()->withErrors(['questions' => 'Impossible de modifier les questions : des étudiants ont déjà passé ce quiz.']);
        }

        $wasPublished = $quiz->is_published;

        $quiz->update([
            'module_id'        => $request->module_id,
            'group_id'         => $request->group_id,
            'title'            => $request->title,
            'description'      => $request->description,
            'duration_minutes' => $request->duration_minutes,
            'is_published'     => $request->is_published ?? false,
            'available_from'   => $request->available_from,
            'available_until'  => $request->available_until,
        ]);

        // Notify students when quiz is first published
        if (!$wasPublished && $quiz->is_published) {
            $students = User::where('group_id', $quiz->group_id)->where('role', 'student')->get();
            foreach ($students as $student) {
                $student->notify(new NewQuizNotification($quiz));
            }
        }

        // Delete old questions and recreate
        $quiz->questions()->delete();
        foreach ($request->questions as $i => $q) {
            $quiz->questions()->create([
                'question'       => $q['question'],
                'options'        => $q['options'],
                'correct_option' => $q['correct_option'],
                'points'         => $q['points'],
                'order'          => $i,
            ]);
        }

        return redirect()->route('quizzes.show', $quiz->id)->with('success', 'Quiz mis à jour avec succès.');
    }

    /**
     * Student starts or continues a quiz attempt.
     */
    public function take(Quiz $quiz)
    {
        $user = auth()->user();
        if (!$user->isStudent()) abort(403);
        if ($quiz->group_id !== $user->group_id) abort(403);
        if (!$quiz->is_published) abort(403);

        // Block if quiz hasn't started yet
        if ($quiz->available_from && now()->lt($quiz->available_from)) {
            return redirect()->route('quizzes.show', $quiz->id)
                ->with('error', 'Ce quiz n\'est pas encore disponible.');
        }

        // Block if quiz availability has ended
        if ($quiz->available_until && now()->gt($quiz->available_until)) {
            return redirect()->route('quizzes.show', $quiz->id)
                ->with('error', 'La période de disponibilité de ce quiz est terminée.');
        }

        $attempt = QuizAttempt::firstOrCreate(
            ['quiz_id' => $quiz->id, 'user_id' => $user->id],
            ['started_at' => now()]
        );

        // Already completed
        if ($attempt->completed_at) {
            return redirect()->route('quizzes.show', $quiz->id);
        }

        // Check if time expired
        $deadline = $attempt->started_at->addMinutes($quiz->duration_minutes);
        if (now()->gt($deadline)) {
            // Auto-submit with whatever they had
            $this->autoGrade($attempt, $quiz);
            return redirect()->route('quizzes.show', $quiz->id);
        }

        $quiz->load('questions');
        // Don't send correct answers to the student
        $questions = $quiz->questions->map(fn($q) => [
            'id'       => $q->id,
            'question' => $q->question,
            'options'  => $q->options,
            'points'   => $q->points,
        ]);

        // If quiz has an available_until, the real deadline is the earlier of duration-based or availability-based
        $effectiveDeadline = $deadline;
        if ($quiz->available_until && $quiz->available_until->lt($deadline)) {
            $effectiveDeadline = $quiz->available_until;
        }

        return Inertia::render('Student/QuizTake', [
            'quiz'      => $quiz->only('id', 'title', 'description', 'duration_minutes'),
            'questions' => $questions,
            'attempt'   => $attempt->only('id', 'started_at', 'answers'),
            'deadline'  => $effectiveDeadline->toISOString(),
        ]);
    }

    /**
     * Student submits quiz answers.
     */
    public function submit(Request $request, Quiz $quiz)
    {
        $user = auth()->user();
        if (!$user->isStudent()) abort(403);
        if ($quiz->group_id !== $user->group_id) abort(403);

        // If quiz availability has ended, auto-grade whatever they had
        if ($quiz->available_until && now()->gt($quiz->available_until)) {
            $attempt = QuizAttempt::where('quiz_id', $quiz->id)->where('user_id', $user->id)->first();
            if ($attempt && !$attempt->completed_at) {
                $this->autoGrade($attempt, $quiz);
            }
            return redirect()->route('quizzes.show', $quiz->id)
                ->with('warning', 'La période de disponibilité est terminée.');
        }

        $attempt = QuizAttempt::where('quiz_id', $quiz->id)
            ->where('user_id', $user->id)
            ->first();

        if (!$attempt || $attempt->completed_at) {
            return redirect()->route('quizzes.show', $quiz->id);
        }

        // Check if time expired — auto-grade with whatever they had
        $deadline = $attempt->started_at->addMinutes($quiz->duration_minutes);
        if (now()->gt($deadline)) {
            $this->autoGrade($attempt, $quiz);
            return redirect()->route('quizzes.show', $quiz->id)->with('warning', 'Le temps est écoulé. Vos réponses ont été soumises automatiquement.');
        }

        $request->validate([
            'answers' => 'required|array',
        ]);

        $attempt->update(['answers' => $request->answers]);
        $this->autoGrade($attempt, $quiz);

        return redirect()->route('quizzes.show', $quiz->id)->with('success', 'Quiz soumis ! Vos résultats sont disponibles.');
    }

    public function destroy(Quiz $quiz)
    {
        $user = auth()->user();
        if ($user->isStudent()) abort(403);
        if ($user->isProfessor() && $quiz->user_id !== $user->id) abort(403);

        $quiz->delete();

        return redirect()->route('quizzes.index')->with('success', 'Quiz supprimé.');
    }

    /**
     * Parse a PDF file to extract QCM questions.
     */
    public function parsePdf(Request $request)
    {
        $user = auth()->user();
        if ($user->isStudent()) abort(403);

        $request->validate([
            'pdf' => 'required|file|mimes:pdf|max:10240',
        ]);

        $file = $request->file('pdf');
        $text = '';

        // Use Smalot PDF Parser to extract text
        try {
            $parser = new \Smalot\PdfParser\Parser();
            $pdf = $parser->parseFile($file->getPathname());
            $text = $pdf->getText();
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Impossible de lire le PDF. Vérifiez que le fichier n\'est pas protégé.',
                'questions' => [],
            ]);
        }

        // Parse questions from text
        $questions = $this->extractQuestionsFromText($text);

        return response()->json([
            'questions' => $questions,
            'raw_count' => count($questions),
        ]);
    }

    /**
     * Extract QCM questions from raw text.
     * Supports patterns like:
     *   1. Question text
     *   a) Option A
     *   b) Option B
     *   ...
     */
    private function extractQuestionsFromText(string $text): array
    {
        $questions = [];

        // Normalize line breaks
        $text = str_replace(["\r\n", "\r"], "\n", $text);

        // Try to match numbered questions with letter options
        // Pattern: number followed by dot/paren, then question text, then a)/b)/c)/d) options
        $pattern = '/(?:^|\n)\s*(\d+)\s*[.)]\s*(.+?)(?=\n\s*[a-fA-F][.)]\s)(.+?)(?=\n\s*\d+\s*[.)]\s|\n*$)/s';

        // Simpler approach: split by question numbers
        $parts = preg_split('/\n\s*(\d+)\s*[.)]\s*/m', $text, -1, PREG_SPLIT_DELIM_CAPTURE);

        // $parts[0] is header text, then alternating: number, content
        for ($i = 1; $i < count($parts) - 1; $i += 2) {
            $questionNum = trim($parts[$i]);
            $content = trim($parts[$i + 1] ?? '');

            if (empty($content)) continue;

            // Split content into question text and options
            // Look for option patterns: a) b) c) d) or A) B) C) D) or a. b. c. d.
            $optionPattern = '/\n\s*([a-fA-F])\s*[.)]\s*/';
            $optParts = preg_split($optionPattern, $content, -1, PREG_SPLIT_DELIM_CAPTURE);

            if (count($optParts) < 3) continue; // Need at least question + 1 option

            $questionText = trim($optParts[0]);
            // Clean up question text (remove page numbers, headers)
            $questionText = preg_replace('/\n\d+\s*$/', '', $questionText);
            $questionText = trim($questionText);

            if (empty($questionText)) continue;

            $options = [];
            for ($j = 1; $j < count($optParts) - 1; $j += 2) {
                $optionText = trim($optParts[$j + 1] ?? '');
                // Clean option text - remove trailing page numbers and headers
                $optionText = preg_replace('/\n.*OFFICE.*$/s', '', $optionText);
                $optionText = preg_replace('/\n.*INSTITUT.*$/s', '', $optionText);
                $optionText = preg_replace('/\n\d+\s*$/', '', $optionText);
                $optionText = trim($optionText);
                if (!empty($optionText)) {
                    $options[] = $optionText;
                }
            }

            if (count($options) >= 2) {
                $questions[] = [
                    'question' => $questionText,
                    'options' => $options,
                    'correct_option' => 0, // Default — professor must set correct answers
                    'points' => 1,
                ];
            }
        }

        return $questions;
    }

    /**
     * Auto-grade a QCM attempt.
     */
    private function autoGrade(QuizAttempt $attempt, Quiz $quiz): void
    {
        $quiz->load('questions');
        $answers = $attempt->answers ?? [];
        $score = 0;
        $maxScore = 0;

        foreach ($quiz->questions as $question) {
            $maxScore += $question->points;
            $studentAnswer = $answers[(string) $question->id] ?? null;
            if ($studentAnswer !== null && (int) $studentAnswer === $question->correct_option) {
                $score += $question->points;
            }
        }

        $attempt->update([
            'score'        => $score,
            'max_score'    => $maxScore,
            'completed_at' => now(),
        ]);
    }
}

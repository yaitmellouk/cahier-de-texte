<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Field;
use App\Models\Level;
use App\Models\Group;
use App\Models\Module;
use App\Models\DiaryEntry;
use App\Models\Devoir;
use App\Models\DevoirCompletion;
use App\Models\Lecon;
use App\Models\Annonce;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
    
        $admin = User::create([
            'name' => 'Administrateur',
            'email' => 'admin@admin.com',
            'password' => Hash::make('admin123'),
            'role' => 'admin',
        ]);

        
        $fieldInfo = Field::create(['name' => 'Informatique', 'description' => 'Sciences informatiques et technologies']);
        $fieldSci = Field::create(['name' => 'Sciences', 'description' => 'Sciences fondamentales et appliquées']);
        $fieldLet = Field::create(['name' => 'Lettres', 'description' => 'Lettres, langues et sciences humaines']);

        
        $level1 = Level::create(['name' => '1ère année', 'description' => 'Première année universitaire']);
        $level2 = Level::create(['name' => '2ème année', 'description' => 'Deuxième année universitaire']);
        $level3 = Level::create(['name' => '3ème année', 'description' => 'Troisième année universitaire']);

        
        $groups = [];
        $groupData = [
            ['name' => 'INFO-1A', 'field_id' => $fieldInfo->id, 'level_id' => $level1->id],
            ['name' => 'INFO-1B', 'field_id' => $fieldInfo->id, 'level_id' => $level1->id],
            ['name' => 'INFO-2A', 'field_id' => $fieldInfo->id, 'level_id' => $level2->id],
            ['name' => 'INFO-3A', 'field_id' => $fieldInfo->id, 'level_id' => $level3->id],
            ['name' => 'SCI-1A', 'field_id' => $fieldSci->id, 'level_id' => $level1->id],
            ['name' => 'SCI-2A', 'field_id' => $fieldSci->id, 'level_id' => $level2->id],
            ['name' => 'SCI-2B', 'field_id' => $fieldSci->id, 'level_id' => $level2->id],
            ['name' => 'SCI-3A', 'field_id' => $fieldSci->id, 'level_id' => $level3->id],
            ['name' => 'LET-1A', 'field_id' => $fieldLet->id, 'level_id' => $level1->id],
            ['name' => 'LET-2A', 'field_id' => $fieldLet->id, 'level_id' => $level2->id],
        ];
        foreach ($groupData as $g) {
            $groups[] = Group::create($g);
        }


        $profData = [
            ['name' => 'Prof. Ahmed Benali', 'email' => 'ahmed@prof.com'],
            ['name' => 'Prof. Fatima Zahra', 'email' => 'fatima@prof.com'],
            ['name' => 'Prof. Karim Idrissi', 'email' => 'karim@prof.com'],
            ['name' => 'Prof. Nadia Mansouri', 'email' => 'nadia@prof.com'],
            ['name' => 'Prof. Youssef El Amrani', 'email' => 'youssef@prof.com'],
        ];
        $professors = [];
        foreach ($profData as $p) {
            $professors[] = User::create([
                'name' => $p['name'],
                'email' => $p['email'],
                'password' => Hash::make('password123'),
                'role' => 'professor',
            ]);
        }

    
        $moduleData = [
            ['name' => 'Programmation Python', 'description' => 'Bases de la programmation en Python', 'field_id' => $fieldInfo->id, 'level_id' => $level1->id],
            ['name' => 'Algorithmes et Structures de Données', 'description' => 'Etude des algorithmes fondamentaux', 'field_id' => $fieldInfo->id, 'level_id' => $level1->id],
            ['name' => 'Bases de Données', 'description' => 'Conception et administration de bases de données SQL', 'field_id' => $fieldInfo->id, 'level_id' => $level2->id],
            ['name' => 'Développement Web', 'description' => 'HTML, CSS, JavaScript et frameworks modernes', 'field_id' => $fieldInfo->id, 'level_id' => $level2->id],
            ['name' => 'Intelligence Artificielle', 'description' => 'Introduction au machine learning et deep learning', 'field_id' => $fieldInfo->id, 'level_id' => $level3->id],
            ['name' => 'Réseaux Informatiques', 'description' => 'Principes des réseaux et protocoles', 'field_id' => $fieldInfo->id, 'level_id' => $level3->id],
            ['name' => 'Mathématiques Discrètes', 'description' => 'Logique, ensembles, graphes et combinatoire', 'field_id' => $fieldSci->id, 'level_id' => $level1->id],
            ['name' => 'Physique Générale', 'description' => 'Mécanique, thermodynamique et optique', 'field_id' => $fieldSci->id, 'level_id' => $level1->id],
            ['name' => 'Algèbre Linéaire', 'description' => 'Matrices, espaces vectoriels et applications linéaires', 'field_id' => $fieldSci->id, 'level_id' => $level2->id],
            ['name' => 'Analyse Numérique', 'description' => 'Méthodes numériques et approximation', 'field_id' => $fieldSci->id, 'level_id' => $level2->id],
            ['name' => 'Littérature Française', 'description' => 'Grands textes de la littérature française', 'field_id' => $fieldLet->id, 'level_id' => $level1->id],
            ['name' => 'Communication et Expression', 'description' => 'Techniques de communication orale et écrite', 'field_id' => $fieldLet->id, 'level_id' => $level2->id],
        ];
        $modules = [];
        foreach ($moduleData as $m) {
            $modules[] = Module::create($m);
        }

        // Assign professors to modules
        // Ahmed: Python, Algo, IA
        $modules[0]->professors()->attach([$professors[0]->id]);
        $modules[1]->professors()->attach([$professors[0]->id]);
        $modules[4]->professors()->attach([$professors[0]->id]);
        // Fatima: BDD, Dev Web
        $modules[2]->professors()->attach([$professors[1]->id]);
        $modules[3]->professors()->attach([$professors[1]->id]);
        // Karim: Réseaux, Math Discrètes
        $modules[5]->professors()->attach([$professors[2]->id]);
        $modules[6]->professors()->attach([$professors[2]->id]);
        // Nadia: Physique, Algèbre, Analyse
        $modules[7]->professors()->attach([$professors[3]->id]);
        $modules[8]->professors()->attach([$professors[3]->id]);
        $modules[9]->professors()->attach([$professors[3]->id]);
        // Youssef: Littérature, Communication
        $modules[10]->professors()->attach([$professors[4]->id]);
        $modules[11]->professors()->attach([$professors[4]->id]);

        // ──────────────────────────────────────────────
        // 7. Students (20)
        // ──────────────────────────────────────────────
        $studentData = [
            ['name' => 'Alice Dupont', 'email' => 'alice@student.com', 'group_id' => $groups[0]->id],
            ['name' => 'Bob Martin', 'email' => 'bob@student.com', 'group_id' => $groups[0]->id],
            ['name' => 'Clara Benali', 'email' => 'clara@student.com', 'group_id' => $groups[0]->id],
            ['name' => 'David Tazi', 'email' => 'david@student.com', 'group_id' => $groups[1]->id],
            ['name' => 'Emma Lahlou', 'email' => 'emma@student.com', 'group_id' => $groups[1]->id],
            ['name' => 'Farid Bouzid', 'email' => 'farid@student.com', 'group_id' => $groups[2]->id],
            ['name' => 'Ghita Amrani', 'email' => 'ghita@student.com', 'group_id' => $groups[2]->id],
            ['name' => 'Hassan Ouali', 'email' => 'hassan@student.com', 'group_id' => $groups[3]->id],
            ['name' => 'Imane Fassi', 'email' => 'imane@student.com', 'group_id' => $groups[3]->id],
            ['name' => 'Jalil Berrada', 'email' => 'jalil@student.com', 'group_id' => $groups[4]->id],
            ['name' => 'Karima Senhaji', 'email' => 'karima@student.com', 'group_id' => $groups[4]->id],
            ['name' => 'Lahcen Moussaoui', 'email' => 'lahcen@student.com', 'group_id' => $groups[5]->id],
            ['name' => 'Meryem Chraibi', 'email' => 'meryem@student.com', 'group_id' => $groups[5]->id],
            ['name' => 'Nabil Kettani', 'email' => 'nabil@student.com', 'group_id' => $groups[6]->id],
            ['name' => 'Oumaima Filali', 'email' => 'oumaima@student.com', 'group_id' => $groups[6]->id],
            ['name' => 'Rachid Slimani', 'email' => 'rachid@student.com', 'group_id' => $groups[7]->id],
            ['name' => 'Safaa Belkadi', 'email' => 'safaa@student.com', 'group_id' => $groups[7]->id],
            ['name' => 'Tarik Zouiten', 'email' => 'tarik@student.com', 'group_id' => $groups[8]->id],
            ['name' => 'Wafa Hajji', 'email' => 'wafa@student.com', 'group_id' => $groups[8]->id],
            ['name' => 'Zineb Kabbaj', 'email' => 'zineb@student.com', 'group_id' => $groups[9]->id],
        ];
        $students = [];
        foreach ($studentData as $s) {
            $students[] = User::create([
                'name' => $s['name'],
                'email' => $s['email'],
                'password' => Hash::make('student123'),
                'role' => 'student',
                'group_id' => $s['group_id'],
            ]);
        }

        // ──────────────────────────────────────────────
        // 8. Devoirs (10) — varied deadlines
        // ──────────────────────────────────────────────
        $now = Carbon::now();
        $devoirs = [];

        $devoirData = [
            ['user_id' => $professors[0]->id, 'module_id' => $modules[0]->id, 'group_id' => $groups[0]->id, 'title' => 'TP Python — Variables et Boucles', 'description' => 'Réaliser les exercices 1 à 5 du TP sur les variables et les boucles en Python.', 'deadline' => $now->copy()->addDays(7)],
            ['user_id' => $professors[0]->id, 'module_id' => $modules[1]->id, 'group_id' => $groups[0]->id, 'title' => 'Exercice Tri à bulles', 'description' => 'Implémenter l\'algorithme du tri à bulles en Python et analyser sa complexité.', 'deadline' => $now->copy()->addDays(3)],
            ['user_id' => $professors[0]->id, 'module_id' => $modules[0]->id, 'group_id' => $groups[1]->id, 'title' => 'TP Python — Fonctions', 'description' => 'Écrire des fonctions Python pour résoudre les problèmes donnés dans le polycopié.', 'deadline' => $now->copy()->addDays(14)],
            ['user_id' => $professors[1]->id, 'module_id' => $modules[2]->id, 'group_id' => $groups[2]->id, 'title' => 'Modélisation Base de Données', 'description' => 'Concevoir le schéma MCD et MLD pour le système de gestion de bibliothèque.', 'deadline' => $now->copy()->subDays(2)],
            ['user_id' => $professors[1]->id, 'module_id' => $modules[3]->id, 'group_id' => $groups[2]->id, 'title' => 'Projet HTML/CSS', 'description' => 'Créer une page web responsive avec HTML5 et CSS3. Utiliser Flexbox ou Grid.', 'deadline' => $now->copy()->addHours(20)],
            ['user_id' => $professors[2]->id, 'module_id' => $modules[5]->id, 'group_id' => $groups[3]->id, 'title' => 'Configuration Réseau', 'description' => 'Configurer un réseau local avec 3 sous-réseaux en utilisant Packet Tracer.', 'deadline' => $now->copy()->addDays(10)],
            ['user_id' => $professors[2]->id, 'module_id' => $modules[6]->id, 'group_id' => $groups[4]->id, 'title' => 'Exercices Graphes', 'description' => 'Résoudre les exercices sur les graphes : parcours en profondeur et en largeur.', 'deadline' => $now->copy()->subDays(5)],
            ['user_id' => $professors[3]->id, 'module_id' => $modules[7]->id, 'group_id' => $groups[4]->id, 'title' => 'TP Mécanique', 'description' => 'Résoudre les problèmes de mécanique classique (chute libre, pendule, plan incliné).', 'deadline' => $now->copy()->addDays(5)],
            ['user_id' => $professors[3]->id, 'module_id' => $modules[8]->id, 'group_id' => $groups[5]->id, 'title' => 'Exercices Matrices', 'description' => 'Calculer les déterminants, inverses et valeurs propres des matrices données.', 'deadline' => $now->copy()->addDays(1)],
            ['user_id' => $professors[4]->id, 'module_id' => $modules[10]->id, 'group_id' => $groups[8]->id, 'title' => 'Dissertation: Le Romantisme', 'description' => 'Rédiger une dissertation de 3 pages sur le mouvement romantique dans la littérature française.', 'deadline' => $now->copy()->subDays(1)],
        ];
        foreach ($devoirData as $d) {
            $devoirs[] = Devoir::create($d);
        }

        // ──────────────────────────────────────────────
        // 9. Devoir Completions (5)
        // ──────────────────────────────────────────────
        // Alice completed devoir 1 (Python)
        DevoirCompletion::create([
            'devoir_id' => $devoirs[0]->id,
            'user_id' => $students[0]->id,
            'completed_at' => $now->copy()->subDays(1),
            'submission_text' => 'Voici mes solutions pour les exercices 1 à 5. J\'ai utilisé des boucles for et while.',
        ]);
        // Bob completed devoir 1 (Python)
        DevoirCompletion::create([
            'devoir_id' => $devoirs[0]->id,
            'user_id' => $students[1]->id,
            'completed_at' => $now->copy()->subHours(12),
            'submission_text' => 'Exercices complétés. Le code est commenté et testé.',
        ]);
        // Clara completed devoir 2 (Tri à bulles)
        DevoirCompletion::create([
            'devoir_id' => $devoirs[1]->id,
            'user_id' => $students[2]->id,
            'completed_at' => $now->copy()->subHours(6),
            'submission_text' => 'Implémentation du tri à bulles avec analyse de complexité O(n²).',
        ]);
        // Farid completed devoir 4 (BDD) — past deadline
        DevoirCompletion::create([
            'devoir_id' => $devoirs[3]->id,
            'user_id' => $students[5]->id,
            'completed_at' => $now->copy()->subDays(3),
            'submission_text' => 'MCD et MLD réalisés avec les cardinalités et contraintes d\'intégrité.',
        ]);
        // Tarik completed devoir 10 (Dissertation)
        DevoirCompletion::create([
            'devoir_id' => $devoirs[9]->id,
            'user_id' => $students[17]->id,
            'completed_at' => $now->copy()->subDays(2),
            'submission_text' => 'Dissertation sur le romantisme: de Lamartine à Hugo, en passant par Musset.',
        ]);

        // ──────────────────────────────────────────────
        // 10. Leçons (10)
        // ──────────────────────────────────────────────
        $leconData = [
            ['user_id' => $professors[0]->id, 'module_id' => $modules[0]->id, 'group_id' => $groups[0]->id, 'title' => 'Introduction à Python', 'chapter' => 'Chapitre 1', 'content' => "Python est un langage de programmation interprété, orienté objet et de haut niveau.\n\nDans cette leçon, nous allons voir :\n- Les variables et types de données\n- Les opérateurs arithmétiques\n- Les structures de contrôle (if, for, while)\n\nPython est très utilisé dans le domaine de l'intelligence artificielle et du développement web."],
            ['user_id' => $professors[0]->id, 'module_id' => $modules[0]->id, 'group_id' => $groups[0]->id, 'title' => 'Les Fonctions en Python', 'chapter' => 'Chapitre 2', 'content' => "Les fonctions permettent de structurer le code en blocs réutilisables.\n\n## Définition\n```python\ndef ma_fonction(param1, param2):\n    return param1 + param2\n```\n\n## Portée des variables\nLes variables définies dans une fonction sont locales."],
            ['user_id' => $professors[0]->id, 'module_id' => $modules[1]->id, 'group_id' => $groups[0]->id, 'title' => 'Complexité Algorithmique', 'chapter' => 'Chapitre 1', 'content' => "La complexité algorithmique mesure l'efficacité d'un algorithme.\n\n- O(1) : temps constant\n- O(n) : linéaire\n- O(n log n) : quasi-linéaire\n- O(n²) : quadratique\n- O(2^n) : exponentielle"],
            ['user_id' => $professors[1]->id, 'module_id' => $modules[2]->id, 'group_id' => $groups[2]->id, 'title' => 'Modèle Relationnel', 'chapter' => 'Chapitre 1', 'content' => "Le modèle relationnel est fondé sur la théorie des ensembles.\n\nConcepts clés :\n- Table (relation)\n- Attribut (colonne)\n- Tuple (ligne)\n- Clé primaire et clé étrangère\n- Contraintes d'intégrité"],
            ['user_id' => $professors[1]->id, 'module_id' => $modules[3]->id, 'group_id' => $groups[2]->id, 'title' => 'Introduction au HTML5', 'chapter' => 'Chapitre 1', 'content' => "HTML5 est la dernière version du langage de balisage.\n\nStructure de base :\n```html\n<!DOCTYPE html>\n<html>\n<head><title>Ma page</title></head>\n<body>\n  <h1>Bonjour le monde !</h1>\n</body>\n</html>\n```\n\nNouvelles balises sémantiques : header, nav, main, section, article, footer."],
            ['user_id' => $professors[2]->id, 'module_id' => $modules[5]->id, 'group_id' => $groups[3]->id, 'title' => 'Modèle OSI', 'chapter' => 'Chapitre 1', 'content' => "Le modèle OSI comporte 7 couches :\n1. Physique\n2. Liaison de données\n3. Réseau\n4. Transport\n5. Session\n6. Présentation\n7. Application\n\nChaque couche a un rôle spécifique dans la communication réseau."],
            ['user_id' => $professors[2]->id, 'module_id' => $modules[6]->id, 'group_id' => $groups[4]->id, 'title' => 'Théorie des Graphes', 'chapter' => 'Chapitre 1', 'content' => "Un graphe G = (V, E) est composé de sommets V et d'arêtes E.\n\nTypes de graphes :\n- Graphe orienté / non orienté\n- Graphe pondéré\n- Graphe connexe\n- Arbre (graphe connexe sans cycle)\n\nAlgorithmes : DFS, BFS, Dijkstra, Kruskal."],
            ['user_id' => $professors[3]->id, 'module_id' => $modules[7]->id, 'group_id' => $groups[4]->id, 'title' => 'Lois de Newton', 'chapter' => 'Chapitre 1', 'content' => "Les trois lois de Newton :\n\n1. **Principe d'inertie** : Un corps au repos reste au repos\n2. **F = ma** : La force est proportionnelle à l'accélération\n3. **Action-réaction** : Toute force a une force opposée égale\n\nApplications : chute libre, plan incliné, pendule simple."],
            ['user_id' => $professors[3]->id, 'module_id' => $modules[8]->id, 'group_id' => $groups[5]->id, 'title' => 'Matrices et Déterminants', 'chapter' => 'Chapitre 1', 'content' => "Une matrice est un tableau rectangulaire de nombres.\n\nOpérations :\n- Addition et soustraction\n- Multiplication par un scalaire\n- Produit matriciel\n- Transposée\n\nLe déterminant est un nombre associé à une matrice carrée, utile pour tester l'inversibilité."],
            ['user_id' => $professors[4]->id, 'module_id' => $modules[10]->id, 'group_id' => $groups[8]->id, 'title' => 'Le Romantisme en France', 'chapter' => 'Chapitre 1', 'content' => "Le romantisme est un mouvement littéraire du XIXe siècle.\n\nAuteurs majeurs :\n- Victor Hugo (Les Misérables, Notre-Dame de Paris)\n- Alfred de Musset (Les Nuits)\n- Alphonse de Lamartine (Méditations poétiques)\n- Gérard de Nerval\n\nThèmes : nature, passion, mélancolie, liberté."],
        ];
        foreach ($leconData as $l) {
            Lecon::create($l);
        }

        // ──────────────────────────────────────────────
        // 11. Annonces (10)
        // ──────────────────────────────────────────────
        $annonceData = [
            ['user_id' => $admin->id, 'group_id' => null, 'title' => 'Bienvenue sur le Cahier Numérique', 'content' => 'Bienvenue à tous les étudiants ! Cette plateforme vous permettra de consulter vos devoirs, leçons et annonces. N\'hésitez pas à contacter vos professeurs en cas de questions.'],
            ['user_id' => $admin->id, 'group_id' => null, 'title' => 'Vacances de Printemps', 'content' => 'Les vacances de printemps auront lieu du 12 au 26 avril. Profitez-en pour réviser et préparer vos examens !'],
            ['user_id' => $admin->id, 'group_id' => null, 'title' => 'Examens de fin de semestre', 'content' => 'Les examens de fin de semestre commenceront le 15 juin. Le calendrier détaillé sera publié prochainement.'],
            ['user_id' => $professors[0]->id, 'group_id' => $groups[0]->id, 'title' => 'Rappel: TP Python à rendre vendredi', 'content' => 'Je vous rappelle que le TP Python sur les variables et boucles est à rendre avant vendredi 18h. Bonne chance !'],
            ['user_id' => $professors[0]->id, 'group_id' => $groups[0]->id, 'title' => 'Changement de salle — cours lundi', 'content' => 'Le cours de lundi prochain aura lieu en salle B204 au lieu de A102. Merci de noter le changement.'],
            ['user_id' => $professors[1]->id, 'group_id' => $groups[2]->id, 'title' => 'Ressources supplémentaires BDD', 'content' => 'J\'ai mis à disposition des ressources supplémentaires pour le cours de bases de données. Consultez les pièces jointes.'],
            ['user_id' => $professors[2]->id, 'group_id' => $groups[3]->id, 'title' => 'Atelier Cisco Networking', 'content' => 'Un atelier pratique sur Cisco Packet Tracer est organisé mercredi de 14h à 17h en salle réseau.'],
            ['user_id' => $professors[3]->id, 'group_id' => $groups[4]->id, 'title' => 'Séance de rattrapage Physique', 'content' => 'Une séance de rattrapage pour le TP de mécanique est prévue samedi matin de 9h à 12h.'],
            ['user_id' => $professors[4]->id, 'group_id' => $groups[8]->id, 'title' => 'Concours de Nouvelles', 'content' => 'Le département Lettres organise un concours de nouvelles. Date limite de soumission : 30 avril. Prix pour les 3 meilleurs textes !'],
            ['user_id' => $admin->id, 'group_id' => null, 'title' => 'Maintenance du système', 'content' => 'Une maintenance du système est prévue dimanche de 2h à 6h du matin. La plateforme sera temporairement indisponible.'],
        ];
        foreach ($annonceData as $a) {
            Annonce::create($a);
        }

        // ──────────────────────────────────────────────
        // 12. Diary Entries (sample)
        // ──────────────────────────────────────────────
        $diaryData = [
            ['user_id' => $professors[0]->id, 'module_id' => $modules[0]->id, 'group_id' => $groups[0]->id, 'session_date' => '2026-03-20', 'start_time' => '2026-03-20 09:00:00', 'end_time' => '2026-03-20 10:30:00', 'content' => 'Introduction à la syntaxe Python et types de données de base'],
            ['user_id' => $professors[0]->id, 'module_id' => $modules[1]->id, 'group_id' => $groups[0]->id, 'session_date' => '2026-03-21', 'start_time' => '2026-03-21 14:00:00', 'end_time' => '2026-03-21 15:30:00', 'content' => 'Analyse de la complexité algorithmique — notation Big O'],
            ['user_id' => $professors[1]->id, 'module_id' => $modules[2]->id, 'group_id' => $groups[2]->id, 'session_date' => '2026-03-22', 'start_time' => '2026-03-22 10:00:00', 'end_time' => '2026-03-22 11:30:00', 'content' => 'Modèle entité-association et passage au modèle relationnel'],
        ];
        foreach ($diaryData as $d) {
            DiaryEntry::create($d);
        }
    }
}

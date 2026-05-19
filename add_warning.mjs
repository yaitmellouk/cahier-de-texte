import fs from 'fs';
import path from 'path';

function findFiles(dir, pattern, fileList = []) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            findFiles(fullPath, pattern, fileList);
        } else if (pattern.test(fullPath)) {
            fileList.push(fullPath);
        }
    }
    return fileList;
}

const files = findFiles('resources/js/Pages', /(Create|Edit)\.jsx$/);

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');

    if (content.includes('useWarnOnUnsavedChanges') || !content.includes('useForm')) return;

    // 1. Add import
    content = content.replace(
        /import \{.*?useForm.*?\} from '@inertiajs\/react';/,
        match => `${match}\nimport useWarnOnUnsavedChanges from '@/Hooks/useWarnOnUnsavedChanges';`
    );

    // 2. Add isDirty to destructuring
    const useFormMatch = content.match(/const\s+\{([^}]+)\}\s*=\s*useForm\(/);
    if (!useFormMatch) return; 

    let vars = useFormMatch[1];
    if (!vars.includes('isDirty')) {
        content = content.replace(useFormMatch[0], `const { ${vars.trim()}, isDirty } = useForm(`);
    }

    // 3. Inject useWarnOnUnsavedChanges(isDirty); immediately after useForm block
    // We match until the closing parenthesis of useForm(...)
    // A simple heuristic is replacing `} = useForm({ ... });`
    const updatedMatch = content.match(/useForm\([\s\S]*?\);/);
    
    if (updatedMatch) {
        content = content.replace(updatedMatch[0], `${updatedMatch[0]}\n    useWarnOnUnsavedChanges(isDirty);`);
    }

    fs.writeFileSync(file, content, 'utf8');
    console.log(`Updated ${file}`);
});

import fs from 'fs';
import path from 'path';
import { globSync } from 'glob';

const files = globSync('resources/js/Pages/**/{Create,Edit}.jsx');

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');

    // Skip if already applied
    if (content.includes('useWarnOnUnsavedChanges')) return;

    // 1. Add import
    content = content.replace(
        /import \{.*?useForm.*?\} from '@inertiajs\/react';/,
        match => `${match}\nimport useWarnOnUnsavedChanges from '@/Hooks/useWarnOnUnsavedChanges';`
    );

    // 2. Add isDirty to useForm destructuring if missing
    // Match something like "const { data, setData, post, errors } = useForm("
    const useFormMatch = content.match(/const\s+\{([^}]+)\}\s*=\s*useForm\(/);
    if (!useFormMatch) return; // Skip if useForm isn't used straightforwardly

    let vars = useFormMatch[1];
    if (!vars.includes('isDirty')) {
        content = content.replace(useFormMatch[0], `const { ${vars.trim()}, isDirty } = useForm(`);
    }

    // 3. Inject useWarnOnUnsavedChanges(isDirty); immediately after useForm block
    // Find the end of the useForm call. It usually ends with "});" or ");"
    const useFormBlockRegex = /useForm\([\s\S]*?\);/;
    const useFormBlockMatch = content.match(useFormBlockRegex);
    
    if (useFormBlockMatch) {
        content = content.replace(useFormBlockMatch[0], `${useFormBlockMatch[0]}\n    useWarnOnUnsavedChanges(isDirty);`);
    }

    fs.writeFileSync(file, content, 'utf8');
    console.log(`Updated ${file}`);
});

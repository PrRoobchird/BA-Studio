import { execSync } from 'child_process';
try {
  execSync('git checkout src/components/StudentManager.tsx');
  console.log('RESTORE SUCCESSFUL!');
} catch (err) {
  console.error('RESTORE FAILED:', err);
}

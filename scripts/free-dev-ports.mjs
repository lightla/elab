import { execFileSync } from 'node:child_process';

const ports = [20481, 20482];

for (const port of ports) {
  try {
    // Chỉ kill process đang listen đúng port dev của Lab.
    execFileSync('fuser', ['-k', `${port}/tcp`], { stdio: 'ignore' });
    console.log(`[lab] Released port ${port}`);
  } catch {
    // fuser trả exit code khác 0 khi port đang rảnh; đây là trạng thái bình thường.
  }
}

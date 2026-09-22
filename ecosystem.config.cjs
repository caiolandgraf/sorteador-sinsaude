/**
 * PM2 ecosystem — sorteador-sinsaude
 *
 * Uso:
 *   pnpm build && pnpm pm2:start
 *   pnpm pm2:reload   # após novo build
 *   pnpm pm2:stop
 *   pnpm pm2:logs
 */
module.exports = {
  apps: [
    {
      name: 'sorteador-sinsaude',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -H 0.0.0.0 -p 3000',
      cwd: __dirname,
      instances: 1,
      exec_mode: 'fork',
      watch: false,
      autorestart: true,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      merge_logs: true,
      time: true,
    },
  ],
}

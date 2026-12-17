import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const databasePath = path.resolve('storage/app/e2e.sqlite');
const environment = {
    ...process.env,
    APP_ENV: 'local',
    DB_CONNECTION: 'sqlite',
    DB_DATABASE: databasePath,
    CACHE_STORE: 'file',
    SESSION_DRIVER: 'file',
    QUEUE_CONNECTION: 'sync',
    MAIL_MAILER: 'array',
};

function run(command, args) {
    const result = spawnSync(command, args, { env: environment, stdio: 'inherit' });

    if (result.status !== 0) {
        throw new Error(`${command} ${args.join(' ')} failed`);
    }
}

export default async function globalSetup() {
    fs.mkdirSync(path.dirname(databasePath), { recursive: true });
    fs.writeFileSync(databasePath, '');

    run('php', ['artisan', 'migrate:fresh', '--seed', '--force']);
    run('php', ['artisan', 'db:seed', '--class=CaptureE2ESeeder', '--force']);
}

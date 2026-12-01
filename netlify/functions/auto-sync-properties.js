/**
 * Netlify Function: Property Sync (safety re-run)
 *
 * Scheduled via netlify.toml under [functions."auto-sync-properties"].
 * Runs one hour after the primary sync as a safety pass.
 *
 * The cron runner is due-based (it filters accounts whose `next_sync_at`
 * has passed and advances it after a successful run), so if the 02:00 pass
 * already completed, this run is a cheap no-op. If the 02:00 pass failed
 * partway through, this retries the accounts still due.
 */

import { runPropertySyncCronJob } from '../../src/lib/propertySyncCron.js';

export default async () => {
  try {
    const result = await runPropertySyncCronJob();

    return Response.json(result, {
      status: result.success ? 200 : 500,
    });
  } catch (error) {
    console.error('Error in auto-sync cron function:', error);

    return Response.json(
      {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString(),
      },
      {
        status: 500,
      }
    );
  }
};

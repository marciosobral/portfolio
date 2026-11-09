export function isMaintenanceEnabled(): boolean {
  return process.env.MAINTENANCE === 'true';
}

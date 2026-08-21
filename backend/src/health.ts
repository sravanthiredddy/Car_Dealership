export function getSystemStatus() {
  return {
    status: 'healthy',
    uptime: process.uptime()
  };
}
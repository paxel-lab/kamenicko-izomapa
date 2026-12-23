// Cloudflare Worker izomapa-letadla: obslouží api/flights a api/autobusy pro mapu na statickém hostingu (R2).
// Kód prostředníků se nekopíruje, jen se importuje beze změny z functions/api/.
import { onRequest as letadla } from '../functions/api/flights.js';
import { onRequest as autobusy } from '../functions/api/autobusy.js';

export default {
  async fetch(request, env) {
    return new URL(request.url).pathname === '/api/autobusy' ? autobusy({ request, env }) : letadla({ request });
  },
};

export const environment = {
  production: true,
  // Backend en el homelab, detrás del proxy Caddy (la ruta /fiz). Es el único backend
  // desplegado por ahora; cuando exista el VPS de producción, cambiar a su dirección.
  // La URL se incrusta al compilar (Vercel), así que cambiarla exige un nuevo deploy.
  apiBaseUrl: 'https://api-dev.egeek.shop/fiz',
};

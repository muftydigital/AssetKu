// Konfigurasi PM2 — AssetKu berjalan di port 3002
module.exports = {
  apps: [
    {
      name: "assetku",
      script: "npm",
      args: "start",
      cwd: __dirname,
      instances: 1,
      autorestart: true,
      max_memory_restart: "300M",
      env: {
        NODE_ENV: "production",
        PORT: 3002,
      },
    },
  ],
};

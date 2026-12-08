module.exports = {
  apps: [
    {
      name: "xuannhadev-blog",
      cwd: "/var/www/xuannhadev-repo/apps/blog",
      script: "/var/www/xuannhadev-repo/node_modules/next/dist/bin/next",
      args: "start --hostname 127.0.0.1 --port 3001",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};

const path = require('node:path');
const { RsdoctorWebpackPlugin } = require('@rsdoctor/webpack-plugin');

const projectRoot = __dirname;

/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack(config, { isServer }) {
    // Keeping one loader after next-swc-loader makes Next run both its pitch
    // hook and its normal transform, which exposes the lookup collision.
    config.module.rules.push({
      test: /\.(js|jsx|ts|tsx)$/,
      include: path.resolve(projectRoot, 'src'),
      enforce: 'pre',
      loader: path.resolve(projectRoot, 'scripts/identity-loader.cjs'),
    });

    if (process.env.RSDOCTOR === '1' && !isServer) {
      config.plugins.push(
        new RsdoctorWebpackPlugin({
          disableClientServer: true,
          output: {
            reportDir: path.resolve(projectRoot, 'rsdoctor/client'),
            reportCodeType: 'noAssetsAndModuleSource',
          },
          features: {
            loader: true,
            plugins: false,
            bundle: false,
          },
        }),
      );
    }

    return config;
  },
};

module.exports = nextConfig;

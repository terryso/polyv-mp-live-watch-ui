const path = require('path');
const { globalDefine, port } = require('./build/build-config');

/**
 * @type {import('@polyv/miniprogram-cli').MiniprogramCli.CliConfig}
 */
module.exports = {
  outDir: './dist',
  root: './src',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  defineInject: globalDefine,
  sass: {
    resources: [
      './src/assets/styles/sass-include.scss',
      './src/assets/styles/function.scss',
      './src/assets/styles/portrait.scss',
      './src/assets/styles/variables.scss',
      './src/assets/styles/mixins.scss',
      './src/assets/styles/mini-config.scss',
    ],
  },
  devService: {
    contentBase: './static',
    port,
  },
  gulpOptions: {
    declaration: false,
  },
  removeComments: false,
};

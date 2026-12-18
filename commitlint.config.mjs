export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [
      1,
      'always',
      [
        'db',
        'ipc',
        'tabs',
        'partition',
        'ui',
        'i18n',
        'metrics',
        'mcp',
        'main',
        'build',
        'ci',
        'docs',
        'deps',
        'release',
      ],
    ],
  },
}

const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { withNativewind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

const escapeForRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rootPrefix = escapeForRegExp(__dirname);

config.resolver.blockList = [
  ...(Array.isArray(config.resolver.blockList)
    ? config.resolver.blockList
    : config.resolver.blockList
      ? [config.resolver.blockList]
      : []),
  new RegExp(`^${rootPrefix}[\\\\/]android[\\\\/]`),
  new RegExp(`^${rootPrefix}[\\\\/]\\.expo[\\\\/]`),
];

const dynamicTokens = [
  '--color-paper',
  '--color-surface',
  '--color-surface-2',
  '--color-surface-3',
  '--color-ink',
  '--color-ink-soft',
  '--color-muted',
  '--color-line',
  '--color-warm',
  '--color-warm-ink',
  '--color-control',
  '--color-control-ink',
  '--color-clay',
  '--color-accent',
  '--color-accent-on',
  '--color-danger',
];

const finalConfig = withNativewind(config, {
  globalClassNamePolyfill: false,
  inlineVariables: {
    exclude: dynamicTokens,
  },
});

const cleanWindowsDrivePrefix = (specifier) => {
  if (typeof specifier !== 'string') return specifier;
  return specifier
    .replace(/^[a-zA-Z]:[/\\](?=[a-zA-Z]:)/i, '')
    .replace(/^[/\\](?=[a-zA-Z]:)/i, '');
};

const normalizeOriginPath = (origin) => {
  if (typeof origin !== 'string') return origin;
  let cleaned = cleanWindowsDrivePrefix(origin);
  const queryIdx = cleaned.indexOf('?');
  const query = queryIdx !== -1 ? cleaned.slice(queryIdx) : '';
  let filePath = queryIdx !== -1 ? cleaned.slice(0, queryIdx) : cleaned;

  if (!path.isAbsolute(filePath)) {
    filePath = path.resolve(__dirname, filePath);
  }
  if (/^[a-z]:/i.test(filePath)) {
    filePath = filePath.charAt(0).toUpperCase() + filePath.slice(1);
  }
  return filePath + query;
};

const previousResolveRequest = finalConfig.resolver.resolveRequest;
finalConfig.resolver.resolveRequest = (context, moduleName, platform) => {
  const cleanedModuleName = cleanWindowsDrivePrefix(moduleName);
  let modifiedContext = context;
  if (typeof context?.originModulePath === 'string') {
    const normalizedOrigin = normalizeOriginPath(context.originModulePath);
    if (normalizedOrigin !== context.originModulePath) {
      modifiedContext = { ...context, originModulePath: normalizedOrigin };
    }
  }
  if (previousResolveRequest) {
    return previousResolveRequest(modifiedContext, cleanedModuleName, platform);
  }
  return modifiedContext.resolveRequest(modifiedContext, cleanedModuleName, platform);
};

module.exports = finalConfig;

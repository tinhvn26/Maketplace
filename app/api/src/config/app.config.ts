export function trustProxySetting(value = process.env.TRUST_PROXY): number | string | false {
  const setting = value?.trim() ?? '';
  if (setting === '') return 'loopback';
  if (setting === 'false') return false;
  if (setting === 'true') throw new Error('TRUST_PROXY=true lets clients spoof their IP; use a hop count or proxy addresses');
  if (/^[0-9]+$/.test(setting)) return Number(setting);
  return setting;
}

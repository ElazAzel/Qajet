import { parseEnv } from 'node:util';

export function localUrl(value, protocol, port) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error('Invalid local endpoint.');
  }
  if (
    url.protocol !== protocol ||
    !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) ||
    url.port !== String(port) ||
    url.search ||
    url.hash
  ) {
    throw new Error('Refusing non-local or unexpected endpoint. See docs/local-development.md.');
  }
  return url;
}

export function credentials(status) {
  const db = localUrl(status.DB_URL, 'postgresql:', 54322);
  const api = localUrl(status.API_URL, 'http:', 54321);
  if (db.pathname !== '/postgres' || db.username !== 'postgres' || api.pathname !== '/') {
    throw new Error('Unexpected local database or API path.');
  }
  for (const key of ['ANON_KEY', 'SERVICE_ROLE_KEY']) {
    if (typeof status[key] !== 'string' || !status[key] || /[\r\n"$]/.test(status[key])) {
      throw new Error(`supabase status is missing a usable ${key}.`);
    }
  }
  return {
    DATABASE_URL: status.DB_URL,
    NEXT_PUBLIC_SUPABASE_URL: status.API_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: status.ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: status.SERVICE_ROLE_KEY,
    PD_BACKEND: '',
    PD_DATABASE_URL: '',
    RESEND_API_KEY: '',
    FEATURE_LLM_ASSIST: 'false',
  };
}

export function checkEnv(values, expected, source) {
  for (const [key, value] of Object.entries(expected)) {
    if (values[key] !== undefined && values[key] !== value) {
      throw new Error(
        `${source}: conflicting ${key}; file/environment left unchanged. See docs/local-development.md.`,
      );
    }
  }
}

export function checkEnvText(text, expected, source) {
  checkEnv(parseEnv(text), expected, source);
}

export function localDocker(endpoint) {
  if (!/^(unix:\/\/\/|npipe:\/\/)/.test(endpoint ?? '')) {
    throw new Error(
      'Docker must use a local unix socket or Windows named pipe; remote/TCP contexts are refused.',
    );
  }
}

/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_CLIENT_URL?: string;
  readonly VITE_MAP_STREET_URL?: string;
  readonly VITE_MAP_STREET_ATTRIBUTION?: string;
  readonly VITE_MAP_STREET_SUBDOMAINS?: string;
  readonly VITE_MAP_STREET_MAX_ZOOM?: string;
  readonly VITE_MAP_SATELLITE_URL?: string;
  readonly VITE_MAP_SATELLITE_ATTRIBUTION?: string;
  /** Comma separated label layers drawn over the imagery. */
  readonly VITE_MAP_SATELLITE_LABELS?: string;
}

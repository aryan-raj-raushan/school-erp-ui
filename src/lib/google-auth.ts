import { Capacitor } from '@capacitor/core';

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const GIS_SCRIPT_URL = 'https://accounts.google.com/gsi/client';
const GIS_MAX_BUTTON_WIDTH = 400;

interface GoogleCredentialResponse {
  credential: string;
}

interface GoogleIdentity {
  accounts: {
    id: {
      initialize(config: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
        ux_mode: 'popup';
      }): void;
      renderButton(parent: HTMLElement, options: Record<string, string | number>): void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

let identityLoader: Promise<GoogleIdentity> | null = null;

export function isGoogleLoginEnabled(): boolean {
  return Boolean(clientId) && !Capacitor.isNativePlatform();
}

function loadGoogleIdentity(): Promise<GoogleIdentity> {
  identityLoader ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = GIS_SCRIPT_URL;
    script.async = true;
    script.onload = () => (window.google ? resolve(window.google) : reject(new Error('Google sign-in failed to load')));
    script.onerror = () => {
      identityLoader = null;
      reject(new Error('Google sign-in failed to load'));
    };
    document.head.appendChild(script);
  });
  return identityLoader;
}

export async function renderGoogleButton(container: HTMLElement, onCredential: (token: string) => void): Promise<void> {
  if (!clientId) throw new Error('Google sign-in is not configured');
  const google = await loadGoogleIdentity();
  google.accounts.id.initialize({
    client_id: clientId,
    callback: ({ credential }) => onCredential(credential),
    ux_mode: 'popup',
  });
  google.accounts.id.renderButton(container, {
    type: 'standard',
    theme: 'outline',
    size: 'large',
    shape: 'pill',
    text: 'continue_with',
    logo_alignment: 'center',
    width: Math.min(container.offsetWidth, GIS_MAX_BUTTON_WIDTH),
  });
}

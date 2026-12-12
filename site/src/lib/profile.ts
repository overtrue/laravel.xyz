export const avatars = ['sun', 'moon', 'planet', 'comet'] as const;
export type Profile = { name:string; avatar:typeof avatars[number] };

export function parseProfile(raw:unknown): Profile | null {
  if (typeof raw !== 'string' || raw.length > 220) return null;
  try {
    const profile = JSON.parse(raw);
    if (typeof profile?.name !== 'string' || profile.name.length > 32 || /[\u0000-\u001f\u007f]/.test(profile.name)) return null;
    if (!avatars.includes(profile.avatar)) return null;
    return {name:profile.name.trim(), avatar:profile.avatar};
  } catch { return null; }
}

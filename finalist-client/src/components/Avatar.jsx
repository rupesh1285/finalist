/** The account picture, or the person's initials. */
export default function Avatar({ profile }) {
  if (profile?.avatar?.length > 5) return <img className="avatar" src={profile.avatar} alt="" referrerPolicy="no-referrer" />;
  const initials = (profile?.name || '').split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return <span className="avatar" aria-hidden="true">{initials}</span>;
}

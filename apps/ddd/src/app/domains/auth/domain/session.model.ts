export interface Credentials {
  email: string;
  password: string;
}

export interface Registration extends Credentials {
  name: string;
}

export interface Session {
  token: string;
  user: { id: number; name: string; isAdmin: boolean };
}

export function renameUser(session: Session, userId: number, name: string): Session {
  return session.user.id === userId ? { ...session, user: { ...session.user, name } } : session;
}

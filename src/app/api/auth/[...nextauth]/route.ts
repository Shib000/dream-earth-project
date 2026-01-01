import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import axios from 'axios';

const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        try {
          const response = await axios.post('https://dummyjson.com/auth/login', {
            username: credentials.username,
            password: credentials.password,
          });

          if (response.data && (response.data.accessToken || response.data.token)) {
            const token = response.data.accessToken || response.data.token;
            return {
              id: response.data.id.toString(),
              name: `${response.data.firstName} ${response.data.lastName}`,
              email: response.data.email,
              image: response.data.image,
              token: token,
            };
          }
          return null;
        } catch (error: any) {
          if (error.response) {
            const errorMessage = error.response.data?.message || 'Authentication failed';
            console.error('Auth API error:', {
              status: error.response.status,
              data: error.response.data,
              message: errorMessage,
            });
          }
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.token = (user as any).token;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).token = token.token;
        (session.user as any).id = token.id;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET || 'your-secret-key-change-in-production',
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };


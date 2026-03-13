import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      username: string;
      verified: boolean;
      isAdmin: boolean;
      adminIsValidated: boolean;
      image: string | null;
      profile: {
        name: string | null;
        avatar: string | null;
        address: string | null;
        postalCode: string | null;
        city: string | null;
        phone: string | null;
        country: { label: string; value: string } | null;
      };
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    username: string;
    verified: boolean;
    isAdmin: boolean;
    adminIsValidated: boolean;
    profile: {
      name: string | null;
      avatar: string | null;
      address: string | null;
      postalCode: string | null;
      city: string | null;
      phone: string | null;
      country: { label: string; value: string } | null;
    };
  }
}
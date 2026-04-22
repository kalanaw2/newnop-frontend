"use client";
import { useRouter } from "next/navigation";
import { usePathname } from 'next/navigation'
import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";

const AuthGuard = ({ children }) => {
  const { logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname()

  useEffect(() => {

    if (!window.localStorage.getItem("token")) {
        if (pathname == '/login' || pathname == '/register') {
            return
          } else {
            router.replace('/login')
          }
      logout();
      router.replace("/login");
    }

  }, [router]);
  
  return <>{children}</>;
};

export default AuthGuard;

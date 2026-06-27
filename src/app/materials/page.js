"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function MaterialsRedirect() {
  const router = useRouter();

  useEffect(() => {
    // Redirect /materials to /properties to prevent 404/logout loops
    router.replace('/properties');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-[#cd1927] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-bold text-neutral-500 tracking-tight uppercase tracking-widest">Redirecting to Materials...</p>
      </div>
    </div>
  );
}

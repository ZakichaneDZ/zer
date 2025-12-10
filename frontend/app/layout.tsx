'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'

import './globals.css'

export default function RootLayout({ children }) {
  const pathname = usePathname()
  const router = useRouter()

  const [role, setRole] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  //  Protect pages
  useEffect(() => {
    const storedRole = localStorage.getItem("role")
    setRole(storedRole)
    setIsLoading(false)

    //  Public pages (no redirect)
    if (pathname === "/" || pathname === "/login") return

    //  If NOT logged in -> redirect to login
    if (!storedRole) {
      router.replace("/")
      return
    }

    //  Pages only Admin can access
    const adminOnlyPages = [
      "/teachers",
      "/modules",
      "/statistiques",
      "/students",
      "/dashboard",
      "/notes"
    ]

    if (storedRole === "User" && adminOnlyPages.includes(pathname)) {
      router.replace("/unotes")
    }

  }, [pathname, router])

  //  Check if we're on login/register page
  const isAuthPage = pathname === "/" || pathname === "/login"

  // Don't render navbar content until we've checked localStorage
  if (isLoading) {
    return (
      <html lang="en">
        <body style={{ margin: 0, fontFamily: "'Segoe UI', sans-serif" }}>
          <main style={{ padding: '1rem', backgroundColor: '#f5f3f0', minHeight: '100vh' }}>
            {children}
          </main>
        </body>
      </html>
    )
  }

  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "'Segoe UI', sans-serif" }}>

        {/*  NAVBAR - Only show on non-auth pages OR show minimal on auth pages */}
        {!isAuthPage && (
          <header className="navbar-header">
            <nav className="navbar-nav">

              {/* ✅ Show based on role */}
              {role === "Admin" && (
                <>
                  <Link href="/teachers" className="navbar-link">Teachers</Link>
                  <Link href="/modules" className="navbar-link">Modules</Link>
                  <Link href="/students" className="navbar-link">Students</Link>
                  <Link href="/pv" className="navbar-link">PV</Link>
                  <Link href="/statistiques" className="navbar-link">Statistiques</Link>
                  <Link href="/dashboard" className="navbar-link">Dashboard</Link>
                  <Link href="/notes" className="navbar-link">Notes</Link>
                </>
              )}

              {/*  User can only see these */}
              {role === "User" && (
                <>
                  {/*<Link href="/upv" className="navbar-link">PV</Link>*/}
                  <Link href="/unotes" className="navbar-link">Notes</Link>
                </>
              )}

              {/*  Logout (visible to both) */}
              {role && (
                <button
                  onClick={() => {
                    localStorage.clear()
                    setRole(null)
                    router.push("/")
                  }}
                  className="logout-button"
                >
                  Logout
                </button>
              )}

            </nav>
          </header>
        )}

        {/*  Content */}
        <main style={{ padding: '1rem', backgroundColor: '#f5f3f0', minHeight: '100vh' }}>
          {children}
        </main>

      </body>
    </html>
  )
}